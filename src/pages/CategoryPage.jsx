import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import api from '../api';
import ArticleCard from '../components/ArticleCard';
export default function CategoryPage(){
 const {slug}=useParams();
 const {data:cats}=useQuery({queryKey:['categories'],queryFn:()=>api.get('/categories').then(r=>r.data.items)});
 const cat=cats?.find(c=>c.slug===slug);
 const {data}=useQuery({queryKey:['categoryArticles',slug,cat?._id],enabled:!!cat,queryFn:()=>api.get(`/articles/public?category=${cat._id}&limit=30`).then(r=>r.data)});
 return <div className="container-page py-10"><div className="border-b-2 border-neutral-900 pb-4 mb-8"><p className="text-xs uppercase tracking-widest text-red-800 font-bold">Category</p><h1 className="serif text-4xl sm:text-5xl font-bold mt-2">{cat?.name||'News'}</h1>{cat?.description&&<p className="text-neutral-500 mt-2">{cat.description}</p>}</div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">{(data?.items||[]).map(a=><ArticleCard key={a._id} article={a}/>)}</div>{data?.items?.length===0&&<p className="text-neutral-500 py-12">No published articles in this category yet.</p>}</div>;
}
