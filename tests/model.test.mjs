import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {state,pick,years,link,percent,csv} from '../web/model.mjs';
const db=JSON.parse(fs.readFileSync(new URL('../web/fires.json',import.meta.url)));
const bc=state(db,'');
test('BC 2021 matches cited vector and denominator',()=>{
 assert.deepEqual(pick(db,bc),{count:656,record:30161,coordinate:'6.2.2.1',vector:'v113539443'});
 assert.equal(pick(db,bc,1).count,2817);
 assert.equal(pick(db,bc,7).count,661);
 assert.equal(pick(db,bc,10).count,509);
 assert.equal(percent(656,2817),'23.3%');assert.equal(percent(0,0),'—');
});
test('invalid or unreported years default to a reported observation, no data stays distinct from zero',()=>{
 const sk=state(db,'#place=4&year=2021&type=3&source=41&act=x');
 assert.deepEqual(years(db,sk),[2012,2013,2014]);assert.equal(sk.y,2014);
 assert.equal(pick(db,sk,1,1,2021).count,null);
 assert.equal(pick(db,{...bc,g:10},4).count,0);
 assert.deepEqual(state(db,link(sk)),sk);
 assert.match(csv(db,sk),/"","\.\."/);
});
test('all acts and ignition categories reconcile in each reported slice',()=>{
 const ids=new Set();
 for(let g=1;g<=db.labels[0].length;g++)for(let t=1;t<=2;t++)for(const y of Object.keys(db.years)){
  const query={g,t,y},v=(s,a)=>pick(db,query,s,a).count;
  for(let i=1;i<=10;i++){
   let total=0;
   for(let j=1;j<=9;j++){
    ids.add(pick(db,query,i,j).record);
    if(j>1)total+=v(i,j);
   }
   if(v(1,1)!==null)assert.equal(v(i,1),total)
  }
  for(let a=1;a<=9;a++)if(v(1,1)!==null)assert.equal(v(1,a),Array.from({length:9},(_,i)=>v(i+2,a)).reduce((x,y)=>x+y,0));
 }
 assert.equal(ids.size,30600);
});
