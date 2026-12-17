import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import api from '../api';
export default function SiteLayout() {
 const [cats,setCats]=useState([]), [settings,setSettings]=useState({siteName:'THE NEWS DESK',tagline:'Independent journalism. Informed perspectives.'}), [open,setOpen]=useState(false);
 useEffect(()=>{ api.get('/categories').then(r=>setCats(r.data.items||[])).catch(()=>{}); api.get('/settings/public').then(r=>setSettings(r.data.settings)).catch(()=>{}); },[]);
 return <div className="min-h-screen bg-[#fafafa]">
  <div className="bg-neutral-950 text-white text-xs"><div className="container-page flex justify-between py-2"><span>{new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span><span className="hidden sm:block">Independent journalism. Informed perspectives.</span></div></div>
  <header className="bg-white border-b-4 border-red-800">
   <div className="container-page py-5 flex items-center justify-between gap-4"><button className="md:hidden" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button>
    <Link to="/" className="text-3xl sm:text-4xl font-black tracking-tight serif text-center flex-1 md:flex-none">{settings.siteName||'THE NEWS DESK'}<span className="block text-[10px] tracking-[.28em] text-neutral-500 text-center mt-1">{settings.tagline}</span></Link>
    <div className="hidden md:flex items-center gap-5 text-sm"><Link to="/" className="hover:text-red-800">Home</Link><a href="#latest" className="hover:text-red-800">Latest</a><span className="text-neutral-400">|</span><Search size={18}/></div>
   </div>
   <nav className={`${open?'block':'hidden'} md:block border-t border-neutral-200`}><div className="container-page flex flex-col md:flex-row md:justify-center md:items-center gap-0 md:gap-8 py-2 text-sm font-semibold">{cats.map(c=><Link onClick={()=>setOpen(false)} key={c._id} to={`/category/${c.slug}`} className="py-2 hover:text-red-800">{c.name}</Link>)}</div></nav>
  </header>
  <main><Outlet/></main>
  <footer className="mt-16 bg-neutral-950 text-white"><div className="container-page py-10"><div className="serif text-3xl font-bold">{settings.siteName||'THE NEWS DESK'}</div><p className="text-neutral-400 mt-3 max-w-xl">{settings.tagline}</p><div className="border-t border-neutral-800 mt-8 pt-5 text-xs text-neutral-500">{settings.footerText||'© THE NEWS DESK. All rights reserved.'}</div></div></footer>
 </div>;
}
