// A square-lattice counting model, not a simulation of the energy of spin ice.
// State is a row of reversed edges. Neither particles nor charge are stored.
function squareIce(step) {
  const region = (x,y) => x >= 2 && x <= 6 && y >= 1 && y <= 3;
  const edges = [], sites = new Map();
  let inward = 0, outward = 0;
  function count([x,y], sign) {
    const key = x + ',' + y;
    if (!sites.has(key)) sites.set(key, {x,y,charge:0});
    sites.get(key).charge += sign/2;
  }
  function edge(a,b,flipped=false) {
    const enters = !region(...a) && region(...b);
    const leaves = region(...a) && !region(...b);
    if (enters) inward++;
    if (leaves) outward++;
    count(a,-1); count(b,1);
    edges.push({a,b,flipped,crosses:enters||leaves});
  }
  // The extra row and column at each end finish all four links at visible sites.
  for (let y = -1; y <= 5; y++) {
    for (let x = -1; x <= 9; x++) {
      const flipped = y === 2 && x >= 3 && x < 3+step;
      if (flipped) edge([x,y],[x+1,y],true);
      else edge([x+1,y],[x,y]);
      if (x%2) edge([x,y],[x,y+1]);
      else edge([x,y+1],[x,y]);
    }
  }
  const visible = [...sites.values()].filter(s=>s.x>=0 && s.x<=9 && s.y>=0 && s.y<=5);
  const total = visible.reduce((q,s)=>q+(region(s.x,s.y)?s.charge:0),0);
  return {edges,sites:visible,inward,outward,total};
}

if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const group = name => [...document.querySelectorAll('[data-'+name+']')];
  let step=3, view='spins', lang='en';
  const get = key => I18N[lang]['laws.'+key];
  function save(key,value) {try { localStorage.setItem('fptm-'+key,value); } catch {}}
  function read(key) {try { return localStorage.getItem('fptm-'+key); } catch {return null;}}
  function pressed(key,current) {
    group(key).forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset[key]===current)));
  }
  function render() {
    const {edges,sites,inward,outward,total}=squareIce(step);
    const pos=(x,y)=>[35+64*x,52+64*y];
    let drawing='';
    for (const {a,b,crosses,flipped} of edges) {
      if (view==='particles' || (view==='boundary' && !crosses)) continue;
      const [x,y]=pos(...a), [u,v]=pos(...b);
      const angle=Math.atan2(v-y,u-x)*180/Math.PI;
      const cls=flipped?'flipped':(crosses?'crosses':'');
      drawing+='<g class="link '+cls+'" transform="translate('+((x+u)/2)+' '+((y+v)/2)+') rotate('+angle+')"><path d="M-32 0H32" class="stem"/><path d="M8 0L-6 -6L-3 0L-6 6Z" class="tip"/></g>';
    }
    drawing+='<rect x="131" y="84" width="320" height="192" rx="17" fill="none" stroke="#a7c3ed" stroke-dasharray="2 6" stroke-width="1.6" stroke-linecap="round"/>';
    if (view !== 'boundary') {
      for (const {x,y,charge} of sites) {
        const [u,v]=pos(x,y);
        if (charge) {
          const color=charge>0?'#5eead4':'#f4c77b';
          drawing+='<g transform="translate('+u+' '+v+')" fill="'+color+'"><circle r="68" fill="url(#'+(charge>0?'pos':'neg')+')"/><circle r="23" stroke="'+color+'" stroke-opacity=".8" fill-opacity=".17"/><circle r="18.5"/><path stroke="#0a1224" stroke-width="3" d="M-8 0H8'+(charge>0?' M0 -8V8':'')+'"/></g>';
        } else if (view==='spins') {
          drawing+='<g transform="translate('+u+' '+v+')"><circle r="11" fill="url(#halo)"/><circle r="2.65" fill="#c2d9ff"/></g>';
        }
      }
    }
    $('lattice').innerHTML=drawing;
    $('inward').textContent=inward;
    $('outward').textContent=outward;
    $('total').textContent=String(total).replace('-','−');
    $('total').classList.toggle('negative',total<0);
    $('prev').disabled=step===0;
    $('next').disabled=step===5;
    $('reset').disabled=step===0;
    $('state').textContent=get(view==='boundary'?'hidden'+Number(total!==0):'state'+step);
    pressed('view',view);
  }
  function language(value) {
    lang=['uk','ru','en'].includes(value) ? value : 'en';
    document.documentElement.lang=lang;
    const strings=I18N[lang];
    group('i18n').forEach(el=>{el.innerHTML=strings[el.dataset.i18n];});
    group('i18n-aria').forEach(el=>el.setAttribute('aria-label',strings[el.dataset.i18nAria]));
    document.title=get('title')+' · '+strings['doc.title'];
    document.querySelector('meta[name="description"]').content=get('description');
    pressed('lang',lang);
    render();
  }
  function lengthMode(value) {
    const mode=value==='short'?'short':'full';
    document.body.classList.toggle('short',mode==='short');
    pressed('mode',mode);
  }
  group('lang').forEach(btn=>btn.onclick=()=>{
    language(btn.dataset.lang);
    save('lang',lang);
    const url=new URL(location.href);
    url.searchParams.set('lang',lang);
    history.replaceState(null,'',url);
  });
  group('mode').forEach(btn=>btn.onclick=()=>{
    lengthMode(btn.dataset.mode);
    save('mode',btn.dataset.mode);
  });
  group('view').forEach(btn=>btn.onclick=()=>{view=btn.dataset.view;render();});
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[data-show]');
    if (!link) return;
    view=link.dataset.show;
    if(view==='particles') step=3;
    render();
  });
  $('prev').onclick=()=>{step=Math.max(0,step-1); render();};
  $('next').onclick=()=>{step=Math.min(5,step+1); render();};
  $('reset').onclick=()=>{step=0; render();};
  const query = new URL(location.href).searchParams.get('lang');
  language(query || read('lang') || (navigator.language||'en').slice(0,2).toLowerCase());
  if (query===lang) save('lang',lang);
  lengthMode(read('mode'));
  $('ice').hidden=false;
}
