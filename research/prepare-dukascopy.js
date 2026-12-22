#!/usr/bin/env node
// Aggregate the pinned Dukascopy-derived archive M1 BID files to M15.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const from = Date.parse("2026-03-26T02:30:00Z");
const to = Date.parse("2026-09-25T20:45:00Z");
function aggregate(csv,month){const a=[];let last=-1,raw=0,flatMinutes=0,skipped=0;const rows=csv.trim().split(/\r?\n/);if(rows[0]!=="timestamp,open,high,low,close")throw Error("unexpected header");for(const l of rows.slice(1)){const [t,o,h,lo,c]=l.split(",").map(Number);if(!Number.isSafeInteger(t)||t%60000||t<=last||![o,h,lo,c].every(p=>Number.isFinite(p)&&p>0)||h<Math.max(o,c)||lo>Math.min(o,c)||h<lo)throw Error("invalid row "+l);last=t;if(t<from||t>=to)continue;raw++;if(o===h&&h===lo&&lo===c)flatMinutes++;const floor=Math.floor(t/900000)*900000,p=a.at(-1);if(p?.t===floor){p.h=Math.max(p.h,h);p.l=Math.min(p.l,lo);p.c=c;p.n++}else a.push({t:floor,o,h,l:lo,c,n:1});}const keep=a.filter(x=>x.h>x.l);return {month,raw,flatMinutes,buckets:a.length,removed:a.length-keep.length,partial:keep.filter(x=>x.n<15).length,keep}}

const input=process.argv[2];
const output=process.argv[3];
if(!input||!output){
 console.error("Usage: node research/prepare-dukascopy.js <directory-of-M1-files> <output.csv>");
 process.exit(1);
}
const months=["03","04","05","06","07","08","09"];
const results=months.map(m=>aggregate(fs.readFileSync(path.join(input,`xauusd_bid_m1_2026_${m}.csv`),"utf8"),m));
const bars=results.flatMap(m=>m.keep);
if(bars.some((b,i)=>i&&b.t<=bars[i-1].t))throw Error("Duplicate or unsorted aggregate bars");
const rows=["datetime,open,high,low,close",...bars.map(x=>`${new Date(x.t).toISOString()},${x.o},${x.h},${x.l},${x.c}`)];
fs.writeFileSync(output,rows.join("\n")+"\n");
console.error(JSON.stringify(results.map(({keep,...m})=>m),null,2));
