import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FileText, CheckCircle, FileEdit, Tags } from 'lucide-react';
import api from '../api';
export default function Dashboard(){
 const {data,isLoading}=useQuery({queryKey:['dashboard'],queryFn:()=>api.get('/dashboard').then(r=>r.data)});
 const s=data?.stats||{};const cards=[['Total articles',s.articles,FileText],['Published',s.published,CheckCircle],['Drafts',s.drafts,FileEdit],['Categories',s.categories,Tags]];
 return <div><div className="flex flex-wrap justify-between items-center gap-4 mb-7"><div><h1 className="text-3xl font-bold serif">Dashboard</h1><p className="text-sm text-neutral-500 mt-1">Your newsroom at a glance.</p></div><Link to="/admin/articles/new" className="bg-red-800 text-white px-5 py-3 text-sm font-bold">+ New article</Link></div><div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{cards.map(([label,value,Icon])=><div key={label} className="bg-white p-5 border"><Icon className="text-red-800" size={22}/><div className="text-3xl font-bold mt-4">{isLoading?'—':value??0}</div><div className="text-sm text-neutral-500">{label}</div></div>)}</div><section className="bg-white border mt-8 p-5"><h2 className="font-bold text-lg mb-4">Recently updated articles</h2>{data?.recent?.length?data.recent.map(a=><div key={a._id} className="flex justify-between gap-3 py-3 border-t text-sm"><span>{a.title}</span><span className="text-neutral-500 capitalize">{a.status}</span></div>):<p className="text-sm text-neutral-500">No articles yet.</p>}</section></div>;
}
