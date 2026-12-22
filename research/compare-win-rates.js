#!/usr/bin/env node
// Usage: node research/compare-win-rates.js XAUUSD_15m.csv [round_trip_cost_usd]
"use strict";
const fs = require("node:fs");
function research(csv, cost=0.50) {
 const lines=csv.trim().split(/\r?\n/), bars=lines.slice(1).map(l=>{const [t,o,h,lo,c]=l.split(",");return {t:Date.parse(t),o:+o,h:+h,l:+lo,c:+c}});
 if(bars.some((b,i)=>!Number.isFinite(b.t)||[b.o,b.h,b.l,b.c].some(p=>!Number.isFinite(p)||p<=0)||b.h<Math.max(b.o,b.c)||b.l>Math.min(b.o,b.c)||(i&&b.t<=bars[i-1].t)))throw Error("Invalid or unsorted bars");
 const four=[];for(const b of bars){const t=Math.floor(b.t/14400000)*14400000;const a=four.at(-1);if(a?.t===t){a.h=Math.max(a.h,b.h);a.l=Math.min(a.l,b.l);a.c=b.c;a.count++}else four.push({...b,t,count:1})}
 function candidates(B,kind){
   let highs=[],lows=[],gaps=[],sweeps=[],runs=[],run=null,signals=[];
   const body=b=>Math.abs(b.c-b.o), median=a=>{a=a.slice().sort((x,y)=>x-y);return (a[4]+a[5])/2};
   for(let i=0;i<B.length;i++){
     const b=B[i],p=B[i-1];
     if(i>=4){const j=i-2,x=B[j],neighbors=[B[j-2],B[j-1],B[j+1],B[j+2]];if(neighbors.every(q=>x.h>q.h))highs.push({i:j,v:x.h});if(neighbors.every(q=>x.l<q.l))lows.push({i:j,v:x.l});}
     const hi=highs.at(-1),lo=lows.at(-1),ph=highs.at(-2),pl=lows.at(-2);
     const up=hi&&ph&&lo&&pl&&hi.v>ph.v&&lo.v>pl.v,down=hi&&ph&&lo&&pl&&hi.v<ph.v&&lo.v<pl.v;
     const strong=i>=10&&body(b)>median(B.slice(i-10,i).map(body)),bull=b.c>b.o,bear=b.c<b.o;
     const swLong=lo&&b.l<lo.v&&b.c>lo.v,swShort=hi&&b.h>hi.v&&b.c<hi.v;
     if(swLong)sweeps.push({d:1,i,ext:b.l});if(swShort)sweeps.push({d:-1,i,ext:b.h});
     sweeps=sweeps.filter(s=>i-s.i<=8);
     const recent=(d,n=8)=>sweeps.filter(s=>s.d===d&&i-s.i<=n).at(-1);
     let signal=null;
     const offer=(d,e,ext,invalid=ext)=>{const s=ext-d*0.1,risk=d*(e-s);if(!signal&&risk>=0.10-1e-9&&d*(b.c-e)>=0)signal={i,d,e,s,t:e+d*2*risk,invalid};};
     if(kind==="ifvg"&&strong&&p){for(const g of gaps.slice().reverse()){if(g.used||i-g.i>20)continue;const d=-g.d,sw=recent(d);if(sw&&sw.i<=i&&((d===1&&bull&&p.c<=g.h&&b.c>g.h)||(d===-1&&bear&&p.c>=g.l&&b.c<g.l))){offer(d,(g.l+g.h)/2,sw.ext,d===1?g.l:g.h);g.used=true;break;}}}
     // Invalidate old, non-inverted gaps on the first close through the far edge.
     gaps=gaps.filter(g=>i-g.i<=20&&!g.used&&!((g.d===1&&b.c<g.l)||(g.d===-1&&b.c>g.h)));
     if(i>=12){
       const a=B[i-2],middle=B[i-1],disp=body(middle)>median(B.slice(i-11,i-1).map(body));
       let g=null;
       if(disp&&middle.c>middle.o&&a.h<b.l)g={d:1,l:a.h,h:b.l,i};
       if(disp&&middle.c<middle.o&&a.l>b.h)g={d:-1,l:b.h,h:a.l,i};
       if(g){gaps.push(g);if(kind==="fvg"){const ext=g.d===1?lo?.v:hi?.v;if(ext!==undefined)offer(g.d,(g.l+g.h)/2,ext,g.d===1?g.l:g.h);}}
     }
     if(p&&strong&&hi&&lo){
       if((kind==="mss"&&down||kind==="h4"&&up)&&bull&&p.c<=hi.v&&b.c>hi.v)offer(1,hi.v,lo.v,hi.v);
       if((kind==="mss"&&up||kind==="h4"&&down)&&bear&&p.c>=lo.v&&b.c<lo.v)offer(-1,lo.v,hi.v,lo.v);
     }
     // Store completed opposing candle runs; a close across their first open
     // within 8 bars is a CISD. Each run can fire once.
     const d=bull?1:bear?-1:0;
     if(run&&d!==run.d){runs.push(run);run=null;}
     if(d){if(!run)run={d,start:i,end:i,ref:b.o,low:b.l,high:b.h};else{run.end=i;run.low=Math.min(run.low,b.l);run.high=Math.max(run.high,b.h);}}
     runs=runs.filter(x=>i-x.end<=8&&!x.used);
     if(kind==="cisd"&&p&&d){const old=runs.filter(x=>x.d===-d&&x.end<i).at(-1);if(old&&((d===1&&p.c<=old.ref&&b.c>old.ref)||(d===-1&&p.c>=old.ref&&b.c<old.ref))){const part=B.slice(old.start,i+1);offer(d,old.ref,d===1?Math.min(...part.map(q=>q.l)):Math.max(...part.map(q=>q.h)),old.ref);old.used=true;}}
     if(kind==="ob"&&p&&strong){const sw=recent(d,3);if(sw&&sw.i<=i-1&&d===1&&bull&&p.c<p.o&&b.o<=p.c&&b.c>=p.o)offer(1,(p.l+p.h)/2,Math.min(p.l,sw.ext),p.l);
       if(sw&&sw.i<=i-1&&d===-1&&bear&&p.c>p.o&&b.o>=p.c&&b.c<=p.o)offer(-1,(p.l+p.h)/2,Math.max(p.h,sw.ext),p.h);}
     if(signal)signals.push(signal);
   }
   return signals;
 }
 function simulate(B,kind,fee){
   const map=new Map(candidates(B,kind).map(s=>[s.i,s]));let pending=null,pos=null,results=[],expired=0,unfilled=0,timeouts=0;
   const ttl=kind==="h4"?4:8,hold=kind==="h4"?12:48;
   const close=(price,why)=>{results.push({p:pos.d*(price-pos.e)-fee,r:(pos.d*(price-pos.e)-fee)/Math.abs(pos.e-pos.s),why});if(why==="timeout")timeouts++;pos=null;};
   for(let i=0;i<B.length;i++){
     const b=B[i];let entered=false;
     if(!pos&&pending){const q=pending;if(i-q.i>ttl){pending=null;expired++}
       else if(q.d*(b.o-q.s)<=0){pending=null;unfilled++}
       else if(b.l<=q.e&&b.h>=q.e||q.d*(b.o-q.e)<=0){pos={...q,entry:i};pending=null;entered=true;}
       else if(q.d*(b.c-q.invalid)<0){pending=null;unfilled++}}
     if(pos){const q=pos,stop=q.d===1?b.l<=q.s:b.h>=q.s,target=q.d===1?b.h>=q.t:b.l<=q.t;
       if(stop)close(q.d*(b.o-q.s)<0?b.o:q.s,"stop");
       else if(target&&!entered)close(q.t,"target");
       else if(i-q.entry+1>=hold)close(b.c,"timeout");}
     if(!pos&&!pending&&map.has(i))pending=map.get(i);
   }
   const n=results.length,w=results.filter(q=>q.p>1e-8).length,l=results.filter(q=>q.p<-1e-8).length;
   return {strategy:kind,signals:map.size,trades:n,wins:w,losses:l,flat:n-w-l,winRate:n?100*w/n:null,meanR:n?results.reduce((s,q)=>s+q.r,0)/n:null,targets:results.filter(q=>q.why==="target").length,stops:results.filter(q=>q.why==="stop").length,timeouts,openAtEnd:pos?1:0,pendingAtEnd:pending?1:0,expired,unfilled};
 }
 return {data:{bars:bars.length,h4:four.length,partialH4:four.filter(b=>b.count!==16).length,start:new Date(bars[0].t).toISOString(),end:new Date(bars.at(-1).t).toISOString()},cost,results:["ifvg","fvg","mss","h4","cisd","ob"].map(k=>simulate(k==="h4"?four:bars,k,cost))};
}

if (require.main === module) {
  const path = process.argv[2];
  if (!path) {
    console.error("Usage: node research/compare-win-rates.js XAUUSD_15m.csv [round_trip_cost_usd]");
    process.exit(1);
  }
  const cost = process.argv[3] === undefined ? 0.50 : Number(process.argv[3]);
  if (!Number.isFinite(cost) || cost < 0) throw new Error("Cost must be a nonnegative number");
  console.log(JSON.stringify(research(fs.readFileSync(path,"utf8"),cost),null,2));
}
module.exports = research;
