import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bold, Italic, Underline, List, ListOrdered, Heading2, Heading3, Quote, Link2, ImagePlus, Undo2, Redo2, Code, Eye, Save, Globe, Search } from 'lucide-react';
import api from '../api';

const empty = {
  title:'', slug:'', shortDescription:'', content:'', status:'draft', categories:[], tags:[],
  featured:false, breaking:false, trending:false,
  featuredImage:{url:'',publicId:'',alt:'',caption:'',credit:''},
  seo:{title:'',description:'',canonicalUrl:'',ogImage:'',noIndex:false}
};
const slugify = value => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

function EditorToolbar({ editorRef }) {
  const run = (command, value=null) => { editorRef.current?.focus(); document.execCommand(command,false,value); };
  const addLink = () => { const url=prompt('Enter link URL'); if(url) run('createLink',url); };
  const buttons = [
    [Bold,'Bold','bold'],[Italic,'Italic','italic'],[Underline,'Underline','underline'],
    [Heading2,'Heading 2','formatBlock','h2'],[Heading3,'Heading 3','formatBlock','h3'],
    [List,'Bullet list','insertUnorderedList'],[ListOrdered,'Numbered list','insertOrderedList'],
    [Quote,'Quote','formatBlock','blockquote'],[Link2,'Add link','link'],[Code,'Code block','formatBlock','pre']
  ];
  return <div className="flex flex-wrap items-center gap-1 border-b bg-slate-50 p-2">
    {buttons.map(([Icon,label,cmd,val])=><button type="button" key={label} title={label} onClick={()=>cmd==='link'?addLink():run(cmd,val)} className="p-2 rounded-md hover:bg-white hover:shadow-sm text-slate-600"><Icon size={17}/></button>)}
    <span className="mx-1 h-6 border-l"/>
    <button type="button" title="Undo" onClick={()=>run('undo')} className="p-2 hover:bg-white rounded"><Undo2 size={17}/></button>
    <button type="button" title="Redo" onClick={()=>run('redo')} className="p-2 hover:bg-white rounded"><Redo2 size={17}/></button>
    <button type="button" title="Insert image URL" onClick={()=>{const url=prompt('Image URL');if(url)run('insertImage',url);}} className="p-2 hover:bg-white rounded"><ImagePlus size={17}/></button>
  </div>;
}

