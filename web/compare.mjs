import {pick,years,percent} from './model.mjs';
import {parseComparison,measures,changeYear,priorComparison,lens,comparisonLink} from './compare-model.mjs';

const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('en-CA');
const display=n=>fmt(n)+(n===1?' report':' reports');
const setText=(id,t)=>{$(id).textContent=t};
const options=(id,values)=>$(id).replaceChildren(...values.map(([text,value])=>new Option(text,value)));
const labels={2:'Cooking equipment',7:'Smoking materials and open flames'};
export function comparison(db,explore,current) {
  const places=db.labels[0].map((label,i)=>i?label:'Canada · contributors only');
  const types=db.labels[1].map(label=>label.split(' ')[0]);
  options('fire-place',places.map((label,i)=>[label,i+1]));
  options('fire-type',types.map((label,i)=>[label,i+1]));
  const focus=()=>{
    $('fire-verdict').focus({preventScroll:true});
    $('duet').scrollIntoView({block:'nearest'});
  };
  let p,rows,zoomed,previous;
  function plot() {
    const span=lens(rows);
    const zoom=zoomed&&span;
    const max=Math.max(rows.stove.count,rows.flame.count);
    const bars=$('fire-plot').querySelectorAll('.fire-series span');
    [rows.stove,rows.flame].forEach(({count},i)=>{
      const bar=bars[i];
      bar.classList.toggle('dotted',!!zoom);
      bar.setAttribute('aria-hidden','true');
      bar.replaceChildren();
      if(zoom){
        for(let j=0;j<span.dots;j++) {
          const dot=document.createElement('i');
          if(span.offset+j>=count)dot.classList.add('empty');
          bar.append(dot);
        }
      }else{
        const fill=document.createElement('i');
        fill.style.width=(max?count*100/max:0)+'%';
        bar.append(fill);
      }
    });
    $('fire-zoom').hidden=!span||!span.offset;
    setText('fire-zoom',zoom?'See full bars':'Zoom in on the gap');
    setText('fire-scale',zoom?(span.offset?'After '+fmt(span.offset)+' in each group, each filled dot adds one report.':'Each filled dot is one report.'):'Both bars start at zero. The scale ends at '+display(max)+'.');
  }
  function sourceRows() {
    $('fire-rows').replaceChildren();
    for(const s of [2,7,10,1]){
      const r=pick(db,p,s,1);
      const line=document.createElement('p');
      const term=document.createElement('b');
      term.textContent=db.labels[2][s-1]+' · '+fmt(r.count);
      line.append(term,document.createElement('br'),r.vector+' · record '+fmt(r.record)+' · coordinate '+r.coordinate);
      $('fire-rows').append(line);
    }
  }
  function paint(chosen) {
    const {g,y,t,answer,invalid}=p;
    const {stove,flame,gap,more,total,unknown}=rows;
    $('fire-place').value=g;
    $('fire-type').value=t;
    options('fire-year',years(db,p).reverse().map(v=>[v,v]));
    $('fire-year').value=y;
    $('duet').classList.toggle('answered',answer);
    $('fire-plot').hidden=$('fire-check').hidden=$('fire-context').hidden=$('fire-again').hidden=!answer;
    $('fire-check').open=false;
    $('fire-issue').hidden=!invalid;
    setText('fire-issue',invalid?'That comparison is unavailable. Try this opening question.':'');
    $('pick-even').hidden=answer;
    $('fire-prev').hidden=previous===undefined;
    setText('fire-prev',previous?'Try '+previous:'');
    setText('fire-copy','Copy link');
    $('fire-edition').classList.toggle('long-label',places[g-1].length>8);
    setText('fire-edition',places[g-1]+' · '+y+' · '+types[t-1]+' fires');
    for(const [id,index,count] of [['pick-stove',2,stove.count],['pick-flame',7,flame.count]]) {
      const b=$(id);
      b.classList.toggle('higher',answer&&more===index);
      b.querySelector('strong').textContent=answer?fmt(count):'Choose';
      b.setAttribute('aria-label',answer?'Explore '+labels[index]+', '+display(count):'Choose '+labels[index]);
    }
    if(!answer){
      setText('fire-verdict','Which group appears in more fire reports?');
      setText('fire-details','Pick a picture or choose a tie. The stove stands for all cooking equipment. The candle represents a group that also includes cigarettes, matches and welding equipment.');
      return;
    }
    const reply=chosen===undefined?'':chosen===more?'You got it. ':'You chose '+(chosen?labels[chosen].toLowerCase():'a tie')+'. ';
    setText('fire-verdict',gap?display(gap)+' apart':'An exact tie');
    const finding=more?labels[more]+' appeared more often.':'Both groups had '+display(stove.count)+'.';
    setText('fire-details',reply+finding+' The candle stands for a broad group including cigarettes, matches and welding equipment.');
    const scope=g===1?' Contributors vary by year.':'';
    setText('fire-context','Of '+fmt(total.count)+' total reports, '+fmt(unknown.count)+' ('+percent(unknown.count,total.count)+') had an unknown ignition source. These counts can’t predict household risk.'+scope);
    plot();
    sourceRows();
  }
  function load(selection,write,move,chosen){
    p=selection;
    rows=measures(db,p);
    previous=priorComparison(db,p);
    zoomed=true;
    $('duet').hidden=false;
    paint(chosen);
    if(write) {
      history.replaceState(null,'',comparisonLink(p,p.answer));
      explore({g:p.g,y:p.y,t:p.t,a:1,s:1},false);
    }
    if(move)focus();
  }
  function change(update,move=false){
    const {g,t,y}={...p,...update};
    load({g,t,y:changeYear(db,{g,t,y}),answer:false},true,move);
  }
  function open(source){
    explore({g:p.g,y:p.y,t:p.t,a:1,s:source});
    $('browse-title').focus({preventScroll:true});
    $('browse').scrollIntoView({block:'start'});
  }
  function select(source){
    if(p.answer)open(source);
    else load({...p,invalid:false,answer:true},true,true,source);
  }
  $('pick-stove').onclick=()=>select(2);
  $('pick-flame').onclick=()=>select(7);
  $('pick-even').onclick=()=>select(0);
  $('fire-zoom').onclick=()=>{zoomed=!zoomed;plot()};
  $('fire-open').onclick=()=>open(1);
  $('fire-prev').onclick=()=>change({y:previous},true);
  $('fire-again').onclick=()=>change({},true);
  $('fire-more').onclick=()=>{
    const placesWithYear=places.map((_,i)=>i+1).filter(g=>g!==p.g&&years(db,{...p,g}).includes(p.y));
    if(placesWithYear.length) {
      const next=placesWithYear[Math.floor(Math.random()*placesWithYear.length)];
      change({g:next},true);
    }
  };
  $('fire-launch').onclick=()=>{
    const {g,t,y}=current();
    load({g,t,y,answer:false},true,true);
    $('duet').scrollIntoView({block:'start'});
  };
  for(const [id,key] of [['fire-place','g'],['fire-type','t'],['fire-year','y']]){
    $(id).onchange=e=>change({[key]:Number(e.target.value)});
  }
  $('fire-copy').onclick=async()=>{
    const url=new URL(comparisonLink(p,p.answer),location.href).href;
    try{await navigator.clipboard.writeText(url);setText('fire-copy','Copied!')}
    catch{window.prompt('Copy this link',url)}
  };
  return update=>{
    // Keep a visible comparison in step with the house. Direct house links
    // should always open on the controls without a game inserted above.
    if(update){
      if($('duet').hidden)return;
      const {g,t,y}=update;
      if(p.g!==g||p.t!==t||p.y!==y)load({g,t,y,answer:false},false,false);
      return;
    }
    const selected=parseComparison(db,location.hash);
    $('duet').hidden=!selected;
    if(selected)load(selected,false,false);
    return selected;
  };
}
