// Staged only. Run after the current production build and journal rename.
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(process.argv[2] || 'dist'), site='https://sweptkept.com', shop='https://sweptandkept.myshopify.com', brand='Swept & Kept';
const hero='/relaunch/assets/hero.webp';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const decode=s=>String(s??'').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&apos;|&#39;/g,"'").replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&middot;/g,'·').replace(/&ndash;/g,'–').replace(/&mdash;/g,'—');
const clean=s=>decode(String(s??'').replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
const attrs=s=>Object.fromEntries([...s.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m=>[m[1].toLowerCase(),decode(m[2]??m[3]??m[4])]));
const meta=(h,key)=>[...h.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0])).find(a=>(a.name||a.property||'').toLowerCase()===key)?.content;
const abs=s=>{try{return new URL(s,site).href}catch{return site+hero}};
const load=p=>fs.readFileSync(path.join(root,p),'utf8'), save=(p,s)=>{const dest=path.join(root,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,s)};
const org={'@type':'Organization','@id':site+'/#organization',name:brand,url:site,description:'Portuguese-inspired homewares, cleanwares and homekeeping journal.'};
function head(h,{title,description,url,image=hero,type='website',graph=[]}){
 const keys=new Set(['description','og:title','og:description','og:type','og:url','og:image','og:site_name','twitter:card','twitter:title','twitter:description','twitter:image']);
 h=h.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi,'').replace(/<meta\b[^>]*>/gi,m=>{const a=attrs(m);return keys.has((a.name||a.property||'').toLowerCase())?'':m}).replace(/<link\b[^>]*>/gi,m=>attrs(m).rel?.toLowerCase()==='canonical'?'':m).replace(/<script\b[^>]*id=["']sk-seo-schema["'][^>]*>[\s\S]*?<\/script>/gi,'');
 const m=(key,val,prop=false)=>'<meta '+(prop?'property':'name')+'="'+key+'" content="'+esc(val)+'">';
 const additions=['<title>'+esc(title)+'</title>',m('description',description),'<link rel="canonical" href="'+esc(url)+'">',...Object.entries({'og:title':title,'og:description':description,'og:type':type,'og:url':url,'og:image':abs(image),'og:site_name':brand}).map(([k,v])=>m(k,v,true)),...Object.entries({'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':abs(image)}).map(([k,v])=>m(k,v)), '<script type="application/ld+json" id="sk-seo-schema">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script>'].join('\n');
 if(!/<\/head>/i.test(h))throw Error('Missing head: '+url);return h.replace(/<\/head>/i,additions+'\n</head>');
}
const nav=h=>h.replace(/href="(?:\/#|#)journal"(?=[^>]*>\s*Letters from the Varanda)/g,'href="/journal/"').replace(/href="(?:\/#|#)journal"(?=[^>]*>\s*Back to (?:the )?Letters)/gi,'href="/journal/"').replace(/href="(?:\/#|#)about"(?=[^>]*>\s*About\s*<\/a>)/gi,'href="/about/"');
const pressNav=h=>h.replace(/<footer\b[\s\S]*?<\/footer>/gi,f=>f.includes('href="/press/"')?f:f.replace(/(<a\b[^>]*>\s*About\s*<\/a>)/i,'$1<a href="/press/">Press &amp; partnerships</a>'));
const homeTitle='Homewares, Cleaning Supplies & Homekeeping | Swept & Kept';
const homeDesc='Shop Portuguese-inspired homewares, thoughtful cleaning supplies and everyday essentials. Discover practical homekeeping at Letters from the Varanda.';
const shopTitle='Shop Homewares & Cleaning Supplies | Swept & Kept';
const shopDesc='Shop homewares, cleaning supplies, laundry care, kitchen linens and reusable storage. Thoughtfully selected essentials for a home well kept.';
let home=pressNav(nav(load('index.html'))).replace('Beautifully considered essentials for everyday living, proper cleaning and a home well kept.','Portuguese-inspired homewares, thoughtful cleaning supplies and everyday essentials for a home well kept.');
if(!home.includes('Browse all letters'))home=home.replace(/(<section\b[^>]*id="journal"[^>]*>[\s\S]*?)(<\/section>)/, '$1<div style="text-align:center;margin-top:24px"><a class="button button-outline" href="/journal/">Browse all letters</a></div>$2');
home=head(home,{title:homeTitle,description:homeDesc,url:site+'/',graph:[org,{'@type':'WebSite','@id':site+'/#website',name:brand,url:site,publisher:{'@id':org['@id']}}]});save('index.html',home);
const cats=[['Cleaning','cleaning'],['Laundry','laundry'],['Kitchen & Dining','kitchen'],['Dishwashing','dishwashing'],['Bath & Body','bath'],['Storage & Organization','storage'],['Linens & Textiles','textiles']];
let sh=pressNav(nav(load('shop/index.html'))).replace('Useful, thoughtful pieces for a home well kept.','Thoughtfully selected homewares, cleaning supplies, laundry care and kitchen essentials for a home well kept.');
if(!sh.includes('aria-label="Shopping categories"')) sh=sh.replace(/(<section class="shop-intro page-width">[\s\S]*?)(<\/section>)/,'$1<nav aria-label="Shopping categories" style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px 18px;margin:20px auto;font-size:.85rem">'+cats.map(([n,k])=>'<a style="text-decoration:underline;text-underline-offset:4px" href="/shop/#'+k+'">'+esc(n)+'</a>').join('')+'</nav>$2');
sh=head(sh,{title:shopTitle,description:shopDesc,url:site+'/shop/',graph:[org,{'@type':'CollectionPage',name:'The shop',url:site+'/shop/',description:shopDesc,mainEntity:{'@type':'ItemList',itemListElement:cats.map(([name,k],i)=>({'@type':'ListItem',position:i+1,name,url:site+'/shop/#'+k}))}}]});save('shop/index.html',sh);
const journalDir=path.join(root,'journal');
const articles=[];
for(const ent of fs.readdirSync(journalDir,{withFileTypes:true})){
 if(!ent.isDirectory())continue;const p='journal/'+ent.name+'/index.html';if(!fs.existsSync(path.join(root,p)))continue;
 let html=load(p);if(/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html))continue;
 const title=clean(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]);if(!title)throw Error('No article H1: '+p);
 const desc=meta(html,'description')||clean(html.match(/<p\b[^>]*class=["'][^"']*article-desc[^"']*["'][^>]*>([\s\S]*?)<\/p>/i)?.[1])||'Read '+title+' in Letters from the Varanda.';
 const figure=html.match(/<(?:figure|div)\b[^>]*class=["'][^"']*(?:article-hero|letter-hero)[^"']*["'][^>]*>[\s\S]*?<img\b[^>]*>/i)?.[0]||'';
 const im=attrs(figure.match(/<img\b[^>]*>/i)?.[0]||'');const image=im.src||meta(html,'og:image')||hero;
 const url=site+'/journal/'+ent.name+'/';const date=attrs(html.match(/<time\b[^>]*>/i)?.[0]||'').datetime;
 const origTitle=clean(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1])||title+' | '+brand;
 const post={'@type':'BlogPosting',headline:title,description:desc,url,mainEntityOfPage:url,image:abs(image),publisher:{'@id':org['@id']}};
 if(date&&/^\d{4}-\d{2}-\d{2}/.test(date))post.datePublished=date;
 post.author={'@id':org['@id']};
 articles.push({title,desc,image,alt:im.alt||title,url,date:date||''});html=pressNav(nav(html));save(p,head(html,{title:origTitle,description:desc,url,image,type:'article',graph:[org,post]}));
}
articles.sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title));
const archiveDesc='Letters from the Varanda: practical cleaning routines, Portuguese-inspired homekeeping and everyday rituals for a home well kept.';
const header=(home.match(/<header\b[\s\S]*?<\/header>/i)||[''])[0].replace(/href="#(?:top|about|collections)"/g,m=>m.replace('#','/#'));
const footer=(home.match(/<footer\b[\s\S]*?<\/footer>/i)||[''])[0].replace(/href="#(?:top|about|collections)"/g,m=>m.replace('#','/#'));
const collectionsStyle=home.match(/<style id="sk-collections-menu">[\s\S]*?<\/style>/)?.[0]||'';
// The founder page uses the same current header, footer and shared brand assets.
const aboutTitle='About Swept & Kept | Homewares & Cleanwares';
const aboutDesc='Discover Swept & Kept: Portuguese-inspired homewares, cleanwares and a homekeeping journal rooted in the traditions of Portugal and the Azores.';
const aboutTemplate=fs.readFileSync(new URL('./about.html',import.meta.url),'utf8');
const aboutHtml=aboutTemplate.replace('<!-- SK_HEADER -->',header).replace('<!-- SK_FOOTER -->',footer).replace('<!-- SK_COLLECTION_STYLES -->',collectionsStyle);
save('about/index.html',head(aboutHtml,{title:aboutTitle,description:aboutDesc,url:site+'/about/',image:'/relaunch/assets/heritage.webp',graph:[org,{'@type':'AboutPage',name:aboutTitle,url:site+'/about/',description:aboutDesc,about:{'@id':org['@id']}}]}));
const pressTitle='Press & Partnerships | Swept & Kept';
const pressDesc='Media inquiries and thoughtful brand partnerships with Swept & Kept, a Portuguese-inspired homewares, cleanwares and homekeeping journal.';
const pressTemplate=fs.readFileSync(new URL('./press.html',import.meta.url),'utf8');
const pressHtml=pressTemplate.replace('<!-- SK_HEADER -->',header).replace('<!-- SK_FOOTER -->',footer).replace('<!-- SK_COLLECTION_STYLES -->',collectionsStyle);
save('press/index.html',head(pressHtml,{title:pressTitle,description:pressDesc,url:site+'/press/',image:'/relaunch/assets/heritage.webp',graph:[org,{'@type':'WebPage',name:pressTitle,url:site+'/press/',description:pressDesc,about:{'@id':org['@id']}}]}));
const archive='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#F5F1E8"><link rel="stylesheet" href="/relaunch/style.css"><style>.archive-intro{text-align:center;padding:clamp(34px,4vw,54px) 0 30px}.archive-intro h1{font-size:clamp(2.75rem,6vw,5rem);line-height:1.05;margin:12px 0}.archive-intro p{max-width:640px;margin:0 auto}.archive-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;gap:44px 24px;padding:0 0 75px}.archive-card{min-width:0;display:flex;flex-direction:column;align-items:stretch;gap:0;padding-bottom:18px;border-bottom:1px solid var(--linen)}.archive-card .archive-image{display:block;width:100%;overflow:hidden}.archive-card img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;background:var(--linen)}.archive-card h2{font-size:clamp(1.75rem,2.75vw,2.45rem);line-height:1.12;margin:18px 0 10px;overflow-wrap:anywhere}.archive-card h2 a{display:inline;color:var(--atlantic)}.archive-card h2 a:hover{text-decoration:underline;text-underline-offset:4px}.archive-card p{font-size:.94rem;line-height:1.65;margin:0 0 17px}.archive-card .archive-read{align-self:flex-start;color:var(--atlantic);font-size:.77rem;letter-spacing:.09em;text-transform:uppercase;text-decoration:underline;text-underline-offset:4px;line-height:1.6}.archive-card a:focus-visible{outline-offset:3px}@media(max-width:900px){.archive-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:35px 20px}}@media(max-width:600px){.archive-grid{grid-template-columns:1fr;gap:30px;padding-bottom:50px}.archive-intro{padding-top:34px}.archive-card h2{font-size:2rem;margin-top:15px}.archive-card p{font-size:.94rem}}</style>'+collectionsStyle+'</head><body>'+header+'<main class="page-width"><section class="archive-intro"><p class="kicker">The homekeeping journal</p><h1>Letters from the <i>Varanda.</i></h1><p>Practical rituals, proper cleaning and a little beauty in the ordinary.</p></section><div class="archive-grid">'+articles.map(a=>'<article class="archive-card"><a class="archive-image" href="'+esc(a.url)+'" aria-label="'+esc('Read '+a.title)+'"><img src="'+esc(a.image)+'" alt="'+esc(a.alt)+'" loading="lazy"></a><h2><a href="'+esc(a.url)+'">'+esc(a.title)+'</a></h2><p>'+esc(a.desc)+'</p><a class="archive-read" href="'+esc(a.url)+'" aria-label="'+esc('Read '+a.title)+'">Read the letter <span aria-hidden="true">→</span></a></article>').join('')+'</div></main>'+footer+'</body></html>';
save('journal/index.html',head(archive,{title:'Letters from the Varanda | Homekeeping Journal | Swept & Kept',description:archiveDesc,url:site+'/journal/',graph:[org,{'@type':'CollectionPage',name:'Letters from the Varanda',description:archiveDesc,url:site+'/journal/',mainEntity:{'@type':'ItemList',itemListElement:articles.map((a,i)=>({'@type':'ListItem',position:i+1,url:a.url,name:a.title}))}}]}));
const old=fs.existsSync(path.join(root,'sitemap.xml'))?load('sitemap.xml'):'';
const oldPaths=[...old.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(decode(m[1]))).filter(u=>u.origin===site).map(u=>u.pathname);
// The existing Pages build overlay replaces public/_redirects with legacy rules.
 // Preserve all non-journal rules; make the approved archive reachable and restore
 // the eight explicitly approved, unchanged retired-article redirects from Git.
const retired=new Set(['/journal/a-clean-home-paws-and-all/','/journal/a-portuguese-house-smells-like/','/journal/five-portuguese-coast-room-mists/','/journal/how-to-keep-grout-white/','/journal/the-lemon-season/','/journal/the-little-art-of-dusting/','/journal/the-sunday-reset/','/journal/white-walls-blue-tiles/']);
const existingRedirects=fs.existsSync(path.join(root,'_redirects'))?load('_redirects').split(/\r?\n/):[];
const keepRedirects=existingRedirects.filter(l=>{const from=l.trim().split(/\s+/)[0];return from&&from!=='/journal/'&&from!=='/journal'&&from!=='/contact'&&from!=='/contact/'&&!retired.has(from)});
for(const p of retired){if(fs.existsSync(path.join(root,p.slice(1)+'index.html')))throw Error('Retired article unexpectedly present in build: '+p)}
save('_redirects',[...keepRedirects,'/contact /policies/contact/ 301','/contact/ /policies/contact/ 301','/journal /journal/ 301',...Array.from(retired,p=>p+' / 302')].join('\n')+'\n');
const routes=[...new Set(['/','/shop/','/journal/','/about/','/press/',...oldPaths,...articles.map(a=>new URL(a.url).pathname)])].filter(p=>!retired.has(p));
const paths=routes.filter(p=>{const f=path.join(root,p.replace(/^\//,'')+'index.html');if(!fs.existsSync(f)){if(!process.argv.includes('--fixture'))throw Error('Existing sitemap route absent from build; stop deployment: '+p);console.warn('Fixture omits route:',p);return false}const html=fs.readFileSync(f,'utf8');return ![...html.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0])).some(a=>a.name?.toLowerCase()==='robots'&&/noindex/i.test(a.content||''))});
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(p=>'  <url><loc>'+esc(site+p)+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('SEO postbuild: '+articles.length+' journal articles, '+paths.length+' sitemap URLs');

// Apply the same last-loaded typography system to all static and Astro routes,
// after page-specific layout CSS and after article archive generation.
function applyTypography(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const loc=path.join(dir,entry.name);
  if(entry.isDirectory()){applyTypography(loc);continue;}
  if(!entry.name.endsWith('.html'))continue;
  const before=fs.readFileSync(loc,'utf8');
  if(!/<\/head>/i.test(before))continue;
  const after=before.replace(/desk@sweptkept\.com/gi,'hello@sweptkept.com').replace(/<link\b[^>]*href=["']\/relaunch\/typography\.css(?:\?[^"']*)?["'][^>]*>/gi,'').replace(/<\/head>/i,'<link rel="stylesheet" href="/relaunch/typography.css?v=free-20261227">\n</head>');
  if(after!==before)fs.writeFileSync(loc,after);
 }
}
applyTypography(root);

// Normalize the shared editorial header after all relaunch and Astro output is assembled.
// Collection and category links remain in their original shop/home sections and footer.
function applyMainNavigation(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const loc=path.join(dir,entry.name);
  if(entry.isDirectory()){applyMainNavigation(loc);continue;}
  if(!entry.name.endsWith('.html'))continue;
  const before=fs.readFileSync(loc,'utf8');
  const route='/'+path.relative(root,loc).replace(/\\/g,'/').replace(/index\.html$/,'');
  const items=[['/shop/','Shop','nav-shop'],['/journal/','Letters from the Varanda',''],['/about/','About','']];
  const links=items.map(([href,label,cls])=>'<a href="'+href+'"'+(cls?' class="'+cls+'"':'')+((route===href||(href==='/journal/'&&route.startsWith(href)))?' aria-current="page"':'')+'>'+label+'</a>').join('');
  let changed=false;
  let after=before.replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi,h=>{
   if(!/<nav\b[^>]*aria-label=["']Main navigation["']/i.test(h)&&!/<header\b[^>]*class=["'][^"']*site-header/i.test(h))return h;
   return h.replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/i,()=>{changed=true;return '<nav class="sk-main-nav" aria-label="Main navigation">'+links+'</nav>'});
  });
  if(!changed)continue;
  after=after.replace(/<style id="sk-mobile-main-nav">[\s\S]*?<\/style>/g,'').replace(/<\/head>/i,"<style id=\"sk-mobile-main-nav\">@media(max-width:760px){\nheader .header-inner{gap:8px;padding-top:20px;padding-bottom:8px}\nheader nav.sk-main-nav,.site-header nav.sk-main-nav{display:grid;grid-template-columns:minmax(44px,1fr) minmax(0,2.5fr) minmax(44px,1fr);width:100%;max-width:448px;gap:clamp(4px,2vw,16px);align-items:center;justify-content:normal;margin-inline:auto}\nheader nav.sk-main-nav>a,.site-header nav.sk-main-nav>a{display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 2px;font-size:clamp(11px,2.8vw,12px);letter-spacing:.045em;line-height:1.3;text-align:center;white-space:normal;overflow-wrap:anywhere}\nheader nav.sk-main-nav>a:after{bottom:3px}\n}\nheader nav.sk-main-nav>a[aria-current=\"page\"]{color:var(--atlantic,var(--sea-deep,#233c50));text-decoration:underline;text-underline-offset:5px}</style>\n</head>");
  fs.writeFileSync(loc,after);
 }
}
applyMainNavigation(root);

 // Correct only legacy customer-care identity copy after the Pages overlay.
function correctCustomerCareIdentity(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const loc=path.join(dir,entry.name);
  if(entry.isDirectory()){correctCustomerCareIdentity(loc);continue;}
  if(!entry.name.endsWith('.html'))continue;
  const route=path.relative(root,loc).split(path.sep).join('/');
  if(!route.startsWith('policies/'))continue;
  const before=fs.readFileSync(loc,'utf8');
  const after=before
   .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi,footer=>footer.replace(/swept today, kept all week\./gi,'The art of keeping home.'))
   .replace(/<strong>Swept (?:&amp;|&) Kept (?:–|—|&ndash;|&mdash;|-) Cleanwares<\/strong>/g,'<strong>Swept &amp; Kept</strong>');
  if(after!==before)fs.writeFileSync(loc,after);
 }
}
correctCustomerCareIdentity(root);