export default function ArticleForm(){
  const {id}=useParams(), nav=useNavigate(), qc=useQueryClient(), editorRef=useRef(null);
  const [form,setForm]=useState(empty),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[slugTouched,setSlugTouched]=useState(false),[seoOpen,setSeoOpen]=useState(true);
  const {data:cats}=useQuery({queryKey:['categories'],queryFn:()=>api.get('/categories').then(r=>r.data.items)});
  const selectedCategories=useMemo(()=>cats?.filter(c=>form.categories.includes(c._id))||[],[cats,form.categories]);

  useEffect(()=>{
    if(id) api.get('/articles').then(r=>{
      const a=r.data.items.find(x=>x._id===id);
      if(a){setForm({...empty,...a,seo:{...empty.seo,...a.seo},featuredImage:{...empty.featuredImage,...a.featuredImage},categories:a.categories?.map(c=>c._id)||[]});if(editorRef.current)editorRef.current.innerHTML=a.content||'';setSlugTouched(true);}
    }).catch(()=>setMessage('Unable to load article.'));
  },[id]);

  useEffect(()=>{if(editorRef.current && id && form.content) editorRef.current.innerHTML=form.content;},[id]);

  function change(key,value){setForm(f=>({...f,[key]:value}));}
  function changeTitle(value){setForm(f=>({...f,title:value,slug:slugTouched?f.slug:slugify(value)}));}
  function changeSeo(key,value){setForm(f=>({...f,seo:{...f.seo,[key]:value}}));}

  async function uploadImage(e){
    const file=e.target.files?.[0]; if(!file)return;
    const fd=new FormData();fd.append('image',file);setMessage('Uploading image to media storage…');
    try{const r=await api.post('/media/image',fd,{headers:{'Content-Type':'multipart/form-data'}});
      setForm(f=>({...f,featuredImage:{...f.featuredImage,...r.data.media}}));setMessage('Cover image uploaded successfully.');
    }catch(err){setMessage(err.response?.data?.message||'Image upload failed. Check Cloudinary configuration.');}
  }

  async function submit(e){
    e.preventDefault();setBusy(true);setMessage('');
    const payload={...form,content:editorRef.current?.innerHTML||form.content,categories:form.categories};
    try{
      if(id)await api.put(`/articles/${id}`,payload);else await api.post('/articles',payload);
      await qc.invalidateQueries({queryKey:['adminArticles']});await qc.invalidateQueries({queryKey:['homeArticles']});
      nav('/admin/articles');
    }catch(err){setMessage(err.response?.data?.message||'Could not save article.');}
    finally{setBusy(false);}
  }

  return <form onSubmit={submit} className="max-w-[1500px]">
    <div className="sticky top-0 z-20 -mx-4 sm:-mx-8 px-4 sm:px-8 py-4 mb-6 bg-slate-100/95 backdrop-blur border-b flex flex-wrap justify-between items-center gap-3">
      <div><div className="text-[10px] uppercase tracking-[.2em] text-slate-500 font-bold">Content management</div><h1 className="text-2xl sm:text-3xl font-black tracking-tight">{id?'Edit Article':'Add New Article'}</h1></div>
      <div className="flex gap-2"><button type="button" onClick={()=>nav('/admin/articles')} className="px-4 py-2.5 border bg-white rounded-lg text-sm font-semibold">Cancel</button><button disabled={busy} className="px-5 py-2.5 bg-red-700 hover:bg-red-800 text-white rounded-lg text-sm font-bold flex items-center gap-2"><Save size={16}/>{busy?'Saving…':'Save Article'}</button></div>
    </div>
    {message&&<div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">{message}</div>}
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_350px] gap-6 items-start">
      <div className="space-y-5 min-w-0">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm">
          <div className="text-xs font-bold tracking-widest text-red-700 uppercase mb-4">Story details</div>
          <input required value={form.title} onChange={e=>changeTitle(e.target.value)} placeholder="Enter a strong, clear headline…" className="w-full text-2xl sm:text-4xl font-black tracking-tight outline-none placeholder:text-slate-300 border-b border-slate-200 pb-5"/>
          <div className="mt-5"><label className="text-xs font-bold text-slate-600">URL SLUG</label><div className="flex mt-1 rounded-lg border overflow-hidden"><span className="bg-slate-50 text-slate-500 px-3 py-3 text-sm border-r">/article/</span><input value={form.slug} onChange={e=>{setSlugTouched(true);change('slug',slugify(e.target.value));}} className="min-w-0 flex-1 px-3 py-3 text-sm outline-none" placeholder="auto-generated-from-title"/><button type="button" title="Regenerate from title" onClick={()=>{setSlugTouched(false);change('slug',slugify(form.title));}} className="px-3 text-xs font-bold text-red-700 border-l">AUTO</button></div><p className="text-[11px] text-slate-400 mt-1">Automatically generated from the headline. You can edit it whenever needed.</p></div>
          <div className="mt-6"><label className="text-xs font-bold text-slate-600">SHORT DESCRIPTION / DECK</label><textarea rows="3" maxLength="320" value={form.shortDescription} onChange={e=>change('shortDescription',e.target.value)} placeholder="Summarise the story in 1–2 compelling sentences…" className="w-full mt-2 border rounded-lg p-3 text-sm outline-red-600 resize-y"/><div className="text-right text-[11px] text-slate-400">{form.shortDescription.length}/320</div></div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b"><div className="font-extrabold text-lg">Article Content</div><p className="text-sm text-slate-500 mt-1">Write and format your story using the editorial toolbar.</p></div>
          <EditorToolbar editorRef={editorRef}/>
          <div ref={editorRef} contentEditable suppressContentEditableWarning onInput={e=>change('content',e.currentTarget.innerHTML)} className="editor-content min-h-[520px] p-5 sm:p-8 outline-none text-[16px] leading-8 text-slate-800" data-placeholder="Start writing your story here…"/>
          <div className="px-5 py-3 bg-slate-50 border-t text-xs text-slate-400">Tip: Use headings to break long stories into readable sections. Paste formatted text from Word or Google Docs.</div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
          <button type="button" onClick={()=>setSeoOpen(!seoOpen)} className="w-full flex justify-between items-center text-left"><div><div className="font-extrabold flex items-center gap-2"><Search size={18} className="text-red-700"/> Search Engine Optimisation</div><p className="text-xs text-slate-500 mt-1">Control how this article appears in Google and social previews.</p></div><span className="text-red-700 font-bold">{seoOpen?'−':'+'}</span></button>
          {seoOpen&&<div className="grid md:grid-cols-2 gap-4 mt-5">
            <label className="text-xs font-bold text-slate-600 md:col-span-2">SEO TITLE<input value={form.seo.title} onChange={e=>changeSeo('title',e.target.value)} placeholder={form.title||'Search result title'} className="w-full border rounded-lg p-3 mt-1 text-sm font-normal"/></label>
            <label className="text-xs font-bold text-slate-600 md:col-span-2">META DESCRIPTION<textarea rows="3" maxLength="320" value={form.seo.description} onChange={e=>changeSeo('description',e.target.value)} placeholder={form.shortDescription||'Describe this article for search engines'} className="w-full border rounded-lg p-3 mt-1 text-sm font-normal"/></label>
            <label className="text-xs font-bold text-slate-600 md:col-span-2">CANONICAL URL<input value={form.seo.canonicalUrl} onChange={e=>changeSeo('canonicalUrl',e.target.value)} placeholder="https://yourdomain.com/article/slug" className="w-full border rounded-lg p-3 mt-1 text-sm font-normal"/></label>
            <label className="text-xs font-bold text-slate-600 md:col-span-2">OPEN GRAPH IMAGE URL<input value={form.seo.ogImage} onChange={e=>changeSeo('ogImage',e.target.value)} placeholder="Leave blank to use featured image" className="w-full border rounded-lg p-3 mt-1 text-sm font-normal"/></label>
            <label className="md:col-span-2 flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={!!form.seo.noIndex} onChange={e=>changeSeo('noIndex',e.target.checked)}/> Prevent search engines from indexing this article</label>
          </div>}
        </section>
      </div>

      <aside className="space-y-5">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="font-extrabold mb-4">Publish settings</div>
          <label className="block text-xs font-bold text-slate-600">STATUS</label><select value={form.status} onChange={e=>change('status',e.target.value)} className="w-full border rounded-lg p-3 mt-1 mb-4 text-sm"><option value="draft">Draft</option><option value="published">Published</option><option value="scheduled">Scheduled</option><option value="archived">Archived</option></select>
          {form.status==='scheduled'&&<label className="block text-xs font-bold text-slate-600 mb-4">PUBLISH DATE<input type="datetime-local" value={form.publishedAt?new Date(form.publishedAt).toISOString().slice(0,16):''} onChange={e=>change('publishedAt',e.target.value)} className="w-full border rounded-lg p-3 mt-1 text-sm font-normal"/></label>}
          {[[ 'featured','Featured story'],['breaking','Breaking news'],['trending','Trending story']].map(([k,label])=><label key={k} className="flex items-center justify-between py-2 text-sm border-t"><span>{label}</span><input type="checkbox" checked={!!form[k]} onChange={e=>change(k,e.target.checked)} className="w-4 h-4 accent-red-700"/></label>)}
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="font-extrabold mb-3">Categories</div><p className="text-xs text-slate-500 mb-3">Select one or more sections for this story.</p>
          <div className="space-y-2 max-h-56 overflow-y-auto">{(cats||[]).map(c=><label key={c._id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.categories.includes(c._id)} onChange={e=>change('categories',e.target.checked?[...form.categories,c._id]:form.categories.filter(x=>x!==c._id))} className="accent-red-700"/>{c.name}</label>)}</div>
          {!cats?.length&&<p className="text-xs text-amber-700">Create categories first to organise your articles.</p>}
          <label className="block text-xs font-bold text-slate-600 mt-5">TAGS <input value={(form.tags||[]).join(', ')} onChange={e=>change('tags',e.target.value.split(',').map(t=>t.trim()).filter(Boolean))} placeholder="markets, india, technology" className="w-full border rounded-lg p-3 mt-1 text-sm font-normal"/></label>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="font-extrabold mb-1">Cover image</div><p className="text-xs text-slate-500 mb-4">Upload a high-quality image for your article.</p>
          {form.featuredImage?.url?<div className="relative mb-3"><img src={form.featuredImage.url} alt={form.featuredImage.alt||'Cover preview'} className="w-full aspect-[16/10] object-cover rounded-lg"/><button type="button" onClick={()=>change('featuredImage',empty.featuredImage)} className="mt-2 text-xs font-bold text-red-700">Remove image</button></div>:<label className="flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:border-red-400 hover:bg-red-50/30"><ImagePlus size={30} className="text-slate-400 mb-2"/><span className="font-bold text-sm">Upload cover image</span><span className="text-xs text-slate-400 mt-1">JPG, PNG, WEBP · max 8MB</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={uploadImage} className="hidden"/></label>}
          <label className="block text-xs font-bold text-slate-600 mt-3">IMAGE ALT TEXT<input value={form.featuredImage?.alt||''} onChange={e=>change('featuredImage',{...form.featuredImage,alt:e.target.value})} placeholder="Describe the image" className="w-full border rounded-lg p-3 mt-1 text-sm font-normal"/></label>
          <label className="block text-xs font-bold text-slate-600 mt-3">CAPTION<input value={form.featuredImage?.caption||''} onChange={e=>change('featuredImage',{...form.featuredImage,caption:e.target.value})} className="w-full border rounded-lg p-3 mt-1 text-sm font-normal"/></label>
          <label className="block text-xs font-bold text-slate-600 mt-3">IMAGE CREDIT<input value={form.featuredImage?.credit||''} onChange={e=>change('featuredImage',{...form.featuredImage,credit:e.target.value})} className="w-full border rounded-lg p-3 mt-1 text-sm font-normal"/></label>
        </section>
      </aside>
    </div>
  </form>;
}
