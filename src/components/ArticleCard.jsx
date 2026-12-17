import { Link } from 'react-router-dom';
export default function ArticleCard({ article, featured=false }) {
 return <article className="group">
  <Link to={`/article/${article.slug}`} className="block overflow-hidden bg-neutral-200 aspect-[16/10]">
   {article.featuredImage?.url ? <img src={article.featuredImage.url} alt={article.featuredImage.alt||article.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"/> : <div className="h-full grid place-items-center text-neutral-400 serif">THE NEWS DESK</div>}
  </Link>
  <div className="pt-3">{article.categories?.[0] && <div className="uppercase text-[10px] tracking-widest font-bold text-red-800 mb-2">{article.categories[0].name}</div>}
   <Link to={`/article/${article.slug}`}><h2 className={`${featured?'text-2xl sm:text-3xl':'text-lg'} serif font-bold leading-tight group-hover:text-red-800`}>{article.title}</h2></Link>
   {article.shortDescription && <p className="text-sm text-neutral-600 mt-2 leading-relaxed line-clamp-3">{article.shortDescription}</p>}
   <div className="text-xs text-neutral-500 mt-3">{article.author?.name||'News Desk'} · {article.publishedAt?new Date(article.publishedAt).toLocaleDateString('en-IN'):'Recently'}</div>
  </div>
 </article>;
}
