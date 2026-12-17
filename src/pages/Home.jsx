import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock3, Flame, ArrowUpRight, MoveUpRight } from 'lucide-react';
import api from '../api';
import './Home.css';

const dateLabel = value => value
  ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  : 'Latest';

function SectionHeading({ title, slug, eyebrow = 'THE NEWS DESK', number }) {
  return (
    <div className="home-section-heading">
      <div className="home-section-heading-copy">
        {number && <span className="home-section-number">{number}</span>}
        <div><span>{eyebrow}</span><h2>{title}</h2></div>
      </div>
      {slug && <Link to={`/category/${slug}`}>View all stories <ArrowRight size={15}/></Link>}
    </div>
  );
}

function CategoryLabel({ article }) {
  const category = article.categories?.[0];
  return category
    ? <Link className="home-category-label" to={`/category/${category.slug}`}>{category.name}</Link>
    : <span className="home-category-label">LATEST NEWS</span>;
}

function Meta({ article }) {
  return <div className="home-meta">
    <span>{article.author?.name || 'News Desk'}</span>
    <span className="home-meta-dot"/>
    <span><Clock3 size={12}/>{dateLabel(article.publishedAt || article.createdAt)}</span>
  </div>;
}

/* HERO: original components and structure preserved */
function FeaturedStory({ article }) {
  if (!article) return null;
  return <article className="home-featured-story">
    <Link to={`/article/${article.slug}`} className="home-featured-image">
      {article.featuredImage?.url
        ? <img src={article.featuredImage.url} alt={article.featuredImage.alt || article.title} fetchPriority="high"/>
        : <div className="home-image-placeholder">THE NEWS DESK</div>}
      {article.breaking && <span className="home-breaking-badge">BREAKING</span>}
    </Link>
    <div className="home-featured-copy">
      <CategoryLabel article={article}/>
      <Link to={`/article/${article.slug}`}><h2>{article.title}</h2></Link>
      {article.shortDescription && <p>{article.shortDescription}</p>}
      <div className="home-story-meta">
        <span>{article.author?.name || 'News Desk'}</span><i/>
        <span><Clock3 size={13}/>{dateLabel(article.publishedAt)}</span>
      </div>
    </div>
  </article>;
}

function CompactStory({ article, index }) {
  return <article className="home-compact-story">
    <Link to={`/article/${article.slug}`} className="home-compact-image">
      {article.featuredImage?.url
        ? <img src={article.featuredImage.url} alt={article.featuredImage.alt || article.title} loading="lazy"/>
        : <div className="home-image-placeholder">TND</div>}
    </Link>
    <div className="home-compact-copy">
      <CategoryLabel article={article}/>
      <Link to={`/article/${article.slug}`}><h3>{article.title}</h3></Link>
      <span className="home-compact-date"><Clock3 size={12}/>{dateLabel(article.publishedAt)}</span>
    </div>
    <span className="home-compact-number">{String(index + 1).padStart(2, '0')}</span>
  </article>;
}

/* BELOW-HERO: every section type has its own structure. No modulo/repeating pattern. */
function LatestSection({ articles }) {
  if (!articles.length) return null;
  const [lead, ...rest] = articles;
  return <section className="home-latest-section">
    <SectionHeading title="Latest News" eyebrow="THE NEWSROOM — IN CHRONOLOGICAL ORDER" number="01"/>
    <div className="home-latest-layout">
      <article className="home-latest-lead">
        <Link to={`/article/${lead.slug}`} className="home-latest-photo">
          {lead.featuredImage?.url ? <img src={lead.featuredImage.url} alt={lead.featuredImage.alt || lead.title} loading="lazy"/> : <div className="home-image-placeholder">LATEST REPORT</div>}
        </Link>
        <div className="home-latest-lead-copy">
          <CategoryLabel article={lead}/>
          <Link to={`/article/${lead.slug}`}><h3>{lead.title}</h3></Link>
          {lead.shortDescription && <p>{lead.shortDescription}</p>}
          <Meta article={lead}/>
        </div>
      </article>
      <div className="home-latest-index">
        {rest.slice(0, 5).map((article, index) => <article key={article._id}>
          <span className="home-index-number">{String(index + 2).padStart(2, '0')}</span>
          <div><CategoryLabel article={article}/><Link to={`/article/${article.slug}`}><h3>{article.title}</h3></Link><small>{dateLabel(article.publishedAt || article.createdAt)}</small></div>
          <Link to={`/article/${article.slug}`} aria-label="Read article"><ArrowUpRight size={17}/></Link>
        </article>)}
      </div>
    </div>
  </section>;
}

function TrendingSection({ articles }) {
  if (!articles.length) return null;
  return <section className="home-trending-section">
    <div className="home-trending-intro">
      <span><Flame size={15}/> THE DAILY PULSE</span>
      <h2>What readers<br/>are following.</h2>
      <p>The stories attracting attention across the newsroom right now.</p>
      <b>02 / MOST READ</b>
    </div>
    <div className="home-trending-stack">
      {articles.slice(0, 4).map((article, index) => <Link key={article._id} to={`/article/${article.slug}`} className="home-trending-row">
        <span>0{index + 1}</span><div><CategoryLabel article={article}/><h3>{article.title}</h3></div><MoveUpRight size={18}/>
      </Link>)}
    </div>
  </section>;
}

