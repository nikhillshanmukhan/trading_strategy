#!/usr/bin/env node
// Convert the user-supplied semicolon-delimited XAU 15-minute CSV to backtester format.
"use strict";
const fs=require("node:fs"),crypto=require("node:crypto");
const input=process.argv[2],output=process.argv[3],start=process.argv[4]||null;
if(!input||!output){console.error("Usage: node research/prepare-user-dataset.js <XAU_15m_data.csv> <output.csv> [YYYY-MM-DD start date]");process.exit(1);}
const raw=fs.readFileSync(input);
const lines=raw.toString("utf8").replace(/^\uFEFF/,"").trim().split(/\r?\n/);
if(lines[0]!=="Date;Open;High;Low;Close;Volume")throw Error("Unexpected CSV header");
const out=["datetime,open,high,low,close"];let last=-Infinity,flat=0,selected=0;
for(const [i,line] of lines.slice(1).entries()){
 const f=line.split(";"), m=/^(\d{4})\.(\d{2})\.(\d{2}) (\d{2}):(\d{2})$/.exec(f[0]);
 if(f.length!==6||!m)throw Error("Invalid row "+(i+2));
 const [year,month,day,hour,minute]=m.slice(1).map(Number);
 const t=Date.UTC(year,month-1,day,hour,minute),iso=new Date(t).toISOString();
 const expected=f[0].replaceAll(".","-").replace(" ","T")+":00.000Z";
 if(iso!==expected||t<=last||minute%15)throw Error("Invalid/non-increasing timestamp at row "+(i+2));
 last=t;
 const [o,h,l,c,v]=f.slice(1).map(Number);
 if(![o,h,l,c].every(x=>Number.isFinite(x)&&x>0)||h<Math.max(o,c)||l>Math.min(o,c)||h<l||!Number.isFinite(v)||v<0)throw Error("Invalid OHLCV at row "+(i+2));
 if(start&&iso.slice(0,10)<start)continue;
 if(h===l)flat++;
 selected++;
 out.push([iso,...f.slice(1,5)].join(","));
}
if(!selected)throw Error("No selected rows");
fs.writeFileSync(output,out.join("\n")+"\n");
console.error(JSON.stringify({sourceSha256:crypto.createHash("sha256").update(raw).digest("hex"),rows:lines.length-1,selected,flat,first:out[1].split(",")[0],last:out.at(-1).split(",")[0]},null,2));
