import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowUpRight, CalendarDays, Clock3, Eye, Facebook,
  Link2, Linkedin, MapPin, RefreshCw, Tag, UserRound, X
} from 'lucide-react';
import api from '../api';
import './ArticlePage.css';

function upsertMeta(key, value, property = false) {
  if (!value) return;
  const selector = property ? `meta[property="${key}"]` : `meta[name="${key}"]`;
  let node = document.head.querySelector(selector);
  if (!node) {
    node = document.createElement('meta');
    node.setAttribute(property ? 'property' : 'name', key);
    document.head.appendChild(node);
  }
  node.setAttribute('content', value);
}

function upsertCanonical(url) {
  if (!url) return;
  let node = document.head.querySelector('link[rel="canonical"]');
  if (!node) {
    node = document.createElement('link');
    node.rel = 'canonical';
    document.head.appendChild(node);
  }
  node.href = url;
}

function readingTime(html = '') {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function formatDate(value) {
  if (!value) return 'Not available';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

function DetailRow({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="article-detail-row">
      <span className="article-detail-label"><Icon size={15} strokeWidth={1.7} />{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ShareRail({ url, title }) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt('Copy this article link:', url);
    }
  };

  return (
    <aside className="article-share-rail" aria-label="Share article">
      <span className="article-share-label">SHARE</span>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noreferrer" aria-label="Share on Facebook"><Facebook size={17}/></a>
      <a href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`} target="_blank" rel="noreferrer" aria-label="Share on X"><X size={17}/></a>
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} target="_blank" rel="noreferrer" aria-label="Share on LinkedIn"><Linkedin size={17}/></a>
      <a href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`} target="_blank" rel="noreferrer" aria-label="Share on WhatsApp"><span className="article-whatsapp-mark">W</span></a>
      <button type="button" onClick={copy} aria-label="Copy article link"><Link2 size={17}/></button>
    </aside>
  );
}

export default function ArticlePage() {
  const { slug } = useParams();

  const { data: article, isLoading, error } = useQuery({
    queryKey: ['article', slug],
    queryFn: () => api.get(`/articles/public/${slug}`).then(response => response.data.article)
  });

  const { data: globalSeo } = useQuery({
    queryKey: ['publicSeo'],
    queryFn: () => api.get('/seo/public').then(response => response.data.settings),
    staleTime: 300000,
    retry: false
  });

  const primaryCategory = article?.categories?.[0];
  const { data: relatedData } = useQuery({
    queryKey: ['relatedArticles', primaryCategory?.slug, slug],
    queryFn: () => api.get(`/articles/public?category=${primaryCategory.slug}&limit=5`).then(response => response.data),
    enabled: Boolean(primaryCategory?.slug),
    retry: false
  });

  useEffect(() => {
    if (!article) return undefined;

    const seo = article.seo || {};
    const title = seo.title || article.title || globalSeo?.siteTitle || 'THE NEWS DESK';
    const description = seo.description || article.shortDescription || globalSeo?.siteDescription || '';
    const image = seo.ogImage || article.featuredImage?.url || globalSeo?.defaultOgImage || '';
    const canonical = seo.canonicalUrl || `${globalSeo?.siteUrl || window.location.origin}/article/${article.slug}`;
    const robots = seo.noIndex
      ? 'noindex,nofollow'
      : `${globalSeo?.robotsIndex === false ? 'noindex' : 'index'},${globalSeo?.robotsFollow === false ? 'nofollow' : 'follow'}`;

    document.title = title;
    upsertMeta('description', description);
    upsertMeta('robots', robots);
    upsertMeta('og:type', 'article', true);
    upsertMeta('og:title', title, true);
    upsertMeta('og:description', description, true);
    upsertMeta('og:image', image, true);
    upsertMeta('og:url', canonical, true);
    upsertMeta('twitter:card', 'summary_large_image');
    upsertMeta('twitter:title', title);
    upsertMeta('twitter:description', description);
    upsertMeta('twitter:image', image);
    upsertCanonical(canonical);

    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: article.title,
      description,
      image: image ? [image] : undefined,
      datePublished: article.publishedAt || article.createdAt,
      dateModified: article.updatedAt || article.publishedAt,
      author: { '@type': 'Person', name: article.author?.name || 'THE NEWS DESK' },
      mainEntityOfPage: canonical,
      publisher: { '@type': 'Organization', name: globalSeo?.siteTitle || 'THE NEWS DESK' }
    };

    let script = document.getElementById('article-jsonld');
    if (!script) {
      script = document.createElement('script');
      script.id = 'article-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(structuredData);

    return () => {
      document.getElementById('article-jsonld')?.remove();
    };
  }, [article, globalSeo]);

  if (isLoading) {
    return <div className="article-state"><span className="article-loading-dot"/>Loading story…</div>;
  }

  if (error || !article) {
    return (
      <div className="article-state">
        <h1>We couldn’t find this story</h1>
        <p>The article may have been moved or is no longer available.</p>
        <Link to="/" className="article-back-link"><ArrowLeft size={16}/> Back to homepage</Link>
      </div>
    );
  }

  const published = article.publishedAt || article.createdAt;
  const updated = article.updatedAt;
  const minutes = readingTime(article.content);
  const type = article.type || primaryCategory?.name || 'News';
  const location = article.location || article.seo?.location;
  const currentUrl = window.location.href;
  const related = (relatedData?.items || []).filter(item => item.slug !== article.slug).slice(0, 3);

  return (
    <article className="news-article-page">
      <div className="news-article-container">
        <div className="article-kicker">
          <span className="article-kicker-line"/>
          <span>THE STORY</span>
          {article.breaking && <b>BREAKING NEWS</b>}
        </div>

        <header className="news-article-header">
          <div className="article-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            {primaryCategory ? <Link to={`/category/${primaryCategory.slug}`}>{primaryCategory.name}</Link> : <span>News</span>}
          </div>

          <h1>{article.title}</h1>
          {article.shortDescription && <p className="article-standfirst">{article.shortDescription}</p>}

          <div className="article-byline">
            <span>By <strong>{article.author?.name || 'THE NEWS DESK'}</strong></span>
            <i/>
            <span>{formatDate(published)}</span>
            <i/>
            <span><Clock3 size={14}/>{minutes} min read</span>
          </div>
        </header>

        {article.featuredImage?.url && (
          <figure className="article-hero-image">
            <img
              src={article.featuredImage.url}
              alt={article.featuredImage.alt || article.title}
              fetchPriority="high"
            />
            {(article.featuredImage.caption || article.featuredImage.credit) && (
              <figcaption>
                {article.featuredImage.caption}
                {article.featuredImage.credit && <span>Photo: {article.featuredImage.credit}</span>}
              </figcaption>
            )}
          </figure>
        )}

        <div className="article-reading-layout">
          <ShareRail url={currentUrl} title={article.title}/>

          <main className="article-main-column">
            <div className="article-content" dangerouslySetInnerHTML={{ __html: article.content || '' }}/>
            {article.tags?.length > 0 && (
              <div className="article-topics">
                <span>RELATED TOPICS</span>
                <div>{article.tags.map(tag => <span key={tag}>#{tag}</span>)}</div>
              </div>
            )}
            <div className="article-end-mark"><span/> END OF STORY <span/></div>
          </main>

          <aside className="article-sidebar">
            <section className="article-info-card">
              <h2><span/>ARTICLE DETAILS</h2>
              <DetailRow icon={UserRound} label="Author" value={article.author?.name || 'THE NEWS DESK'}/>
              <DetailRow icon={Tag} label="Type" value={type}/>
              <DetailRow icon={Clock3} label="Read time" value={`${minutes} min`}/>
              <DetailRow icon={CalendarDays} label="Published" value={formatDate(published)}/>
              <DetailRow icon={RefreshCw} label="Updated" value={formatDate(updated)}/>
              <DetailRow icon={Tag} label="Category" value={primaryCategory?.name}/>
              <DetailRow icon={MapPin} label="Location" value={location}/>
              <DetailRow icon={Eye} label="Views" value={article.views != null ? article.views.toLocaleString('en-IN') : null}/>
            </section>

            <section className="article-glance-card">
              <h2><span/>AT A GLANCE</h2>
              <div className="article-glance-item">
                <UserRound size={17}/>
                <div><small>AUTHOR</small><strong>{article.author?.name || 'THE NEWS DESK'}</strong></div>
              </div>
              <div className="article-glance-item">
                <Tag size={17}/>
                <div><small>TYPE</small><strong>{type}</strong></div>
              </div>
              {location && <div className="article-glance-item"><MapPin size={17}/><div><small>LOCATION</small><strong>{location}</strong></div></div>}
              <div className="article-glance-item">
                <Clock3 size={17}/>
                <div><small>READING TIME</small><strong>{minutes} minute{minutes > 1 ? 's' : ''}</strong></div>
              </div>
            </section>

            <section className="article-sidebar-note">
              <strong>THE NEWS DESK</strong>
              <p>Reporting, context and perspectives on the stories shaping our world.</p>
            </section>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="article-related">
            <div className="article-related-heading"><span/>MORE FROM {primaryCategory?.name?.toUpperCase() || 'THE NEWS DESK'}</div>
            <div className="article-related-grid">
              {related.map(item => (
                <Link to={`/article/${item.slug}`} key={item._id} className="article-related-card">
                  {item.featuredImage?.url && <img src={item.featuredImage.url} alt={item.featuredImage.alt || item.title} loading="lazy"/>}
                  <div><small>{item.categories?.[0]?.name || 'News'}</small><h3>{item.title}</h3><span>Read story <ArrowUpRight size={14}/></span></div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