function CategoryLayout({ category, items, index }) {
  if (!items.length) return null;

  /* 1 — Full-bleed cover story with two supporting cards */
  if (index === 0) {
    const [lead, ...rest] = items;
    return <section className="home-category-section home-layout-cover">
      <SectionHeading title={category.name} slug={category.slug} eyebrow="THE BIG PICTURE" number="03"/>
      <article className="home-cover-story">
        <Link to={`/article/${lead.slug}`} className="home-cover-image">
          {lead.featuredImage?.url ? <img src={lead.featuredImage.url} alt={lead.featuredImage.alt || lead.title} loading="lazy"/> : <div className="home-image-placeholder"/>}
        </Link>
        <div className="home-cover-panel">
          <CategoryLabel article={lead}/>
          <Link to={`/article/${lead.slug}`}><h3>{lead.title}</h3></Link>
          {lead.shortDescription && <p>{lead.shortDescription}</p>}
          <Meta article={lead}/>
          <Link className="home-cover-cta" to={`/article/${lead.slug}`}>Read the full story <ArrowRight size={15}/></Link>
        </div>
      </article>
      <div className="home-cover-support">
        {rest.slice(0, 2).map((article, i) => <article key={article._id}><span>0{i + 1}</span><div><CategoryLabel article={article}/><Link to={`/article/${article.slug}`}><h4>{article.title}</h4></Link></div></article>)}
      </div>
    </section>;
  }

  /* 2 — Horizontal newspaper index with image thumbnails */
  if (index === 1) return <section className="home-category-section home-layout-index">
    <div className="home-index-header"><div><small>THE CATEGORY FILES / 04</small><h2>{category.name}</h2></div><Link to={`/category/${category.slug}`}>All coverage <ArrowUpRight size={16}/></Link></div>
    <div className="home-index-rows">
      {items.slice(0, 4).map((article, i) => <article key={article._id}>
        <b>{String(i + 1).padStart(2, '0')}</b>
        <Link to={`/article/${article.slug}`} className="home-index-thumb">{article.featuredImage?.url ? <img src={article.featuredImage.url} alt={article.featuredImage.alt || article.title} loading="lazy"/> : <div className="home-image-placeholder"/>}</Link>
        <div><CategoryLabel article={article}/><Link to={`/article/${article.slug}`}><h3>{article.title}</h3></Link>{article.shortDescription && <p>{article.shortDescription}</p>}</div>
        <span className="home-index-date">{dateLabel(article.publishedAt || article.createdAt)}</span>
      </article>)}
    </div>
  </section>;

  /* 3 — Editorial split: vertical story stack beside a tall image */
  if (index === 2) {
    const [lead, ...rest] = items;
    return <section className="home-category-section home-layout-editorial">
      <SectionHeading title={category.name} slug={category.slug} eyebrow="EDITOR'S SELECTION" number="05"/>
      <div className="home-editorial-grid">
        <div className="home-editorial-stories">
          {items.slice(0, 4).map((article, i) => <article key={article._id}><span>0{i + 1}</span><div><CategoryLabel article={article}/><Link to={`/article/${article.slug}`}><h3>{article.title}</h3></Link>{i === 0 && article.shortDescription && <p>{article.shortDescription}</p>}</div></article>)}
        </div>
        <Link to={`/article/${lead.slug}`} className="home-editorial-image">
          {lead.featuredImage?.url ? <img src={lead.featuredImage.url} alt={lead.featuredImage.alt || lead.title} loading="lazy"/> : <div className="home-image-placeholder"/>}
        </Link>
      </div>
    </section>;
  }

  /* 4 — Four-column visual gallery */
  if (index === 3) return <section className="home-category-section home-layout-gallery">
    <div className="home-gallery-heading"><div><small>VISUAL DISPATCH / 06</small><h2>{category.name}</h2></div><Link to={`/category/${category.slug}`}>Discover more <ArrowRight size={15}/></Link></div>
    <div className="home-gallery-grid">
      {items.slice(0, 4).map((article, i) => <article key={article._id} className={`home-gallery-card home-gallery-card-${i + 1}`}>
        <Link to={`/article/${article.slug}`} className="home-gallery-image">{article.featuredImage?.url ? <img src={article.featuredImage.url} alt={article.featuredImage.alt || article.title} loading="lazy"/> : <div className="home-image-placeholder"/>}</Link>
        <div><span>0{i + 1} / {category.name.toUpperCase()}</span><Link to={`/article/${article.slug}`}><h3>{article.title}</h3></Link></div>
      </article>)}
    </div>
  </section>;

  /* 5 — Minimal typography-led briefing, no image-card repetition */
  if (index === 4) return <section className="home-category-section home-layout-briefing">
    <div className="home-briefing-title"><small>THE BRIEFING / 07</small><h2>{category.name}</h2><p>Key developments, context and updates from this desk.</p><Link to={`/category/${category.slug}`}>Browse category <ArrowUpRight size={15}/></Link></div>
    <div className="home-briefing-list">
      {items.slice(0, 4).map((article, i) => <article key={article._id}><span className="home-briefing-count">{String(i + 1).padStart(2, '0')}</span><div><CategoryLabel article={article}/><Link to={`/article/${article.slug}`}><h3>{article.title}</h3></Link><small>{dateLabel(article.publishedAt || article.createdAt)}</small></div><Link to={`/article/${article.slug}`} className="home-briefing-arrow"><ArrowUpRight size={18}/></Link></article>)}
    </div>
  </section>;

  /* 6+ — Dedicated compact chronology; does not reuse the first five templates */
  return <section className="home-category-section home-layout-chronology">
    <div className="home-chronology-heading"><span>MORE FROM THE NEWSROOM</span><h2>{category.name}</h2><Link to={`/category/${category.slug}`}>View category <ArrowRight size={14}/></Link></div>
    <div className="home-chronology-list">
      {items.slice(0, 4).map((article, i) => <article key={article._id}><time>{dateLabel(article.publishedAt || article.createdAt)}</time><span className="home-chronology-line"/><div><CategoryLabel article={article}/><Link to={`/article/${article.slug}`}><h3>{article.title}</h3></Link></div><Link to={`/article/${article.slug}`} aria-label="Read story"><ArrowUpRight size={16}/></Link></article>)}
    </div>
  </section>;
}

