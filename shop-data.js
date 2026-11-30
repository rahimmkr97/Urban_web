/* Urban Drip — shared data: starting models + Firestore/Auth helpers (no SDK, plain REST). */
window.UD = (() => {
  const C = window.UD_CONFIG;
  const IMG = 'https://urban-drip.up.railway.app/media/products/';
  // The 8 models from the old site. Used when Firebase is not set up, and by "Importer" in the admin.
  const SEED = [
    {id:12,cat:'femme',n:'Nike V2K Run — White / Light Blue',b:'Nike',p:10800,img:'IMG_0940.jpeg',g:'gallery/IMG_0940.jpeg',c:['#eef0f3','#7fb3e0'],sz:[[37,23.5],[38,24],[39,24.5],[40,25]],d:'Sneaker rétro inspirée des runnings des années 2000 : silhouette marquée, superpositions texturées et accents bleu clair. Pour tous les jours.'},
    {id:10,cat:'femme',n:'Nike P6000 — Platinum Violet',b:'Nike',p:11500,img:'IMG_0936.jpeg',g:'gallery/IMG_0936.jpeg',c:['#e4e2ea','#8a6fc4'],sz:[[37,23.3],[38,23.7],[39,24.5],[40,25]],d:'Running rétro 2000s au design dynamique, empiècements métallisés et touches violettes.'},
    {id:8,cat:'homme',n:'Air Jordan 3 — Black Phantom',b:'Jordan',p:12500,img:'IMG_0932.jpeg',g:'gallery/IMG_0932.jpeg',c:['#1d1d1d','#f2f2f2'],sz:[[40,24.5],[41,25.4],[42,25.8],[43,26.7],[44,27.1]],d:"Air Jordan 3 Retro coloris noir et blanc « Phantom », texture elephant print. L'héritage Jordan, version streetwear."},
    {id:7,cat:'mixte',n:'Adidas Handball Spezial — Night Indigo / Cream',b:'Adidas',p:10800,img:'Navy_Adidas_Handball_Spezial_Sneakers_1.png',g:'gallery/Navy_Adidas_Handball_Spezial_Sneakers_1.png',c:['#27325a','#efe6cf'],sz:[[37,22.9],[38,23.3],[39,24.2],[40,24.6],[41,25.5]],d:'Daim bleu nuit, trois bandes crème et semelle gris foncé. Parfaite avec un jean, un jogging ou un pantalon casual.'},
    {id:6,cat:'mixte',n:'Salomon XT-6 Gore-Tex — Safari',b:'Salomon',p:14500,img:'IMG_0929.jpeg',g:'gallery/IMG_0929.jpeg',c:['#b9a77f','#3f3b2c'],sz:[[38,23],[39,24],[40,24.5],[41,25.5],[42,26]],d:"Sneaker technique outdoor avec membrane GORE-TEX contre l'humidité et silhouette affirmée."},
    {id:5,cat:'mixte',n:'Salomon XT-6 — Brown / Olive',b:'Salomon',p:14500,img:'IMG_0925.jpeg',g:'gallery/IMG_0926.jpeg',c:['#6b5039','#7d8560'],sz:[[38,23],[40,24.5],[41,25.5],[42,26]],d:'Design technique et style urbain : silhouette multicouche, laçage rapide Quicklace et semelle crantée. Coloris brun et olive.'},
    {id:4,cat:'femme',n:'Adidas Spezial — Earth Strata',b:'Adidas',p:10800,img:'IMG_0923.jpeg',g:'gallery/IMG_0923.jpeg',c:['#8a6a52','#e7d9c4'],sz:[[37,22.9],[38,23.3],[39,24.2],[40,24.6]],d:'Handball Spezial coloris « Earth Strata ». Édition limitée, collection femme.',tag:'Édition limitée'},
    {id:3,cat:'mixte',n:'Salomon XT-6 — Cozy',b:'Salomon',p:16800,img:'IMG_0927.jpeg',g:'gallery/photo_2026-09-11_17-07-55.jpg',c:['#d9d2c5','#5a5246'],sz:[[38,23],[41,25.5],[42,26]],d:'Le design outdoor reconnaissable de la XT-6 avec un look streetwear moderne. Alliez confort et style.',tag:'Édition limitée'},
  ];
  // Shop format: {id,g:'homme'|'femme'|'mixte',n,b,p,op,tag,d,c:[c1,c2],sz:[{s,cm,q}],th,hv,active,created} — q = stock (-1 = not tracked)
  const fromSeed = s => ({id:'m'+s.id,g:s.cat||'mixte',n:s.n,b:s.b,p:s.p,op:0,tag:s.tag||'',d:s.d,c:s.c,
    sz:s.sz.map(([x,cm])=>({s:x,cm,q:-1})),th:IMG+s.img,hv:s.g!=='gallery/'+s.img?IMG+s.g:'',
    imgs:[...new Set([IMG+s.img,IMG+s.g])],active:true,created:'2026-01-'+String(s.id).padStart(2,'0')});

  /* ---- Firestore REST ---- */
  const enc = v => v==null?{nullValue:null}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):Array.isArray(v)?{arrayValue:{values:v.map(enc)}}:typeof v==='object'?{mapValue:{fields:fields(v)}}:{stringValue:String(v)};
  const fields = o => Object.fromEntries(Object.entries(o).filter(([,x])=>x!==undefined).map(([k,x])=>[k,enc(x)]));
  const dec = v => 'stringValue' in v?v.stringValue:'integerValue' in v?+v.integerValue:'doubleValue' in v?v.doubleValue:'booleanValue' in v?v.booleanValue:'timestampValue' in v?v.timestampValue:'arrayValue' in v?(v.arrayValue.values||[]).map(dec):'mapValue' in v?decF(v.mapValue.fields||{}):null;
  const decF = f => Object.fromEntries(Object.entries(f).map(([k,x])=>[k,dec(x)]));
  const on = () => !!(C.firebase.projectId && C.firebase.apiKey);
  const base = () => `https://firestore.googleapis.com/v1/projects/${C.firebase.projectId}/databases/(default)/documents`;
  async function req(path, opt={}, token) {
    const h = {'Content-Type':'application/json'}; if (token) h.Authorization = 'Bearer '+token;
    const r = await fetch(base()+path+(path.includes('?')?'&':'?')+'key='+C.firebase.apiKey, {...opt, headers:h});
    if (!r.ok) { const j = await r.json().catch(()=>({})); throw new Error(j.error?.message || ('Erreur '+r.status)); }
    return r.status===204 ? null : r.json();
  }
  const out = d => ({id:d.name.split('/').pop(), ...decF(d.fields||{})});
  async function list(col, token) {
    let all=[], pt='';
    do { const j = await req(`/${col}?pageSize=300${pt?'&pageToken='+pt:''}`, {}, token); all = all.concat((j.documents||[]).map(out)); pt = j.nextPageToken||''; } while (pt);
    return all;
  }
  const get = (col,id,token) => req(`/${col}/${id}`,{},token).then(out);
  const put = (col,id,data,token) => req(`/${col}/${id}`,{method:'PATCH',body:JSON.stringify({fields:fields(data)})},token).then(out);
  const del = (col,id,token) => req(`/${col}/${id}`,{method:'DELETE'},token);
  const add = (col,data,token) => req(`/${col}`,{method:'POST',body:JSON.stringify({fields:fields(data)})},token).then(out);

  /* ---- Firebase Auth (email + password) ---- */
  async function signIn(email, password) {
    const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+C.firebase.apiKey,
      {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});
    const j = await r.json(); if (!r.ok) throw new Error(j.error?.message||'LOGIN_FAILED');
    return {token:j.idToken, refresh:j.refreshToken, exp:Date.now()+(+j.expiresIn-60)*1000, email:j.email};
  }
  async function refresh(s) {
    const r = await fetch('https://securetoken.googleapis.com/v1/token?key='+C.firebase.apiKey,
      {method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(s.refresh)});
    const j = await r.json(); if (!r.ok) throw new Error('SESSION_EXPIRED');
    return {...s, token:j.id_token, refresh:j.refresh_token, exp:Date.now()+(+j.expires_in-60)*1000};
  }
  const W = ['Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra','Béchar','Blida','Bouira','Tamanrasset','Tébessa','Tlemcen','Tiaret','Tizi Ouzou','Alger','Djelfa','Jijel','Sétif','Saïda','Skikda','Sidi Bel Abbès','Annaba','Guelma','Constantine','Médéa','Mostaganem',"M'Sila",'Mascara','Ouargla','Oran','El Bayadh','Illizi','Bordj Bou Arréridj','Boumerdès','El Tarf','Tindouf','Tissemsilt','El Oued','Khenchela','Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma','Aïn Témouchent','Ghardaïa','Relizane','Timimoun','Bordj Badji Mokhtar','Ouled Djellal','Béni Abbès','In Salah','In Guezzam','Touggourt','Djanet',"El M'Ghair",'El Meniaa'];
  /* ---- Brands ---- {id,name,img,color,order} */
  const PALETTE = ['#eef2dc','#e30613','#1c1c1c','#f6d9de','#2e2e2e','#dfe8f2'];
  const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const ink = hex => { const n=parseInt(String(hex||'#fff').slice(1),16), r=n>>16&255, g=n>>8&255, b=n&255; return (r*299+g*587+b*114)/1000 > 150 ? '#111111' : '#ffffff'; };
  // Brands built from the products, for when none were added in the admin yet.
  const brandsFrom = P => [...new Set(P.map(p=>p.b))].map((name,i)=>({id:'b-'+slug(name),name,img:(P.find(p=>p.b===name)||{}).th||'',color:PALETTE[i%PALETTE.length],order:i+1}));
  // Banner tags: image fraction (fx,fy) -> pixel position inside a box shown with object-fit:cover, and back.
  const cover = (cw,ch,iw,ih) => { const k=Math.max(cw/iw,ch/ih); return {k, ox:(iw*k-cw)/2, oy:(ih*k-ch)/2}; };
  const toBox = (cw,ch,iw,ih,fx,fy) => { const c=cover(cw,ch,iw,ih); return [fx*iw*c.k-c.ox, fy*ih*c.k-c.oy]; };
  const toImg = (cw,ch,iw,ih,px,py) => { const c=cover(cw,ch,iw,ih); return [(px+c.ox)/(iw*c.k), (py+c.oy)/(ih*c.k)]; };
  // Default banner shipped with the site (shown until the admin adds banners).
  const BANNER = {id:'trending',d:'banner-trending.jpg',m:'banner-trending-m.jpg',layout:'gauche',brand:true,eyebrow:'Sneaker shop',title:'Trending Sneakers',text:'Iconic silhouettes. Modern style.',btn:'Shop Now',link:'#tous',
    spots:[{x:.395,y:.80,label:'Nike V2K Runner',link:'#produit-m12',side:'l'},{x:.80,y:.735,label:'New Balance V5 Runner Burgundy',link:'',side:'r'}],order:1,active:true};
  /* ---- Stock from the Urban Drip app: public/stock in the app's Firebase project ---- */
  const ns = s => { const n=parseFloat(String(s).replace(',','.')); return isNaN(n)?String(s).trim().toLowerCase():String(n); };
  async function appStock() {
    const A=C.stockApp; if(!A||!A.projectId) return null;
    const r=await fetch(`https://firestore.googleapis.com/v1/projects/${A.projectId}/databases/(default)/documents/public/stock?key=${A.apiKey}`);
    if(!r.ok) return null; const d=out(await r.json()); return d&&Array.isArray(d.models)?d:null;
  }
  // Replace a linked product's sizes with the app's sizes (sold out = q 0), keeping the foot lengths typed in the admin.
  function applyAppStock(P, st) {
    if(!st) return; const M=new Map(st.models.map(m=>[String(m.id),m]));
    P.forEach(p=>{ if(!p.appModel) return; const m=M.get(String(p.appModel)); if(!m) return;
      const cm=new Map((p.sz||[]).map(z=>[ns(z.s),z.cm]));
      const keys=Object.keys(m.sizes||{}).sort((a,b)=>(parseFloat(a)||0)-(parseFloat(b)||0)||a.localeCompare(b));
      p.sz=keys.map(k=>({s:k,cm:cm.get(ns(k))??'',q:m.sizes[k]===true?-1:0})); p.linked=true; });
  }
  return {C, W, SEED, appStock, applyAppStock, ns, toBox, toImg, BANNER, fromSeed, PALETTE, slug, ink, brandsFrom, on, list, get, put, del, add, signIn, refresh};
})();
