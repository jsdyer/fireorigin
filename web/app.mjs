import {comparison} from './compare.mjs';
import {pick,years,state,link,percent,csv,meaning,short} from './model.mjs';
const $=id=>document.getElementById(id), fmt=n=>n.toLocaleString('en-CA');
const make=(name,txt='',type='')=>{const e=document.createElement(name);e.textContent=txt;if(type)e.className=type;return e};
const choose=(id,labels)=>$(id).replaceChildren(...labels.map((s,i)=>new Option(s,i+1)));
const press=(e,on)=>e.setAttribute('aria-pressed',String(on));
const button=(name,onClick)=>{const e=make('button',name);e.type='button';e.onclick=onClick;return e};
function start(db){
 const [places,types,sources,acts]=db.labels;
 const placesUI=places.map((v,i)=>i?v:'Canada · contributors only');
 choose('place',placesUI);choose('kind',types);choose('act',['All circumstances',...acts.slice(1)]);
 let p=state(db,location.hash);
 const yearList=Object.keys(db.years).map(Number);
 const contributors=y=>places.filter((_,i)=>i>0&&pick(db,{...p,g:i+1},1,1,y).count!==null);
 const labels=['','','Stove','Heater','Washer','Panel','Lamp','Candle','Spread','Lightning','Unknown'];
 for(const [s,x,y]of [[6,23,43],[5,56,43],[7,84,43],[2,25,77],[4,56,77],[3,84,77],[8],[9],[10]]){
  const b=button(labels[s],()=>set({s,a:1}));b.dataset.s=s;
  if(x){b.style.left=x+'%';b.style.top=y+'%';$('house').append(b)}
  else $('other').append(b);
 }
 let previousList;
 function set(delta){
  const oldYear=p.y;p={...p,...delta};
  const available=years(db,p);
  if(!available.includes(p.y))p.y=available.reduce((best,y)=>Math.abs(y-oldYear)<Math.abs(best-oldYear)?y:best);
  render();
  showComparison(p);
 }
 function selectable(id,dimension,rows,total){
  const root=$(id);
  if(!root.children.length){
   for(const [i]of rows){
    const row=button('',()=>dimension==='s'?set({s:i,a:1}):set({a:i}));
    const label=dimension==='s'?short[i-1]:acts[i-1];
    row.append(make('span',label),make('span','','track'),make('b'));row.children[1].append(make('i'));
    row.dataset.index=i;root.append(row)
   }
  }
  for(const [i,n]of rows){
   const row=root.querySelector('[data-index="'+i+'"]');
   press(row,p[dimension]===i);row.querySelector('b').textContent=fmt(n);
   row.querySelector('i').style.width=(total?100*n/total:0)+'%';
   row.title=percent(n,total)+' of '+fmt(total);
  }
 }
 function render(write=true){
  const {g,t,s,a,y}=p;
  const place=placesUI[g-1],unit=types[t-1].toLowerCase(),which=sources[s-1],act=acts[a-1];
  const total=pick(db,p,1,1),source=pick(db,p,s,1),cell=pick(db,p);
  const list=years(db,p),n=source.count;
  if(previousList!==list.join()){
   $('year').replaceChildren(...list.map(y=>new Option(y,y)));previousList=list.join()
  }
  $('place').value=g;$('kind').value=t;$('act').value=a;$('year').value=y;
  $('coverage').textContent=(g===1?'Reporting in '+y+' · '+contributors(y).join(', ')+'. Coverage changes over time.':place+' reported '+list[0]+'–'+list.at(-1)+' in this edition.')+(t===1?' Structural fires include residential fires.':' Residential includes temporary accommodation.');
  for(const b of document.querySelectorAll('[data-s]')){
   const i=Number(b.dataset.s),val=pick(db,p,i,1).count;
   b.setAttribute('aria-label',labels[i]+' · '+sources[i-1]+' · '+fmt(val));b.title=b.getAttribute('aria-label');press(b,i===s)
  }
  $('mobile-result').textContent=short[s-1]+' · '+fmt(n)+' of '+fmt(total.count)+' ('+percent(n,total.count)+')';
  const h=make('h2',short[s-1]),number=make('p','','big');
  number.append(make('strong',fmt(n)),make('span',' of '+fmt(total.count)+' fires'),make('b',percent(n,total.count)));
  $('summary').replaceChildren(make('p',place+' · '+y+' · '+unit,'eyebrow'),h,number,make('p',meaning[s-1]));
  selectable('rank','s',sources.map((_,i)=>[i+1,pick(db,p,i+1,1).count]).slice(1),total.count);
  $('act-intro').textContent='Of the '+fmt(n)+' reports in “'+which+'”, how many mention each circumstance? Select one to follow it over time.';
  selectable('acts','a',acts.map((_,i)=>[i+1,pick(db,p,s,i+1).count]).slice(1),n);
  $('finding').textContent=(a===1?'All '+fmt(n)+' reports selected.':fmt(cell.count)+' of '+fmt(n)+' reports'+(n?' ('+percent(cell.count,n)+')':'')+'.')+(a===2?' This category also includes suspicious fires.':'');
  $('series').textContent=place+' · '+unit+' · '+(a===1?'all circumstances':act)+(g===1?' · Contributors vary by year.':'');
  $('trend-title').textContent=short[s-1]+' over time';
  const ratio=$('metric').selectedIndex===1;
  const trend=yearList.map(yr=>{
   const v=pick(db,p,s,a,yr).count,all=pick(db,p,1,1,yr).count;
   return [yr,v===null||ratio&&!all?null:ratio?v/all:v,v===null?'No data':ratio?percent(v,all):fmt(v)]
  });
  const max=Math.max(...trend.map(r=>r[1]))||1;
  for(const [i,[yr,v,value]]of trend.entries()){
   let b=$('trend').children[i];
   if(!b){
    b=button('',()=>set({y:yr}));b.append(make('span'),make('i'),make('b',yr));$('trend').append(b)
   }
   press(b,yr===y);b.disabled=v===null;b.className=v===0?'zero':'';
   b.firstChild.textContent=v===null?'—':value;b.children[1].style.height=v===null?'65%':(85*v/max)+'%';
   b.title=yr+' · '+value;b.setAttribute('aria-label',b.title);
  }
  const evidence=$('evidence');evidence.replaceChildren(make('p',y+' · '+places[g-1]+' · '+types[t-1]+'. Find these rows in 35100193.csv, counting the header as record 1.'));
  const shown=new Set();
  for(const [label,v] of [[which+' · '+act,cell],[which+' · all circumstances',source],['All sources · all circumstances',total]]){
   if(shown.has(v.record))continue;shown.add(v.record);
   const line=make('p');line.append(make('strong',label+' · '+fmt(v.count)),make('span',v.vector+' · record '+fmt(v.record)+' · coordinate '+v.coordinate));evidence.append(line);
  }
  $('export').textContent='Download '+places[g-1]+' · '+unit+' · CSV';
  const current=link(p)+($('metric').selectedIndex?'&view=share':'');
  if(write)history.replaceState(null,'',current);
  $('share').textContent='Copy explorer link'
 }
 for(const y of yearList)$('contributors').append(make('p',y+' · '+contributors(y).join(', ')));
 for(const [id,k] of [['place','g'],['year','y'],['kind','t'],['act','a']])$(id).onchange=e=>set({[k]:Number(e.target.value)});
 $('all').onclick=()=>set({s:1,a:1});
 $('metric').onchange=render;
 $('share').onclick=async()=>{
  try{const url=new URL(location.href);url.hash=link(p)+($('metric').selectedIndex?'&view=share':'');await navigator.clipboard.writeText(url.href);$('share').textContent='Link copied ✓'}
  catch{window.prompt('Copy this link',new URL(link(p)+($('metric').selectedIndex?'&view=share':''),location.href).href)}
 };
 $('export').onclick=()=>{
  const file=URL.createObjectURL(new Blob([csv(db,p)],{type:'text/csv;charset=utf-8'}));
  const a=make('a');a.href=file;a.download='fire-origin-'+p.g+'-'+p.t+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(file),2000)
 };
 const showComparison=comparison(db,(selection,write=true)=>{
  p=selection;
  $('metric').selectedIndex=0;
  render(write);
 },()=>p);
 function read(){
  const selected=showComparison();
  p=selected?{g:selected.g,t:selected.t,y:selected.y,s:1,a:1}:state(db,location.hash);
  $('metric').selectedIndex=new URLSearchParams(location.hash.slice(1)).get('view')==='share'?1:0;
  render(false);
 }
 window.addEventListener('hashchange',()=>{
  if(!location.hash||location.hash.includes('place=')||location.hash.includes('compare='))read();
 });
 read();$('loading').hidden=true;$('explorer').hidden=false
}
fetch('./fires.json').then(r=>r.json()).then(start).catch(err=>{
 $('loading').textContent='The records could not load. Try refreshing or open the source table below.';console.error(err)
});