export default function Home() {
  const { data: catsData = [] } = useQuery({
    queryKey: ['homeCategories'],
    queryFn: () => api.get('/categories').then(response => response.data.items || [])
  });
  const { data: latestData, isLoading, error } = useQuery({
    queryKey: ['homeArticles'],
    queryFn: () => api.get('/articles/public?limit=40').then(response => response.data)
  });

  const categories = catsData.filter(category => category.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const latest = latestData?.items || [];
  const featured = latest.find(article => article.featured) || latest[0];
  const sideStories = latest.filter(article => article._id !== featured?._id).slice(0, 2);
  const heroIds = new Set([featured?._id, ...sideStories.map(article => article._id)].filter(Boolean));
  const latestArticles = latest.filter(article => !heroIds.has(article._id)).slice(0, 6);
  const trending = latest.filter(article => article.trending);
  const trendingArticles = (trending.length ? trending : latest.filter(article => !heroIds.has(article._id))).slice(0, 4);

  const { data: categorySections = [], isLoading: sectionsLoading } = useQuery({
    queryKey: ['homepageCategorySections', categories.map(category => category._id).join(',')],
    enabled: categories.length > 0,
    queryFn: async () => Promise.all(categories.map(async category => {
      const response = await api.get(`/articles/public?category=${category.slug}&limit=4`);
      return { category, items: response.data.items || [] };
    }))
  });

  return <main className="home-page">
    <div className="home-breaking-strip"><div className="home-container">
      <span>TOP NEWS</span><p>{latest[0]?.title || 'Independent journalism. Informed perspectives.'}</p>
      <Link to={latest[0] ? `/article/${latest[0].slug}` : '/'}>Read now <ArrowRight size={13}/></Link>
    </div></div>
    <div className="home-container home-main">
      {/* HERO SECTION — intentionally unchanged */}
      <section className="home-top-section">
        <div className="home-section-heading"><div><span>THE NEWSROOM</span><h2>Top Stories</h2></div></div>
        {isLoading ? <div className="home-message">Loading the latest stories…</div>
          : error ? <div className="home-message">Could not load stories. Please check the API connection.</div>
          : !featured ? <div className="home-empty-state"><h2>Your newsroom starts here.</h2><p>Publish an article from the admin dashboard to see it here.</p></div>
          : <div className="home-lead-grid">
            <FeaturedStory article={featured}/>
            <aside className="home-lead-rail">
              <div className="home-rail-heading"><Flame size={15}/> ALSO IN THE NEWS</div>
              {sideStories.map((article, index) => <CompactStory key={article._id} article={article} index={index}/>)}
              {sideStories.length === 0 && <p className="home-rail-empty">More stories will appear here as you publish articles.</p>}
              <Link to="/category/news" className="home-rail-link">Explore all news <ArrowRight size={14}/></Link>
            </aside>
          </div>}
      </section>

      {!isLoading && latest.length > 0 && <>
        <LatestSection articles={latestArticles}/>
        <TrendingSection articles={trendingArticles}/>
      </>}
      {sectionsLoading && categories.length > 0 && <div className="home-message">Loading category coverage…</div>}
      {categorySections.filter(section => section.items.length > 0).map(({ category, items }, index) =>
        <CategoryLayout key={category._id} category={category} items={items} index={index}/>
      )}
      <section className="home-newsletter-banner">
        <div><span>THE NEWS DESK BRIEFING</span><h2>Stay informed.<br/>See the bigger picture.</h2><p>Business, technology and the stories shaping tomorrow.</p></div>
        <Link to="/category/business">Explore our coverage <ArrowRight size={16}/></Link>
      </section>
    </div>
  </main>;
}
