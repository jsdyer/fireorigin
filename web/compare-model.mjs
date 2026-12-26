import {years,pick} from './model.mjs';

// Change the opening comparison using Statistics Canada's geography and type codes.
export const opening={g:2,t:2,y:2021};

export function measures(db,p) {
  if(!years(db,p).includes(p.y))return null;
  const [stove,flame,unknown,total]=[2,7,10,1].map(s=>pick(db,p,s,1));
  if([stove,flame,unknown,total].some(r=>!Number.isInteger(r.count)))return null;
  const diff=flame.count-stove.count;
  return {stove,flame,unknown,total,gap:Math.abs(diff),more:diff>0?7:diff<0?2:0};
}
export function comparisonLink({g,t,y},answer=false) {
  return '#compare='+(answer?'answer':'play')+'&place='+g+'&year='+y+'&type='+t;
}
export function parseComparison(db,hash) {
  if(!hash)return {...opening,answer:false};
  const q=new URLSearchParams(hash.slice(1));
  if(!q.has('compare'))return null;
  const [g,t,y]=['place','type','year'].map(k=>Number(q.get(k)));
  if(['place','type','year','compare'].some(k=>q.getAll(k).length!==1)
    || !['play','answer'].includes(q.get('compare'))
    || !Number.isInteger(g)||g<1||g>db.labels[0].length
    || !Number.isInteger(t)||t<1||t>db.labels[1].length
    || !measures(db,{g,t,y}))return {...opening,answer:false,invalid:true};
  return {g,t,y,answer:q.get('compare')==='answer'};
}
export function changeYear(db,{g,t,y}) {
  const list=years(db,{g,t});
  return list.includes(y)?y:list.at(-1);
}
export function priorComparison(db,p) {
  const more=measures(db,p).more;
  const list=years(db,p).filter(y=>y<p.y).reverse();
  return list.find(y=>measures(db,{...p,y}).more!==more)??list[0];
}
export function lens(rows) {
  const top=Math.max(rows.stove.count,rows.flame.count);
  // Each dot counts one report after a common, explicitly labelled offset.
  const dots=Math.min(20,top);
  return rows.gap<dots?{dots,offset:top-dots}:null;
}
