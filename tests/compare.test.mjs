import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {years} from '../web/model.mjs';
import {measures,lens,opening,priorComparison,changeYear,parseComparison,comparisonLink} from '../web/compare-model.mjs';
const db=JSON.parse(fs.readFileSync(new URL('../web/fires.json',import.meta.url)));
test('Ontario 2021 residential reports, original all-acts vectors and common offset',()=>{
 const rows=measures(db,opening);
 assert.deepEqual(rows.stove,{count:1067,record:29441,vector:'v113538723',coordinate:'2.2.2.1'});
 assert.deepEqual(rows.flame,{count:1070,record:29486,vector:'v113538768',coordinate:'2.2.7.1'});
 assert.equal(rows.more,7);
 assert.equal(rows.gap,3);
 assert.equal(rows.total.count,5686);
 assert.equal(rows.unknown.count,1876);
 assert.deepEqual(lens(rows),{dots:20,offset:1050});
 assert.equal(priorComparison(db,opening),2019);
 const earlier=measures(db,{...opening,y:2019});
 assert.deepEqual([earlier.stove.count,earlier.flame.count,earlier.more],[1080,965,2]);
 assert.equal(lens(earlier),null);
});
test('a missing record, no comparison and a genuine tie remain distinct',()=>{
 assert.equal(measures(db,{g:4,t:2,y:2021}),null);
 assert.equal(changeYear(db,{g:4,t:2,y:2021}),2014);
 assert.equal(priorComparison(db,{g:4,t:2,y:2012}),undefined);
 assert.equal(parseComparison(db,'#place=2&year=2021'),null);
 const tie=measures(db,{g:7,t:2,y:2021});
 assert.equal(tie.gap,0);
 assert.equal(tie.more,0);
 assert.ok(lens(tie).offset===0);
});
test('play and answer links round trip all available slices, including small counts',()=>{
 let total=0;
 for(let g=1;g<=db.labels[0].length;g++)for(let t=1;t<=db.labels[1].length;t++){
   for(const y of years(db,{g,t})){
     const p={g,t,y},r=measures(db,p),view=lens(r);
     total++;
     assert.equal(Math.abs(r.stove.count-r.flame.count),r.gap);
     assert.ok(r.stove.count+r.flame.count+r.unknown.count<=r.total.count);
     if(view){
       assert.ok(view.dots<=20&&view.offset>=0);
       assert.equal(view.offset+view.dots,Math.max(r.stove.count,r.flame.count));
       assert.ok(Math.min(r.stove.count,r.flame.count)>=view.offset);
     }
     for(const answer of [true,false])assert.deepEqual(parseComparison(db,comparisonLink(p,answer)),{...p,answer});
   }
 }
 assert.equal(total,262);
});
test('invalid comparison links keep answers hidden and show a warning',()=>{
 for(const hash of ['#compare=answer','#compare=answer&place=4&year=2021&type=2','#compare=answer&place=2&year=2021&type=2&place=1','#compare=answer&place=2&year=2021&type=0']){
   assert.deepEqual(parseComparison(db,hash),{...opening,answer:false,invalid:true});
 }
});
