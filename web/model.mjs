// Dimension codes match the four parts of the COORDINATE column in 35100193.csv.
export const short=['All sources','Cooking equipment','Heating equipment','Household appliances','Electrical distribution','Other electrical','Smoking materials & flames','Spread from another fire','Lightning','Unknown source'];
export const meaning=[
 'All sources include records with unknown ignition. Choose one to see the circumstances recorded alongside it.',
 'Stoves and ovens belong here, along with barbecues, deep fryers, kettles, toasters and other cooking devices.',
 'This group covers furnaces, fireplaces, chimneys, space heaters and water heaters.',
 'Examples include washing machines, dryers, refrigerators, electric blankets and air conditioners.',
 'Examples include wiring, power bars, fuses, batteries, transformers and circuit breakers.',
 'This includes power tools, lamps, computers and other electrical devices outside the main appliance and distribution groups.',
 'This broad group includes cigarettes, matches, candles, lighters and welding equipment. The count cannot tell us how many involved smoking.',
 'Statistics Canada calls this exposure. A fire that began elsewhere spread to the structure in the report.',
 'Footnote 14 defines this code as lightning. These fires are counted separately from fires with an unknown ignition source.',
 'The source was undetermined or unreported. Keeping it in the denominator shows how much of the picture is missing.'
];
export function lookup(db,g,t,s,a,y){
 const idx=(((g-1)*db.labels[1].length+t-1)*db.labels[2].length+s-1)*db.labels[3].length+a-1;
 const [count,record]=db.years[y][idx];
 return {count,record,vector:db.vectors[idx],coordinate:[g,t,s,a].join('.')};
}
export const pick=(db,p,s=p.s,a=p.a,y=p.y)=>lookup(db,p.g,p.t,s,a,y);
export const percent=(n,d)=>d? (100*n/d).toFixed(1)+'%':'—';
export const years=(db,p)=>Object.keys(db.years).map(Number).filter(y=>pick(db,p,1,1,y).count!==null);
export function state(db,hash){
 const q=new URLSearchParams(hash.slice(1));
 const [g,t,s,a]=['place','type','source','act'].map((k,i)=>{
  const n=Number(q.get(k));return Number.isInteger(n)&&n>0&&n<=db.labels[i].length?n:[6,2,2,1][i];
 });
 const list=years(db,{g,t}),n=Number(q.get('year'));
 return {g,t,s,a,y:list.includes(n)?n:list.at(-1)};
}
export function link({g,t,s,a,y}){return '#place='+g+'&year='+y+'&type='+t+'&source='+s+'&act='+a}
export function csv(db,p){
 const rows=[['Year',...['Geography','Type of fire incident','Source of ignition','Act or omission'],'Fires','Status','Vector','Coordinate','35100193.csv record']];
 for(const y of Object.keys(db.years)){
  for(let s=1;s<=db.labels[2].length;s++)for(let a=1;a<=db.labels[3].length;a++){
   const v=pick(db,p,s,a,y);rows.push([y,...[p.g,p.t,s,a].map((x,i)=>db.labels[i][x-1]),v.count??'',v.count===null?'..':'',v.vector,v.coordinate,v.record]);
  }
 }
 return rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
