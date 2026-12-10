"use strict";

const LU_COLORS = ["#FEFFA8","#FCB842","#B16E00","#FF8341","#FC2929","#E362FB",
                   "#E0BEEB","#44A3D5","#78D271","#BAB8B6","#555555","#E7E7E7"];
const LU_NAMES = ["One & Two Family Buildings","Multi-Family Walk-Up Buildings","Multi-Family Elevator Buildings","Mixed Residential & Commercial Buildings",
  "Commercial & Office Buildings","Industrial & Manufacturing","Transportation & Utility","Public Facilities & Institutions","Open Space & Outdoor Recreation",
  "Parking Facilities","Vacant Land","Other"];
const ZCV=[["Fits the rules tested","#7FB77E"],["Non-complying: floor area","#C8423B"],["Non-complying: height","#E0892B"],["Non-complying: dwelling units","#A85A86"],["Non-complying: lot coverage","#B8A13A"],
  ["Non-conforming: use","#7B4FA0"],["Two or more","#3A2A4A"],["Entire FAR available (nothing built)","#2F7FC1"],["Not rated","#D9D6CB"],["Not yet modeled","#C4CAD1"]];
const ZC_TESTS=[["use","Use","Non-conforming",true],["fa","Floor area","Non-complying",true],["ht","Height","Non-complying",false],["du","Dwelling units","Non-complying",false],["lc","Lot coverage","Non-complying",false]];
const ZC_SHOW=[0,1,5,6,7,8,9];
const zcT=()=>st.map.zcT||(st.map.zcT={use:true,fa:true});
const zcCls=z=>{ const T=zcT(); return z===0?0:z===1?(T.fa?1:0):z===2?(T.use?5:0):z===3?7:z===4?8:z===5?9:-1; };
const zcClsExpr=e=>{ const T=zcT(); return ["match",e,0,0,1,T.fa?1:0,2,T.use?5:0,3,7,4,8,5,9,-1]; };
function zcTags(z){ const t=[];
  if (z===1) t.push("Non-complying: floor area"); if (z===2) t.push("Non-conforming: use","Floor area not tested (the use isn't allowed here)");
  if (z===0) t.push("Within the maximum FAR, use allowed"); if (z===3) t.push("Nothing built: entire FAR available"); if (z===4) t.push("Not rated"); if (z===5) t.push("Not yet modeled");
  if (z<=3) t.push("Height, dwelling units and lot coverage: pending ZR review"); return t; }
const FC_COLORS = ["#0B5D3B","#4E9C55","#AFC97E","#E7C463","#BE3E32","#95A0AE","#D9D6CB","#C4CAD1"];
const FC_BR0=[0.25,1,2], FC_OVER=["#E39A80","#BE3E32","#7A1D17"];
const r100=v=>{ const x=v*100, r=Math.round(x); return r-x===0.5&&r%2?r-1:r; };
function fcBr(){ return (typeof st!=="undefined"&&st.map&&st.map.fcBr)||FC_BR0; }
const fcDefault=()=>fcBr().join()===FC_BR0.join();
function fcLay(){ const B=fcBr(), pos=B.filter(x=>x>0).map(x=>Math.round(x*100)), neg=B.filter(x=>x<0).map(x=>Math.round(x*100)); return {pos,neg,up:pos.length+1,m:pos.length+neg.length+2}; }
function fcCls(raw,h){ if (!(raw<=7)) return 255; const L=fcLay(); if (raw>4) return L.m+raw-5; let j=0;
  if (raw<4){ for (const p of L.pos) if (h>=p) j++; return L.pos.length-j; }
  for (const q of L.neg) if (h<q) j++; return L.up+j; }
const fcStep=(H,S,top)=>S.length?["step",H,top,...S.flatMap((x,k)=>[x,top-k-1])]:top;
function fcClsExpr(FC,H){ const L=fcLay(); return ["match",FC,[0,1,2,3],fcStep(H,L.pos,L.pos.length),4,fcStep(H,L.neg,L.up+L.neg.length),5,L.m,6,L.m+1,7,L.m+2,255]; }
const fcNum=h=>String(+(Math.abs(h)/100).toFixed(2));
function fcNames(P){ const L=fcLay(), d=P.dict.fc, fixed=d.slice(5,8);
  if (fcDefault()&&d.length>=5) return [...d.slice(0,5),...fixed];
  const A=L.pos, k=A.length, N=L.neg, n=N.length, out=[];
  for (let i=0;i<=k;i++) out.push(!k?"At or under maximum FAR":i===0?`${fcNum(A[k-1])}+ FAR left`:i===k?`0 to under ${fcNum(A[0])} FAR left`:`${fcNum(A[k-1-i])} to under ${fcNum(A[k-i])} FAR left`);
  for (let j=0;j<=n;j++) out.push(!n?"Over modeled FAR":j===0?`Over by up to ${fcNum(N[n-1])} FAR`:j===n?`Over by more than ${fcNum(N[0])} FAR`:`Over by more than ${fcNum(N[n-j])}, up to ${fcNum(N[n-1-j])} FAR`);
  return [...out,...fixed]; }
const LOT_MINZOOM = 14;
const LOT_ZOOMS = [14,13,12];
const LOT_DEFAULT = matchMedia("(pointer:coarse)").matches||innerWidth<=820?14:12;

const UB_RAMP   = ["#DCE8F5","#B7D2EC","#8FB9E2","#639CD4","#3D7EC0","#2763A4","#174C86","#0C3765","#062647"];
const UB_RANGE  = [[1,1],[2,2],[3,3],[4,4],[5,9],[10,19],[20,49],[50,99],[100,null]];
const UB_STARTS = [1,2,3,4,5,10,20,50,100];
const UB_ZERO = "#F1E9DA", UB_NONE = 254, UB_UNK = 255;
const YB_CLASSES = [["Before 1900",0,1900,"#243A73"],["1900–1929",1900,1930,"#2F78B0"],
  ["1930–1960",1930,1961,"#4FB3BF"],["1961–1989",1961,1990,"#A6D8A8"],["1990 or later",1990,9999,"#EEDC5B"]];
const YB_BR0=[1900,1930,1961,1990];
const lerpHex=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0")).join("");
const lerpCols=(c,n)=>n===c.length?[...c]:n===1?[c[Math.floor(c.length/2)]]:Array.from({length:n},(_,i)=>{ const x=i*(c.length-1)/(n-1), k=Math.min(c.length-2,Math.floor(x)); return lerpHex(c[k],c[k+1],x-k); });
function ybBr(){ return (typeof st!=="undefined"&&st.map&&st.map.ybBr)||YB_BR0; }
function ybClass(y){ const B=ybBr(); let k=0; while (k<B.length&&y>=B[k]) k++; return k; }
const ybClassExpr=x=>["case",["<=",x,0],99,["step",x,0,...ybBr().flatMap((b,k)=>[b,k+1])]];
function ybRebuild(){ const B=ybBr(), n=B.length+1, old=YB_CLASSES.map(c=>c[3]); YB_CLASSES.length=0;
  for (let k=0;k<n;k++){ const lo=k?B[k-1]:0, hi=k<n-1?B[k]:9999;
    YB_CLASSES.push([n===1?"Any year":k===0?`Before ${hi}`:k===n-1?`${lo} or later`:hi-1===lo?String(lo):`${lo}–${hi-1}`,lo,hi,old[k]||"#999999"]); } }
const DECADES = ["<1900","1900s","1910s","1920s","1930s","1940s","1950s","1960s","1970s","1980s","1990s","2000s","2010s","2020s"];

const SCHEMES = {
  blues:{name:"Blues", c:["#EFF5FB","#D2E3F3","#B2CFEA","#8BB6DD","#5F98CC","#3B79B6","#24609D","#164A80","#0B3566"]},
  greens:{name:"Greens", c:["#F7FCF5","#E5F5E0","#C7E9C0","#A1D99B","#74C476","#41AB5D","#238B45","#006D2C","#00441B"]},
  ylgnbu:{name:"Yellow–green–blue", c:["#FFFFD9","#EDF8B1","#C7E9B4","#7FCDBB","#41B6C4","#1D91C0","#225EA8","#253494","#081D58"]},
  ylorrd:{name:"Yellow–orange–red", c:["#FFFFCC","#FFEDA0","#FED976","#FEB24C","#FD8D3C","#FC4E2A","#E31A1C","#BD0026","#800026"]},
  viridis:{name:"Viridis", c:["#FDE725","#B5DE2B","#6ECE58","#35B779","#1F9E89","#26828E","#31688E","#3E4989","#482878"]},
  magma:{name:"Magma", c:["#FCFDBF","#FEC287","#FB8761","#E55064","#B5367A","#822681","#4F127B","#1D1147","#000004"]},
  spectral:{name:"Spectral (most contrast)", c:["#5E4FA2","#3288BD","#66C2A5","#ABDDA4","#E6F598","#FEE08B","#FDAE61","#F46D43","#D53E4F"]},
  distinct:{name:"Distinct colors", c:["#4E79A7","#F28E2B","#E15759","#76B7B2","#59A14F","#EDC948","#B07AA1","#FF9DA7","#9C755F","#BAB0AC"]}};
const LU_SCHEMES={standard:[...LU_COLORS], muted:["#F7E08A","#F2A93B","#C4692A","#EC7B62","#C8323B","#9A6FAA","#B8B2CC","#5B93C4","#77B36B","#C9C9C0","#80807A","#DEDBD2"]};
const UB_MAP=[...UB_RAMP];
const UB_BASE=[...UB_RAMP], YB_BASE=YB_CLASSES.map(c=>c[3]), FC_BASE=[...FC_COLORS];
const schemeDefault=v=>v==="lu"?"standard":"spectral";
const schemeOf=v=>(st.colors.scheme[v]||schemeDefault(v));
const hasStandard=v=>["yb","fc","zn","fd"].includes(v);
const schemeChoices=v=>v==="lu"?[["standard","Official (ZoLa)"],["muted","Muted"]]:v==="dq"||v==="zc"?[]:[...(hasStandard(v)?[["standard","Standard"]]:[]),
  ...Object.entries(SCHEMES).filter(([k])=>v==="zn"?["distinct","spectral","viridis","ylorrd"].includes(k):(k!=="distinct"||CAT_VIEWS.has(v)||v==="yb")).map(([k,x])=>[k,x.name])];
const sample=(c,n,cyc)=>!cyc&&c.length<n&&n>1?lerpCols(c,n):!cyc&&c.length>=n&&n>1?Array.from({length:n},(_,i)=>c[Math.round(i*(c.length-1)/(n-1))]):Array.from({length:n},(_,i)=>c[i%c.length]);
const FL_CLASSES=[["1 floor",1],["2 floors",2],["3 floors",3],["4–5 floors",4],["6–9 floors",6],["10–19 floors",10],["20–39 floors",20],["40 floors or more",40]];
const FL_BASE=sample(SCHEMES.spectral.c,8), FL_COLORS=[...FL_BASE];
const flClass=f=>f>0?FL_CLASSES.reduce((k,c,j)=>f>=c[1]?j:k,0):8;
const flClassExpr=x=>["step",x,8,...FL_CLASSES.flatMap((c,j)=>[c[1],j])];
const strHash=t=>{ let h=0; for (const ch of String(t)) h=(h*31+ch.charCodeAt(0))|0; return Math.abs(h); };
const RAMPS = {blues:["#EEF4FA","#C3DAEE","#86B6DC","#4A8CC6","#1F5E9E","#0B3566"],
  greens:["#F1F8EC","#C8E6B5","#8FCB7F","#4EA65A","#20793A","#0B4A24"],
  viridis:["#440154","#414487","#2A788E","#22A884","#7AD151","#FDE725"],
  magma:["#FCFDBF","#FE9F6D","#DE4968","#8C2981","#3B0F70","#000004"]};
const RANGE_DEFAULT = {bf:[0,4], mf:[0,6], fd:[-1,3]};
const VIEW_LABEL = {fl:"Floors",dq:"PLUTO data issues",lu:"Land use",ub:"Units per lot",zn:"Zoning district",fc:"FAR capacity category",zc:"Use and bulk vs zoning",
  bf:"Built FAR",mf:"Maximum FAR",fd:"Unused FAR (maximum minus built)",yb:"Year built"};
const CAT_VIEWS = new Set(["lu","ub","fc","zn","dq","fl","zc"]);
const DQ_NAMES=["No issue found","Built FAR above 1.5× the floor count","Unit count doesn't fit the building"];
const DQ_COLORS=["#E6E9ED","#F08C00","#12946F"];
const DQ_FLAG_TEXT={8:"housing units but no building floor area",16:"housing units on vacant land, parking or open space",32:"under 250 sq ft of residential floor area per unit"};
const FAR_VIEWS = new Set(["mf","fd","fc","zc"]);
const isFarView = v => FAR_VIEWS.has(v) || /^[bg]_/.test(v);
const NOT_YET = "Not yet calculated for this release";
const NODATA = "#D5D9DD";
const SIZES = {s:["24px","118px"], m:["38px","168px"], l:["56px","228px"]};
const GLYPHS = "https://fonts.openmaptiles.org/{fontstack}/{range}.pbf";
const GLYPHS_FALLBACK = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
const SATELLITE = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const NYC_BOX = [-74.27, 40.49, -73.68, 40.92];
const SEL_COLORS = ["#14263B","#D1495B","#1B62A5","#2A9D8F","#E08A1E","#7B4FA0","#3C8D2F","#C45BAA"];
const BORO = {1:"Manhattan",2:"Bronx",3:"Brooklyn",4:"Queens",5:"Staten Island"};
const BORO_WORD = {manhattan:1,mn:1,bronx:2,bx:2,brooklyn:3,bk:3,queens:4,qn:4,"staten island":5,si:5,statenisland:5};
const MTA = {A:"#0039A6",C:"#0039A6",E:"#0039A6",B:"#FF6319",D:"#FF6319",F:"#FF6319",M:"#FF6319",G:"#6CBE45",
  J:"#996633",Z:"#996633",L:"#A7A9AC",N:"#FCCC0A",Q:"#FCCC0A",R:"#FCCC0A",W:"#FCCC0A","1":"#EE352E","2":"#EE352E",
  "3":"#EE352E","4":"#00933C","5":"#00933C","6":"#00933C","7":"#B933AD",S:"#808183",SIR:"#1D2F6F"};
const ROUTE_ORDER = "1234567ACEBDFMGJZLNQRWS".split("").concat(["SIR"]);
const ENT_COLOR = {elevator:"#1B62A5", stair:"#14263B", escalator:"#7B4FA0", ramp:"#1B62A5", other:"#7A8794"};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const fmt = (v,d=0) => v==null||Number.isNaN(v)||v===""? "—" : (+v).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const fmt1 = v => v==null||v===""? "—" : (+v).toLocaleString("en-US",{maximumFractionDigits:1});
const fmtFl = v => v==null||v===""? "—" : (+v).toLocaleString("en-US",{maximumFractionDigits:2});
const pct = (a,b) => b ? a/b*100 : 0;
const pctT = v => v==null||Number.isNaN(v) ? "—" : fmt(v,1)+"%";
const esc = s => String(s??"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
const bullet = r => `<span class="rb${MTA[r]==="#FCCC0A"?" dark":""}" style="background:${MTA[r]||"#808183"}">${esc(r)}</span>`;

const st = {
  releases:[], packs:new Map(), P:null, C:null, T:null, sels:[], view:"all", addMode:false, tapMode:null, addTo:null, combine:null, prevSel:null, pending:null,
  walk:{from:"pt",m:804.672}, lines:[], draft:null, mode:"view", peek:null, ownerShown:new Set(), colorBy:"lu", radiusPreset:804.672, clip:"touch", geoKind:"cd", base:null, curIdx:null,
  rules:[], ruleForm:null, farAdj:{mode:"pct",v:0}, bldg:{on:false,color:"h",d3:false,hl:"off",a:null,b:null,oth:"dim",hid:{h:new Set(),y:new Set(),lu:new Set(),ub:new Set(),gray:new Set()}},
  opts:{park:"part", style:"pies", size:"s", rules:[], ub0:false, luExcl:new Set(), boroExcl:new Set(), dq:{mode:"pluto"}, ubS:[...UB_STARTS], sort:{}, shut:new Set(["districts","misc","links"]), hideCat:{}, cmpMetric:{}, cmpRel:"cur",
        order:["pop","acs","lu","ub","fl","fc","zc","age","zone","mix","list"]},
  map:{lotZ:(()=>{ try{ const z=+localStorage.getItem("lp-lot-zoom"); return LOT_ZOOMS.includes(z)?z:LOT_DEFAULT; }catch(_){ return LOT_DEFAULT; } })(), blockAgg:{cat:"area",num:"mean",yb:"median",fl:"area",dq:"any"},
       opacity:0.85, fill:true, lotLines:true, labels:true, basemap:"map", ntas:true, tracts:false, dim:true,
       colorsOff:false, ubStarts:(()=>{ try{ const d=JSON.parse(localStorage.getItem("lp-ub-starts")||"null"); if (Array.isArray(d)&&d.length&&d.every(x=>Number.isInteger(x)&&x>0)) return ubClean(d);
         const v=JSON.parse(localStorage.getItem("lp-ub-div")||"null"); if (Array.isArray(v)&&v.length===8) return [1,...UB_STARTS.slice(1).filter((x,i)=>v[i])]; }catch(_){} return [...UB_STARTS]; })(), ybBr:(()=>{ try{ const d=JSON.parse(localStorage.getItem("lp-yb-br")||"null"); if (Array.isArray(d)&&d.every(x=>Number.isInteger(x)&&x>1700&&x<2100)) return [...new Set(d)].sort((a,b)=>a-b); }catch(_){} return [...YB_BR0]; })(), fcBr:(()=>{ try{ const d=JSON.parse(localStorage.getItem("lp-fc-br")||"null"); if (Array.isArray(d)&&d.every(x=>typeof x==="number"&&x&&Math.abs(x)<=50)) return [...new Set(d)].sort((a,b)=>a-b); }catch(_){} return [...FC_BR0]; })(), hidden:{lu:new Set(),ub:new Set(),fc:new Set(),zc:new Set(),zn:new Set(),dq:new Set(),fl:new Set(),yb:new Set()}, zdHid:new Set(), range:{...RANGE_DEFAULT}, ramp:"blues",
       ntaNames:true, sub:{lines:true, rail:true, stations:true, names:false, entrances:true, platforms:true}, bus:{stops:false, routes:false}, rings:0,
       zon:{zd:false, co:false, sp:false, ss:false, lh:false, labels:true, mih:false, ih:false, tz:false, fr:false, ed:false, ldg:false, cz:false, wap:false, uwa:false, apj:false}},
  specs:{},
};
st.colors=loadColors(); applyColors();

Object.defineProperty(st,"sel",{get(){ const S=st.sels; if (!S.length) return null; if (S.length===1) return S[0].sel;
  if (typeof st.view==="number" && S[st.view]) return S[st.view].sel; return {type:"multi",parts:S.map(e=>e.sel)}; }});
let map, markers=[], stMarkers=new Map();

const EMB = window.__LP__ && window.__LP__.files || null;
const relDir = rel => "data/"+(rel.dir||rel.id)+"/";
function embBytes(path){ const v=EMB[path]; if (v==null) return null; if (v instanceof Uint8Array) return v;
  const bin=atob(v), u=new Uint8Array(bin.length); for (let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return EMB[path]=u; }
async function fetchBytes(path){
  if (EMB){ const u=embBytes(path); if (!u) throw new Error(`${path} isn't bundled in this file.`); return u; }
  const r=await fetch(path); if (!r.ok) throw new Error(`Couldn't load ${path} (HTTP ${r.status}).`);
  return new Uint8Array(await r.arrayBuffer());
}
const wholeFile=new Map();
async function fetchRange(path, a, b){
  if (EMB) return embBytes(path).subarray(a,b);
  if (wholeFile.has(path)) return (await wholeFile.get(path)).subarray(a,b);
  const r=await fetch(path,{headers:{Range:`bytes=${a}-${b-1}`}});
  if (!r.ok) throw new Error(`Couldn't read ${path} (HTTP ${r.status}).`);
  if (r.status===200){ const p=r.arrayBuffer().then(x=>new Uint8Array(x)); wholeFile.set(path,p); return (await p).subarray(a,b); }
  return new Uint8Array(await r.arrayBuffer());
}
async function inflate(u, fmt){
  if (!("DecompressionStream" in window)) throw new Error("This browser can't unpack the data. Use a current Chrome, Safari (16.4+), Firefox or Edge.");
  return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream(fmt))).arrayBuffer());
}
const gunzip = u => u[0]===0x1f&&u[1]===0x8b ? inflate(u,"gzip") : u;
const DT = {i4:Int32Array,u4:Uint32Array,u2:Uint16Array,u1:Uint8Array,f4:Float32Array,f8:Float64Array};
function unpack(u, magic){
  if (String.fromCharCode(u[0],u[1],u[2],u[3])!==magic) throw new Error("Unrecognized data file (expected "+magic+").");
  const hl=u[4]|u[5]<<8|u[6]<<16|u[7]<<24, H=JSON.parse(new TextDecoder().decode(u.subarray(8,8+hl)));
  const base=Math.ceil((8+hl)/8)*8, buf=u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength), S={};
  for (const [name,[t,off,count]] of Object.entries(H.sections)) S[name]=new DT[t](buf,base+off,count);
  return {H,S};
}
const MLAT=110574, mlng=lat=>111320*Math.cos(lat*Math.PI/180), KX=mlng(40.7);
const eLat=lat=>{ const f=lat*Math.PI/180; return 111132.92-559.82*Math.cos(2*f)+1.175*Math.cos(4*f); }, eLng=lat=>{ const f=lat*Math.PI/180; return 111412.84*Math.cos(f)-93.5*Math.cos(3*f); };
function geoPlane(lng0,lat0){
  const f=(lng,lat)=>{ const mid=(lat+lat0)/2; return [(lng-lng0)*eLng(mid),(lat-lat0)*eLat(mid)]; };
  const inv=(u,v)=>{ let lat=lat0+v/eLat(lat0); lat=lat0+v/eLat((lat+lat0)/2); lat=lat0+v/eLat((lat+lat0)/2); return [lng0+u/eLng((lat+lat0)/2),lat]; };
  return {f,inv};
}
const GRID=0.0025;
const BIG_LOT=250;
function decodeCore(u, rel){
  const {H,S}=unpack(u,"LPK3"), n=H.n, [ox,oy]=H.origin, q=H.q;
  const P={id:H.release, rel, dir:relDir(rel), n, dict:{...H.dict, lu:H.dict&&H.dict.lu&&H.dict.lu.length===12?LU_NAMES:(H.dict||{}).lu}, areas:H.areas, origin:H.origin, q, H, chunk:H.chunk, files:H.files,
    recFields:H.recFields||[], area:S.area, units:S.units, year:S.year, lu:S.lu, ub:S.ub, zone:S.zone, nta:S.nta, tract:S.tract,
    blk:S.blk, floors:S.floors||null, box:S.box, gOff:S.gOff, bOff:S.bOff, rOff:S.rOff, addr:null, addrLower:null,
    gCache:new Map(), bCache:new Map(), rCache:new Map(), loading:new Map()};
  if (H.bfarScale){ P.bfar=new Float32Array(n); const k=1/H.bfarScale; for (let i=0;i<n;i++){ const v=S.bfar[i]; P.bfar[i]=v===65535?NaN:v*k; } }
  else P.bfar=S.bfar;
  P.lng=new Float64Array(n); P.lat=new Float64Array(n);
  let x=0,y=0,x0=180,y0=90,x1=-180,y1=-90;
  for (let i=0;i<n;i++){ x+=S.dcx[i]; y+=S.dcy[i]; const a=P.lng[i]=ox+x/q, b=P.lat[i]=oy+y/q;
    if(a<x0)x0=a; if(a>x1)x1=a; if(b<y0)y0=b; if(b>y1)y1=b; }
  P.bbox=[[x0,y0],[x1,y1]];
  P.blocks=Array.from(S.blkKey,key=>({key}));
  P.bbl=new Float64Array(n); let sorted=true;
  for (let i=0;i<n;i++){ const b=P.bbl[i]=S.blkKey[P.blk[i]]*1e4+S.lotno[i]; if (i&&b<P.bbl[i-1]) sorted=false; }
  P.bblIdx=bblIndex(P.bbl,sorted);
  P.areaIdx=new Map(P.areas.map((a,i)=>[a.kind+":"+a.code,i]));
  P.blockIdx=new Map(P.blocks.map((b,j)=>[b.key,j]));
  [P.blkStart,P.blkLots]=csr(P.blk,P.blocks.length,n);
  P.blkCount=new Uint32Array(P.blocks.length); for (let j=0;j<P.blocks.length;j++) P.blkCount[j]=P.blkStart[j+1]-P.blkStart[j];
  P.mfar=new Float32Array(n).fill(NaN); P.fdiff=new Float32Array(n).fill(NaN); P.fc=new Uint8Array(n).fill(255); P.zc=new Uint8Array(n).fill(255); P.far=null;
  buildGrid(P);
  return P;
}

function bblIndex(bbl, sorted){
  const n=bbl.length, ord=sorted?null:Uint32Array.from({length:n},(_,i)=>i).sort((a,b)=>bbl[a]-bbl[b]);
  const at=k=>ord?bbl[ord[k]]:bbl[k];
  return {get(b){ let lo=0, hi=n-1; while (lo<=hi){ const m=(lo+hi)>>1, v=at(m); if (v===b) return ord?ord[m]:m; if (v<b) lo=m+1; else hi=m-1; } return undefined; }};
}

function csr(key, k, n){ const start=new Uint32Array(k+2), out=new Uint32Array(n);
  for (let i=0;i<n;i++) if (key[i]<k) start[key[i]+2]++;
  for (let j=2;j<k+2;j++) start[j]+=start[j-1];
  for (let i=0;i<n;i++){ const v=key[i]; if (v<k) out[start[v+1]++]=i; }
  return [start.subarray(0,k+1),out]; }
function areaLots(P, kind){ const key=kind+"Lots"; if (!P[key]) P[key]=csr(P[kind],P.areas.length,P.n); return P[key]; }

function buildGrid(P){
  const n=P.n, [ox,oy]=P.origin, u=P.H.boxUnit||1e-5, B=P.box;
  P.X=new Float32Array(n); P.Y=new Float32Array(n); P.lotBox=new Float32Array(n*4); P.lotRad=new Float32Array(n);
  const gx0=Math.floor(P.bbox[0][0]/GRID), gy0=Math.floor(P.bbox[0][1]/GRID);
  const W=Math.floor(P.bbox[1][0]/GRID)-gx0+1, Hh=Math.floor(P.bbox[1][1]/GRID)-gy0+1, cell=new Uint32Array(n), big=[];
  for (let i=0;i<n;i++){ const X=P.X[i]=(P.lng[i]-ox)*KX, Y=P.Y[i]=(P.lat[i]-oy)*MLAT;
    const w=B[4*i]*u*KX, s=B[4*i+1]*u*MLAT, e=B[4*i+2]*u*KX, nn=B[4*i+3]*u*MLAT, o=4*i;
    P.lotBox[o]=X-w; P.lotBox[o+1]=Y-s; P.lotBox[o+2]=X+e; P.lotBox[o+3]=Y+nn;
    const r=P.lotRad[i]=Math.hypot(Math.max(w,e),Math.max(s,nn));
    if (r>BIG_LOT){ big.push(i); cell[i]=W*Hh; }
    else cell[i]=(Math.floor(P.lat[i]/GRID)-gy0)*W+(Math.floor(P.lng[i]/GRID)-gx0); }
  [P.gStart,P.gLots]=csr(cell,W*Hh,n);
  Object.assign(P,{gx0,gy0,gW:W,gH:Hh,big:Uint32Array.from(big)});
}

function lotsNear(P, x0, y0, x1, y1){
  const pad=BIG_LOT/MLAT*1.2, padx=BIG_LOT/KX*1.2, out=[];
  const a=Math.max(0,Math.floor((x0-padx)/GRID)-P.gx0), b=Math.min(P.gW-1,Math.floor((x1+padx)/GRID)-P.gx0);
  const c=Math.max(0,Math.floor((y0-pad)/GRID)-P.gy0), d=Math.min(P.gH-1,Math.floor((y1+pad)/GRID)-P.gy0);
  for (let gy=c;gy<=d;gy++) for (let gx=a;gx<=b;gx++){ const k=gy*P.gW+gx; for (let t=P.gStart[k];t<P.gStart[k+1];t++) out.push(P.gLots[t]); }
  for (const i of P.big) out.push(i);
  return out;
}
const toM=(P,lng,lat)=>[(lng-P.origin[0])*KX,(lat-P.origin[1])*MLAT];

function decodeShapes(u, count, P){
  let p=0; const q=P.q, oxq=Math.round(P.origin[0]*q), oyq=Math.round(P.origin[1]*q), out=new Array(count);
  const rd=()=>{ let v=0,m=1,b; do{ b=u[p++]; v+=(b&127)*m; m*=128; }while(b&128); return v; };
  const zz=v=>v%2?-(v+1)/2:v/2;
  for (let k=0;k<count;k++){ let x=oxq,y=oyq; const np=rd(), polys=new Array(np);
    for (let a=0;a<np;a++){ const nr=rd(), rings=new Array(nr);
      for (let r=0;r<nr;r++){ const nv=rd(), ring=new Array(nv+1);
        for (let v=0;v<nv;v++){ x+=zz(rd()); y+=zz(rd()); ring[v]=[x/q,y/q]; }
        ring[nv]=ring[0]; rings[r]=ring; }
      polys[a]=rings; }
    out[k]=polys; }
  return out;
}

function loadChunks(P, kind, list){
  const cache=kind==="g"?P.gCache:P.bCache, offs=kind==="g"?P.gOff:P.bOff, total=kind==="g"?P.n:P.blocks.length;
  const uniq=[...new Set(list)];
  const want=uniq.filter(c=>!cache.has(c)&&!P.loading.has(kind+c)).sort((a,b)=>a-b);
  const waits=uniq.map(c=>P.loading.get(kind+c)).filter(Boolean);
  const runs=[]; for (const c of want){ const r=runs[runs.length-1]; if (r && offs[c]-offs[r.b+1]<=65536) r.b=c; else runs.push({a:c,b:c}); }
  for (const r of runs){
    const job=fetchRange(P.dir+P.files.geom, offs[r.a], offs[r.b+1]).then(async bytes=>{
      const base=offs[r.a];
      await Promise.all(Array.from({length:r.b-r.a+1},async(_,k)=>{ const c=r.a+k;
        const raw=await inflate(bytes.subarray(offs[c]-base,offs[c+1]-base),"deflate-raw");
        cache.set(c,decodeShapes(raw,Math.min(P.chunk,total-c*P.chunk),P)); }));
    }).finally(()=>{ for (let c=r.a;c<=r.b;c++) P.loading.delete(kind+c); });
    for (let c=r.a;c<=r.b;c++) P.loading.set(kind+c,job);
    waits.push(job);
  }
  return Promise.all(waits);
}

const PREFETCH_ALL=3e6, PREFETCH_MAXCHUNKS=120;
function prefetchGeom(P){
  if (!P||P!==st.P||!map) return;
  const total=P.gOff[P.gOff.length-1];
  if (total<=PREFETCH_ALL){ if (!P.allGeom){ P.allGeom=true; loadChunks(P,"g",Array.from({length:P.gOff.length-1},(_,c)=>c)).catch(()=>{ P.allGeom=false; }); } return; }
  if (map.getZoom()<LOT_MINZOOM+0.5) return;
  const b=map.getBounds(), want=new Set();
  for (const i of lotsNear(P,b.getWest(),b.getSouth(),b.getEast(),b.getNorth())){ const c=Math.floor(i/P.chunk); if (!P.gCache.has(c)) want.add(c); if (want.size>PREFETCH_MAXCHUNKS) return; }
  if (want.size) loadChunks(P,"g",[...want]).catch(()=>{});
}
const geomOf=(P,i)=>{ const c=P.gCache.get(Math.floor(i/P.chunk)); return c?c[i%P.chunk]:null; };
const blockGeomOf=(P,j)=>{ const c=P.bCache.get(Math.floor(j/P.chunk)); return c?c[j%P.chunk]:null; };
const needLots=(P,ids)=>loadChunks(P,"g",ids.map(i=>Math.floor(i/P.chunk)));
const needBlocks=(P,ids)=>loadChunks(P,"b",ids.map(j=>Math.floor(j/P.chunk)));

function recChunk(cache, path, offs, c){
  if (cache.has(c)) return cache.get(c);
  const p=fetchRange(path,offs[c],offs[c+1]).then(b=>inflate(b,"deflate-raw")).then(u=>JSON.parse(new TextDecoder().decode(u)));
  cache.set(c,p); p.then(v=>cache.set(c,v)).catch(()=>cache.delete(c)); return p;
}

function recOf(P, i, then){
  const c=Math.floor(i/P.chunk), v=P.rCache.get(c);
  if (v && !(v instanceof Promise)){ const k=i%P.chunk, o={}; for (const f in v) o[f]=v[f][k];
    if (P.far && P.far.rOff){ const w=P.far.rCache.get(c);
      if (w && !(w instanceof Promise)) for (const f in w) o[f]=w[f][k];
      else { recChunk(P.far.rCache,P.dir+P.far.H.rec,P.far.rOff,c).then(()=>then&&then()).catch(err=>console.warn("FAR trace:",err)); o._farPending=true; } }
    return o; }
  recChunk(P.rCache,P.dir+P.files.rec,P.rOff,c).then(()=>then&&then()).catch(err=>console.warn("lot record:",err)); return null;
}

async function loadAddr(P){
  const u=await gunzip(await fetchBytes(P.dir+P.files.addr));
  P.addr=new TextDecoder().decode(u).split("\n"); P.addrLower=P.addr.map(s=>s.toLowerCase());
}
const GEO_KINDS={cd:["Districts","Community districts"],cdta:["CDTAs","Community district tabulation areas"],boro:["Boroughs","Boroughs"]};
const KIND_NAME={nta:"Neighborhood tabulation area",tract:"2020 census tract",cd:"Community district",cdta:"Community district tabulation area",boro:"Borough"};
async function loadZoneSplit(P){
  let Z; try{ Z=JSON.parse(new TextDecoder().decode(await gunzip(await fetchBytes(P.dir+"zone_split.json.gz")))); }catch(_){ return; }
  P.zsplit=new Map(Z.l.map(r=>{ const z=[]; for (let k=1;k<r.length;k+=2) z.push([Z.d[r[k]],r[k+1]<0?null:r[k+1]/10]); return [r[0],z]; }));
}
function zoneChips(P,i){ const z=P.zsplit&&P.zsplit.get(i), one=P.dict.zone[P.zone[i]];
  if (!z) return one?`<span class="lc-z"><em>${esc(one)}</em></span>`:"";
  return `<span class="lc-z" title="Zoning districts PLUTO lists for this lot, largest first">${z.map(([n])=>`<em>${esc(n)}</em>`).join("")}</span>`; }
async function loadMore(P){
  let M; try{ M=JSON.parse(new TextDecoder().decode(await gunzip(await fetchBytes(P.dir+"more_areas.json.gz")))); }catch(_){ return; }
  const n=P.n, idx=(k,c)=>{ const v=P.areaIdx.get(k+":"+c); return v==null?65535:v; };
  for (const e of M.entries){ P.areaIdx.set(e.kind+":"+e.code,P.areas.length); P.areas.push({...e,polys:M.polys[e.kind][e.code]||[]}); }
  P.boro=new Uint16Array(n); P.cdta=new Uint16Array(n).fill(65535); P.cd=new Uint16Array(n).fill(65535);
  const bi=[0,1,2,3,4,5].map(b=>idx("boro",b)), nc=new Map();
  for (let i=0;i<n;i++){ P.boro[i]=bi[Math.floor(P.bbl[i]/1e9)]||65535; const na=P.nta[i]; if (na===65535||!P.areas[na]) continue;
    let v=nc.get(na); if (v==null){ v=idx("cdta",M.ntaCdta[P.areas[na].code]); nc.set(na,v); } P.cdta[i]=v; }
  M.cdRuns.forEach(([s,c],k)=>{ if (c) P.cd.fill(idx("cd",c),s,k+1<M.cdRuns.length?M.cdRuns[k+1][0]:n); });
  P.moreAreas=true;
}
async function loadAreas(P){
  const u=await gunzip(await fetchBytes(P.dir+P.files.areas)), A=JSON.parse(new TextDecoder().decode(u));
  for (const a of P.areas) if (A[a.kind]) a.polys=A[a.kind][a.code]||[];
  P.areasLoaded=true;
}

async function loadFar(P){
  const {H,S}=unpack(await gunzip(await fetchBytes(P.dir+P.rel.far.file)),"LPF1");
  P.far={H, cols:H.columns, base:H.base, status:S.status, rOff:S.rOff||null, rCache:new Map(), data:{}};
  for (const c of H.columns) P.far.data[c.key]=S[c.key];
  P.mfar=S[H.base]; P.fdiff=S.fdiff; P.fc=S.fc; if (S.zc) P.zc=S.zc; P.dict={...P.dict, fc:H.cats||P.dict.fc, zc:H.zcats||[]};
}
async function loadQA(P){
  const {H,S}=unpack(await gunzip(await fetchBytes(P.dir+P.rel.qa.file)),"LPQ2"), pos=new Int32Array(P.n).fill(-1);
  S.idx.forEach((i,k)=>pos[i]=k); P.qa={H, idx:S.idx, flags:S.flags, pos};
}
function needMix(P){
  if (P.mix||P.mixReady||!P.rel||!P.rel.mix) return;
  P.mixReady=fetchBytes(P.dir+P.rel.mix.file).then(gunzip).then(u=>{ P.mix=unpack(u,"LPM1").S.rs; if (P===st.P) renderProfile(); }).catch(err=>{ console.warn("mixed use:",err); P.mixError=true; if (P===st.P) renderProfile(); });
}
function dqIssues(P,i){
  const k=P.qa?P.qa.pos[i]:-1, out=[]; if (k<0) return out; const f=P.qa.flags[k];
  if (f&4) out.push(1); if (f&56) out.push(2);
  return out;
}
function dqAll(P){
  if (P.dqCodes) return P.dqCodes;
  const c=new Uint8Array(P.n); if (P.qa) for (const i of P.qa.idx){ const x=dqIssues(P,i); if (x.length) c[i]=x[0]; }
  return P.dqCodes=c;
}
function dqLotExpr(){
  const c=dqAll(st.P), G=[[],[],[]], H=st.map.hidden.dq; for (let i=0;i<c.length;i++) if (c[i]) G[c[i]].push(i);
  const e=["match",["get","i"]]; for (let k=1;k<3;k++) if (G[k].length) e.push(G[k],H.has(k)?CLEAR:DQ_COLORS[k]);
  return e.length>2?[...e,H.has(0)?CLEAR:DQ_COLORS[0]]:(H.has(0)?CLEAR:DQ_COLORS[0]);
}
const dqModeText=m=>({pluto:"as published",exclude:"with flagged lots left out"})[m];
const niceAddr=a=>a?a.toLowerCase().replace(/(^|[\s\-\/(])([a-z])/g,(m,p,c)=>p+c.toUpperCase()):"";
const addrOf=(P,i)=>P.addr?niceAddr(P.addr[i]):"";
async function getPack(id){
  if (!st.packs.has(id)){ const rel=st.releases.find(r=>r.id===id);
    const job=(async()=>{
      const P=decodeCore(await gunzip(await fetchBytes(relDir(rel)+"core.lpk")),rel);
      await loadMore(P);
      if (rel.far) await loadFar(P).catch(err=>{ console.warn("FAR table:",err); P.farError=err.message; });
      if (rel.qa) P.qaReady=loadQA(P).then(()=>{ P.dqKey=""; if (P===st.P){ if (st.colorBy==="dq"){ restyleLots(true); } renderProfile(); } }).catch(err=>console.warn("data issues:",err));
      P.addrReady=new Promise(r=>setTimeout(r,map?0:400)).then(()=>loadAddr(P)).then(()=>onAddr(P)).catch(err=>console.warn("addresses:",err));
      P.zsplitReady=loadZoneSplit(P).catch(err=>console.warn("zoning splits:",err));
      P.areasReady=loadAreas(P).then(()=>onAreas(P)).catch(err=>console.warn("areas:",err));
      return P; })();
    st.packs.set(id,job); job.catch(()=>st.packs.delete(id)); }
  return st.packs.get(id);
}
function onAddr(P){ if (P===st.P) renderProfile(); }
function onAreas(P){ if (P!==st.P||!map||!map.getSource("ntas")) return;
  map.getSource("ntas").setData(areasGeoJSON(P,"nta")); map.getSource("tracts").setData(areasGeoJSON(P,"tract")); if (map.getSource("geos")) map.getSource("geos").setData(geosGeoJSON(P)); drawSelection(); }
function geosGeoJSON(P){
  return {type:"FeatureCollection", features:P.areas.map((a,i)=>GEO_KINDS[a.kind]&&a.polys&&a.polys.length?{type:"Feature",id:i,properties:{i,name:a.name,k:a.kind},geometry:{type:"MultiPolygon",coordinates:a.polys}}:null).filter(Boolean)};
}
function applyGeo(){ if (!map||!map.getLayer("geo-fill")) return; const on=st.mode==="geo", f=["==",["get","k"],st.geoKind];
  map.setFilter("geo-fill",f); map.setFilter("geo-line",f); vis("geo-fill",on); vis("geo-line",on); }
function areasGeoJSON(P, kind){
  return {type:"FeatureCollection", features:P.areas.map((a,i)=>a.kind!==kind||!a.polys?null:({type:"Feature",id:i,
    properties:{i,name:a.name}, geometry:{type:"MultiPolygon",coordinates:a.polys}})).filter(Boolean)};
}
function areaLabelsGeoJSON(P){
  return {type:"FeatureCollection", features:P.areas.filter(a=>a.kind==="nta"&&a.label).map(a=>({type:"Feature",properties:{name:a.name},geometry:{type:"Point",coordinates:a.label}}))};
}
const bblParts = bbl => { const b=Math.round(bbl); return {boro:Math.floor(b/1e9), block:Math.floor(b/1e4)%1e5, lot:b%1e4}; };
const blockName = key => `${BORO[Math.floor(key/1e5)]||"Borough "+Math.floor(key/1e5)} block ${key%1e5}`;

const distM=(a,b)=>{ const y=(a[1]+b[1])/2; return Math.hypot((a[0]-b[0])*eLng(y),(a[1]-b[1])*eLat(y)); };
function circle(c,m,n=96){ const g=geoPlane(c[0],c[1]),o=[]; for(let i=0;i<=n;i++){const t=i/n*2*Math.PI; o.push(g.inv(Math.cos(t)*m,Math.sin(t)*m));} return o; }
function inRing(x,y,ring){ let s=false; for(let i=0,j=ring.length-1;i<ring.length;j=i++){ const [xi,yi]=ring[i],[xj,yj]=ring[j];
  if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi) s=!s; } return s; }

function starUnion(pts, m, n=180){
  const c=[pts.reduce((a,p)=>a+p[0],0)/pts.length, pts.reduce((a,p)=>a+p[1],0)/pts.length], kx=eLng(c[1]), ky=eLat(c[1]);
  const Q=pts.map(([x,y])=>[(x-c[0])*kx,(y-c[1])*ky]), ring=[];
  for (let k=0;k<=n;k++){ const t=k/n*2*Math.PI, ux=Math.cos(t), uy=Math.sin(t); let best=0;
    for (const [px,py] of Q){ const b=ux*px+uy*py, d=m*m-(px*px+py*py)+b*b; if (d>=0){ const te=b+Math.sqrt(d); if(te>best) best=te; } }
    ring.push([c[0]+ux*best/kx, c[1]+uy*best/ky]); }
  return ring;
}

const CLIP_NAME={touch:"Intersecting",center:"Centroid within",most:"Majority within",all:"Fully within"};
const CLIP_DESC={touch:"Any portion of the lot lies within the boundary.",
  center:"The lot's centroid lies within the boundary.",
  most:"At least 50% of the lot's area lies within the boundary.",
  all:"The entire lot lies within the boundary."};
const CLIP_PHRASE={touch:"intersecting",center:"with centroids within",most:"at least 50% within",all:"fully within"};
const CLIP_CODE={touch:"t",center:"c",most:"m",all:"e"}, CLIP_FROM=Object.fromEntries(Object.entries(CLIP_CODE).map(([k,v])=>[v,k]));
const clipOf=sel=>sel.type==="group"?(sel.parts.find(p=>isShape(p))||{}).clip||"center":sel.clip||"center";
function shapeAcres(sel){
  const C=[], Pg=[], add=x=>{ if (x.type==="radius") C.push([x.c[0],x.c[1],x.m]); else if (x.type==="walk") walkPts(x.sid).forEach(q=>C.push([q[0],q[1],x.m])); else if (x.type==="poly") Pg.push(x.ring); };
  (sel.type==="group"?sel.parts:[sel]).forEach(add); if (!C.length&&!Pg.length) return null;
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity; const g=geoPlane(...(C[0]||Pg[0][0]).slice(0,2));
  const cs=C.map(([x,y,m])=>[...g.f(x,y),m]), ps=Pg.map(r=>r.map(([x,y])=>g.f(x,y)));
  const circ=([cx,cy,m])=>{ const h=geoPlane(cx,cy); return circlePoly(0,0,m).map(([u,v])=>g.f(...h.inv(u,v))); };
  cs.forEach(([x,y,m])=>{ x0=Math.min(x0,x-m); x1=Math.max(x1,x+m); y0=Math.min(y0,y-m); y1=Math.max(y1,y+m); });
  ps.forEach(r=>r.forEach(([x,y])=>{ x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); }));
  if (window.polygonClipping) try { const sh=[...C.map(q=>[circ(q)]),...ps.map(r=>[r])];
    const u=sh.length===1?[sh[0]]:window.polygonClipping.union(...sh); return u.reduce((s,p)=>s+ringArea(p[0])-p.slice(1).reduce((t,h)=>t+ringArea(h),0),0)/4046.856; } catch(err){}
  const N=150, dx=(x1-x0)/N, dy=(y1-y0)/N; let hit=0;
  for (let i=0;i<N;i++) for (let j=0;j<N;j++){ const x=x0+(i+.5)*dx, y=y0+(j+.5)*dy;
    if (cs.some(([cx,cy,m])=>(x-cx)**2+(y-cy)**2<=m*m)||ps.some(r=>inRing(x,y,r))) hit++; }
  return hit*dx*dy/4046.856;
}
const isShape=sel=>sel&&(sel.type==="radius"||sel.type==="walk"||sel.type==="poly");
const clippable=sel=>isShape(sel)||(sel&&sel.type==="group"&&sel.parts.some(isShape));
const clipsIn=sel=>sel.type==="group"?[...new Set(sel.parts.filter(isShape).map(p=>p.clip||"center"))]:[clipOf(sel)];

function lotRingsM(P,i){ const g=geomOf(P,i); if (!g) return null; const [ox,oy]=P.origin;
  return g.map(poly=>poly.map(r=>r.map(([x,y])=>[(x-ox)*KX,(y-oy)*MLAT]))); }
function inLotM(polys,x,y){ for (const poly of polys){ if (!inRing(x,y,poly[0])) continue; let hole=false; for (let h=1;h<poly.length;h++) if (inRing(x,y,poly[h])){ hole=true; break; } if (!hole) return true; } return false; }
function ringArea(r){ let a=0; for (let i=0,j=r.length-1;i<r.length;j=i++) a+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]); return Math.abs(a)/2; }
const lotAreaM=polys=>polys.reduce((a,poly)=>a+ringArea(poly[0])-poly.slice(1).reduce((b,h)=>b+ringArea(h),0),0);
function segDist(px,py,ax,ay,bx,by){ const dx=bx-ax, dy=by-ay, L=dx*dx+dy*dy, t=L?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/L)):0; return Math.hypot(px-ax-t*dx,py-ay-t*dy); }
function edgeDist(polys,x,y){ let d=Infinity; for (const poly of polys) for (const r of poly) for (let i=1;i<r.length;i++){ const e=segDist(x,y,r[i-1][0],r[i-1][1],r[i][0],r[i][1]); if(e<d) d=e; } return d; }
function clipConvex(ring, clip){
  let out=ring.slice(0,-1);
  for (let k=0;k<clip.length-1&&out.length;k++){ const [ax,ay]=clip[k],[bx,by]=clip[k+1], inside=p=>(bx-ax)*(p[1]-ay)-(by-ay)*(p[0]-ax)>=0, inp=out; out=[];
    for (let i=0;i<inp.length;i++){ const P=inp[i], Q=inp[(i+1)%inp.length], pi=inside(P), qi=inside(Q);
      if (pi) out.push(P);
      if (pi!==qi){ const x1=P[0],y1=P[1],x2=Q[0],y2=Q[1], den=(x1-x2)*(ay-by)-(y1-y2)*(ax-bx); if (den){ const t=((x1-ax)*(ay-by)-(y1-ay)*(ax-bx))/den; out.push([x1+t*(x2-x1),y1+t*(y2-y1)]); } } } }
  return out.length>2?ringArea([...out,out[0]]):0;
}
function shareInside(polys, box, test){
  const N=14, [x0,y0,x1,y1]=box; let lot=0, hit=0;
  for (let a=0;a<N;a++) for (let b=0;b<N;b++){ const x=x0+(x1-x0)*(a+.5)/N, y=y0+(y1-y0)*(b+.5)/N; if (!inLotM(polys,x,y)) continue; lot++; if (test(x,y)) hit++; }
  return lot?hit/lot:0;
}
const boxOf=(P,i)=>P.lotBox.subarray(4*i,4*i+4);

const PARK_LU=8;
const PARK_NAME={part:"Part inside",whole:"Whole park",edge:"Leave out edge parks",out:"Leave out all parks"};
const PARK_DESC={whole:"Parks count in full, even if only a corner is inside.",part:"Parks count only the share of their area inside the shape.",
  edge:"Parks that cross the boundary are left out; parks fully inside count.",out:"Every park lot is left out."};
const parkCache=new Map();
function shapeParts(sel,sh,rest){ if (sel.type==="group"||sel.type==="multi") sel.parts.forEach(p=>shapeParts(p,sh,rest)); else (isShape(sel)?sh:rest).push(sel); }
function shapeM(P, sh){
  const PC=window.polygonClipping; if (!PC) return null; const [ox,oy]=P.origin, M=([lng,lat])=>[(lng-ox)*KX,(lat-oy)*MLAT], polys=[];
  for (const p of sh){
    if (p.type==="radius"||p.type==="walk"){ const pts=p.type==="radius"?[p.c]:walkPts(p.sid), K=256, mr=p.m*Math.sqrt((2*Math.PI/K)/Math.sin(2*Math.PI/K));
      for (const c of pts){ const g=geoPlane(c[0],c[1]), ring=[]; for (let k=0;k<K;k++){ const t=k/K*2*Math.PI; ring.push(M(g.inv(Math.cos(t)*mr,Math.sin(t)*mr))); } ring.push(ring[0]); polys.push([ring]); } }
    else for (const r of selRings(P,p)) polys.push([r.map(M)]); }
  if (!polys.length) return null;
  try { return polys.length===1?[polys[0]]:PC.union(...polys); } catch(err){ console.warn("shape union:",err); return null; }
}
function exactShare(polys, shape){
  try { const A=lotAreaM(polys); if (!A) return null;
    const hit=window.polygonClipping.intersection(polys.map(p=>p.map(r=>r.map(([x,y])=>[x,y]))),shape).reduce((s,p)=>s+ringArea(p[0])-p.slice(1).reduce((t,h)=>t+ringArea(h),0),0);
    return Math.min(1,Math.max(0,hit/A)); } catch(err){ return null; }
}
function parkFrac(P, sel, idx){
  const sh=[], rest=[]; shapeParts(sel,sh,rest); if (!sh.length) return null;
  if (st.opts.park==="out") return new Map();
  const key=P.id+"|"+(st.T?st.T.file:"")+"|"+encSel(sel)+"|"+idx.length; let r=parkCache.get(key); if (r) return r;
  r=new Map(); const tests=sh.map(p=>partTest(P,p)), whole=new Set(), miss=[], [ox,oy]=P.origin; let shape;
  rest.forEach(p=>selIndices(P,p).forEach(i=>whole.add(i)));
  const inside=(x,y)=>{ const lng=x/KX+ox, lat=y/MLAT+oy; return tests.some(t=>t(lng,lat)); };
  for (const i of idx){ if (P.lu[i]!==PARK_LU||whole.has(i)) continue;
    const polys=lotRingsM(P,i); if (!polys){ miss.push(i); continue; } if (!polys.length) continue;
    let all=true, x0=Infinity, y0=Infinity, x1=-Infinity, y1=-Infinity;
    for (const poly of polys) for (const [vx,vy] of poly[0]){ if (all&&!inside(vx,vy)) all=false; if(vx<x0)x0=vx; if(vx>x1)x1=vx; if(vy<y0)y0=vy; if(vy>y1)y1=vy; }
    if (all) continue;
    if (shape===undefined) shape=shapeM(P,sh);
    const ex=shape?exactShare(polys,shape):null; if (ex!=null){ if (ex<0.99999) r.set(i,ex); continue; }
    const N=32; let lot=0, hit=0;
    for (let a=0;a<N;a++) for (let b=0;b<N;b++){ const x=x0+(x1-x0)*(a+.5)/N, y=y0+(y1-y0)*(b+.5)/N; if (!inLotM(polys,x,y)) continue; lot++; if (inside(x,y)) hit++; }
    if (lot&&hit<lot) r.set(i,hit/lot); }
  if (miss.length){ const job=needLots(P,miss).then(()=>{ parkCache.delete(key); refreshSoon(); }).catch(err=>console.warn("park outlines:",err));
    pending.add(job); job.finally(()=>pending.delete(job)); return r; }
  if (parkCache.size>100) parkCache.clear(); parkCache.set(key,r); return r;
}
const statOpts=(P,sel,idx)=>st.opts.park==="whole"?st.opts:{...st.opts,parkF:parkFrac(P,sel,idx)};

function circlePoly(cx,cy,m,K=360){ const mr=m*Math.sqrt((2*Math.PI/K)/Math.sin(2*Math.PI/K)), o=[]; for (let k=0;k<=K;k++){ const t=k/K*2*Math.PI; o.push([cx+Math.cos(t)*mr,cy+Math.sin(t)*mr]); } return o; }
function exactIn(polys, shape){ const PC=window.polygonClipping; if (!PC) return null;
  try { const A=lotAreaM(polys); if (!A) return null; return PC.intersection(polys,shape).reduce((s,p)=>s+ringArea(p[0])-p.slice(1).reduce((t,h)=>t+ringArea(h),0),0)/A; } catch(err){ return null; } }
function lotsInCircles(P, pts, m, mode, miss){
  const lat0=pts[0][1], G=geoPlane(pts[0][0],lat0), Gs=pts.map(([x,y])=>geoPlane(x,y)), [ox,oy]=P.origin, LL=([x,y])=>[x/KX+ox,y/MLAT+oy], T=v=>G.f(...LL(v));
  const ss=1.001*Math.max(eLng(lat0-0.05)/KX,eLat(lat0+0.05)/MLAT), E=0.5, S=polys=>polys.map(p=>p.map(r=>r.map(T)));
  const out=[], C=pts.map(([x,y])=>G.f(x,y)), r2=m*m, inK=(k,lng,lat)=>{ const [u,v]=Gs[k].f(lng,lat); return u*u+v*v<=r2; };
  const inAnyLL=(lng,lat)=>{ for (let k=0;k<Gs.length;k++) if (inK(k,lng,lat)) return true; return false; };
  const ownPlane=(raw,k)=>raw.map(p=>p.map(r=>r.map(v=>Gs[k].f(...LL(v)))));
  const circG=(k,K=360)=>circlePoly(0,0,m,K).map(([u,v])=>G.f(...Gs[k].inv(u,v)));
  const clipIn=(polys,circ)=>polys.reduce((s,poly)=>s+clipConvex(poly[0],circ)-poly.slice(1).reduce((t,h)=>t+clipConvex(h,circ),0),0);
  let a=180,b=90,c=-180,d=-90; for (const [x,y] of pts){ if(x<a)a=x; if(x>c)c=x; if(y<b)b=y; if(y>d)d=y; }
  const cand=lotsNear(P,a-(m+1)/eLng(lat0+0.05),b-(m+1)/eLat(lat0),c+(m+1)/eLng(lat0+0.05),d+(m+1)/eLat(lat0));
  if (mode==="center"){
    for (const i of cand) if (inAnyLL(...LL([P.X[i],P.Y[i]]))) out.push(i);
    return Uint32Array.from(out).sort(); }
  for (const i of cand){
    const [x,y]=T([P.X[i],P.Y[i]]);
    const rad=P.lotRad[i]*ss+0.05; let full=false; const near=[];
    for (let k=0;k<C.length;k++){ const q=C[k], dd=Math.hypot(x-q[0],y-q[1]); if (dd+rad<=m-E){ full=true; break; } if (dd-rad<=m+E) near.push(k); }
    if (full){ out.push(i); continue; }
    if (!near.length) continue;
    const B0=boxOf(P,i), bq=[T([B0[0],B0[1]]),T([B0[2],B0[1]]),T([B0[0],B0[3]]),T([B0[2],B0[3]])], bx0=Math.min(...bq.map(p=>p[0]))-0.05, by0=Math.min(...bq.map(p=>p[1]))-0.05, bx1=Math.max(...bq.map(p=>p[0]))+0.05, by1=Math.max(...bq.map(p=>p[1]))+0.05;
    if (near.some(k=>{ const [cx,cy]=C[k]; return (Math.max(cx-bx0,bx1-cx))**2+(Math.max(cy-by0,by1-cy))**2<=(m-E)**2; })){ out.push(i); continue; }
    if (!near.some(k=>{ const [cx,cy]=C[k], dx=Math.max(bx0-cx,0,cx-bx1), dy=Math.max(by0-cy,0,cy-by1); return dx*dx+dy*dy<=(m+E)**2; })) continue;
    const cin=inAnyLL(...LL([P.X[i],P.Y[i]]));
    if (mode==="all" && C.length===1 && !cin) continue;
    const raw=lotRingsM(P,i);
    if (!raw){ if (miss) miss.push(i); if (cin) out.push(i); continue; }
    if (!raw.length) continue; const polys=S(raw);

    let reach=0, ex0=Infinity, ey0=Infinity, ex1=-Infinity, ey1=-Infinity;
    for (const poly of polys) for (const [vx,vy] of poly[0]){ const dv=Math.hypot(vx-x,vy-y); if (dv>reach) reach=dv; if(vx<ex0)ex0=vx; if(vx>ex1)ex1=vx; if(vy<ey0)ey0=vy; if(vy>ey1)ey1=vy; }
    near.length=0; let whole=false;
    for (let k=0;k<C.length;k++){ const q=C[k], dd=Math.hypot(x-q[0],y-q[1]); if (dd+reach<=m-E){ whole=true; break; } if (dd-reach<=m+E) near.push(k); }
    if (whole){ out.push(i); continue; }
    if (!near.length) continue;
    let ok=false;
    if (mode==="touch") ok=near.some(k=>{ const pq=ownPlane(raw,k); return inLotM(pq,0,0)||edgeDist(pq,0,0)<=m; });
    else if (mode==="all") ok=raw.every(poly=>poly[0].every(v=>inAnyLL(...LL(v))));
    else { const A=lotAreaM(polys); if (!A) continue;
      const one=(k,K)=>{ const pq=ownPlane(raw,k); return clipIn(pq,circlePoly(0,0,m,K))/lotAreaM(pq); };
      const each=near.map(k=>{ const v=one(k,360); return Math.abs(v-0.5)<0.002?one(k,4096):v; });
      const lo=Math.max(...each), hi=each.reduce((s,v)=>s+v,0);
      if (lo>=0.5||near.length===1) ok=lo>=0.5; else if (hi<0.5) ok=false;
      else { let sh=null; try { const un=K=>exactIn(polys,window.polygonClipping.union(...near.map(k=>[circG(k,K)]))); sh=un(360); if (sh!=null&&Math.abs(sh-0.5)<0.002) sh=un(4096); } catch(err){ sh=null; }
        ok=(sh!=null?sh:shareInside(polys,[ex0,ey0,ex1,ey1],(px,py)=>inAnyLL(...G.inv(px,py))))>=0.5; } }
    if (ok) out.push(i); }
  return Uint32Array.from(out).sort();
}
function segCross(a,b,c,d){ const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])); return o(a,b,c)!==o(a,b,d)&&o(c,d,a)!==o(c,d,b); }
function segHitsBox(p,q,x0,y0,x1,y1){
  if (Math.max(p[0],q[0])<x0||Math.min(p[0],q[0])>x1||Math.max(p[1],q[1])<y0||Math.min(p[1],q[1])>y1) return false;
  const A=[x0,y0],B=[x1,y0],Cc=[x1,y1],D=[x0,y1];
  return segCross(p,q,A,B)||segCross(p,q,B,Cc)||segCross(p,q,Cc,D)||segCross(p,q,D,A);
}

function lotsInRing(P, ring, mode, miss){
  const out=[]; let x0=180,y0=90,x1=-180,y1=-90;
  for (const [x,y] of ring){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  const R=ring.map(([x,y])=>toM(P,x,y)), [rx0,ry0]=toM(P,x0,y0), [rx1,ry1]=toM(P,x1,y1);
  const cand=lotsNear(P,x0,y0,x1,y1);
  for (const i of cand){
    const x=P.X[i], y=P.Y[i];
    if (mode==="center"){ if (x>=rx0&&x<=rx1&&y>=ry0&&y<=ry1&&inRing(x,y,R)) out.push(i); continue; }
    const bb=boxOf(P,i); if (bb[2]<rx0||bb[0]>rx1||bb[3]<ry0||bb[1]>ry1) continue;
    let corners=0; for (const [cx,cy] of [[bb[0],bb[1]],[bb[2],bb[1]],[bb[2],bb[3]],[bb[0],bb[3]]]) if (inRing(cx,cy,R)) corners++;
    let touches=R.some(([rx,ry])=>rx>=bb[0]&&rx<=bb[2]&&ry>=bb[1]&&ry<=bb[3]);
    if (!touches) for (let k=1;k<R.length&&!touches;k++) if (segHitsBox(R[k-1],R[k],bb[0],bb[1],bb[2],bb[3])) touches=true;
    if (!touches){ if (corners===4) out.push(i); continue; }
    const cin=inRing(x,y,R);
    const polys=lotRingsM(P,i);
    if (!polys){ if (miss) miss.push(i); if (cin) out.push(i); continue; }
    if (!polys.length) continue;
    let vin=0, vtot=0, ex0=Infinity, ey0=Infinity, ex1=-Infinity, ey1=-Infinity;
    for (const poly of polys) for (const [vx,vy] of poly[0]){ vtot++; if (inRing(vx,vy,R)) vin++; if(vx<ex0)ex0=vx; if(vx>ex1)ex1=vx; if(vy<ey0)ey0=vy; if(vy>ey1)ey1=vy; }
    const eb=[ex0,ey0,ex1,ey1];
    const ringIn=R.some(([rx,ry])=>rx>=eb[0]&&rx<=eb[2]&&ry>=eb[1]&&ry<=eb[3]&&inLotM(polys,rx,ry));
    let ok;
    if (mode==="all") ok=vin===vtot&&!ringIn;
    else if (mode==="touch"){ ok=vin>0||ringIn;
      if (!ok) outer: for (const poly of polys){ const r=poly[0]; for (let k=1;k<r.length;k++) for (let j=1;j<R.length;j++) if (segCross(r[k-1],r[k],R[j-1],R[j])){ ok=true; break outer; } } }
    else if (vin===vtot&&!ringIn) ok=true; else if (vin===0&&!ringIn) ok=false;
    else { const sh=exactIn(polys,[R]); ok=(sh!=null?sh:shareInside(polys,eb,(px,py)=>inRing(px,py,R)))>=0.5; }
    if (ok) out.push(i); }
  return Uint32Array.from(out).sort();
}

function walkPts(sid){ const T=st.T; if(!T) return []; const s=T.byId.get(sid); if(!s) return [];
  const e=T.entrances.filter(x=>x.sid===sid).map(x=>[x.lng,x.lat]); return e.length?e:[[s.lng,s.lat]]; }
const selCache=new Map(), pending=new Set();
let refreshQ=false;

function refreshSoon(){ if (refreshQ) return; refreshQ=true; requestAnimationFrame(()=>{ refreshQ=false; drawSelection(); renderProfile(); }); }
function mergeIdx(lists){ let tot=0; for (const l of lists) tot+=l.length; const a=new Uint32Array(tot); let o=0; for (const l of lists){ a.set(l,o); o+=l.length; }
  a.sort(); let w=0; for (let k=0;k<a.length;k++) if (!k||a[k]!==a[k-1]) a[w++]=a[k]; return a.slice(0,w); }

function selIndices(P, sel, preview){
  const r=selIdx0(P,sel,preview); if (!sel.excl||!sel.excl.length) return r;
  const ex=new Set(sel.excl.map(b=>P.bblIdx.get(b)).filter(i=>i!=null)), o=r.filter(i=>!ex.has(i)); if (r.provisional) o.provisional=true; return o;
}
const exclOf=sel=>new Set(sel.excl||[]);
function toggleExclude(bbl){
  const P=st.P, i=P.bblIdx.get(bbl); if (i==null||!st.sels.length) return false;
  const ks=st.sels.map((e,k)=>k).filter(k=>exclOf(st.sels[k].sel).has(bbl)||selIdx0(P,st.sels[k].sel).includes(i));
  if (!ks.length){ toast("That lot isn't in the selection."); return false; }
  pushUndo(); const back=ks.some(k=>exclOf(st.sels[k].sel).has(bbl));
  ks.forEach(k=>{ const x=exclOf(st.sels[k].sel); back?x.delete(bbl):x.add(bbl); st.sels[k]={...st.sels[k],sel:{...st.sels[k].sel,excl:[...x]}}; if (!x.size) delete st.sels[k].sel.excl; });
  drawSelection(); renderProfile(); writeHash(); toast(back?`${addrOf(P,i)||"Lot"} is counted again.`:`${addrOf(P,i)||"Lot"} left out of the selection.`,"Undo",undo); return true;
}
function selIdx0(P, sel, preview){
  if (sel.type==="group"&&sel.minus&&sel.minus.length){ const a=selIdx0(P,{type:"group",parts:sel.parts},preview), b=mergeIdx(sel.minus.map(s=>selIndices(P,s,preview))), bs=new Set(b), o=a.filter(i=>!bs.has(i)); if (a.provisional||b.provisional) o.provisional=true; return o; }
  if (sel.type==="multi"||sel.type==="group"){ const parts=sel.parts.map(s=>selIndices(P,s,preview)), r=mergeIdx(parts);
    if (parts.some(x=>x.provisional)) r.provisional=true; return r; }
  if (!isShape(sel)) return rawIndices(P,sel);
  const key=P.id+"|"+(sel.type==="walk"&&st.T?st.T.file:"")+"|"+JSON.stringify([sel.type,sel.c,sel.m,sel.sid,sel.ring,clipOf(sel)]);
  let r=selCache.get(key); if (r) return r;
  const miss=[]; r=rawIndices(P,sel,miss);
  if (miss.length){ r.provisional=true; if (preview) return r;
    const job=needLots(P,miss).then(()=>{ if (selCache.get(key)===r) selCache.delete(key); refreshSoon(); }).catch(err=>console.warn("lot outlines:",err));
    pending.add(job); job.finally(()=>pending.delete(job)); }
  if (selCache.size>300) selCache.clear(); selCache.set(key,r); return r;
}

window.LP={ settled: async()=>{ while (pending.size) await Promise.all([...pending]); await new Promise(r=>requestAnimationFrame(r)); } };
function rawIndices(P, sel, miss){
  if (sel.type==="area"){ const ai=P.areaIdx.get(sel.kind+":"+sel.code); if (ai==null) return new Uint32Array(0);
    const [start,lots]=areaLots(P,sel.kind); return lots.slice(start[ai],start[ai+1]); }
  if (sel.type==="lots"){ const out=[]; for (const b of sel.bbls){ const i=P.bblIdx.get(b); if (i!=null) out.push(i); } return Uint32Array.from(out); }
  if (sel.type==="blocks"){ const parts=sel.keys.map(k=>P.blockIdx.get(k)).filter(v=>v!=null).map(j=>P.blkLots.subarray(P.blkStart[j],P.blkStart[j+1]));
    return mergeIdx(parts); }
  if (sel.type==="radius" || sel.type==="walk"){
    const pts = sel.type==="radius" ? [sel.c] : walkPts(sel.sid); if (!pts.length) return new Uint32Array(0);
    return lotsInCircles(P,pts,sel.m,clipOf(sel),miss); }
  return lotsInRing(P,sel.ring,clipOf(sel),miss);
}

function partTest(P, sel){
  if (sel.type==="radius"||sel.type==="walk"){ const pts=sel.type==="radius"?[sel.c]:walkPts(sel.sid); if (!pts.length) return ()=>false; const r2=sel.m*sel.m, G=pts.map(([cx,cy])=>geoPlane(cx,cy).f);
    return (x,y)=>G.some(f=>{ const [u,v]=f(x,y); return u*u+v*v<r2*0.9999; }); }
  const rings=selRings(P,sel), boxes=rings.map(r=>{ let a=180,b=90,c=-180,d=-90; for (const [x,y] of r){ if(x<a)a=x; if(x>c)c=x; if(y<b)b=y; if(y>d)d=y; } return [a,b,c,d]; });
  return (x,y)=>rings.some((r,i)=>{ const q=boxes[i]; return x>q[0]&&x<q[2]&&y>q[1]&&y<q[3]&&inRing(x,y,r); });
}
function unionOutline(P, parts){
  const tests=parts.map(p=>partTest(P,p)), out=[];
  parts.forEach((p,i)=>{ for (const ring of selRings(P,p)){ let run=[];
    for (let k=1;k<ring.length;k++){ const a=ring[k-1], b=ring[k], mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2;
      const hidden=tests.some((t,j)=>j!==i&&t(mx,my));
      if (!hidden){ if (!run.length) run.push(a); run.push(b); } else if (run.length){ out.push(run); run=[]; } }
    if (run.length) out.push(run); } });
  return out;
}

function selRings(P, sel){
  if (sel.type==="multi") return sel.parts.flatMap(s=>selRings(P,s));
  if (sel.type==="group") return unionOutline(P,sel.parts);
  if (sel.type==="radius") return [circle(sel.c,sel.m)];
  if (sel.type==="poly") return [sel.ring];
  if (sel.type==="walk"){ const pts=walkPts(sel.sid); return pts.length?[starUnion(pts,sel.m)]:[]; }
  if (sel.type==="lots"){ const ids=sel.bbls.map(b=>P.bblIdx.get(b)).filter(i=>i!=null), miss=ids.filter(i=>!geomOf(P,i));
    if (miss.length) needLots(P,miss).then(refreshSoon).catch(err=>console.warn("lot outlines:",err));
    return ids.flatMap(i=>(geomOf(P,i)||[]).map(p=>p[0])); }
  if (sel.type==="blocks"){ const js=sel.keys.map(k=>P.blockIdx.get(k)).filter(j=>j!=null), miss=js.filter(j=>!blockGeomOf(P,j));
    if (miss.length) needBlocks(P,miss).then(refreshSoon).catch(err=>console.warn("block outlines:",err));
    return js.flatMap(j=>(blockGeomOf(P,j)||[]).map(p=>p[0])); }
  const ai=P.areaIdx.get(sel.kind+":"+sel.code); return ai==null||!P.areas[ai].polys?[]:P.areas[ai].polys.map(p=>p[0]);
}

function lotLL(P,i){ const u=P.H.boxUnit||1e-5, B=P.box, o=4*i; return [P.lng[i]-B[o]*u,P.lat[i]-B[o+1]*u,P.lng[i]+B[o+2]*u,P.lat[i]+B[o+3]*u]; }
function selBox(P, sel){
  const grow=(a,b)=>!a?b:!b?a:[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])];
  const ofPts=(pts,m=0)=>pts.reduce((bx,[x,y])=>grow(bx,[x-m/eLng(y),y-m/eLat(y),x+m/eLng(y),y+m/eLat(y)]),null);
  if (sel.type==="multi"||sel.type==="group") return sel.parts.reduce((bx,s)=>grow(bx,selBox(P,s)),null);
  if (sel.type==="radius") return ofPts([sel.c],sel.m);
  if (sel.type==="walk") return ofPts(walkPts(sel.sid),sel.m);
  if (sel.type==="poly") return ofPts(sel.ring);
  if (sel.type==="area"){ const ai=P.areaIdx.get(sel.kind+":"+sel.code); return ai==null?null:P.areas[ai].bbox; }
  return Array.from(rawIndices(P,sel)).reduce((bx,i)=>grow(bx,lotLL(P,i)),null);
}
function groupName(sel){
  const P=sel.parts, n=P.length;
  if (sel.name) return sel.name;
  if (P.every(p=>p.type==="walk") && P.every(p=>p.m===P[0].m)) return `${miles(P[0].m)} around ${n} station${n===1?"":"s"}`;
  if (P.every(p=>p.type==="radius") && P.every(p=>p.m===P[0].m)) return `${n} circles of ${miles(P[0].m)}`;
  if (P.every(p=>p.type==="radius")) return `${n} circles combined`;
  if (P.every(p=>p.type==="walk")) return `Walksheds around ${n} stations`;
  return `${n} areas combined`;
}
function groupTitle(P, sel, count){
  if (sel.minus) return [groupName(sel), `${fmt(count)} lots within ${miles(sel.parts[0].m)} of a proposed station and not within ${miles(sel.parts[0].m)} of an existing subway entrance (straight-line)`];
  const cl=clipsIn(sel), ph=cl.length===1?CLIP_PHRASE[cl[0]]:"counted by each part's rule,";
  const kinds=sel.parts.every(p=>p.type==="walk")?"walksheds":sel.parts.every(p=>p.type==="radius")?"circles":"areas";
  return [groupName(sel), `One merged area: ${fmt(count)} lots ${ph} any of its ${sel.parts.length} ${kinds}; lots in overlaps count once`];
}
const miles = m => { const mi=m/1609.344; return mi>=0.1 ? (Math.round(mi*100)/100)+" mi" : Math.round(m*3.28084)+" ft"; };
function selTitle(P, sel, count){
  if (sel.type==="multi"){ const tot=sel.parts.reduce((a,s)=>a+selIndices(P,s).length,0);
    return [`${sel.parts.length} selections combined`, `${fmt(count)} lots in total`+(tot>count?`; ${fmt(tot-count)} fall in more than one selection and count once`:"")]; }
  if (sel.type==="area"){ const a=P.areas[P.areaIdx.get(sel.kind+":"+sel.code)];
    return [a?a.name:sel.code,(KIND_NAME[sel.kind]||"Area")+`, ${fmt(count)} lots`]; }
  if (sel.type==="lots"){ if (sel.bbls.length===1){ const i=P.bblIdx.get(sel.bbls[0]), p=bblParts(sel.bbls[0]);
      return [i!=null&&addrOf(P,i)?addrOf(P,i):`BBL ${sel.bbls[0]}`, i!=null?`${P.dict.lu[P.lu[i]]}${P.dict.zone[P.zone[i]]?`\nZoning district ${P.dict.zone[P.zone[i]]}`:""}`:`${BORO[p.boro]}, block ${p.block}, lot ${p.lot}`]; }
    return [`${fmt(count)} selected lots`, `${MOD}-click lots to add or remove them`]; }
  if (sel.type==="blocks") return [sel.keys.length===1?blockName(sel.keys[0]):`${sel.keys.length} tax blocks`, `${fmt(count)} lots`+(sel.keys.length>1?`; ${MOD}-click blocks to add or remove`:"")];
  if (sel.type==="group") return groupTitle(P,sel,count);
  const ph=CLIP_PHRASE[clipOf(sel)];
  if (sel.type==="walk"){ const s=st.T&&st.T.byId.get(sel.sid), ne=st.T?st.T.entrances.filter(x=>x.sid===sel.sid).length:0;
    return [`${miles(sel.m)} around ${s?s.name:"station"}`, `${fmt(count)} lots ${ph} ${ne?`the ${miles(sel.m)} walkshed of its ${ne} entrance${ne===1?"":"s"}`:`${miles(sel.m)} of the station (no entrance data)`} (straight-line)`]; }
  if (sel.type==="radius") return [sel.label||`Within ${miles(sel.m)} of a point`, `${fmt(count)} lots ${ph} the circle`];
  return ["Drawn area", `${fmt(count)} lots ${ph} the boundary`];
}

function ubClean(a){ return [1,...[...new Set(a.map(x=>Math.round(+x)))].filter(x=>x>1&&x<=65535).sort((x,y)=>x-y)]; }
function ubCls(S,u){ let lo=0, hi=S.length-1; while (lo<hi){ const m=(lo+hi+1)>>1; if (S[m]<=u) lo=m; else hi=m-1; } return lo; }
function ubLbl(S,k){ const lo=S[k], hi=k<S.length-1?S[k+1]-1:null; return hi==null?`${fmt(lo)}+ units`:lo===hi?`${lo} unit${lo>1?"s":""}`:`${fmt(lo)}–${fmt(hi)} units`; }
function ubStarts(){ return st.map.ubStarts; }
function ubDefault(){ return ubStarts().join()===UB_STARTS.join(); }
var UB_BAND=[[1,1],[2,2],[3,3],[4,4],[5,9],[10,19],[20,49],[50,99],[100,65535]];
var ubSplitCache=new Map();
function ubSplit(key){ const P=st.P, S=ubStarts(), ck=P.id+"|"+S.join()+"|"+key; let r=ubSplitCache.get(ck); if (r) return r;
  r=UB_BAND.map(([lo,hi])=>{ const a=ubCls(S,lo), b=ubCls(S,hi); return a===b?a:null; });
  const split=new Map(); r.forEach((k,b)=>{ if (k==null) split.set(b,new Map()); });
  if (split.size) for (let i=0;i<P.n;i++){ const m=split.get(P.ub[i]); if (!m) continue; const k=ubCls(S,P.units[i]), id=key==="b"?Math.round(P.bbl[i]):i; (m.get(k)||m.set(k,[]).get(k)).push(id); }
  const out={whole:r,split}; if (ubSplitCache.size>8) ubSplitCache.clear(); ubSplitCache.set(ck,out); return out; }
function ubClsExpr(key,u,none,unk){ const {whole,split}=ubSplit(key), m=["match",u];
  whole.forEach((k,b)=>{ if (k!=null){ m.push(b,k); return; } const g=[...split.get(b).entries()].sort((x,y)=>y[1].length-x[1].length);
    if (g.length<2){ m.push(b,g.length?g[0][0]:ubCls(ubStarts(),UB_BAND[b][0])); return; }
    const inner=["match",["get",key]]; g.slice(1).forEach(([k,ids])=>inner.push(ids,k)); inner.push(g[0][0]); m.push(b,inner); });
  m.push(UB_NONE,none); m.push(unk); return m; }
const ubLotCls=()=>ubClsExpr("i",["coalesce",["get","ub"],-1],UB_NONE,UB_UNK);
function setYbBr(br){ st.map.ybBr=[...new Set(br)].sort((a,b)=>a-b); st.map.hidden.yb.clear();
  try{ st.map.ybBr.join()===YB_BR0.join()?localStorage.removeItem("lp-yb-br"):localStorage.setItem("lp-yb-br",JSON.stringify(st.map.ybBr)); }catch(_){}
  setColors(C=>{ delete C.custom.yb; }); }
function setFcBr(br){ st.map.fcBr=[...new Set(br.map(x=>Math.round(x*100)/100))].filter(x=>x).sort((a,b)=>a-b); st.map.hidden.fc.clear();
  try{ fcDefault()?localStorage.removeItem("lp-fc-br"):localStorage.setItem("lp-fc-br",JSON.stringify(st.map.fcBr)); }catch(_){}
  setColors(C=>{ delete C.custom.fc; }); }
function setUbStarts(a){ st.map.ubStarts=ubClean(a); st.map.hidden.ub.clear(); if (st.bldg.hid) st.bldg.hid.ub.clear();
  try{ localStorage.removeItem("lp-ub-div"); ubDefault()?localStorage.removeItem("lp-ub-starts"):localStorage.setItem("lp-ub-starts",JSON.stringify(st.map.ubStarts)); }catch(_){}
  setColors(C=>{ delete C.custom.ub; }); }
const groupColors = n => n===1?[UB_RAMP[4]]:n>9?lerpCols(UB_RAMP,n):Array.from({length:n},(_,i)=>UB_RAMP[Math.round(i*8/(n-1))]);
const ubLabels=S=>(S.ub0?["0 units"]:[]).concat(S.starts.map((x,k)=>ubLbl(S.starts,k)));
const ubColors=S=>(S.ub0?[UB_ZERO]:[]).concat(groupColors(S.starts.length));
const MIX_CLASSES=[["Residential only","#F5D77B"],["Mixed, mostly residential","#F0A651"],["Mixed, about half and half","#DD7140"],["Mixed, mostly commercial","#BF4140"],["Commercial only","#8E2B4A"],["Neither recorded",NODATA]];
const mixClass=r=>r===255?5:r===100?0:r===0?4:r>=75?1:r>=25?2:3;

const NUM_OPS=[["lt","less than"],["le","at most"],["eq","exactly"],["ne","not"],["ge","at least"],["gt","more than"],["bw","between"],["unk","unknown"]];
const YEAR_OPS=[["lt","before"],["le","in or before"],["eq","in"],["ne","not in"],["ge","in or after"],["gt","after"],["bw","between"],["unk","unknown"]];
const RULE_FIELDS={
  lu:{name:"Land use", verb:"is", t:"cat", ops:[["is",""],["not","not"]]},
  ub:{name:"Housing units", verb:"are", t:"num", ops:NUM_OPS, step:1},
  fl:{name:"Floors", verb:"are", t:"num", ops:NUM_OPS, step:1},
  yb:{name:"Year built", verb:"is", t:"num", ops:YEAR_OPS, step:1},
  bf:{name:"Built FAR", verb:"is", t:"num", ops:NUM_OPS, step:0.1},
  la:{name:"Lot area", verb:"is", t:"num", ops:NUM_OPS, step:500, unit:"sq ft"},
  zn:{name:"Zoning district", verb:"", t:"zn", ops:[["pre","starts with"],["npre","doesn't start with"],["eq","is"],["ne","is not"],["unk","is none"]]},
  boro:{name:"Borough", verb:"is", t:"geo", ops:[["is",""],["not","not"]]},
  nta:{name:"Neighborhood", verb:"is", t:"geo", ops:[["is",""],["not","not"]]},
  cd:{name:"Community district", verb:"is", t:"geo", ops:[["is",""],["not","not"]]}};
const RULE_DEFAULT={lu:8,ub:5,yb:1900,fl:4,bf:1,la:2000,zn:"PARK",boro:1};
const RULE_DEFAULT2={ub:10,yb:1950,fl:6,bf:2,la:5000};
const RULE_FIRST={lu:"is",ub:"lt",yb:"lt",fl:"lt",bf:"lt",la:"lt",zn:"pre",boro:"is",nta:"is",cd:"is"};
const RULE_QUICK=[["Parks and open space",{f:"lu",op:"is",v:8}],["Vacant land",{f:"lu",op:"is",v:10}],["Parking",{f:"lu",op:"is",v:9}],["0 housing units",{f:"ub",op:"eq",v:0}]];
const ruleOp=r=>r.f==="ub"&&r.op==="zero"?"eq":r.op;
const ruleNeedsV=r=>r.op!=="zero"&&r.op!=="unk";
const ruleFields=P=>Object.keys(RULE_FIELDS).filter(k=>k!=="cd"||P.cd);
const geoOpts=(P,k)=>k==="boro"?Object.entries(BORO).map(([b,t])=>[+b,t]):P.areas.filter(a=>a.kind===k).map(a=>[a.code,a.name]).sort((a,b)=>String(a[1]).localeCompare(String(b[1]),undefined,{numeric:true}));
function ruleVal(P,f,v){ if (f==="lu") return P.dict.lu[v]; if (f==="zn") return String(v).toUpperCase(); if (f==="bf") return fmt(v,2); if (f==="la") return fmt(v)+" sq ft";
  if (f==="boro") return BORO[v]||String(v); if (RULE_FIELDS[f].t==="geo"){ const a=P.areas[P.areaIdx.get(f+":"+v)]; return a?a.name:String(v); } return f==="yb"?String(v):fmt(v); }
function ruleText(r){ const F=RULE_FIELDS[r.f], o=ruleOp(r), op=(F.ops.find(x=>x[0]===o)||F.ops[0])[1], P=st.P;
  const v=!ruleNeedsV(r)?"":o==="bw"?`${ruleVal(P,r.f,Math.min(r.v,r.v2))} and ${ruleVal(P,r.f,Math.max(r.v,r.v2))}`:ruleVal(P,r.f,r.v);
  return [F.name,F.verb,op,v].filter(Boolean).join(" "); }
const zoneIdsFor=(P,r)=>{ const t=String(r.v||"").trim().toUpperCase(), o=r.op, out=[];
  P.dict.zone.forEach((z,i)=>{ const s=String(z||"").toUpperCase(); if (o==="unk"?!z:o==="eq"?t&&s===t:o==="ne"?!!z&&s!==t:o==="npre"?!!z&&!s.startsWith(t):t&&s.startsWith(t)) out.push(i); }); return out; };
const numCmp=(o,v,v2)=>{ const lo=Math.min(v,v2), hi=Math.max(v,v2);
  return o==="lt"?x=>x<v:o==="le"?x=>x<=v:o==="eq"?x=>x===v:o==="ne"?x=>x!==v:o==="ge"?x=>x>=v:o==="gt"?x=>x>v:o==="bw"?x=>x>=lo&&x<=hi:()=>false; };
function ruleCond(P,r){
  const o=ruleOp(r), v=r.v;
  const num=(get,ok,sc=1)=>{ if (o==="unk") return i=>!ok(i); const c=numCmp(o,Math.round(v*sc),Math.round((r.v2==null?v:r.v2)*sc)); return i=>ok(i)&&c(get(i)); };
  switch(r.f){
    case "lu": return o==="not"?i=>P.lu[i]!==v:i=>P.lu[i]===v;
    case "ub": return num(i=>P.ub[i]===UB_NONE?0:P.units[i],i=>P.ub[i]!==UB_UNK);
    case "yb": return num(i=>P.year[i],i=>P.year[i]>0);
    case "fl": { const F=P.floors; if (!F) return o==="unk"?()=>true:()=>false; return num(i=>F[i],i=>F[i]>0); }
    case "bf": { const B=P.bfar; return num(i=>Math.round(B[i]*100),i=>!Number.isNaN(B[i]),100); }
    case "la": return num(i=>P.area[i],i=>P.area[i]>0);
    case "zn": { const ids=new Set(zoneIdsFor(P,r)); return i=>ids.has(P.zone[i]); }
    case "boro": return o==="not"?i=>Math.floor(P.bbl[i]/1e9)!==v:i=>Math.floor(P.bbl[i]/1e9)===v;
    default: { const A=P[r.f], ai=P.areaIdx.get(r.f+":"+v); if (!A||ai==null) return o==="not"?()=>true:()=>false; return o==="not"?i=>A[i]!==ai:i=>A[i]===ai; }
  }
}
function ruleHit(P,r){ const c=ruleCond(P,r); return r.keep?i=>!c(i):c; }
function ruleTest(P,rules){
  if (!rules||!rules.length) return null;
  const fs=rules.map(r=>ruleHit(P,r));
  return fs.length===1?fs[0]:i=>{ for (const f of fs) if (f(i)) return true; return false; };
}
const ruleExprCache=new Map();
function idsExpr(P,c){ const hit=[], miss=[]; let a=-1,b=-1;
  for (let i=0;i<P.n;i++){ if (c(i)){ hit.push(i); if (a<0) a=i; b=i; } else miss.push(i); }
  if (!hit.length) return false; if (!miss.length) return true; const I=["get","i"];
  if (b-a+1===hit.length) return ["all",[">=",I,a],["<=",I,b]];
  return hit.length<=miss.length?["match",I,hit,true,false]:["match",I,miss,false,true]; }
function ubExpr(P,c){ const codes=new Map();
  for (let i=0;i<P.n;i++){ const b=P.ub[i]; let e=codes.get(b); if (!e) codes.set(b,e={hit:[],miss:[]}); (c(i)?e.hit:e.miss).push(i); }
  const yes=[], m=["match",["coalesce",["get","ub"],-1]], I=["get","i"];
  for (const [b,e] of codes){ if (!e.hit.length) continue; if (!e.miss.length){ yes.push(b); continue; }
    m.push(b,e.hit.length<=e.miss.length?["match",I,e.hit,true,false]:["match",I,e.miss,false,true]); }
  if (yes.length) m.push(yes,true); if (m.length===2) return false; m.push(false); return m; }
function ruleCondExpr(P,r){
  const g=k=>["coalesce",["get",k],-1], o=ruleOp(r), v=r.v, v2=r.v2==null?v:r.v2;
  const num=(x,known,sc=1)=>{ if (o==="unk") return ["!",known]; const a=Math.round(v*sc), b=Math.round(v2*sc), lo=Math.min(a,b), hi=Math.max(a,b);
    const c=o==="lt"?["<",x,a]:o==="le"?["<=",x,a]:o==="eq"?["==",x,a]:o==="ne"?["!=",x,a]:o==="ge"?[">=",x,a]:o==="gt"?[">",x,a]:["all",[">=",x,lo],["<=",x,hi]]; return ["all",known,c]; };
  switch(r.f){
    case "lu": return [o==="not"?"!=":"==",g("lu"),v];
    case "yb": case "fl": { const x=g(r.f); return num(x,[">",x,0]); }
    case "bf": { const x=g("bf"); return num(x,[">=",x,0],100); }
    case "zn": { const ids=zoneIdsFor(P,r); return ids.length?["in",g("zn"),["literal",ids]]:false; }
  }
  const k=P.id+"|"+ruleKey({...r,keep:false}); if (ruleExprCache.has(k)) return ruleExprCache.get(k);
  const c=ruleCond(P,r), e=r.f==="ub"?ubExpr(P,c):idsExpr(P,c); if (ruleExprCache.size>12) ruleExprCache.clear(); ruleExprCache.set(k,e); return e;
}
function ruleExpr(P,r){ const e=ruleCondExpr(P,r); return !r.keep?e:e===true?false:e===false?true:["!",e]; }
const ruleKey=r=>JSON.stringify([r.f,ruleOp(r),ruleNeedsV(r)?r.v:null,ruleNeedsV(r)&&ruleOp(r)==="bw"?r.v2:null,!!r.keep]);
const ruleCountCache=new Map();
function ruleCount(P,rules){ const key=P.id+"|"+rules.map(ruleKey).join(); if (ruleCountCache.has(key)) return ruleCountCache.get(key);
  const t=ruleTest(P,rules); let n=0; if (t) for (let i=0;i<P.n;i++) if (t(i)) n++; ruleCountCache.set(key,n); return n; }
const lowerFirst=t=>t.charAt(0).toLowerCase()+t.slice(1);
const ruleChip=(r,map)=>r.keep?`${map?"Show only":"Count only"} where ${lowerFirst(ruleText(r))}`:ruleText(r);
function rulesHTML(side){
  const map=side==="map", R=map?st.rules:st.opts.rules, f=st.ruleForm&&st.ruleForm.side===side?st.ruleForm:null, P=st.P;
  const cp=map?R:[...R,...[...st.opts.luExcl].map(k=>({f:"lu",op:"is",v:k}))];
  let h=R.length?`<div class="rchips">${R.map((r,k)=>`<span class="rchip">${esc(ruleChip(r,map))}<button data-rdel="${k}" aria-label="Remove this rule" title="Remove this rule">×</button></span>`).join("")}</div>`:"";
  if (R.length&&map) h+=`<div class="rnote">${fmt(ruleCount(P,R))} lots hidden in every map view</div>`;
  if (f){ const F=RULE_FIELDS[f.f], need=ruleNeedsV(f), opts=(a,cur)=>a.map(([k,t])=>`<option value="${esc(k)}"${String(k)===String(cur)?" selected":""}>${esc(t)}</option>`).join("");
    const numIn=(a,v)=>`<input data-${a} type="number" value="${esc(v==null?"":v)}" step="${F.step||1}" min="0" aria-label="${a==="rv"?"Value":"Second value"}">`;
    const val=!need?"":F.t==="cat"?`<select data-rv aria-label="Land use">${opts(P.dict.lu.map((t,i)=>[i,t]),f.v)}</select>`
      :F.t==="geo"?`<select data-rv aria-label="${F.name}">${opts(geoOpts(P,f.f),f.v)}</select>`
      :F.t==="zn"?`<input data-rv type="text" value="${esc(f.v)}" placeholder="e.g. PARK, R6, M1" spellcheck="false" aria-label="District code">`
      :f.op==="bw"?`${numIn("rv",f.v)}<span class="rand">and</span>${numIn("rv2",f.v2)}${F.unit?`<span class="rand">${F.unit}</span>`:""}`:`${numIn("rv",f.v)}${F.unit?`<span class="rand">${F.unit}</span>`:""}`;
    h+=`<div class="rform"><div class="rrow2"><select data-rkeep aria-label="What to do">${opts(map?[["0","Hide lots where"],["1","Show only lots where"]]:[["0","Leave out lots where"],["1","Count only lots where"]],f.keep?"1":"0")}</select></div>`+
      `<div class="rrow2"><select data-rf aria-label="Field">${opts(ruleFields(P).map(k=>[k,RULE_FIELDS[k].name]),f.f)}</select>`+
      `<select data-rop aria-label="Condition">${opts(F.ops.map(([k,t])=>[k,[F.verb,t].filter(Boolean).join(" ")]),f.op)}</select></div>`+
      (need?`<div class="rrow2">${val}</div>`:"")+
      `<div class="rrow2 rbtns"><button class="mini" data-rcancel>Cancel</button><button class="mini on" data-rok>${f.keep?(map?"Show only these":"Count only these"):(map?"Hide":"Leave out")}</button></div>`+
      `<div class="rquick">Common: ${RULE_QUICK.map(([t],k)=>`<button class="linkbtn" data-rq="${k}">${lowerFirst(t)}</button>`).join(", ")}</div></div>`; }
  else h+=`<div class="ract"><button class="mini" data-radd>${R.length?"Add another rule":map?"Hide lots by a rule":"Leave out lots by a rule"}</button>${cp.length?`<button class="mini" data-rcopy title="Copy these rules to the ${map?"profile figures":"map"}. After that the two sides stay separate.">Copy to ${map?"profile":"map"}</button>`:""}</div>`;
  return h;
}
function renderRules(){ const m=$("#mapRules"), p=$("#profRules"); if (m) m.innerHTML=rulesHTML("map"); if (p) p.innerHTML=rulesHTML("prof"); }
function rulesChanged(side){ if (side==="map") restyleLots(true); else renderProfile(); renderRules(); }
function ruleFormReset(f,k){ f.f=k; f.op=RULE_FIRST[k]; const F=RULE_FIELDS[k]; f.v=F.t==="geo"?(k==="boro"?1:(geoOpts(st.P,k)[0]||[""])[0]):RULE_DEFAULT[k]; f.v2=RULE_DEFAULT2[k]; }
function rulesClick(e){
  const box=e.currentTarget, side=box.id==="mapRules"?"map":"prof", R=side==="map"?st.rules:st.opts.rules, t=e.target;
  const d=t.closest("[data-rdel]"); if (d){ R.splice(+d.dataset.rdel,1); return rulesChanged(side); }
  if (t.closest("[data-radd]")){ st.ruleForm={side,keep:false}; ruleFormReset(st.ruleForm,"lu"); return renderRules(); }
  if (t.closest("[data-rcancel]")){ st.ruleForm=null; return renderRules(); }
  const add=r=>{ if (!R.some(x=>ruleKey(x)===ruleKey(r))) R.push(r); st.ruleForm=null; rulesChanged(side); };
  const q=t.closest("[data-rq]"); if (q) return add({...RULE_QUICK[+q.dataset.rq][1]});
  if (t.closest("[data-rok]")){ const f=st.ruleForm; if (!f) return; const F=RULE_FIELDS[f.f], r={f:f.f,op:f.op}; if (f.keep) r.keep=true;
    if (ruleNeedsV(f)){
      if (F.t==="zn"){ const x=String(f.v||"").trim().toUpperCase(); if (!x) return box.querySelector("[data-rv]").focus(); r.v=x; }
      else if (F.t==="geo") r.v=f.f==="boro"?+f.v:String(f.v);
      else { const x=+f.v; if (f.v===""||f.v==null||!Number.isFinite(x)) return box.querySelector("[data-rv]").focus(); r.v=x;
        if (f.op==="bw"){ const y=+f.v2; if (f.v2===""||f.v2==null||!Number.isFinite(y)) return box.querySelector("[data-rv2]").focus(); r.v=Math.min(x,y); r.v2=Math.max(x,y); } } }
    return add(r); }
  if (t.closest("[data-rcopy]")){ const toMap=side==="prof", src=toMap?[...st.opts.rules,...[...st.opts.luExcl].map(k=>({f:"lu",op:"is",v:k}))]:st.rules, dst=toMap?st.rules:st.opts.rules;
    for (const r of src) if (!dst.some(x=>ruleKey(x)===ruleKey(r))) dst.push({...r});
    toMap?restyleLots(true):renderProfile(); renderRules();
    const nb=box.querySelector("[data-rcopy]"); if (nb){ const was=nb.textContent; nb.textContent="Copied"; setTimeout(()=>{ if (nb.isConnected) nb.textContent=was; },1400); } }
}
function rulesInput(e){
  const f=st.ruleForm, t=e.target; if (!f) return;
  if (t.matches("[data-rkeep]")){ f.keep=t.value==="1"; return renderRules(); }
  if (t.matches("[data-rf]")){ ruleFormReset(f,t.value); return renderRules(); }
  if (t.matches("[data-rop]")){ f.op=t.value; return renderRules(); }
  if (t.matches("[data-rv]")) f.v=t.value;
  if (t.matches("[data-rv2]")) f.v2=t.value;
}
function parseGroups(text){
  const toks=text.split(/[,;|·]/).map(t=>t.trim()).filter(Boolean);
  if (!toks.length) return {err:"Type groups such as 1, 2, 3-6, 7+"};
  let expect=1; const starts=[];
  for (let t=0;t<toks.length;t++){ const tok=toks[t]; let m,a,b;
    if ((m=tok.match(/^(\d+)\s*\+$/))){a=+m[1];b=null;} else if((m=tok.match(/^(\d+)\s*[-–—]\s*(\d+)$/))){a=+m[1];b=+m[2];}
    else if((m=tok.match(/^(\d+)$/))){a=b=+m[1];} else return {err:`"${tok}" isn't a group. Use a number (2), a range (3-6) or an open group (7+).`};
    if (a!==expect) return {err:`Groups need to run in order without gaps: the next group should start at ${expect}, not "${tok}".`};
    starts.push(a); const last=t===toks.length-1;
    if (b==null){ if(!last) return {err:`"${tok}" covers every larger size, so it has to be the last group.`}; expect=Infinity; }
    else { if(b<a) return {err:`"${tok}" runs backwards.`}; expect=b+1; } }
  if (expect!==Infinity) return {err:`Finish with an open group such as ${expect}+ so every building is counted.`};
  return {starts};
}
const divText = S => S.map((lo,k)=>{ const hi=k<S.length-1?S[k+1]-1:null; return hi==null?lo+"+":lo===hi?""+lo:lo+"-"+hi; }).join(", ");

function median(arr){ if(!arr.length) return null; const a=Float64Array.from(arr).sort(), m=a.length>>1; return a.length%2?a[m]:(a[m-1]+a[m])/2; }

function computeStats(P, idx, o, allLots){
  const starts=o.ubS, z0=o.ub0?1:0, G=starts.length+z0;
  const rt=ruleTest(P,o.rules||[]), FA=farA(P), adj=FA!==P, FV=P.far?fcView(P):null;
  const S={lots:0,area:0,units:0,resLots:0,starts,ub0:!!z0,ub0n:0,ubUnk:0,ruleOut:0, luL:new Float64Array(12),luA:new Float64Array(12),luU:new Float64Array(12),
    ubL:new Float64Array(G),ubA:new Float64Array(G),ubU:new Float64Array(G), mxL:new Float64Array(MIX_CLASSES.length),mxA:new Float64Array(MIX_CLASSES.length),mxU:new Float64Array(MIX_CLASSES.length), mixed:0, mixedUnits:0, flL:new Float64Array(9),flA:new Float64Array(9),flU:new Float64Array(9), fcL:new Float64Array(fcLay().m+3), zone:new Map(),
    dec:new Float64Array(DECADES.length), ybc:new Float64Array(YB_CLASSES.length), dictZone:P.dict.zone, filtered:0, ids:[],
    hasFar:!!P.far&&!allLots, ageLots:0, dqLots:0, dqUnits:0, parkOut:0, parkCut:0, zcL:new Float64Array(8), zcN:0};
  const hasFar=S.hasFar;
  const areas=[],built=[],years=[]; let sm=0,sd=0,nd=0,over=0,under=0,bfa=0,mfa=0,low=0,room=0; const maxs=[],diffs=[];
  for (const i of idx){
    const lu=P.lu[i]; if (o.luExcl.has(lu)||(o.boroExcl&&o.boroExcl.size&&o.boroExcl.has(Math.floor(P.bbl[i]/1e9)))) continue;
    if (rt&&rt(i)){ S.ruleOut++; continue; }
    const dq=P.qa?dqIssues(P,i):[]; if (dq.length){ S.dqLots++; S.dqUnits+=P.units[i]; if (o.dq.mode==="exclude") continue; }
    let a=P.area[i], bfi=P.bfar[i]; const u=P.units[i];
    if (lu===PARK_LU&&o.parkF){ const f=o.parkF.get(i); if (o.park==="out"||(o.park==="edge"&&f!=null)){ S.parkOut++; continue; }
      if (o.park==="part"&&f!=null){ if (f<0.005){ S.parkOut++; continue; } S.parkCut+=a*(1-f); a*=f; } }
    S.ids.push(i);
    S.lots++; S.area+=a; S.units+=u; areas.push(a);
    S.luL[lu]++; S.luA[lu]+=a; S.luU[lu]+=u;
    const ubi=P.ub[i], g=ubi<9?z0+ubCls(starts,P.units[i]):z0&&ubi===UB_NONE?0:-1; if(g>=0){ S.ubL[g]++; S.ubA[g]+=a; S.ubU[g]+=u; } if(u>0) S.resLots++;
    if (ubi===UB_NONE) S.ub0n++; else if (ubi===UB_UNK) S.ubUnk++;
    if (P.mix){ const k=mixClass(P.mix[i]); S.mxL[k]++; S.mxA[k]+=a; S.mxU[k]+=u; if (k>0&&k<4){ S.mixed++; S.mixedUnits+=u; } }
    if (P.floors){ const k=flClass(P.floors[i]); S.flL[k]++; S.flA[k]+=a; S.flU[k]+=u; }
    const z=P.zone[i]; let zr=S.zone.get(z); if(!zr) S.zone.set(z,zr=[0,0,0]); zr[0]++; zr[1]+=a; zr[2]+=u;
    if (hasFar){
      const fc=FA.fc[i], mx=FA.mfar[i], zc=FA.zc[i]; if (zc<8){ S.zcL[zc]++; S.zcN++; }
      if (adj){ const m0=P.mfar[i], d0=P.fdiff[i]; if (P.fc[i]<6&&m0>0){ S.maxFA0=(S.maxFA0||0)+m0*a; if (d0>0) S.room0=(S.room0||0)+d0*a; } if (P.zc[i]===1) S.over0=(S.over0||0)+1; }
      if (fc<6 && mx>0){ S.filtered++; S.fcL[FV[i]]++; sm+=mx; mfa+=mx*a; maxs.push(mx);
        const b=bfi; if(!Number.isNaN(b)){ built.push(b); bfa+=b*a; }
        const d=FA.fdiff[i]; if(!Number.isNaN(d)){ sd+=d; nd++; diffs.push(d); if(d<0)over++; else if(d>0){ under++; room+=d*a; } if(d<0.75)low++; }
        const y=P.year[i]; if(y>1800&&y<2030){ years.push(y); S.dec[y<1900?0:Math.min(13,Math.floor((y-1900)/10)+1)]++; } }
    } else {
      const b=bfi; if(!Number.isNaN(b)){ built.push(b); bfa+=b*a; }
      const y=P.year[i]; if(y>1800&&y<2030){ years.push(y); S.dec[y<1900?0:Math.min(13,Math.floor((y-1900)/10)+1)]++; } }
  }
  S.adj=adj?farAdjTxt():""; if (adj){ S.maxFA0=S.maxFA0||0; S.room0=S.room0||0; S.over0=S.over0||0; }
  S.acres=S.area/43560; S.upa=S.acres?S.units/S.acres:null; S.medLot=median(areas);
  S.meanBuilt=built.length?built.reduce((x,y)=>x+y,0)/built.length:null; S.medBuilt=median(built);
  S.meanMax=S.filtered?sm/S.filtered:null; S.meanDiff=nd?sd/nd:null;
  S.builtFA=bfa; S.maxFA=mfa; S.roomFA=room; S.medMax=median(maxs); S.medDiff=median(diffs);
  S.pctLow=nd?low/nd*100:null;
  S.pctUnder=S.filtered?under/S.filtered*100:null; S.pctOver=S.filtered?over/S.filtered*100:null;
  for (const y of years) S.ybc[ybClass(y)]++;
  S.years=years.length; S.medYear=median(years); S.meanYear=years.length?years.reduce((x,y)=>x+y,0)/years.length:null;
  S.pre61=years.length?years.filter(y=>y<1961).length/years.length*100:null;
  return S;
}

function mix(a,b,t){ const p=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)); const A=p(a),B=p(b);
  return "#"+A.map((v,k)=>Math.round(v+(B[k]-v)*t).toString(16).padStart(2,"0")).join(""); }
function zoneColor(z){ const c=(st.colors.custom.zn||{})[z]; if (c) return c;
  const sc=schemeOf("zn"); if (!z||sc==="standard"||!SCHEMES[sc]) return zoneBase(z);
  if (sc==="distinct"){ const D=SCHEMES.distinct.c; return D[strHash(z)%D.length]; }
  const m=/^[A-Z]+(\d+)/.exec(z), C=SCHEMES[sc].c; if (!m) return /^PARK/.test(z)?"#A9D39E":NODATA;
  return C[Math.round(Math.min(1,(Math.min(+m[1],10)-1)/9)*(C.length-1))]; }
function zoneBase(z){ const m=/^([A-Z]+)(\d+)?/.exec(z||""); if(!m) return NODATA; const t=Math.min(1,((+m[2]||1)-1)/9);
  if (m[1]==="R") return mix("#F5E3A0","#B97A12",t); if (m[1]==="C") return mix("#F0A898","#A8272B",t);
  if (m[1]==="M") return mix("#CDB8E2","#5E3F8F",t); if ((z||"").startsWith("PARK")) return "#7FB36E"; return "#B7BEC6"; }

const seg=(k,c,v,tot,metric,val)=>({k,c,pct:pct(v,tot),val,metric});
const barHTML=segs=>`<div class="core">${segs.filter(s=>s.pct>0).map(s=>`<i style="width:${s.pct.toFixed(3)}%;background:${s.c}" data-k="${esc(s.k)}" data-p="${s.pct.toFixed(1)}" data-v="${esc(s.val)}" data-m="${esc(s.metric)}"></i>`).join("")}</div>`;
function pieCSS(segs){ let acc=0; const stops=[]; for (const s of segs){ if(!s.pct) continue; stops.push(`${s.c} ${(acc*3.6).toFixed(2)}deg ${((acc+s.pct)*3.6).toFixed(2)}deg`); acc+=s.pct; }
  return `conic-gradient(${stops.join(",")||"#eee 0deg 360deg"})`; }
const piesHTML=charts=>`<div class="pies" style="--n:${charts.length}">${charts.map(ch=>`<div class="pieBox"><div class="pie" style="background:${pieCSS(ch.segs)}" data-seg="${esc(JSON.stringify(ch.segs.filter(s=>s.pct>0).map(s=>[s.k,+s.pct.toFixed(2),s.val,s.metric])))}"></div><small>${ch.cap}</small></div>`).join("")}</div>`;
function tableHTML(headers, rows, key, cnt){
  const cols=`grid-template-columns:11px minmax(0,1fr) repeat(${headers.length-1},58px)`, cur=key&&st.opts.sort[key]||"std";
  const hb=(h,mode,cls)=>key?`<button class="${cls} sorth${cur===mode?" on":""}" data-sort="${key}:${mode}" title="${cur===mode?"Back to the standard order":`Sort by ${h}`}">${h}${cur===mode?(mode==="az"?" ↑":" ↓"):""}</button>`:`<span class="${cls}">${h}</span>`;
  return `<div class="rows"><div class="r hd" style="${cols}"><span></span>${hb(headers[0],"az","nm")}${headers.slice(1).map((h,k)=>cnt&&k===headers.length-2?`<span class="val">${h}</span>`:hb(h,["lots","area","units"][k],"val")).join("")}</div>`+
    rows.map(r=>`<div class="r${r.hid?" off":""}" style="${cols}"${key?` data-hidecat="${key}" data-name="${esc(r[1])}" title="${r.hid?"Click to put this back in the chart":"Click to leave this out of this chart (the rest recalculate)"}"`:""} data-k="${esc(r[1])}" data-p="${r[2]==null?"":r[2].toFixed(1)}" data-v="" data-m="${esc(headers[1]).toLowerCase().replace("%","of")}"><span class="sw" style="background:${r[0]}"></span><span class="nm">${esc(r[1])}</span>${r.slice(2).map((v,j)=>`<span class="val">${v==null?"":cnt&&j===r.length-3?fmt(v):fmt(v,1)+"%"}</span>`).join("")}</div>`).join("")+`</div>`;
}
const NIL=/^(None|—|No|[—\s\/]+)$/;
const kvHTML=pairs=>`<div class="kv">${pairs.map(([k,v])=>{ const n=NIL.test(String(v).trim())?" class=\"nil\"":""; return `<span${n}>${k}</span><b${n}>${v}</b>`; }).join("")}</div>`;
const FF_FILE="data/factfinder.json.gz";
const FF_BANDS=["Under 5","5–9","10–14","15–19","20–24","25–29","30–34","35–39","40–44","45–49","50–54","55–59","60–64","65–69","70–74","75–79","80–84","85 & over"];
const FF_RACE=["Hispanic","White non-Hispanic","Black non-Hispanic","Asian non-Hispanic","Other non-Hispanic","Two or more races, non-Hispanic"];
const FF_ACS=[["Median household income","$"],["People below the poverty line","%"],["Homes that are rented","%"],["Median gross rent","$"],["Renters paying 30% or more of income on rent","%"],
  ["Renters paying 50% or more of income on rent","%"],["Born outside the US","%"],["Adults 25+ with a bachelor's degree or more","%"],["Unemployment rate","%"],["Households without a car","%"],["Workers who commute by transit","%"]];
function needFF(){ if (st.ff||st.ffErr) return; st.ff=fetchBytes(FF_FILE).then(gunzip).then(u=>{ st.ff=JSON.parse(new TextDecoder().decode(u)); renderProfile(); })
  .catch(e=>{ st.ffErr=String(e&&e.message||e); st.ff=null; renderProfile(); }); }
const ffPct=v=>v==null?"—":fmt(v*100,1)+"%";
const ffVal=(v,k)=>v==null?"—":k==="$"?"$"+fmt(v):ffPct(v);
const FF_AGE=[0,5,10,15,18,20,21,22,25,30,35,40,45,50,55,60,62,65,67,70,75,80,85], FF_INC=[0,1e4,15e3,2e4,25e3,3e4,35e3,4e4,45e3,5e4,6e4,75e3,1e5,125e3,15e4,2e5], FF_RENT=[0,100,150,200,250,300,350,400,450,500,550,600,650,700,750,800,900,1e3,1250,1500,2e3,2500,3e3,3500];
const FF_PAIRS=[null,["pbwpv","poppvu1"],["rochu1","ochu2"],null,["grpi30pl","ochuprnt2"],["grpi50pl","ochuprnt2"],["fb1","pop_4"],["ea_bchdh","ea_p25pl"],["cvlfuem2","cvlf2"],["novhclav","ochu4"],["cw_pbtrns","wrkr16pl"]];
const FF_GEO={nta:["ntas","neighborhood"],tract:["tracts","tract"],cd:["districts","community district"],cdta:["cdtas","CDTA"],boro:["boroughs","borough"]};
function ffAreas(sel){
  const out=[], walk=s=>!s?false:s.type==="area"?!!FF_GEO[s.kind]&&(out.push(s),true):(s.type==="group"||s.type==="multi")&&!(s.minus&&s.minus.length)&&s.parts.every(walk);
  if (!walk(sel)) return null; const P=st.P, seen=new Set(), chosen=k=>new Set(out.filter(s=>s.kind===k).map(s=>P.areaIdx.get(k+":"+s.code)));
  const C={nta:chosen("nta"),cdta:chosen("cdta"),boro:chosen("boro")}, over={tract:["nta","cdta","boro"],nta:["cdta","boro"],cdta:["boro"],cd:["boro"],boro:[]};
  const list=out.filter(s=>{ const k=s.kind+":"+s.code; if (seen.has(k)) return false; seen.add(k); const ai=P.areaIdx.get(k); if (ai==null||!P[s.kind]) return true;
    const [start,lots]=areaLots(P,s.kind); if (start[ai]===start[ai+1]) return true; const i=lots[start[ai]];
    return !over[s.kind].some(o=>C[o].size&&P[o]&&C[o].has(P[o][i])); });
  if (list.some(s=>s.kind==="cd")&&list.some(s=>s.kind!=="cd"&&s.kind!=="boro")) list.clash=true;
  return list;
}
function ffMedian(c,edges,adj=0){
  const tot=c.reduce((a,b)=>a+b,0); if (!tot) return [null,false]; let run=0;
  for (let k=0;k<c.length;k++){ if (run+c[k]>=tot/2){ if (k===c.length-1) return [edges[k],true]; return [edges[k]+(tot/2-run)/c[k]*(edges[k+1]-edges[k]-adj),false]; } run+=c[k]; }
  return [null,false];
}
function ffMedianMoe(c,edges,df){
  const tot=c.reduce((a,b)=>a+b,0); if (!tot) return null; const cum=k=>c.slice(0,k).reduce((a,b)=>a+b,0)/tot*100, se=df*Math.sqrt(93/(7*tot)*2500);
  const at=p=>{ const k=edges.findIndex((_,j)=>Math.round(p)>cum(j)&&Math.round(p)<cum(j+1)); if (k<0) return null;
    const A1=edges[k], A2=edges[k+1]!=null?edges[k+1]:edges[k], C1=cum(k), C2=cum(k+1); return (p-C1)/(C2-C1)*(A2-A1)+A1; };
  const hi=at(50+se), lo=at(50-se); return hi==null||lo==null?null:0.5*(hi-lo)*1.645;
}
function ffCombine(F,keys,omit=new Set()){
  const E=keys.map(k=>F.a[k]).filter(Boolean), dE=E.filter(e=>e.d&&e.d.c), out={parts:E.length};
  if (dE.length){ const c=dE[0].d.c.map((_,j)=>dE.reduce((a,e)=>a+(e.d.c[j]||0),0)), pop=c[0];
    const prev=dE.every(e=>e.d.c[5]!=null)?c[5]:null, sh=v=>pop?v/pop:null;
    out.d={b:[pop,ffMedian(c.slice(48,71),FF_AGE)[0],c[1],c[1]?c[4]/c[1]:null,c[2],c[3],prev],pyr:[c.slice(6,24).map(sh),c.slice(24,42).map(sh)],race:c.slice(42,48).map(sh)}; }
  const popOf=e=>e.d&&e.d.c?e.d.c[0]:0, keep=keys.filter(k=>F.a[k]&&!omit.has(k)), aE=keep.map(k=>F.a[k]).filter(e=>e.ac);
  out.acsMiss=keep.filter(k=>!F.a[k].ac&&popOf(F.a[k])>0); out.omitted=keys.filter(k=>F.a[k]&&omit.has(k));
  if (aE.length&&!out.acsMiss.length){ const V={};
    F.meta.ac.forEach((n,j)=>{ let s=0,q=0,z=0; for (const e of aE){ const v=e.ac[2*j], m=e.ac[2*j+1]; s+=v; if (v) q+=m*m; else z=Math.max(z,m); } V[n]=[s,Math.sqrt(q+z*z)]; });
    const med=(names,edges,df)=>{ const c=names.map(n=>V[n][0]), [v,top]=ffMedian(c,edges,1), m=v==null?null:ffMedianMoe(c,edges,df);
      return [v==null?null:Math.round(v),m==null?null:Math.round(m),v&&m!=null&&m/1.645/v>=0.2?0:1,top]; };
    out.a=FF_PAIRS.map((pr,i)=>{ if (!pr){ const a=F.meta.ac.indexOf(i===0?"mdhhiu10":"ru100"), ed=i===0?FF_INC:FF_RENT; return med(F.meta.ac.slice(a,a+ed.length),ed,i===0?1.5:1.6); }
      const [n,mn]=V[pr[0]], [d,md]=V[pr[1]]; if (!d) return [null,null,0]; const p=n/d, r=mn*mn-p*p*md*md;
      return [p,Math.sqrt(r>=0?r:mn*mn+p*p*md*md)/d,n>0&&mn/1.645/n<0.2?1:0]; }); }
  return out;
}
function ffSpecs(specs){
  const list=ffAreas(st.sel); if (!list||!list.length) return;
  const one=list.length===1?list[0]:null, plural=(n,w)=>`${fmt(n)} ${w}${n===1?"":"s"}`, name=one?FF_GEO[one.kind][1]:"selection";
  const parts=Object.keys(FF_GEO).map(k=>[k,list.filter(s=>s.kind===k).length]).filter(([,n])=>n), mixed=parts.length>1;
  if (list.clash){ const t="Community districts don't line up exactly with neighborhoods, tracts or CDTAs, so FactFinder figures can't be added up for this mix.";
    specs.pop={title:"People (2020 Census)",placeholder:t}; specs.acs={title:"Households and income (ACS)",placeholder:t}; return; }
  const link=one?`<p class="ffsrc">Source: NYC DCP Population FactFinder. <a href="https://popfactfinder.planning.nyc.gov/explorer/${FF_GEO[one.kind][0]}/${encodeURIComponent(one.code)}" target="_blank" rel="noopener">Open in FactFinder ↗</a></p>`
    :`<p class="ffsrc">Source: NYC DCP Population FactFinder, added up across ${parts.map(([k,n])=>plural(n,FF_GEO[k][1])).join(" and ")}${mixed?" (an area inside another chosen area counts once)":""}.</p>`;
  const linkA=one||!st.ffOmit||!list.some(s=>st.ffOmit.has(s.kind+":"+s.code))?link:(()=>{ const L=list.filter(s=>!st.ffOmit.has(s.kind+":"+s.code)), pa=Object.keys(FF_GEO).map(k=>[k,L.filter(s=>s.kind===k).length]).filter(([,n])=>n);
    return `<p class="ffsrc">Source: NYC DCP Population FactFinder, added up across ${pa.map(([k,n])=>plural(n,FF_GEO[k][1])).join(" and ")}${pa.length>1?" (an area inside another chosen area counts once)":""}.</p>`; })();
  if (!st.ff||st.ff instanceof Promise){ needFF(); const ph=st.ffErr?"Population data couldn't be loaded.":"Loading population data…";
    specs.pop={title:"People (2020 Census)",placeholder:ph}; specs.acs={title:"Households and income (ACS)",placeholder:ph}; return; }
  const F=st.ff, N=F.nyc, keys=list.map(s=>s.kind+":"+s.code), omit=st.ffOmit||(st.ffOmit=new Set()), e=one?F.a[keys[0]]:ffCombine(F,keys,omit);
  const aName=k=>{ const a=st.P.areas[st.P.areaIdx.get(k)], kind=k.split(":")[0]; return (a?a.name:k.slice(kind.length+1))+(kind==="tract"||kind==="nta"||kind==="cdta"?"":` (${FF_GEO[kind][1]})`); };
  const left=!one&&e.omitted&&e.omitted.length?`<p class="ffsrc ffomit">Left out of this section (no survey estimates): ${e.omitted.map(k=>`${esc(aName(k))} <button class="link" data-ffback="${esc(k)}">Add back</button>`).join(", ")}.</p>`:"";
  if (!e||e.parts===0){ specs.pop={title:"People (2020 Census)",placeholder:`FactFinder has no data for this ${name}.`}; return; }
  if (e.d&&e.d.b[0]){ const [pop,age,hh,hsz,hu,vac,pop10]=e.d.b, [npop,nage,,nhsz,,,npop10]=N.d.b;
    const tile=(k,v,sub)=>`<div class="ftile"><small>${k}</small><b>${v}</b>${sub?`<span>${sub}</span>`:""}</div>`, ch=(a,b)=>a&&b?`${a>=b?"+":""}${fmt((a/b-1)*100,1)}% since 2010`:"";
    const top=`<div class="ftiles">${tile("Population",fmt(pop),ch(pop,pop10))}${tile("Median age",fmt(age,1),`NYC ${fmt(nage,1)}`)}${tile("Households",fmt(hh),`${fmt(hsz,2)} people each · NYC ${fmt(nhsz,2)}`)}</div>`;
    const mx0=Math.max(...e.d.pyr.flat(),...N.d.pyr.flat())||0.01, stp=[0.5,1,2,2.5,5,10,20].find(x=>mx0*100/x<=3.2)||25, mx=Math.max(mx0,stp/100), w=v=>((v||0)/mx*100).toFixed(1);
    const ticks=[]; for (let t=0;t<=mx*100+1e-9;t+=stp) ticks.push(t);
    const tk=side=>ticks.slice(1).map(t=>`<em style="${side}:${(t/(mx*100)*100).toFixed(1)}%">${fmt(t,stp%1?1:0)}%</em>`).join("");
    const grid=side=>ticks.slice(1).map(t=>`<u style="${side}:${(t/(mx*100)*100).toFixed(1)}%"></u>`).join("");
    const ptip=(k,m,f,nm,nf)=>esc(`<b>${FF_BANDS[k]}</b><br>Male ${ffPct(m)} · Female ${ffPct(f)} of everyone here<br>NYC: male ${ffPct(nm)} · female ${ffPct(nf)}`);
    const pyr=`<div class="ffcap"><span>Age and sex</span><span class="fflg"><i class="m"></i>Male <i class="f"></i>Female <i class="dot"></i>NYC</span></div><div class="pyr">${FF_BANDS.map((b,k)=>k).reverse().map(k=>{ const m=e.d.pyr[0][k], f=e.d.pyr[1][k], nm=N.d.pyr[0][k], nf=N.d.pyr[1][k];
      return `<div class="pr" data-tip="${ptip(k,m,f,nm,nf)}"><span class="pl">${grid("right")}<i class="m" style="width:${w(m)}%"></i><b class="dot" style="right:${w(nm)}%"></b></span><span class="pk">${FF_BANDS[k]}</span><span class="pf">${grid("left")}<i class="f" style="width:${w(f)}%"></i><b class="dot" style="left:${w(nf)}%"></b></span></div>`; }).join("")}<div class="pr pax"><span class="pl">${tk("right")}</span><span class="pk">Share of<br>everyone</span><span class="pf">${tk("left")}</span></div></div>`;
    const rmx=Math.max(...e.d.race,...N.d.race)||1;
    const race=`<div class="ffcap"><span>Race and Hispanic origin</span><span class="fflg"><i class="dot"></i>NYC</span></div><div class="ffbars">${FF_RACE.map((t,k)=>`<div class="fb" data-tip="${esc(`<b>${t}</b><br>${ffPct(e.d.race[k])} of everyone here<br>NYC: ${ffPct(N.d.race[k])}`)}"><span class="fbl">${t}</span><span class="fbt"><i style="width:${((e.d.race[k]||0)/rmx*100).toFixed(1)}%"></i><b class="dot" style="left:${((N.d.race[k]||0)/rmx*100).toFixed(1)}%"></b></span><span class="fbv">${ffPct(e.d.race[k])}</span></div>`).join("")}</div>`;
    specs.pop={title:"People (2020 Census)",html:top+pyr+race+kvHTML([["Homes",fmt(hu)],["Empty homes",hu?`${fmt(vac)} (${fmt(vac/hu*100,1)}%)`:"—"]])+link}; }
  else specs.pop={title:"People (2020 Census)",placeholder:`The 2020 Census has no population for this ${name}.`};
  if (e.a){ const cols="grid-template-columns:minmax(0,1fr) 92px 64px"; let weak=false;
    const rows=FF_ACS.map(([t,k],i)=>{ const [v,m,ok]=e.a[i]; if (v!=null&&!ok) weak=true;
      return `<div class="r" style="${cols}"><span class="nm">${t}</span><span class="val${v!=null&&!ok?" weak":""}"${m!=null?` data-tip="${esc(`<b>${t}</b><br>${ffVal(v,k)} here, margin of error ± ${k==="$"?"$"+fmt(m):fmt(m*100,1)+" points"}${v!=null&&!ok?"<br>Not reliable: the margin is large compared with the estimate":""}`)}"`:""}>${ffVal(v,k)}${e.a[i][3]?"+":""}${v!=null&&!ok?"*":""}</span><span class="val nyc">${ffVal(N.a[i],k)}</span></div>`; }).join("");
    specs.acs={title:`Households and income (ACS ${F.meta.acs.slice(0,9)})`,html:`<div class="rows ffacs"><div class="r hd" style="${cols}"><span class="nm">Estimate</span><span class="val">Here</span><span class="val">NYC</span></div>${rows}</div>`+
      `<p class="ffsrc">${weak?"* Not reliable: the margin of error is large compared with the estimate. ":""}Hover a number for its margin of error.${one?"":" Medians are worked out from income and rent brackets, as FactFinder does."} ${F.meta.acs}.</p>`+left+linkA}; }
  else if (!one&&e.acsMiss&&e.acsMiss.length&&!list.every(s=>s.kind==="cd")){ const n=e.acsMiss.length;
    specs.acs={title:"Households and income (ACS)",html:`<div class="notyet ffmiss"><p>FactFinder doesn't publish survey estimates for ${plural(n,"area")} in this selection, so the survey figures can't be added up until ${n===1?"it is":"they are"} left out:</p><ul>${e.acsMiss.map(k=>`<li><span>${esc(aName(k))}</span><span class="ffact"><button class="link" data-ffomit="${esc(k)}">Leave out of this section</button><button class="link" data-ffdrop="${esc(k)}">Remove from selection</button></span></li>`).join("")}</ul>${n>1?`<button class="link" data-ffomit="${esc(e.acsMiss.join("|"))}">Leave all ${n} out of this section</button>`:""}</div>`+left}; }
  else specs.acs={title:"Households and income (ACS)",placeholder:list.some(s=>s.kind==="cd")?"FactFinder publishes survey estimates for community district tabulation areas (CDTAs), not community districts. Pick CDTAs under More areas to see them.":!one&&e.omitted&&e.omitted.length?"Every area with survey estimates has been left out of this section.":`FactFinder doesn't publish survey estimates for this ${name}.`,html:left||undefined};
}
function sectionSpecs(S){
  const P=st.P, acres=v=>fmt(v/43560,1)+" acres", specs={};
  const luRows=[]; let oL=0,oA=0,oU=0; const order=[...Array(12).keys()];
  for (const k of order){ if(!S.luL[k]) continue; const pl=pct(S.luL[k],S.lots),pa=pct(S.luA[k],S.area),pu=pct(S.luU[k],S.units);
    if (pl<0.1&&pa<0.1){oL+=S.luL[k];oA+=S.luA[k];oU+=S.luU[k];continue;} luRows.push([LU_COLORS[k],P.dict.lu[k],pl,pa,pu]); }
  const luRest=order.filter(k=>S.luL[k]&&pct(S.luL[k],S.lots)<0.1&&pct(S.luA[k],S.area)<0.1).map(k=>P.dict.lu[k]);
  if (oL) luRows.push([NODATA,"All other (under 0.1%)",pct(oL,S.lots),pct(oA,S.area),pct(oU,S.units)]);
  const luSeg=(arr,tot,metric,vf)=>order.filter(k=>arr[k]).map(k=>seg(P.dict.lu[k],LU_COLORS[k],arr[k],tot,metric,vf(arr[k])));
  specs.lu={title:"Land use",about:"land-use",barCap:"Share of land area",
    charts:[{cap:"Lots",segs:luSeg(S.luL,S.lots,"of lots",v=>fmt(v)+" lots")},{cap:"Land area",segs:luSeg(S.luA,S.area,"of land area",acres)},
            {cap:"Housing units",segs:luSeg(S.luU,S.units,"of housing units",v=>fmt(v)+" units")}],
    bar:1, headers:["Land use","% lots","% area","% units"], rows:luRows, rest:luRest};
  const gl=ubLabels(S), gc=ubColors(S);
  const tL=S.ubL.reduce((a,b)=>a+b,0),tA=S.ubA.reduce((a,b)=>a+b,0),tU=S.ubU.reduce((a,b)=>a+b,0);
  const ubSeg=(arr,tot,metric,vf)=>gl.map((k,i)=>seg(k,gc[i],arr[i],tot,metric,vf(arr[i])));
  const lw=S.ub0?"lots":"lots with housing";
  specs.ub={title:"Housing by units per lot",about:"units-per-building",barCap:"Share of housing units",
    charts:[{cap:S.ub0?"Lots":"Lots with housing",segs:ubSeg(S.ubL,tL,"of "+lw,v=>fmt(v)+" lots")},{cap:"Land area",segs:ubSeg(S.ubA,tA,"of the land of "+lw,acres)},
            {cap:"Housing units",segs:ubSeg(S.ubU,tU,"of housing units",v=>fmt(v)+" units")}],
    bar:2, headers:["Units per lot","% lots","% area","% units"], rows:gl.map((k,i)=>[gc[i],k,pct(S.ubL[i],tL),pct(S.ubA[i],tA),pct(S.ubU[i],tU)]).filter(r=>r[2]||r[4]),
    html:S.ub0n||S.ub0||S.ubUnk?`<p class="hidnote">${S.ub0?`Includes ${fmt(S.ub0n)} lot${S.ub0n===1?"":"s"} with 0 units. <button class="link" data-ub0="0">Leave them out</button>`:`${fmt(S.ub0n)} lot${S.ub0n===1?"":"s"} with 0 units not shown. <button class="link" data-ub0="1">Include them</button>`}${S.ubUnk?`<br>${fmt(S.ubUnk)} lot${S.ubUnk===1?" has":"s have"} no unit count in PLUTO.`:""}</p>`:""};
  if (P.mix){ const mn=MIX_CLASSES.map(c=>c[0]), mc=MIX_CLASSES.map(c=>c[1]);
    const mxSeg=(arr,tot,metric,vf)=>mn.map((k,i)=>seg(k,mc[i],arr[i],tot,metric,vf(arr[i])));
    specs.mix={title:"Mixed use",soft:`${fmt(S.mixed)} mixed-use lot${S.mixed===1?"":"s"}`,barCap:"Share of housing units",
      charts:[{cap:"Lots",segs:mxSeg(S.mxL,S.lots,"of lots",v=>fmt(v)+" lots")},{cap:"Land area",segs:mxSeg(S.mxA,S.area,"of land area",acres)},
              {cap:"Housing units",segs:mxSeg(S.mxU,S.units,"of housing units",v=>fmt(v)+" units")}],
      bar:2, headers:["Floor area","% lots","% area","% units"], rows:mn.map((k,i)=>[mc[i],k,pct(S.mxL[i],S.lots),pct(S.mxA[i],S.area),pct(S.mxU[i],S.units)]).filter(r=>r[2]||r[4]),
      kv:[["Mixed-use lots",fmt(S.mixed)],["Housing units in mixed-use buildings",fmt(S.mixedUnits)+(S.units?` (${fmt(S.mixedUnits/S.units*100,1)}%)`:"")]],
      html:`<p class="hidnote">From each lot's residential and commercial floor area in PLUTO (ResArea and ComArea). Commercial includes office, retail and other commercial space.</p>`}; }
  else if (P.rel&&P.rel.mix){ needMix(P); specs.mix={title:"Mixed use",placeholder:P.mixError?"Floor area by use couldn't be loaded.":"Loading floor area by use…"}; }
  if (!S.hasFar) specs.fc={title:"Zoning capacity (FAR)",soft:NOT_YET,about:"far",
    placeholder:"Maximum FAR for this release is being modeled separately and will be added later. Built FAR is from PLUTO floor area and lot area.",
    kv:[["Mean built FAR",fmt(S.meanBuilt,2)],["Median built FAR",fmt(S.medBuilt,2)],["Floor area built",fmt(S.builtFA)+" sq ft"],
        ["Mean maximum FAR","—"],["Mean unused FAR","—"],["Floor area allowed","—"],["Share of allowed floor area built","—"],["Underbuilt lots","—"],["Overbuilt lots","—"]]};
  else { const fcRows=fcNames(P).map((k,i)=>[FC_COLORS[i],k,pct(S.fcL[i],S.filtered),S.fcL[i]]).filter(r=>r[3]);
    const tile=(k,v,sub)=>`<div class="ftile"><small>${k}</small><b>${v}</b>${sub?`<span>${sub}</span>`:""}</div>`, bmax=Math.max(S.builtFA,S.maxFA)||1;
    const fbar=(k,v,c)=>`<div class="fabar"><span>${k}</span><i><em style="width:${(v/bmax*100).toFixed(2)}%;background:${c}"></em></i><b>${fmt(v/1e6,v<1e7?2:1)}M sq ft</b></div>`;
    specs.fc={title:"Zoning capacity (FAR)",barCap:"Share of analyzed lots",cnt:true,
      tiles:[["Built FAR",fmt(S.meanBuilt,2),`mean · median ${fmt(S.medBuilt,2)}`],["Maximum FAR",fmt(S.meanMax,2),`mean · median ${fmt(S.medMax,2)}`],["FAR left",fmt(S.meanDiff,2),`mean · median ${fmt(S.medDiff,2)}`]],
      top:(S.adj?farAdjNote(S):"")+`<div class="ftiles">${tile("Built FAR",fmt(S.meanBuilt,2),`mean · median ${fmt(S.medBuilt,2)}`)}${tile("Maximum FAR",fmt(S.meanMax,2),`mean · median ${fmt(S.medMax,2)}`)}${tile("FAR left",fmt(S.meanDiff,2),`mean · median ${fmt(S.medDiff,2)}`)}</div>`+
        `<div class="fabars">${fbar("Floor area built",S.builtFA,"#5B6B7B")}${fbar("Floor area allowed",S.maxFA,"#0B5D3B")}</div>`+
        `<p class="fanote">${S.maxFA?`Built floor area is ${fmt(S.builtFA/S.maxFA*100,1)}% of what the analyzed lots are allowed. `:""}Underbuilt lots could add ${fmt(S.roomFA/1e6,1)}M sq ft.</p>`,
      charts:[{cap:"Analyzed lots",segs:fcRows.map(r=>seg(r[1],r[0],r[3],S.filtered,"of analyzed lots",fmt(r[3])+" lots"))}],
      bar:0, headers:["FAR left","% lots","Lots"], rows:fcRows,
      kv:[["Lots analyzed",fmt(S.filtered)],["Overbuilt lots",pctT(S.pctOver)],["Underbuilt lots",pctT(S.pctUnder)],["Lots with less than 0.75 FAR left",pctT(S.pctLow)]]};
    if (S.zcN){ const cl=new Float64Array(ZCV.length); S.zcL.forEach((n,z)=>{ const k=zcCls(z); if (k>=0) cl[k]+=n; });
      const zr=ZC_SHOW.map(i=>[ZCV[i][1],ZCV[i][0],pct(cl[i],S.zcN),cl[i]]).filter(r=>r[3]), T=zcT();
      specs.zc={title:"Use and bulk vs zoning",barCap:"Share of lots",cnt:true,top:S.adj?farAdjNote(S):undefined,
        kv:[["Non-conforming: use",T.use?`${fmt(S.zcL[2])} lots`:"Not counted"],["Non-complying: floor area",T.fa?`${fmt(S.zcL[1])} lots`:"Not counted"],
          ["Non-complying: height","Pending ZR review"],["Non-complying: dwelling units","Pending ZR review"],["Non-complying: lot coverage","Pending ZR review"]],
        charts:[{cap:"Lots",segs:zr.map(r=>seg(r[1],r[0],r[3],S.zcN,"of lots",fmt(r[3])+" lots"))}],
        bar:0, headers:["Status","% lots","Lots"], rows:zr}; } }
  if (P.floors){ const fn=[...FL_CLASSES.map(c=>c[0]),"Unknown"], fc=[...FL_COLORS,NODATA];
    const flSeg=(arr,tot,metric,vf)=>fn.map((k,i)=>seg(k,fc[i],arr[i],tot,metric,vf(arr[i])));
    specs.fl={title:"Floors",barCap:"Share of lots",
      charts:[{cap:"Lots",segs:flSeg(S.flL,S.lots,"of lots",v=>fmt(v)+" lots")},{cap:"Land area",segs:flSeg(S.flA,S.area,"of land area",acres)},
              {cap:"Housing units",segs:flSeg(S.flU,S.units,"of housing units",v=>fmt(v)+" units")}],
      bar:0, headers:["Floors","% lots","% area","% units"], rows:fn.map((k,i)=>[fc[i],k,pct(S.flL[i],S.lots),pct(S.flA[i],S.area),pct(S.flU[i],S.units)]).filter(r=>r[2]||r[4])}; }
  specs.age={title:"Building age",soft:`${fmt(S.years)} lots with a year`,about:"building-age",hist:DECADES.map((d,i)=>[d,pct(S.dec[i],S.years),S.dec[i]]),
    kv:[["Median year built",S.medYear?Math.round(S.medYear):"—"],["Mean year built",S.meanYear?Math.round(S.meanYear):"—"],["Built before the 1961 Zoning Resolution",fmt(S.pre61,1)+"%"]]};
  const zs=[...S.zone.entries()].map(([z,v])=>[P.dict.zone[z]||"None",v]).sort((a,b)=>b[1][1]-a[1][1]);
  const top=zs.slice(0,8), rest=zs.slice(8).reduce((a,[,v])=>[a[0]+v[0],a[1]+v[1],a[2]+v[2]],[0,0,0]);
  const zrows=top.map(([z,v])=>[zoneColor(z),z,pct(v[0],S.lots),pct(v[1],S.area),pct(v[2],S.units)]);
  if (rest[0]) zrows.push([NODATA,`${zs.length-8} other districts`,pct(rest[0],S.lots),pct(rest[1],S.area),pct(rest[2],S.units)]);
  specs.zone={title:"Zoning districts",about:"zoning",soft:`${zs.length} district${zs.length===1?"":"s"}`,barCap:"Share of land area",
    charts:[{cap:"Land area",segs:top.map(([z,v])=>seg(z,zoneColor(z),v[1],S.area,"of land area",acres(v[1]))).concat(rest[1]?[seg("Other districts",NODATA,rest[1],S.area,"of land area",acres(rest[1]))]:[])}],
    bar:0, headers:["District","% lots","% area","% units"], rows:zrows};
  if (S.ids.length>1 && S.ids.length<=500 && st.sel.type!=="area")
    specs.list={title:"Lots",soft:`${fmt(S.ids.length)} lots, click one for its record`,
      lots:S.ids.slice().sort((a,b)=>(addrOf(P,a)||"~").localeCompare(addrOf(P,b)||"~",undefined,{numeric:true}))};
  ffSpecs(specs);
  hideSpecs(specs); sortSpecs(specs);
  return specs;
}

const isRestRow=r=>r[0]===NODATA&&/other/i.test(r[1]);
function hideSpecs(specs){
  for (const [key,sp] of Object.entries(specs)){
    const H=st.opts.hideCat[key]; if (!H||!H.size||!sp.rows) continue;
    const hid=r=>H.has(r[1]), cols=sp.headers.length-1-(sp.cnt?1:0), sums=Array(cols).fill(0), restOff=sp.rows.some(r=>isRestRow(r)&&H.has(r[1]));
    sp.rows.forEach(r=>{ if (hid(r)) for (let c=0;c<cols;c++) sums[c]+=r[c+2]||0; });
    sp.rows=sp.rows.map(r=>{ if (hid(r)){ const x=[r[0],r[1],...Array(r.length-2).fill(null)]; x.hid=true; return x; }
      return [r[0],r[1],...r.slice(2).map((v,c)=>c>=cols||v==null||sums[c]>=99.999?v:v/(100-sums[c])*100)]; });
    const segOff=g=>H.has(g.k)||(restOff&&((sp.rest||[]).includes(g.k)||(g.c===NODATA&&/other/i.test(g.k))));
    if (sp.charts) sp.charts.forEach(ch=>{ const gone=ch.segs.filter(segOff), t=gone.reduce((a,g)=>a+g.pct,0);
      ch.segs=ch.segs.filter(g=>!gone.includes(g)).map(g=>({...g,pct:t>=99.999?g.pct:g.pct/(100-t)*100})); });
    sp.hiddenNote=[...H];
  }
}
const SORT_COL={lots:2,area:3,units:4};
const SORT_NAME={lots:"% lots",area:"% area",units:"% units",az:"A–Z"};
function sortSpecs(specs){
  for (const [key,sp] of Object.entries(specs)){
    const m=st.opts.sort[key]; if (!m||m==="std"||!sp.rows) continue;
    const c=SORT_COL[m]; if (c!=null && c>sp.headers.length) continue;
    const rest=r=>r[0]===NODATA&&/other/i.test(r[1]), keep=sp.rows.filter(r=>!rest(r));
    keep.sort(m==="az"?(a,b)=>a[1].localeCompare(b[1],undefined,{numeric:true}):(a,b)=>(b[c]||0)-(a[c]||0));
    sp.rows=keep.concat(sp.rows.filter(rest));
    const rank=new Map(sp.rows.map((r,k)=>[r[1],k])), rk=(s,k)=>rank.has(s.k)?rank.get(s.k):1e4+k;
    if (sp.charts) sp.charts.forEach(ch=>{ ch.segs=ch.segs.map((s,k)=>[rk(s,k),s]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]); });
  }
}
const ABOUT={
  overview:"Totals for each selection side by side. Change is the newer value minus the older one.",
  lu:"What each lot is used for, from PLUTO. Land area is each lot's lot area as PLUTO records it; streets aren't tax lots, so street area isn't included. Click a row to leave that use out.",
  ub:"Lots grouped by how many homes the building has. Lots with no homes are left out unless you add them back.",
  mix:"How much of each building is homes and how much is shops or offices, from PLUTO floor area.",
  fc:"Built FAR is floor area divided by lot area. Maximum FAR is the most zoning allows for the lot's use. FAR left is the gap between them. Parks, special districts and public facilities are not counted.",
  zc:"Non-conforming: zoning doesn't allow this use here. Non-complying: the use is allowed but the building is bigger than zoning now allows. Entire FAR available: the lot is empty, a parking lot or has no floor area.",
  fl:"Lots grouped by the floor count of the tallest building.",
  age:"When the main building went up, by decade. Most buildings before 1961 came before today's zoning.",
  zone:"The zoning district each lot is in, largest first. Lots in two districts count under the first.",
  list:"Every lot in the selection. Click one to open its record.",
  lotinfo:"Owner, lot size and frontage, from PLUTO.",
  bldg:"The building on the lot: age, floors, homes and floor area.",
  zoning:"The zoning districts, overlays and special districts PLUTO lists for this lot.",
  check:"PLUTO numbers that don't add up. We show them as PLUTO has them.",
  far:"How much floor area is built compared with the most zoning allows for this use.",
  trace:"How the maximum was worked out: which districts the lot is in, which rules apply and the final number.",
  districts:"The community district and council district the lot is in.",
  misc:"Landmark status, flood zone and assessed value.",
  links:"Other city maps and records for this lot.",
  pop:"Who lives here, from the 2020 Census through Population FactFinder. The bars show each age group's share of everyone here; the dots show the same share for all of New York City.",
  acs:"Survey estimates from the Census Bureau's American Community Survey, averaged over five years. Small areas have wide margins of error, so treat tract numbers as rough.",
  bldgs:"Each building outline on the lot, with its roof height above the ground and the year it was built, from NYC Open Data. Turn outlines on under Map layers."};
function aboutOff(){ const d=$("#aboutPop"); if (d) d.hidden=true; $$(".ibtn.on").forEach(b=>b.classList.remove("on")); }
function aboutPop(btn){
  let d=$("#aboutPop"); const was=d&&!d.hidden&&d.dataset.k===btn.dataset.about;
  if (!d){ d=document.createElement("div"); d.id="aboutPop"; d.setAttribute("role","tooltip"); d.hidden=true; document.body.appendChild(d);
    document.addEventListener("click",e=>{ if (!e.target.closest("#aboutPop,[data-about]")) aboutOff(); });
    addEventListener("keydown",e=>{ if (e.key==="Escape") aboutOff(); });
    addEventListener("scroll",aboutOff,true); addEventListener("resize",aboutOff); }
  aboutOff(); if (was) return;
  d.textContent=ABOUT[btn.dataset.about]; d.dataset.k=btn.dataset.about; d.hidden=false; btn.classList.add("on");
  const r=btn.getBoundingClientRect(), w=Math.min(280,innerWidth-24); d.style.width=w+"px";
  const x=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2)), h=d.offsetHeight, below=r.bottom+8+h<innerHeight;
  d.style.left=x+"px"; d.style.top=(below?r.bottom+8:r.top-8-h)+"px"; }
function sectionHTML(key, sp){
  const pies=st.opts.style==="pies";
  const shut=st.opts.shut.has(key);
  let h=`<section class="blk${shut?" shut":""}" data-key="${key}"><h2><span class="grip" title="Drag to reorder">⋮⋮</span><button class="fold" data-fold="${key}" aria-expanded="${!shut}" title="${shut?"Show":"Hide"} this section"><span class="chev" aria-hidden="true">▾</span>${sp.title}</button>${ABOUT[key]?`<button class="ibtn" data-about="${key}" aria-label="What this section shows" title="What this section shows">i</button>`:""}${sp.lots||sp.html||sp.warn?"":`<button class="xbtn" data-export="${key}" title="Download this section as an image">PNG</button>`}</h2>`;
  if (sp.top) h+=sp.top;
  if (sp.charts) h+=pies?piesHTML(sp.charts):barHTML(sp.charts[sp.bar].segs);
  if (sp.hist){ const mx=Math.max(1,...sp.hist.map(b=>b[1]));
    h+=`<div class="hist">${sp.hist.map(([d,p,c])=>`<i style="height:${(p/mx*100).toFixed(1)}%" data-k="Built ${d}" data-p="${p.toFixed(1)}" data-v="${fmt(c)} lots" data-m="of lots with a year"></i>`).join("")}</div><div class="histx">${DECADES.map((d,k)=>`<span>${k%3===0?esc(d):""}</span>`).join("")}</div>`; }
  if (sp.rows) h+=tableHTML(sp.headers,sp.rows,key,sp.cnt)+(sp.hiddenNote?`<p class="hidnote">Left out of this chart: ${sp.hiddenNote.map(esc).join(", ")}. Percentages are of the rest. <button class="link" data-showall="${key}">Show all</button></p>`:"")+(st.opts.sort[key]&&st.opts.sort[key]!=="std"?`<button class="link sortreset" data-sort="${key}:std">Back to the standard order</button>`:"");
  if (sp.lots){ const P=st.P, cols="grid-template-columns:minmax(0,1fr) 44px 92px";
    h+=`<div class="rows lotlist"><div class="r hd" style="${cols}"><span class="nm">Address</span><span class="val">Units</span><span class="val">FAR built/max</span></div>${sp.lots.map(i=>`<div class="r" style="${cols}" data-lot="${Math.round(P.bbl[i])}"><span class="nm">${esc(addrOf(P,i)||"BBL "+Math.round(P.bbl[i]))}</span><span class="val">${fmt(P.units[i])}</span><span class="val">${fmt(P.bfar[i],2)} / ${fmt(P.mfar[i],2)}</span></div>`).join("")}</div>`; }
  if (sp.matrix) h+=matrixHTML(key,sp);
  if (sp.placeholder) h+=`<p class="notyet">${esc(sp.placeholder)}</p>`;
  if (sp.warn) h+=`<p class="warn">${esc(sp.warn)}</p>`;
  if (sp.kv) h+=kvHTML(sp.kv);
  if (sp.html) h+=sp.html;
  return h+`</section>`;
}

const OWNER_TYPE={C:"City",M:"Mixed city and private",O:"Other public (state or federal)",P:"Private",X:"Tax-exempt"};
const nonEmpty=(...v)=>v.filter(x=>x!=null&&x!==""&&x!==0&&x!=="0").join(", ")||"None";
const FAR_STATUS={modeled:"Modeled",provisional:"Provisional (rules still under review)",not_modeled:"Not modeled (rules not encoded yet)",not_rated:"Not rated for this use"};

function farOf(P, i){
  if (!P.far) return null; const F=P.far, v=F.data[F.base][i];
  const st_=F.status[i]<F.H.status.length?F.H.status[F.status[i]]:null;
  return {base:v, status:st_, cols:F.cols.map(c=>({...c,v:F.data[c.key][i]}))};
}
const SPD_NAME={"125th":"Special 125th Street District","AAM":"Special Atlantic Avenue Mixed Use District (AAM)","BPC":"Special Battery Park City District","BR":"Special Bay Ridge District","BSC":"Special Bay Street Corridor District","BNY":"Special Brooklyn Navy Yard","CD":"Special City Island District","CL":"Special Clinton District","CR-1":"Special Coastal Risk District 1","CR-2":"Special Coastal Risk District 2","CR-3":"Special Coastal Risk District 3","CR-4":"Special Coastal Risk District 4","CR-5":"Special Coastal Risk District 5","CP":"Special College Point District","CI":"Special Coney Island District","CO":"Special Coney Island Mixed Use District","DB":"Special Downtown Brooklyn District","DFR":"Special Downtown Far Rockaway District","DJ":"Special Downtown Jamaica District","EHC":"Special East Harlem Corridors","ETC":"Special Eastchester – East Tremont Corridor District (ETC)","EC-1":"Special Enhanced Commercial District 1","EC-2":"Special Enhanced Commercial District 2","EC-3":"Special Enhanced Commercial District 3","EC-4":"Special Enhanced Commercial District 4","EC-5":"Special Enhanced Commercial District 5","EC-6":"Special Enhanced Commercial District 6","FW":"Special Flushing Waterfront District","FH":"Special Forest Hills District","NA-4":"Special Fort Totten Natural Area District-4","GI":"Special Governors Island District","G":"Special Gowanus Mixed-Use District","C":"Special Grand Concourse Preservation District","HRW":"Special Harlem River Waterfront District","HS":"Special Hillsides Preservation District","HRP":"Special Hudson River Park District","HSQ":"Special Hudson Square District","HY":"Special Hudson Yards District","HP":"Special Hunts Point District","IN":"Special Inwood District","J":"Special Jerome Corridor District","LC":"Special Limited Commercial District","L":"Special Lincoln Square District","LI":"Special Little Italy District","LIC":"Special Long Island City Mixed Use District","LM":"Special Lower Manhattan District","MP":"Special Madison Avenue Preservation District","MMU":"Special Manhattanville Mixed Use District","MiD":"Special Midtown District","MSX":"Special Midtown South Mixed-Use District","MX-1":"Special Mixed Use District (MX-1)","MX-10":"Special Mixed Use District (MX-10)","MX-11":"Special Mixed Use District (MX-11)","MX-12":"Special Mixed Use District (MX-12)","MX-13":"Special Mixed Use District (MX-13)","MX-14":"Special Mixed Use District (MX-14)","MX-15":"Special Mixed Use District (MX-15)","MX-16":"Special Mixed Use District (MX-16)","MX-17":"Special Mixed Use District (MX-17)","MX-18":"Special Mixed Use District (MX-18)","MX-19":"Special Mixed Use District (MX-19)","MX-2":"Special Mixed Use District (MX-2)","MX-21":"Special Mixed Use District (MX-21)","MX-22":"Special Mixed Use District (MX-22)","MX-23":"Special Mixed Use District (MX-23)","MX-24":"Special Mixed Use District (MX-24)","MX-25":"Special Mixed Use District (MX-25)","MX-26":"Special Mixed Use District (MX-26)","MX-27":"Special Mixed Use District (MX-27)","MX-30":"Special Mixed Use District (MX-30)","MX-4":"Special Mixed Use District (MX-4)","MX-5":"Special Mixed Use District (MX-5)","MX-6":"Special Mixed Use District (MX-6)","MX-7":"Special Mixed Use District (MX-7)","MX-8":"Special Mixed Use District (MX-8)","NA-1":"Special Natural Area District-1","NA-2":"Special Natural Area District-2","NA-3":"Special Natural Area District-3","OP":"Special Ocean Parkway District","PI":"Special Park Improvement District","PC":"Special Planned Community Preservation District","SV-1":"Special Scenic View District","SB":"Special Sheepshead Bay District","SNX":"Special SoHo-NoHo Mixed Use District","SRD":"Special South Richmond Development District","SHP":"Special Southern Hunters Point District","SRI":"Special Southern Roosevelt Island District","SG":"Special St. George District","SW":"Special Stapleton Waterfront District","TA":"Special Transit Land Use District","TMU":"Special Tribeca Mixed Use District","US":"Special Union Square District","U":"Special United Nations Development District","WCh":"Special West Chelsea District","WP":"Special Willets Point District"};
const spdName=c=>SPD_NAME[c]?`${SPD_NAME[c].replace(/\s*\([^)]*\)$/,"")} (${c})`:c;
const CD_MAX={1:12,2:12,3:18,4:14,5:3}, isJIA=cd=>(+cd%100)>(CD_MAX[Math.floor(+cd/100)]||99);
function lotSpecs(i){
  const P=st.P, again=()=>{ if (st.P===P && (st.peek===Math.round(P.bbl[i]) || (st.sel&&st.sel.type==="lots"&&st.sel.bbls.length===1&&st.sel.bbls[0]===Math.round(P.bbl[i])))) renderProfile(); };
  const R=recOf(P,i,again), wait="…", g=(...fs)=>{ if (!R) return null; for (const f of fs) if (R[f]!=null&&R[f]!=="") return R[f]; return null; };
  const has=f=>P.recFields.includes(f), {boro,block,lot}=bblParts(P.bbl[i]);
  const sqft=v=>!R?wait:v?fmt(v)+" sq ft":"—", money=v=>!R?wait:v?"$"+fmt(v):"—", txt=(v,d="—")=>!R?wait:esc(v||d), cd=g("CD");
  const specs={}, fd=P.fdiff[i], la=P.area[i], F=farOf(P,i);
  const bblN=Math.round(P.bbl[i]), owner=!R?wait:st.ownerShown.has(bblN)?txt(g("OwnerName")):`<button class="link" data-showowner="${bblN}" title="Owner names are public PLUTO data; they stay hidden until you ask, as in ZoLa">Show owner</button>`;
  specs.lotinfo={title:"Lot", kv:[["Owner",owner],["Owner type",!R?wait:OWNER_TYPE[g("OwnerType")]||"Private or unknown"],
    ["Land use",P.dict.lu[P.lu[i]]],["Building class",txt(g("BldgClass"))],["Lot area",fmt(la)+" sq ft"],
    ["Lot frontage × depth",!R?wait:`${fmt1(g("LotFront"))} × ${fmt1(g("LotDepth"))} ft`],["Buildings on lot",!R?wait:fmt(g("NumBldgs"))],
    ["Condo number",!R?wait:g("CondoNo")?fmt(g("CondoNo")):"None"]]};
  specs.bldg={title:"Building", kv:[["Year built",P.year[i]||"—"],["Year altered",!R?wait:nonEmpty(g("YearAlter1"),g("YearAlter2"))],
    ["Floors",!R?wait:fmtFl(g("NumFloors"))],["Building frontage × depth",!R?wait:`${fmt1(g("BldgFront"))} × ${fmt1(g("BldgDepth"))} ft`],
    ["Residential units",fmt(P.units[i])],["Total units",!R?wait:fmt(g("UnitsTotal"))],["Gross floor area",sqft(g("BldgArea"))],
    ["Residential floor area",sqft(g("ResArea"))],["Commercial floor area",sqft(g("ComArea"))],["Office / retail",!R?wait:`${sqft(g("OfficeArea"))} / ${sqft(g("RetailArea"))}`],
    ["Garage / storage / factory",!R?wait:`${sqft(g("GarageArea"))} / ${sqft(g("StrgeArea"))} / ${sqft(g("FactryArea"))}`]]};
  const mih=[1,2,3,4].filter(k=>String(g("MIHOption"+k)||"")==="1").map(k=>"Option "+k);
  specs.zoning={title:"Zoning", kv:[["Zoning district",!R?esc(P.dict.zone[P.zone[i]]||"—"):esc(nonEmpty(g("ZoneDist1"),g("ZoneDist2"),g("ZoneDist3"),g("ZoneDist4")))],
    ["Commercial overlay",!R?wait:esc(nonEmpty(g("Overlay1"),g("Overlay2")))],["Special district",!R?wait:esc(nonEmpty(...["SPDist1","SPDist2","SPDist3"].map(f=>g(f)?spdName(g(f)):"")))],
    ["Limited height district",txt(g("LtdHeight"),"None")],["Split by a district line",!R?wait:g("SplitZone")==="Y"?"Yes":"No"],
    ...(has("TrnstZone")?[["Transit zone",txt(g("TrnstZone"))]]:[]),
    ...(has("MIHOption1")?[["Mandatory Inclusionary Housing",!R?wait:mih.length?mih.join(", "):"Not an MIH area"]]:[]),
    ["Zoning map",txt(g("ZoneMap"))],...(has("WideSt")?[["Street",txt(g("WideSt"))]]:[]),["E-designation",txt(g("EDesigNum"),"None")]]};

  const fkv=[["Built FAR",fmt(P.bfar[i],2)]];
  if (!F){
    fkv.push(["Maximum FAR",`<span class="soft">${NOT_YET}</span>`]); }
  else {
    const base=F.cols.find(c=>c.kind==="base");
    fkv.push([esc(base?base.label:"Maximum FAR"),fmt(F.base,2)],["Unused FAR",fmt(fd,2)],["Capacity category",P.fc[i]<8?esc(fcNames(P)[fcView(P)[i]]||"—"):"—"],
      ["Unbuilt floor area (unused FAR × lot area)",!Number.isNaN(fd)&&fd>0?fmt(fd*la)+" sq ft":"None"]);
    if (F.status) fkv.push(["Status",esc(FAR_STATUS[F.status]||F.status)]);
    if (farAdjOn()){ const A=farA(P); if (A.mfar[i]!==P.mfar[i]) fkv.push([`What if maximum FAR changed by ${farAdjTxt()}`,`${fmt(A.mfar[i],2)} maximum, ${fmt(A.fdiff[i],2)} unused${A.zc[i]!==P.zc[i]?`; ${esc(lowerFirst(zcTags(A.zc[i])[0]))}`:""}`]); }
    for (const c of F.cols.filter(c=>c.kind==="bonus")) fkv.push([esc(c.label)+" (bonus)",Number.isNaN(c.v)?"—":`${fmt(c.v,2)} <span class="soft">${c.v-F.base>=0?"+":""}${fmt(c.v-F.base,2)}</span>`]);
    for (const c of F.cols.filter(c=>c.kind==="other")) fkv.push([esc(c.label),fmt(c.v,2)]); }
  fkv.push(["PLUTO residential FAR",!R?wait:fmt(g("ResidFAR"),2)],
    [has("AffResFAR")?"PLUTO affordable residential FAR":"PLUTO adjusted residential FAR",!R?wait:fmt(g("AffResFAR","AdjResFar"),2)],
    ["PLUTO commercial / community facility FAR",!R?wait:`${fmt(g("CommFAR"),2)} / ${fmt(g("FacilFAR"),2)}`],
    ...(has("ManuFAR")?[["PLUTO manufacturing FAR",!R?wait:fmt(g("ManuFAR"),2)]]:[]));
  const fl=+g("NumFloors")||0, bf=P.bfar[i];
  { const q=dqIssues(P,i), k=P.qa?P.qa.pos[i]:-1, msg=[];
    if (q.includes(1)) msg.push(`Built FAR (${fmt(bf,2)}) is more than 1.5 times the floor count${R?` (${fmtFl(fl)})`:""}; the floor area or the floor count is likely wrong.`);
    if (q.includes(2)) msg.push(`The unit count (${fmt(P.units[i])}) doesn't fit: ${Object.entries(DQ_FLAG_TEXT).filter(([b2])=>P.qa.flags[k]&+b2).map(([,t])=>t).join("; ")}.`);
    if (msg.length) specs.check={title:"Data check", warn:msg.join(" ")}; }
  specs.far={title:"Floor area ratio", kv:fkv, about:"far"};
  if (st.bldg.on){ specs.bldgs={title:"Building outlines", html:`<div id="bldgList"><p class="notyet">Loading…</p></div>`}; setTimeout(()=>fillBuildings(Math.round(P.bbl[i])),0); }
  if (F && R && (R.far_trace||R.split_shares||R.far_use)) specs.trace={title:"How this FAR was calculated", kv:[
    ...(R.far_use?[["Use the maximum is for",esc(R.far_use)]]:[]),
    ...(P.zc[i]<6?[["Use and bulk vs zoning",zcTags(P.zc[i]).map(esc).join("<br>")]]:[]),
    ...(R.far_note?[["Note",esc(R.far_note)]]:[]),
    ...(R.split_shares?[["Share in each zoning district",esc(R.split_shares)]]:[]),...(R.far_trace?[["Portions and rules applied",`<code>${esc(R.far_trace)}</code>`]]:[])]};
  specs.districts={title:"Districts", kv:[["Community district",!R?wait:cd?(isJIA(cd)?`Joint interest area ${cd%100} (${BORO[Math.floor(cd/100)]||""}, PLUTO code ${cd})`:`${BORO[Math.floor(cd/100)]||""} CD ${cd%100}`):"—"],["City Council district",!R?wait:fmt(g("Council"))],
    ["School district",!R?wait:fmt(g("SchoolDist"))],["Police precinct",!R?wait:fmt(g("PolicePrct"))],["Fire company",txt(g("FireComp"))],["ZIP code",!R?wait:g("ZipCode")||"—"],
    ["Census tract (2020)",P.areas[P.tract[i]]?esc(P.areas[P.tract[i]].name):"—"],["Neighborhood (2020 NTA)",P.areas[P.nta[i]]?esc(P.areas[P.nta[i]].name):"—"]]};
  specs.misc={title:"Landmarks, flood and assessment", kv:[["Landmark",txt(g("Landmark"),"None")],["Historic district",txt(g("HistDist"),"None")],
    ["2015 preliminary flood map",!R?wait:g("PFIRM15_FLAG","PFIRM15_FL")?"In the 1% annual chance floodplain":"Not in the floodplain"],
    ["Assessed value, land / total",!R?wait:`${money(g("AssessLand"))} / ${money(g("AssessTot"))}`],["Exempt value",money(g("ExemptTot"))],
    ["Sanborn map / tax map",!R?wait:`${esc(g("Sanborn")||"—")} / ${esc(g("TaxMap")||"—")}`]]};
  const b5=String(block).padStart(5,"0"), l4=String(lot).padStart(4,"0");
  const bbl=Math.round(P.bbl[i]), lng=P.lng[i].toFixed(6), lat=P.lat[i].toFixed(6), zm=String(g("ZoneMap")||"").toLowerCase().replace(/^(\d)([a-z])$/,"0$1$2"), cdn=+cd||0, cou=+g("Council")||0;
  const condo=lot>=7501&&lot<=7599, L=(href,t)=>`<a href="${href}" target="_blank" rel="noopener">${t}</a>`;
  const groups=[["Property records",[L(`https://propertyinformationportal.nyc.gov/parcels/${condo?"condo":"parcel"}/${bbl}`,"Digital Tax Map"),
      L(`https://a836-acris.nyc.gov/bblsearch/bblsearch.asp?borough=${boro}&block=${block}&lot=${lot}`,"ACRIS"),
      L(`https://a810-bisweb.nyc.gov/bisweb/PropertyBrowseByBBLServlet?allborough=${boro}&allblock=${block}&alllot=${lot}&go5=+GO+&requestid=0`,"DOB BIS"),
      L("https://hpdonline.nyc.gov/hpdonline/","HPD Online (search there by address)")]],
    ["Zoning and planning",[L(`https://zola.planning.nyc.gov/l/lot/${boro}/${block}/${lot}`,"Open in ZoLa"),
      ...(zm?[L(`https://zoningmap.nyc3.digitaloceanspaces.com/map${zm}.pdf`,`Zoning map ${esc(zm.toUpperCase())} (PDF)`),L(`https://zoningmap.nyc3.digitaloceanspaces.com/maps${zm}.pdf`,"Historical zoning maps (PDF)")]:[]),
      L(`https://zap.planning.nyc.gov/projects?applied-filters=dcp_publicstatus%2Cdistance_from_point%2Cradius_from_point&distance_from_point=${lng}%2C${lat}`,"Land use applications nearby (ZAP)"),
      L(`https://streets.planning.nyc.gov/about?lat=${lat}&lng=${lng}&zoom=17`,"City Map (Streets)")]],
    ["Neighborhood",[...(cdn&&!isJIA(cdn)?[L(`https://popfactfinder.planning.nyc.gov/explorer/districts/${cdn}`,"Population FactFinder"),
      L(`https://communityprofiles.planning.nyc.gov/${(BORO[Math.floor(cdn/100)]||"").toLowerCase().replace(/ /g,"-")}/${cdn%100}`,`Community District ${cdn%100} profile`)]:[]),
      ...(cou?[L(`https://council.nyc.gov/district-${cou}/`,`Council District ${cou}`)]:[])]]].filter(([,ls])=>ls.length);
  const bblX=Math.round(P.bbl[i]), inSel=st.sels.some(e=>exclOf(e.sel).has(bblX)||selIdx0(P,e.sel).includes(i)), isX=st.sels.some(e=>exclOf(e.sel).has(bblX));
  const canAdd=st.peek!=null&&st.sels.length&&!inSel, web=[[`https://zola.planning.nyc.gov/l/lot/${boro}/${block}/${lot}`,"ZoLa"],[`https://a810-bisweb.nyc.gov/bisweb/PropertyProfileOverviewServlet?boro=${boro}&block=${b5}&lot=${l4}`,"DOB BIS"],[`https://a836-acris.nyc.gov/bblsearch/bblsearch.asp?borough=${boro}&block=${block}&lot=${lot}`,"ACRIS"],[`https://propertyinformationportal.nyc.gov/parcels/${condo?"condo":"parcel"}/${bbl}`,"Property Portal"],[`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,"Google Maps"],[`https://roadview.planninglabs.nyc/view/${lng}/${lat}`,"Street view"]].map(([h,t])=>`<a href="${h}" target="_blank" rel="noopener">${t}</a>`);
  const links=`<div class="lotlinks">${canAdd?`<button data-addpeek>Add to selection</button>`:""}${st.peek!=null?`<button data-selpeek>${st.sels.length?"Select only this lot":"Select this lot"}</button>`:""}${st.peek!=null&&inSel?`<button data-exlot="${bblX}">${isX?"Count in selection":"Leave out of selection"}</button>`:""}<button data-goblock="${boro*1e5+block}">Select block ${block}</button></div><div class="lotweb"><span>Open in</span>${web.join("")}</div>`;
  specs.links={title:"Links", html:!R?`<p class="soft">${wait}</p>`:groups.map(([t,ls])=>`<div class="lgrp"><span>${t}</span><p>${ls.join("")}</p></div>`).join("")};
  return {specs, links, R};
}

function setDQ(ch){ Object.assign(st.opts.dq,ch); $$("#dqSeg button").forEach(b=>b.classList.toggle("on",b.dataset.v===st.opts.dq.mode));
  if (st.colorBy==="dq"){ restyleLots(true); } renderProfile(); }
const shortName=s=>s.length>24?s.slice(0,23)+"…":s;
function renderSelbar(){
  const bar=$("#selbar"), n=st.sels.length; bar.hidden=n<2; if (n<2){ bar.innerHTML=""; return; }
  const on=v=>st.view===v?" on":"", C=st.combine;
  if (C){
    bar.innerHTML=`<div class="combinehead">Pick the selections to merge into one area, then press Merge.</div><div class="chips">
      ${st.sels.map((e,k)=>{ const t=selTitle(st.P,e.sel,0)[0]; return `<button data-pick-c="${k}" class="chip pickc${C.has(k)?" on":""}" title="${esc(t)}"><span class="box">${C.has(k)?"✓":""}</span><i style="background:${e.color}"></i>${esc(shortName(t))}</button>`; }).join("")}
      </div><div class="combineact"><button data-merge ${C.size<2?"disabled":""}>Merge ${C.size} into one area</button><button data-cancelc>Cancel</button></div>`;
    return; }
  bar.innerHTML=`<button data-v="prev" class="nav" title="Previous ([)">‹</button><div class="chips">
    <button data-v="all" class="chip${on("all")}">Combined</button><button data-v="cmp" class="chip${on("cmp")}">Side by side</button>
    ${st.sels.map((e,k)=>{ const t=selTitle(st.P,e.sel,0)[0]; return `<button data-v="${k}" class="chip${on(k)}" title="${esc(t)}"><i style="background:${e.color}"></i>${e.sel.type==="group"?"◎ ":""}${esc(shortName(t))}<b data-x="${k}" title="Remove this selection">×</b></button>`; }).join("")}
    </div><button data-v="next" class="nav" title="Next (])">›</button><button data-startc class="mergeb" title="Merge several circles, walksheds or drawn areas into one area">Merge…</button>`;
  const cur=bar.querySelector(".chip.on"); if (cur && cur.scrollIntoView) cur.scrollIntoView({block:"nearest",inline:"nearest"});
}
const CMP_METRIC={lu:"area",ub:"units",fl:"lots",age:"lots",zone:"area",fc:"lots"};
const CMP_MNAME={lots:"% lots",area:"% area",units:"% units"};
function cmpColumns(){
  const P=st.P, C=st.C, mixed=C&&!!P.far!==!!C.far;
  const mk=(sel,name,color,pick)=>{ const ix=selIndices(P,sel), c={name,color,pick,S:computeStats(P,ix,statOpts(P,sel,ix),mixed)}; if (C){ const iy=selIndices(C,sel); c.B=computeStats(C,iy,statOpts(C,sel,iy),mixed); } return c; };
  if (st.sels.length>1&&st.view==="cmp"){ const all={type:"multi",parts:st.sels.map(e=>e.sel)};
    const cols=[mk(all,"All selections","#8795A3","all"),...st.sels.map((e,k)=>mk(e.sel,selTitle(P,e.sel,0)[0],e.color,k))];
    const r=C?st.opts.cmpRel||"cur":"cur"; return {cols:cols.map(c=>({...c,S:r==="old"?c.B:c.S,D:r==="chg"?c.B:null}))}; }
  const c=mk(st.sel,"",null,null);
  return {cols:[{name:C.id,color:"#8795A3",S:c.B},{name:P.id,color:"#14263B",S:c.S},{name:"Change",color:null,S:c.S,D:c.B}]};
}
const cmpCell=(c,v,b,dg,pct)=>{ if (v==null||Number.isNaN(v)) return "—";
  if (c.D){ if (b==null||Number.isNaN(b)) return "—"; let x=v-b; if (Math.abs(x)<0.5*Math.pow(10,-dg)) x=0; return (x>0?"+":"")+fmt(x,dg)+(pct?" pts":""); }
  return dg==="y"?String(Math.round(v)):fmt(v,dg)+(pct?"%":""); };
function cmpSpecs(cols){
  const P=st.P, specs={}, anyFar=cols.some(c=>c.S.hasFar), mcols=cols.map(c=>({name:c.name,color:c.color,pick:c.pick}));
  const ov=[["Tax lots",S=>S.lots,0],["Acres of lots",S=>S.acres,1],["Housing units",S=>S.units,0],["Units per acre",S=>S.upa,1],["Lots with housing",S=>S.resLots,0],
    ["Median lot, sq ft",S=>S.medLot,0],["Mean built FAR",S=>S.meanBuilt,2],["Median built FAR",S=>S.medBuilt,2],["Median year built",S=>S.medYear,"y"],["Built before 1961",S=>S.pre61,1,1],
    ...(anyFar?[["Mean maximum FAR",S=>S.meanMax,2],["Allowed floor area built",S=>S.maxFA?S.builtFA/S.maxFA*100:null,1,1],["Underbuilt lots",S=>S.pctUnder,1,1]]:[])];
  specs.overview={title:"Overview",matrix:true,mcols,mrows:ov.map(([k,f,dg,p])=>{ const r=[k,...cols.map(c=>cmpCell(c,f(c.S),c.D?f(c.D):null,dg==="y"&&c.D?0:dg,p))]; return r; }).filter(r=>r.slice(1).some(v=>v!=="—"))};
  const zoneRows=S=>{ const m=new Map(); for (const [z,v] of S.zone){ const n=S.dictZone[z]||"None", o=m.get(n)||[0,0,0]; o[0]+=v[0]; o[1]+=v[1]; o[2]+=v[2]; m.set(n,o); } return m; };
  const zTot=new Map(); cols.forEach(c=>zoneRows(c.S).forEach((v,n)=>zTot.set(n,(zTot.get(n)||0)+v[1])));
  const zTop=[...zTot.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8).map(e=>e[0]);
  const cat=(key,title,metrics,list)=>{ const H=st.opts.hideCat[key]||new Set(), m=metrics.includes(st.opts.cmpMetric[key])?st.opts.cmpMetric[key]:metrics.includes(CMP_METRIC[key])?CMP_METRIC[key]:metrics[0];
    const share=(S,mi)=>{ const L=list(S), vals=L.map(x=>x.v[mi]), tot=vals.reduce((a,b)=>a+b,0)-L.reduce((a,x,i)=>a+(H.has(x.name)?vals[i]:0),0); return L.map((x,i)=>H.has(x.name)||!tot?null:vals[i]/tot*100); };
    const mi={lots:0,area:1,units:2}[m], names=list(cols[0].S).map(x=>[x.name,x.color]);
    const per=cols.map(c=>({c,v:share(c.S,mi),b:c.D?share(c.D,mi):null}));
    const mrows=names.map(([n,col],i)=>{ const r=[n,...per.map(p=>p.v[i]==null&&H.has(n)?"":cmpCell(p.c,p.v[i],p.b?p.b[i]:null,1,1))]; r.color=col; r.name=n; r.hid=H.has(n); return r; })
      .filter((r,i)=>r.hid||per.some(p=>(p.v[i]||0)>0||(p.b&&(p.b[i]||0)>0)));
    specs[key]={title,matrix:true,hide:true,metric:m,metrics,mcols,mrows,mbars:per.map(p=>p.c.D?null:names.map(([n,col],i)=>seg(n,col,p.v[i]||0,100,CMP_MNAME[m].slice(2),fmt(p.v[i]||0,1)+"%")))}; };
  const lu=S=>[...Array(12).keys()].map(k=>({name:P.dict.lu[k],color:LU_COLORS[k],v:[S.luL[k],S.luA[k],S.luU[k]]}));
  const gl=ubLabels(cols[0].S), gc=ubColors(cols[0].S), ub=S=>gl.map((g,i)=>({name:g,color:gc[i],v:[S.ubL[i],S.ubA[i],S.ubU[i]]}));
  const flc=[...FL_CLASSES.map(c=>c[0]),"Unknown"], flk=[...FL_COLORS,NODATA], fl=S=>flc.map((n,i)=>({name:n,color:flk[i],v:[S.flL[i],S.flA[i],S.flU[i]]}));
  const age=S=>YB_CLASSES.map((c,i)=>({name:c[0],color:c[3],v:[S.ybc[i],0,0]}));
  const zone=S=>{ const m=zoneRows(S), rest=[0,0,0]; m.forEach((v,n)=>{ if (!zTop.includes(n)) v.forEach((x,j)=>rest[j]+=x); });
    return [...zTop.map(n=>({name:n,color:zoneColor(n),v:m.get(n)||[0,0,0]})),{name:"Other districts",color:NODATA,v:rest}]; };
  cat("lu","Land use",["lots","area","units"],lu); cat("ub","Housing by units per lot",["lots","area","units"],ub);
  if (P.floors) cat("fl","Floors",["lots","area","units"],fl);
  cat("age","Building age",["lots"],age); cat("zone","Zoning districts",["lots","area","units"],zone);
  if (anyFar) cat("fc","Zoning capacity (FAR)",["lots"],S=>fcNames(P).map((k,i)=>({name:k,color:FC_COLORS[i],v:[S.hasFar?S.fcL[i]:0,0,0]})));
  return specs;
}
function matrixHTML(key,sp){
  const ms=sp.metrics&&sp.metrics.length>1?`<div class="seg mseg">${sp.metrics.map(m=>`<button data-cmpm="${key}:${m}" class="${m===sp.metric?"on":""}">${CMP_MNAME[m]}</button>`).join("")}</div>`:"";
  const head=`<tr><th></th>${sp.mcols.map(c=>`<th${c.pick!=null?` data-pick="${c.pick}" title="Open ${esc(c.name)}"`:""}>${c.color?`<i style="background:${c.color}"></i>`:""}${esc(c.name)}${typeof c.pick==="number"?`<b class="rmx" data-x="${c.pick}" title="Remove this selection">×</b>`:""}</th>`).join("")}</tr>`;
  const bars=sp.mbars?`<tr class="mbars"><td></td>${sp.mbars.map(b=>`<td>${b?barHTML(b):""}</td>`).join("")}</tr>`:"";
  const body=sp.mrows.map(r=>`<tr${r.hid?` class="off"`:""}${sp.hide?` data-hidecat="${key}" data-name="${esc(r.name)}" title="${r.hid?"Click to put this back":"Click to leave this out (the rest recalculate)"}"`:""}><td>${r.color?`<span class="sw" style="background:${r.color}"></span>`:""}${esc(r[0])}</td>${r.slice(1).map(v=>`<td>${v}</td>`).join("")}</tr>`).join("");
  return ms+`<div class="mt"><table><thead>${head}</thead><tbody>${bars}${body}</tbody></table></div>`;
}
function filterChips(){
  const P=st.P, f=[...[...st.opts.luExcl].map(k=>[`Without ${P.dict.lu[k]}`,"lu:"+k]),...st.opts.rules.map((r,k)=>[r.keep?`Only lots where ${lowerFirst(ruleText(r))}`:`Without lots where ${lowerFirst(ruleText(r))}`,"rule:"+k]),...[...st.opts.boroExcl].map(b=>[`Without ${BORO[b]}`,"boro:"+b]),
    ...(st.opts.dq.mode!=="pluto"?[["Flagged lots left out","dq:"]]:[])], nx=new Set(st.sels.flatMap(e=>e.sel.excl||[])).size;
  if (nx) f.push([`${fmt(nx)} lot${nx>1?"s":""} left out`,"ex:"]);
  return f.length?`<p class="chips2">${f.map(([t,k])=>`<span>${esc(t)}<button data-unf="${k}" aria-label="Remove this filter">×</button></span>`).join("")}</p>`:""; }
function renderCompare(prof){
  const P=st.P, multi=st.sels.length>1&&st.view==="cmp", {cols}=cmpColumns(), specs=cmpSpecs(cols); st.specs=specs; st.S=cols[multi?0:1].S;
  if (multi){ $("#areaName").textContent=`Comparing ${st.sels.length} selections`; $("#areaSub").textContent=""; }
  else $("#areaSub").textContent+=`  ·  ${st.C.id} → ${P.id}`;
  const rel=multi&&st.C?`<div class="seg relseg">${[["cur",P.id],["old",st.C.id],["chg","Change"]].map(([k,t])=>`<button data-cmprel="${k}" class="${(st.opts.cmpRel||"cur")===k?"on":""}">${esc(t)}</button>`).join("")}</div>`:"";
  const order=["overview",...st.opts.order].filter(k=>specs[k]);
  prof.innerHTML=filterChips()+rel+order.map(k=>sectionHTML(k,specs[k])).join("")+`<p class="note">Source: NYC DCP MapPLUTO ${P.id}${st.C?` and ${st.C.id}`:""}${st.T?"; MTA Open Data; © OpenStreetMap contributors":""}.</p>`;
}
function clipTargets(){ const n=st.sels.length; if (!n) return [];
  const ks=n===1?[0]:typeof st.view==="number"?[st.view]:st.sels.map((_,k)=>k); return ks.filter(k=>clippable(st.sels[k].sel)); }
function renderClipRow(){
  const row=$("#clipRow"), ks=clipTargets(), sel=st.sel;
  if (!ks.length || (sel&&sel.type==="lots")){ row.hidden=true; row.innerHTML=""; return; }
  const vals=[...new Set(ks.flatMap(k=>clipsIn(st.sels[k].sel)))];
  row.hidden=false; row.innerHTML=`<label title="How lots on the boundary are treated">Lot inclusion ${clipSelect(vals[0],vals.length>1)}</label>`+
    (ks.length>1&&ks.length<st.sels.length?` <span class="soft">applies to ${ks.length} of ${st.sels.length} selections</span>`:"")+
    `<span class="parkrow"><label title="${esc(PARK_DESC[st.opts.park])}">Park rules <select data-park>${Object.entries(PARK_NAME).map(([k,t])=>`<option value="${k}" title="${esc(PARK_DESC[k])}"${k===st.opts.park?" selected":""}>${t}</option>`).join("")}</select></label><button class="infob" data-parkinfo aria-expanded="${!!st.parkInfo}" aria-label="About park rules" title="About park rules">i</button></span>`+
    (st.parkInfo?`<span class="parknote">Parks and other open-space lots can be huge. Under <b>Intersecting</b>, a park that only touches the circle or shape would count in full, so a ½ mi radius can pick up hundreds of acres of park that lie mostly outside it. Park rules change only <b>Open Space &amp; Outdoor Recreation</b> lots; other land uses are untouched.<br><b>Part inside</b>: counts only the share of the park's area inside the shape (the default).<br><b>Whole park</b>: counts the full lot.<br><b>Leave out edge parks</b>: drops parks that cross the boundary.<br><b>Leave out all parks</b>: drops every park lot.<br>Applies to radius, walkshed and drawn selections; NTAs, tracts, lots and blocks are always whole lots.</span>`:"");
}
function setPark(v){ const was=st.opts.park; if (v===was||!PARK_NAME[v]) return; st.opts.park=v; renderProfile(); writeHash();
  toast(`Park rules: ${PARK_NAME[v].toLowerCase()}.`,"Undo",()=>{ st.opts.park=was; renderProfile(); writeHash(); }); }
function applyClip(v){
  const ks=clipTargets(); st.clip=v; if (!ks.length) return;
  const set=x=>x.type==="group"?{...x,parts:x.parts.map(p=>isShape(p)?{...p,clip:v}:p)}:{...x,clip:v};
  pushUndo(); ks.forEach(k=>{ st.sels[k]={...st.sels[k],sel:set(st.sels[k].sel)}; });
  drawSelection(); renderProfile(); writeHash(); toast(`Lot inclusion: ${CLIP_NAME[v].toLowerCase()}.`,"Undo",undo);
}

function lotRecord(i, extra){
  const P=st.P, {specs,links,R}=lotSpecs(i); st.specs=specs; st.S=null;
  const bb=Math.round(P.bbl[i]), {block:bk,lot:lt}=bblParts(bb), zip=R&&R.ZipCode?` ${R.ZipCode}`:"", mx=P.mfar[i];
  return `<div class="lotrec"><div class="lotids"><span>${BORO[Math.floor(bb/1e9)]||""}${zip}</span><span>Block ${bk}, lot ${lt}</span><span class="bblchip">BBL ${bb}<button data-copybbl="${bb}" title="Copy the BBL">Copy</button></span></div>
    <div class="tiles"><div><div class="v">${fmt(P.area[i])}</div><div class="k">Lot area, sq ft</div></div>
      <div><div class="v">${R?fmt(R.BldgArea):"…"}</div><div class="k">Floor area, sq ft</div></div>
      <div><div class="v">${fmt(P.units[i])}</div><div class="k">Housing units</div></div>
      <div><div class="v">${fmt(P.bfar[i],2)}${Number.isNaN(mx)?"":`<span class="d eq"> of ${fmt(mx,2)}</span>`}</div><div class="k">${Number.isNaN(mx)?"Built FAR":"Built FAR of maximum"}</div></div></div>
      ${links}${Object.entries(specs).sort((a,b)=>(b[0]==="check")-(a[0]==="check")).map(([k,sp])=>sectionHTML(k,sp).replace(/<span class="grip"[^>]*>⋮⋮<\/span>/,"")).join("")}
      <p class="note">Source: NYC DCP MapPLUTO ${P.id}.</p></div>`;
}
function renderProfile(){
  const prof=$("#profile"), sel=st.sel, P=st.P; renderClipRow();
  $("#actions").hidden=!sel; $("#btnX").hidden=!st.sels.length; $("#btnX").title="Clear the selection (Ctrl+Z to undo)"; $("#btnX").setAttribute("aria-label","Clear the selection");
  const g=sel&&sel.type==="group"; $("#btnSplit").hidden=!g||!!sel.minus; $("#btnAddTo").hidden=!g;
  if (g){ $("#btnSplit").textContent="Split"; $("#btnSplit").title=`Turn this merged area back into its ${sel.parts.length} separate parts`; const on=st.addTo===curIndex(); $("#btnAddTo").textContent=on?"Done adding":"Add circles"; $("#btnAddTo").classList.toggle("on",on); }
  $("#back").hidden=!(sel&&st.prevSel);
  if (st.prevSel){ const ps=st.prevSel, s=ps.sels.length===1?ps.sels[0].sel:typeof ps.view==="number"?ps.sels[ps.view].sel:{type:"multi",parts:ps.sels.map(e=>e.sel)};
    $("#btnBack").textContent="← Back to "+selTitle(P,s,0)[0]; }
  renderSelbar();
  if (st.zpeek){ $("#areaName").textContent="Zoning here"; $("#areaSub").textContent=st.zpeek.bbl!=null?selTitle(P,{type:"lots",bbls:[st.zpeek.bbl]},1)[0]:"";
    $("#opts").hidden=true; $("#actions").hidden=true; $("#clipRow").hidden=true; $("#btnX").hidden=!!sel; $("#btnX").title="Close"; $("#btnX").setAttribute("aria-label","Close");
    $("#back").hidden=!sel; if (sel) $("#btnBack").textContent="← Back to "+selTitle(P,sel,0)[0]; prof.innerHTML=zoneRecord(st.zpeek); return; }
  if (st.peek!=null){
    const i=P.bblIdx.get(st.peek);
    if (i!=null){
      const [name,sub]=selTitle(P,{type:"lots",bbls:[st.peek]},1);
      $("#areaName").textContent=name; $("#areaSub").textContent=sub; $("#opts").hidden=true; $("#actions").hidden=true; $("#clipRow").hidden=true; $("#btnX").hidden=!!sel; $("#btnX").title="Close"; $("#btnX").setAttribute("aria-label","Close");
      $("#back").hidden=!sel; if (sel) $("#btnBack").textContent="← Back to "+selTitle(P,sel,0)[0];
      prof.innerHTML=lotRecord(i);
      return; }
    st.peek=null; }
  if (!sel){ $("#opts").hidden=true; $("#areaName").textContent="Selection area";
    $("#areaSub").textContent=`${fmt(P.n)} tax lots in ${(P.rel.coverage||"the release").replace(/^Five/,"five")}, MapPLUTO ${P.id}`;
    prof.innerHTML=""; return; }
  const idx=selIndices(P,sel);
  const [name,sub]=selTitle(P,sel,idx.length);
  $("#areaName").textContent=name; $("#areaSub").textContent=sub+(idx.provisional?" (checking lots on the boundary…)":"");
  if (sel.type==="lots" && idx.length===1){ $("#opts").hidden=true; prof.innerHTML=lotRecord(idx[0]); return; }

  $("#opts").hidden=false;
  if ((st.sels.length>1&&st.view==="cmp")||st.C) return renderCompare(prof);
  const S=computeStats(P,idx,statOpts(P,sel,idx)); st.specs=sectionSpecs(S); st.S=S;
  const order=st.opts.order.filter(k=>st.specs[k]);
  const shA=clippable(sel)&&clipsIn(sel).includes("touch")?shapeAcres(sel):null, over=shA&&S.acres>shA*1.2;
  const boros=[...new Set(Array.from(idx,i=>Math.floor(P.bbl[i]/1e9)))].sort();
  const dqLine=S.dqLots||st.opts.dq.mode!=="pluto"?`<p class="dqline">${fmt(S.dqLots)} lot${S.dqLots===1?"":"s"} here ${S.dqLots===1?"has":"have"} possible PLUTO data issues (${fmt(S.dqUnits)} units).<span class="dqfig">Figures: ${[["pluto","Count them"],["exclude","Leave them out"]].map(([k,t])=>`<button class="link${st.opts.dq.mode===k?" on":""}" data-dqmode="${k}">${t}</button>`).join(" · ")}${st.colorBy!=="dq"?` · <button class="link" data-dqview>Show on map</button>`:""}</span></p>`:"";
  prof.innerHTML=`${filterChips()}${dqLine}${over?`<p class="warn spill">The lots counted cover ${fmt(S.acres,0)} acres, but the shape itself is ${fmt(shA,0)} acres: large lots (${st.opts.park==="whole"?"parks, ":""}rail yards, campuses) that only touch it count in full under <b>Intersecting</b>. <button class="link" data-clipto="center">Use Centroid within</button> or <button class="link" data-clipto="most">Majority within</button>${st.opts.park==="whole"?`, or count only the <button class="link" data-parkto="part">part of parks inside</button>`:""}.</p>`:""}${S.parkOut||S.parkCut?`<p class="dqline">Park rules: ${S.parkOut?`${fmt(S.parkOut)} park lot${S.parkOut===1?"":"s"} left out`:""}${S.parkOut&&S.parkCut?"; ":""}${S.parkCut?`${fmt(S.parkCut/43560,1)} acres of park outside the shape not counted`:""}. <button class="link" data-parkto="whole">Count whole parks</button></p>`:""}<div class="tiles">
      <div><div class="v">${fmt(S.lots)}</div><div class="k">Tax lots</div></div>
      <div><div class="v">${fmt(S.acres,1)}</div><div class="k">Acres of lots</div></div>
      <div><div class="v">${fmt(S.units)}</div><div class="k">Housing units</div></div>
      <div><div class="v">${fmt(S.upa,1)}</div><div class="k">Units per acre</div></div></div>
    <p class="subline">${fmt(S.resLots)} lots with housing. The median lot is ${fmt(S.medLot)} sq ft.</p>
    ${order.map(k=>sectionHTML(k,st.specs[k])).join("")}
    <p class="note">Source: NYC DCP MapPLUTO ${P.id}${st.T?"; MTA Open Data; © OpenStreetMap contributors":""}.</p>`;
}

const NONE_V=-99999;
const FAR_ADJ={pct:[-50,100,5],pts:[-2,4,0.1]};
const farAdjOn=()=>!!(st.farAdj&&st.farAdj.v&&st.P&&st.P.far);
const farAdjTxt=()=>{ const a=st.farAdj; return a.mode==="pct"?`${a.v>0?"+":""}${a.v}%`:`${a.v>0?"+":"−"}${fmt(Math.abs(a.v),1)} FAR`; };
const adjMax=m=>{ const a=st.farAdj; return a.mode==="pct"?m*(1+a.v/100):Math.max(0,m+a.v); };
let farAdjCache=null;
function farA(P){ if (!farAdjOn()) return P; const a=st.farAdj, k=P.id+"|"+a.mode+"|"+a.v; if (farAdjCache&&farAdjCache.k===k) return farAdjCache;
  const n=P.n, mf=new Float32Array(P.mfar), fd=new Float32Array(P.fdiff), fc=new Uint8Array(P.fc), zc=new Uint8Array(P.zc), fh=new Float64Array(n);
  for (let i=0;i<n;i++){ const m=P.mfar[i], d0=P.fdiff[i]; fh[i]=r100(d0); if (!(m>0)||P.fc[i]>4||Number.isNaN(d0)) continue;
    const x=adjMax(m), d=d0+(x-m), M=r100(m), X=a.mode==="pct"?M*(1+a.v/100):Math.max(0,M+Math.round(a.v*100)), h=r100(d0)+X-M; mf[i]=x; fd[i]=d; fh[i]=h; fc[i]=h<0?4:0;
    if (zc[i]<2) zc[i]=M-r100(d0)>X+1e-6?1:0; }
  return farAdjCache={k,mfar:mf,fdiff:fd,fc,zc,fh}; }
let fcvCache=null;
function fcView(P){ const FA=farA(P), k=[P.id,!!P.far,farAdjOn()?st.farAdj.mode+st.farAdj.v:"",fcBr().join()].join("|"); if (fcvCache&&fcvCache.k===k) return fcvCache.v;
  const v=new Uint8Array(P.n), H=FA.fh; for (let i=0;i<P.n;i++){ const r=FA.fc[i]; v[i]=fcCls(r,r<5?(H?H[i]:r100(P.fdiff[i])):0); }
  fcvCache={k,v}; return v; }
function farTileGet(v){
  const a=st.farAdj, M=["coalesce",["get","mf"],NONE_V], F0=["coalesce",["get","fd"],NONE_V], X=a.mode==="pct"?["*",M,1+a.v/100]:["max",0,["+",M,Math.round(a.v*100)]];
  const FC=["coalesce",["get","fc"],-1], ok=["all",[">",M,0],[">",F0,NONE_V],[">=",FC,0],["<=",FC,4]], D=["/",["+",F0,["-",X,M]],100];
  if (v==="mf") return ["case",ok,["/",X,100],tileGet(v)];
  if (v==="fd") return ["case",ok,D,tileGet(v)];
  if (v==="fc"){ const H=["+",F0,["-",X,M]]; return fcClsExpr(["case",ok,["case",["<",H,0],4,0],FC],["case",ok,H,F0]); }
  const Z=tileGet("zc"); return ["case",["all",ok,[">=",Z,0],["<",Z,2]],["case",[">",["-",M,F0],["+",X,0.000001]],1,0],Z]; }
const lotGet=v=>farAdjOn()&&FAR_VIEWS.has(v)?farTileGet(v):v==="fc"?fcClsExpr(tileGet("fc"),["coalesce",["get","fd"],NONE_V]):tileGet(v);
const faSq=v=>Math.abs(v)>=1e6?fmt(v/1e6,1)+"M sq ft":fmt(v)+" sq ft";
function farAdjNote(S){ const d=S.maxFA-S.maxFA0, r=S.roomFA-S.room0;
  return `<p class="faradjn">What if maximum FAR changed by <b>${S.adj}</b>: floor area allowed goes from ${faSq(S.maxFA0)} to ${faSq(S.maxFA)} (${d>=0?"+":"−"}${faSq(Math.abs(d))}). Room left on underbuilt lots goes from ${faSq(S.room0)} to ${faSq(S.roomFA)} (${r>=0?"+":"−"}${faSq(Math.abs(r))}).${S.zcN?` Lots over the limit: ${fmt(S.over0)} now, ${fmt(S.zcL[1])} after.`:""} <button class="link" data-faradj0>Back to current limits</button></p>`; }
function syncFarAdj(){ const box=$("#farAdj"); if (!box) return; const v=st.colorBy, a=st.farAdj, [lo,hi,step]=FAR_ADJ[a.mode];
  box.hidden=!(FAR_VIEWS.has(v)&&farReady(v)&&st.map.fill&&!st.map.colorsOff);
  const r=$("#faR"); r.min=lo; r.max=hi; r.step=step; if (+r.value!==a.v) r.value=a.v;
  $("#faVal").textContent=a.v?farAdjTxt():"No change"; $$("#faMode button").forEach(b=>b.classList.toggle("on",b.dataset.m===a.mode)); $("#faReset").disabled=!a.v; }
const rangeFor=v=>st.map.range[v]||(st.map.range[v]=/^g_/.test(v)?[0,2]:[...RANGE_DEFAULT.mf]);
function rampStops(v){ const [lo,hi]=rangeFor(v);
  if (v==="fd"&&schemeOf("fd")!=="standard"){ const a=Math.min(lo,-0.01), b=Math.max(hi,0.01), C=SCHEMES[schemeOf("fd")].c, mid=(C.length-1)/2, out=[];
    C.forEach((c,k)=>out.push(k<=mid?a*(1-k/mid):b*((k-mid)/(C.length-1-mid)),c)); return out; }
  if (v==="fd"){ const a=Math.min(lo,-0.01), b=Math.max(hi,0.01);
    return [a,"#B83A2E",a*0.2,"#EBB3A5",0,"#F1EEE6",b/6,"#A7CBA0",b/2,"#3A8356",b,"#0D4A2E"]; }
  const sc=schemeOf(v), R=sc==="standard"?RAMPS[/^g_/.test(v)?"greens":"blues"]:SCHEMES[sc].c, out=[]; R.forEach((c,k)=>out.push(lo+(hi-lo)*k/(R.length-1),c)); return out; }
const farReady=v=>!isFarView(v)||!!st.P.far;

function colorExpr(v, get){
  if (!farReady(v)) return NODATA;
  if (v==="fl"){ const f=["match",flClassExpr(get(v))]; FL_COLORS.forEach((c,i)=>f.push(i,c)); f.push(NODATA); return f; }
  const m=["match",get(v)];
  if (v==="lu"){ LU_COLORS.forEach((c,i)=>m.push(i,c)); m.push(NODATA); return m; }
  if (v==="ub"){ const c=["match",get!==stateGet?ubLotCls():get(v)]; UB_MAP.forEach((x,k)=>c.push(k,x)); c.push(UB_NONE,UB_ZERO); c.push(NODATA); return c; }
  if (v==="fc"){ FC_COLORS.forEach((c,i)=>m.push(i,c)); m.push(NODATA); return m; }
  if (v==="zc"){ const z=["match",zcClsExpr(get(v))]; ZCV.forEach((c,i)=>z.push(i,c[1])); z.push(NODATA); return z; }
  if (v==="dq"){ DQ_COLORS.forEach((c,i)=>m.push(i,c)); m.push(DQ_COLORS[0]); return m; }
  if (v==="zn"){ st.P.dict.zone.forEach((z,i)=>m.push(i,zoneColor(z))); m.push(NODATA); return m; }
  if (v==="yb") return ["case",["<=",get("yb"),0],NODATA,["step",get("yb"),YB_CLASSES[0][3],...YB_CLASSES.slice(1).flatMap(c=>[c[1],c[3]])]];
  const s=rampStops(v), hi=rangeFor(v)[1], x=get(v);
  return ["case",["<",x,v==="bf"?0:-999],NODATA,["interpolate",["linear"],["min",x,hi],...s]];
}
const tileGet=v=>CAT_VIEWS.has(v)||v==="yb"?["coalesce",["get",v],-1]:["/",["coalesce",["get",v],NONE_V],100];
const stateGet=v=>["coalesce",["feature-state","v"],-99999];

const CLEAR="rgba(0,0,0,0)";
const hidView=v=>CAT_VIEWS.has(v)||v==="yb";
function fillColor(){
  const v=st.colorBy, dq=v==="dq", col=dq?dqLotExpr():colorExpr(v,lotGet), hid=hidView(v)&&farReady(v)&&!dq?[...st.map.hidden[v]]:[], ex=dq?[]:[...st.opts.luExcl], c=["case"];
  const rx=st.rules.map(r=>ruleExpr(st.P,r)).filter(Boolean); if (rx.length) c.push(rx.length===1?rx[0]:["any",...rx],CLEAR);
  if (hid.length) c.push(["in",v==="fl"?flClassExpr(["coalesce",["get",v],-1]):v==="ub"?ubLotCls():v==="yb"?ybClassExpr(["coalesce",["get",v],-1]):v==="zc"?zcClsExpr(lotGet(v)):lotGet(v),["literal",hid]],CLEAR);
  if (ex.length) c.push(["in",["get","lu"],["literal",ex]],["let","c",["to-rgba",col],["rgba",["at",0,["var","c"]],["at",1,["var","c"]],["at",2,["var","c"]],0.19]]);
  return c.length===1?col:[...c,col];
}

const FADE_STATE_MAX=60000;
let fadeLots=new Set(), fadeBlocks=new Set(), fadeBig=false;
const dimOn=()=>{ const idx=st.curIdx; return !!(st.map.dim && idx && idx.length && idx.length<st.P.n); };
const fillOp=()=>st.map.fill&&!st.map.colorsOff?st.map.opacity:0;
const topAlpha=(op,on)=>on?0:Math.max(0,(op-op*0.22)/(1-op*0.22));
function lotOpacity(){
  const op=fillOp(), idx=st.curIdx, n=st.P.n;
  if (fadeBig && dimOn()){ const inside=idx.length<=n/2, set=inside?Array.from(idx):(()=>{ const h=new Uint8Array(n); idx.forEach(i=>h[i]=1); const o=[]; for(let i=0;i<n;i++) if(!h[i]) o.push(i); return o; })();
    return ["case",["match",["get","i"],set,!inside,inside],op*0.22,op]; }
  return ["case",["boolean",["feature-state","s"],false],op,op*0.22];
}
function blockOpacity(){ const op=fillOp();
  const z=lotZ(); return ["interpolate",["linear"],["zoom"],z-0.4,["case",["boolean",["feature-state","h"],false],0,["boolean",["feature-state","s"],false],op,op*0.22],z,0]; }
function topOpacities(){
  if (!map||!map.getLayer("lots-top")) return;
  const on=dimOn(), op=fillOp();
  map.setPaintProperty("lots-top","fill-opacity",fadeBig?0:topAlpha(op,on));
  map.setPaintProperty("blocks-top","fill-opacity",["interpolate",["linear"],["zoom"],lotZ()-0.4,topAlpha(op,on),lotZ(),0]);
}

function applyFade(){
  if (!map||!map.getSource("lots")) return;
  const P=st.P, idx=st.curIdx, on=dimOn(), big=on&&idx.length>FADE_STATE_MAX;
  const want=new Set(on&&!big?idx:[]), wantB=new Set(); if (on) for (const i of idx) wantB.add(P.blk[i]);
  const L={source:"lots",sourceLayer:"lots"}, B={source:"blocks",sourceLayer:"blocks"};
  for (const i of fadeLots) if (!want.has(i)) map.setFeatureState({...L,id:i},{s:false});
  for (const i of want) if (!fadeLots.has(i)) map.setFeatureState({...L,id:i},{s:true});
  for (const j of fadeBlocks) if (!wantB.has(j)) map.setFeatureState({...B,id:j},{s:false});
  for (const j of wantB) if (!fadeBlocks.has(j)) map.setFeatureState({...B,id:j},{s:true});
  fadeLots=want; fadeBlocks=wantB;
  if (big!==fadeBig || big){ fadeBig=big; map.setPaintProperty("lots","fill-opacity",lotOpacity()); }
  topOpacities();
}
function resetFade(){ fadeLots=new Set(); fadeBlocks=new Set(); fadeBig=false; }

const AGG={cat:[["area","Most common, by land area"],["lots","Most common, by number of lots"],["units","Most common, by housing units"]],
  num:[["mean","Average, weighted by land area"],["median","Median lot"],["max","Highest lot"],["min","Lowest lot"]],
  yb:[["median","Median year"],["min","Oldest building"],["max","Newest building"]]};
AGG.fl=[...AGG.cat,["median","Median lot"],["max","Tallest building"]];
AGG.dq=[["any","Any flagged lot"],...AGG.cat];
const aggKind=v=>v==="yb"||v==="fl"||v==="dq"?v:CAT_VIEWS.has(v)?"cat":"num";
function blockValues(P, v){
  const B=P.blocks.length, out=new Float64Array(B).fill(NaN), lx=st.opts.luExcl, rt=ruleTest(P,st.rules), ex={has:rt?(lu,i)=>lx.has(lu)||rt(i):lu=>lx.has(lu)};
  if (!farReady(v)) return out;
  if (v==="dq"&&st.map.blockAgg.dq==="any"){ const c=dqAll(P), cnt=new Uint32Array(3);
    for (let j=0;j<B;j++){ cnt.fill(0); for (let t=P.blkStart[j];t<P.blkStart[j+1];t++){ const i=P.blkLots[t]; if (rt&&rt(i)) continue; cnt[c[i]]++; }
      let best=0; for (let k=1;k<3;k++) if (cnt[k]>cnt[best]||(best===0&&cnt[k]>0)) best=k; out[j]=best; }
    return out; }
  if (v==="fl"){ const F=P.floors, ag=st.map.blockAgg.fl, LO=[...FL_CLASSES.map(c=>c[1]),0], cnt=new Float64Array(9); if (!F) return out;
    for (let j=0;j<B;j++){ const s=P.blkStart[j], e=P.blkStart[j+1];
      if (ag==="median"||ag==="max"){ const xs=[]; for (let t=s;t<e;t++){ const i=P.blkLots[t]; if (!ex.has(P.lu[i],i)&&F[i]>0) xs.push(F[i]); }
        if (xs.length){ xs.sort((a,b)=>a-b); out[j]=ag==="max"?xs[xs.length-1]:xs[xs.length>>1]; } continue; }
      cnt.fill(0); let any=false;
      for (let t=s;t<e;t++){ const i=P.blkLots[t]; if (ex.has(P.lu[i],i)) continue; const wt=ag==="lots"?1:ag==="units"?P.units[i]:(P.area[i]||1); if (!(wt>0)) continue; cnt[flClass(F[i])]+=wt; any=true; }
      if (any){ let best=0; for (let k=1;k<9;k++) if (cnt[k]>cnt[best]) best=k; out[j]=LO[best]; } }
    return out; }
  const FA=farA(P), cat=CAT_VIEWS.has(v), arr=v==="lu"?P.lu:v==="ub"?P.ub:v==="zn"?P.zone:v==="fc"?fcView(P):v==="zc"?FA.zc:v==="dq"?dqAll(P):null;
  const num=v==="bf"?P.bfar:v==="mf"?FA.mfar:v==="fd"?FA.fdiff:/^[bg]_/.test(v)&&P.far?(()=>{ const k="far_"+v.slice(2), b=P.far.data[k], base=P.mfar;
    if (!b) return null; if (v[0]==="b") return b; const g=new Float32Array(P.n); for (let i=0;i<P.n;i++) g[i]=b[i]-base[i]; return g; })():null;
  const acc=new Map(), ag=st.map.blockAgg, US=v==="ub"?ubStarts():null;
  for (let j=0;j<B;j++){
    if (v==="yb"){ const ys=[]; for (let t=P.blkStart[j];t<P.blkStart[j+1];t++){ const i=P.blkLots[t]; if (ex.has(P.lu[i],i)) continue; const y=P.year[i]; if (y>0) ys.push(y); }
      if (ys.length){ ys.sort((a,b)=>a-b); out[j]=ag.yb==="min"?ys[0]:ag.yb==="max"?ys[ys.length-1]:ys[ys.length>>1]; } continue; }
    if (cat){ acc.clear(); let best=-1, bv=0;
      for (let t=P.blkStart[j];t<P.blkStart[j+1];t++){ const i=P.blkLots[t]; if (ex.has(P.lu[i],i)) continue;
        const wt=ag.cat==="lots"?1:ag.cat==="units"?P.units[i]:(P.area[i]||1); if (!(wt>0)) continue;
        const k=US&&arr[i]<9?ubCls(US,P.units[i]):arr[i], a=(acc.get(k)||0)+wt; acc.set(k,a); if (a>bv){ bv=a; best=k; } }
      if (best>=0) out[j]=best; continue; }
    if (num){ let s=0, w=0, lo=Infinity, hi=-Infinity; const xs=ag.num==="median"?[]:null;
      for (let t=P.blkStart[j];t<P.blkStart[j+1];t++){ const i=P.blkLots[t]; if (ex.has(P.lu[i],i)) continue; const x=num[i]; if (Number.isNaN(x)) continue; const a=P.area[i]||1;
        s+=x*a; w+=a; if (x<lo) lo=x; if (x>hi) hi=x; if (xs) xs.push(x); }
      if (w) out[j]=ag.num==="max"?hi:ag.num==="min"?lo:xs?(xs.sort((a,b)=>a-b),xs[xs.length>>1]):s/w; } }
  return out;
}
let blockKey="", blockStateN=0;

function styleBlocks(force){
  if (!map||!map.getSource("blocks")) return;
  const P=st.P, v=st.colorBy, hid=hidView(v)?st.map.hidden[v]:new Set();
  const key=[P.id,v,[...st.opts.luExcl].join(),st.rules.map(ruleKey).join(),[...hid].join(),st.map.range[v],st.map.blockAgg[aggKind(v)],v==="yb"?ybBr().join():v==="ub"?ubStarts().join():v==="fc"?fcBr().join():"",v==="dq"?JSON.stringify(st.opts.dq)+(P.qa?1:0):"",FAR_VIEWS.has(v)&&farAdjOn()?farAdjTxt():""].join("|");
  if (!force&&key===blockKey) return;
  blockKey=key; const vals=blockValues(P,v), sl={source:"blocks",sourceLayer:"blocks"};
  for (let j=0;j<vals.length;j++){ const x=vals[j]; map.setFeatureState({...sl,id:j},{v:Number.isNaN(x)?null:x,h:hidView(v)&&!Number.isNaN(x)&&hid.has(v==="fl"?flClass(x):v==="yb"?ybClass(x):v==="zc"?zcCls(x):x)}); }
  for (let j=vals.length;j<blockStateN;j++) map.setFeatureState({...sl,id:j},{v:null,h:false});
  blockStateN=Math.max(blockStateN,vals.length);
  const col=colorExpr(v,stateGet);
  map.setPaintProperty("blocks-fill","fill-color",col);
  map.setPaintProperty("blocks-top","fill-color",["case",["boolean",["feature-state","h"],false],CLEAR,col]);
}
function renderLegend(){
  if (st.bldg&&st.bldg.on&&(st.bldg.color==="ub"||st.bldg.color==="lu")) applyBldg();
  const v=st.colorBy, H=hidView(v)?st.map.hidden[v]:null, ready=farReady(v);
  const editable=["ub","yb","fc","zn","fl"].includes(v)&&ready&&st.map.fill;
  const sw=(code,c,t,ck=code)=>`<div${code!=null&&ready?` data-c="${code}" class="${H&&H.has(code)?"hid":""}" title="Click to hide or show. ${MOD}-click to show only this one"`:""}>${editable&&ck!=null&&code!==UB_UNK&&code!==UB_NONE?`<label class="pick" style="background:${c}" title="Change this color"><input type="color" data-col="${esc(String(ck))}" value="${c.toLowerCase()}" aria-label="Color for ${esc(t)}"></label>`:`<i style="background:${c}"></i>`}${esc(t)}</div>`;
  let h="";
  if (v==="lu") h=st.P.dict.lu.map((t,i)=>sw(i,LU_COLORS[i],t)).join("");
  const bk=(v==="ub"||v==="yb"||v==="fc")&&ready&&st.map.fill, editing=bk&&st.bkEdit===v;
  if (v==="ub"){ const S=ubStarts();
    h=(editing?ubEditor():"")+S.map((x,k)=>sw(k,UB_MAP[k],ubLbl(S,k),k)).join("")+sw(UB_NONE,UB_ZERO,"0 units")+sw(UB_UNK,NODATA,"Unknown"); }
  if (v==="fc") h=(editing?fcEditor():"")+(ready?fcNames(st.P):st.P.dict.fc.slice(0,7)).map((t,i)=>sw(i,FC_COLORS[i],t)).join("");
  if (v==="zc"){ const c=new Uint32Array(ZCV.length), T=zcT(); if (ready) for (const x of farA(st.P).zc){ const k=zcCls(x); if (k>=0) c[k]++; }
    h=`<div class="zct"><span>Rules tested</span>${ZC_TESTS.map(([k,t,tag,ok])=>`<label class="${ok?"":"pend"}" title="${ok?`Tag lots that break this rule as ${tag.toLowerCase()}`:"Waiting for the Zoning Resolution values to be reviewed"}"><input type="checkbox" data-zct="${k}"${ok?(T[k]?" checked":""):" disabled"}>${t}${ok?"":" <small>pending</small>"}</label>`).join("")}</div>`
      +(st.P.dict.zc&&st.P.dict.zc.length?ZC_SHOW.filter(i=>(i!==6||c[6])&&!(i===1&&!T.fa)&&!(i===5&&!T.use)).map(i=>sw(i,ZCV[i][1],`${ZCV[i][0]} (${fmt(c[i])})`)).join(""):`<div class="shint">${NOT_YET}</div>`); }
  if (v==="zn"){ const used=new Set(st.P.zone); h=st.P.dict.zone.map((z,i)=>used.has(i)?sw(i,zoneColor(z),z||"None",z||null):"").join(""); }
  if (v==="yb") h=(editing?ybEditor():"")+YB_CLASSES.map((c,k)=>sw(k,c[3],c[0],k)).join("")+sw(99,NODATA,"Unknown",null);
  if (v==="fl") h=FL_CLASSES.map((c,k)=>sw(k,FL_COLORS[k],c[0])).join("")+sw(8,NODATA,"Unknown",null)+(st.P.floors?"":`<div class="shint">This release has no floor counts.</div>`);
  if (v==="dq"){ const c=dqAll(st.P), n=new Uint32Array(3); for (const x of c) n[x]++;
    h=st.P.qa?[1,2,0].map(k=>sw(k,DQ_COLORS[k],`${DQ_NAMES[k]} (${fmt(n[k])})`)).join(""):`<div class="shint">This release has no data checks.</div>`; }
  const cont=!CAT_VIEWS.has(v)&&v!=="yb";
  if (cont){ const s=rampStops(v), cols=[]; for(let k=1;k<s.length;k+=2) cols.push(s[k]);
    const [lo,hi]=rangeFor(v);
    h=`<div class="ramp" style="background:linear-gradient(90deg,${cols.join(",")})"></div><div class="rl"><span>${fmt(lo,1)}${v==="fd"?" (over)":""}</span><span>${fmt((lo+hi)/2,1)}</span><span>${fmt(hi,1)}+</span></div>`+sw(null,NODATA,"No value");
    $("#rMin").value=lo; $("#rMax").value=hi; }
  const ch=schemeChoices(v);
  if (ch.length&&ready&&st.map.fill) h=`<div class="rrow palrow"><label>Colors <select id="palSel">${ch.map(([k,n])=>`<option value="${k}"${schemeOf(v)===k?" selected":""}>${esc(n)}</option>`).join("")}</select></label>${bk?`<button class="pen${editing?" on":""}" data-bkedit title="${editing?"Close the bucket editor":"Edit the buckets"}" aria-label="Edit buckets" aria-pressed="${editing}">✎</button>`:""}</div>`+h;
  if (st.map.fill&&st.map.colorsOff) h=`<div class="legnote">Lot colors are off. Lot and block outlines and selections still show.</div>`;
  else if (!st.map.fill) h=ZD_KEY.map(([t,c],k)=>`<div data-zk="${k}" class="${st.map.zdHid.has(k)?"hid":""}" title="Click to hide or show. ${MOD}-click to show only this one"><i style="background:${c}"></i>${t}</div>`).join("");
  else if (!ready) h=`<div class="legnote">${NOT_YET}. Lots show in grey.</div><div class="greyed">${h}</div>`;
  else if (colorsChanged(v)&&!st.map.colorsOff&&!editing) h+=`<div class="shint"><button class="linkbtn" data-resetcol="${v}">Reset colors</button></div>`;
  $("#swatches").innerHTML=h; $("#rangeBox").hidden=!cont||!ready||!st.map.fill||!!st.map.colorsOff; $("#colorBy").disabled=!!st.map.colorsOff;
  const ak=aggKind(v), as=$("#blockAgg"); as.innerHTML=AGG[ak].map(([k,t])=>`<option value="${k}"${st.map.blockAgg[ak]===k?" selected":""}>${t}</option>`).join("");
  $(".aggrow").hidden=!ready||!st.map.fill||!!st.map.colorsOff; syncFarAdj(); showZoom();
}
function bkChips(items, attr){ return `<div class="bkchips">${items.map(([v,t,del])=>`<span class="bkc${del?"":" fixed"}">${esc(t)}${del?`<button ${attr}="${v}" title="Remove this start; the bucket joins the one before it" aria-label="Remove ${esc(t)}">✕</button>`:""}</span>`).join("")}</div>`; }
function ubEditor(){
  const S=ubStarts();
  return `<div class="bked"><div class="bkt">Buckets start at</div>${bkChips(S.map(x=>[x,fmt(x),x>1]),"data-ubdel")}`+
    `<div class="bkadd">New bucket at <input id="ubAdd" type="number" min="2" max="9999" step="1" placeholder="7" aria-label="Units where a new bucket starts"> units <button class="mini" data-ubadd>Add</button></div>`+
    `<div class="bkfoot"><button class="linkbtn" data-ubreset${ubDefault()?" disabled":""}>Reset</button><button class="mini on" data-bkdone>Done</button></div></div>`;
}
function fcEditor(){
  const B=fcBr();
  return `<div class="bked"><div class="bkt">FAR left where buckets start</div>${bkChips([[0,"0 (the limit)",false],...B.map(x=>[x,(x<0?"−":"")+fcNum(x*100),true])],"data-fcdel")}`+
    `<div class="bkadd">New bucket at <input id="fcAdd" type="number" min="-50" max="50" step="0.01" placeholder="0.5" aria-label="FAR left where a new bucket starts"> FAR left <button class="mini" data-fcadd>Add</button></div>`+
    `<div class="shint">Below 0 means over the limit: −1 splits lots over by more than 1 FAR.</div>`+
    `<div class="bkfoot"><button class="linkbtn" data-fcreset${fcDefault()?" disabled":""}>Reset</button><button class="mini on" data-bkdone>Done</button></div></div>`;
}
function ybEditor(){
  const B=ybBr();
  return `<div class="bked"><div class="bkt">New buckets start in</div>${B.length?bkChips(B.map(y=>[y,String(y),true]),"data-ybdel"):`<div class="shint">No breaks: every year is one bucket.</div>`}`+
    `<div class="bkadd">New bucket at <input id="ybAdd" type="number" min="1800" max="2030" step="1" placeholder="1945" aria-label="Year a new bucket starts"> <button class="mini" data-ybadd>Add</button></div>`+
    `<div class="bkfoot"><button class="linkbtn" data-ybreset${B.join()===YB_BR0.join()?" disabled":""}>Reset</button><button class="mini on" data-bkdone>Done</button></div></div>`;
}

function showZoom(){ const e=$("#zNow"); if (!e||!map) return; const z=map.getZoom(); e.textContent=`Now ${z.toFixed(1)}: ${z>=lotZ()?"lots":"blocks"}`; }
function lotZ(){ const s=map&&map.getSource("lots"), tmin=s&&typeof s.minzoom==="number"&&s.minzoom>0?s.minzoom:LOT_MINZOOM;
  return Math.max(st.map.lotZ,Math.min(tmin,LOT_MINZOOM)); }
function applyLotZoom(){
  if (!map||!map.getLayer("lots")) return; const z=lotZ();
  ["lots","lots-top","lot-line","lot-hl"].forEach(id=>map.setLayerZoomRange(id,z,24));
  map.setLayerZoomRange("blocks-top",0,z); map.setLayerZoomRange("blk-line",12.5,Math.max(z,12.5));
  map.setPaintProperty("blocks-fill","fill-opacity",blockOpacity()); topOpacities();
  { const s=map.getSource("lots"), tmin=s&&s.minzoom>0?s.minzoom:LOT_MINZOOM;
    $$("#lzSeg button").forEach(b=>{ b.classList.toggle("on",+b.dataset.z===z); b.disabled=+b.dataset.z<Math.min(tmin,LOT_MINZOOM); }); }
  renderLegend(); }
function setLotZoom(z){ st.map.lotZ=z; try{ localStorage.setItem("lp-lot-zoom",String(z)); }catch(_){} applyLotZoom(); }
function restyleLots(force){ if(!map||!map.getLayer("lots")) return; const c=fillColor();
  map.setPaintProperty("lots","fill-color",c); map.setPaintProperty("lots-top","fill-color",c); styleBlocks(force); renderLegend(); }

function loadColors(){ try{ const c=JSON.parse(localStorage.getItem("lp-colors2")||"null"); if (c&&typeof c==="object") return {scheme:c.scheme||{},custom:c.custom||{}}; }catch(_){}
  return {scheme:{},custom:{}}; }
function applyColors(){
  ybRebuild();
  const pick=(v,base,n)=>{ const s=schemeOf(v); return s==="standard"||!SCHEMES[s]?[...base]:sample(SCHEMES[s].c,n,s==="distinct"); };
  (LU_SCHEMES[schemeOf("lu")]||LU_SCHEMES.standard).forEach((c,i)=>LU_COLORS[i]=c);
  pick("ub",UB_BASE,9).forEach((c,i)=>UB_RAMP[i]=c);
  { const s=schemeOf("yb"), n=YB_CLASSES.length; (s==="standard"||!SCHEMES[s]?lerpCols(YB_BASE,n):sample(SCHEMES[s].c,n,s==="distinct")).forEach((c,i)=>YB_CLASSES[i][3]=c); }
  pick("fl",FL_BASE,8).forEach((c,i)=>FL_COLORS[i]=c);
  { const L=fcLay(), s=schemeOf("fc"), f=s==="standard"||!SCHEMES[s]?[...lerpCols(FC_BASE.slice(0,4),L.up),...lerpCols(FC_OVER,L.neg.length+1)]:sample(SCHEMES[s].c,L.m,s==="distinct");
    FC_COLORS.length=0; FC_COLORS.push(...f,...FC_BASE.slice(5)); }
  const T={ub:ubDefault()?UB_RAMP:[],fc:FC_COLORS,fl:FL_COLORS};
  for (const [v,m] of Object.entries(st.colors.custom)) for (const [i,c] of Object.entries(m||{})) if (/^#[0-9a-f]{6}$/i.test(c)){
    if (T[v]) T[v][+i]=c; else if (v==="yb"&&YB_CLASSES[+i]) YB_CLASSES[+i][3]=c; }
  const n=ubStarts().length, um=n===9?[...UB_RAMP]:n===1?[UB_RAMP[4]]:n>9?lerpCols(UB_RAMP,n):sample(UB_RAMP,n); UB_MAP.length=0; UB_MAP.push(...um);
  for (const [i,c] of Object.entries(st.colors.custom.ub||{})) if (/^#[0-9a-f]{6}$/i.test(c)&&+i<n) UB_MAP[+i]=c;
}
function setColors(fn){ fn(st.colors); try{ localStorage.setItem("lp-colors2",JSON.stringify(st.colors)); }catch(_){}
  applyColors(); restyleLots(true); renderProfile(); $$("#luFilter i").forEach((el,i)=>el.style.background=LU_COLORS[i]); }
const colorsChanged=v=>!!(st.colors.custom[v]&&Object.keys(st.colors.custom[v]).length)||schemeOf(v)!==schemeDefault(v);

const zdFillOp=()=>st.map.fill?0:0.5;
const ZD_KEY=[["Residence (R)","#EBD58C"],["Commercial (C)","#E9A194"],["Manufacturing (M)","#C5B0DD"],["Parks","#A9D39E"],["Other","#D9DDE1"]];
function zdColor(){ if (!map||!map.getLayer("zd-hit")) return; const H=st.map.zdHid, c=k=>H.has(k)?"rgba(0,0,0,0)":ZD_KEY[k][1];
  map.setPaintProperty("zd-hit","fill-color",["match",["slice",["coalesce",["get","z"],""],0,1],"R",c(0),"C",c(1),"M",c(2),["case",["in","PARK",["coalesce",["get","z"],""]],c(3),c(4)]]); }
function setLayerMode(m){ const z=m==="zoning", cb=$('[data-zon="zd"]'); st.map.fill=!z;
  if (z&&!st.map.zon.zd){ st.map.zon.zd=true; st.map.zdAuto=true; } else if (!z&&st.map.zdAuto){ st.map.zon.zd=false; st.map.zdAuto=false; }
  if (cb) cb.checked=st.map.zon.zd; $$("#layerMode button").forEach(b=>b.classList.toggle("on",b.dataset.lm===m)); $("#legend").classList.toggle("zmode",z);
  if (z) $("#zonOpts").open=true; if (map&&map.getLayer("lots")){ setFillOpacity(); applyMapOpts(); } renderLegend(); writeHash();
  if (!z&&st.zpeek){ st.zpeek=null; renderProfile(); } }
function setFillOpacity(){ if (map.getLayer("zd-hit")) map.setPaintProperty("zd-hit","fill-opacity",zdFillOp()); map.setPaintProperty("lots","fill-opacity",lotOpacity()); map.setPaintProperty("blocks-fill","fill-opacity",blockOpacity()); topOpacities(); }
const vis=(id,on)=>{ if(map&&map.getLayer(id)) map.setLayoutProperty(id,"visibility",on?"visible":"none"); };
const BLDG_FILE="data/buildings_2026-10-30.pmtiles", BLDG_Z=15;
const BH_STOPS=[0,20,40,75,150,300,600], BH_COLORS=["#FFF3D1","#FDD49A","#F7A35F","#E26A3B","#BD3B2B","#85192D","#470C2E"];
const BY_STOPS=[0,1900,1930,1960,1990,2010], BY_COLORS=["#3B2D6E","#3E5C9A","#3A8A9E","#4CB38A","#9BD15B","#F2E64B"];
const OVER_COLOR="#D6006E", MAX_H=2000, HGT=["case",[">",["get","h"],MAX_H],0,["get","h"]], B_NONE="#D9DDE1";
const bGet=v=>["coalesce",["get",v],-1];
const bSteps=(get,S,C)=>["step",get,C[0],...S.slice(1).flatMap((s,k)=>[s,C[k+1]])];
function bColorExpr(){ const c=st.bldg.color;
  if (c==="gray") return "#C9CDD2";
  if (c==="y") return ["case",["<=",["get","y"],0],B_NONE,bSteps(["get","y"],BY_STOPS,BY_COLORS)];
  if (c==="lu"){ const m=["match",bGet("lu")]; LU_COLORS.forEach((x,i)=>m.push(i,x)); m.push(B_NONE); return m; }
  if (c==="ub"){ const m=["match",ubClsExpr("b",bGet("ub"),98,99)]; UB_MAP.forEach((x,k)=>m.push(k,x)); m.push(98,UB_ZERO); m.push(B_NONE); return m; }
  return ["case",[">",["get","h"],MAX_H],B_NONE,bSteps(["get","h"],BH_STOPS,BH_COLORS)]; }
let navRot=null;
function addBldgLayers(){
  const before=["zd-hit","tract-fill",st.base&&st.base.before].find(id=>id&&map.getLayer(id)), add=l=>map.addLayer(l,before);
  map.addSource("bldg",{type:"vector",url:pmURL(BLDG_FILE),attribution:"Buildings: NYC Open Data"});
  const bsrc={source:"bldg","source-layer":"bldg",minzoom:BLDG_Z};
  add({id:"bldg-fill",type:"fill",...bsrc,layout:{visibility:"none"},paint:{"fill-color":bColorExpr(),"fill-opacity":0.9}});
  add({id:"bldg-line",type:"line",...bsrc,layout:{visibility:"none"},paint:{"line-color":"#3A3F45","line-width":["interpolate",["linear"],["zoom"],15,0.3,18,0.9],"line-opacity":0.75}});
  add({id:"bldg-over",type:"line",...bsrc,filter:[">",["get","h"],1e9],layout:{visibility:"none"},paint:{"line-color":OVER_COLOR,"line-width":["interpolate",["linear"],["zoom"],15,1.4,18,3]}});
  add({id:"bldg-3d",type:"fill-extrusion",...bsrc,layout:{visibility:"none"},paint:{"fill-extrusion-color":bColorExpr(),"fill-extrusion-height":["*",HGT,0.3048],"fill-extrusion-opacity":0.92}});
  add({id:"bldg-hl",type:"line",...bsrc,filter:["==",["get","b"],st.peek!=null?st.peek:-1],layout:{visibility:"none"},paint:{"line-color":"#14263B","line-width":["interpolate",["linear"],["zoom"],15,1.6,18,3]}});
}
const B_HL={gt:["Taller than","ft",1],lt:["Shorter than","ft",1],hb:["Height between","ft",2],yb:["Built before","",1],ya:["Built in or after","",1],yr:["Built between","",2]};
function bHlRange(){ const b=st.bldg, k=B_HL[b.hl]; if (!k||!(b.a>0)||(k[2]===2&&!(b.b>0))) return null; return k[2]===2?[Math.min(b.a,b.b),Math.max(b.a,b.b)]:[b.a]; }
function bHlExpr(){ const r=bHlRange(); if (!r) return null; const Y=["get","y"], hl=st.bldg.hl;
  if (hl==="gt") return [">",HGT,r[0]]; if (hl==="lt") return ["all",[">",HGT,0],["<",HGT,r[0]]]; if (hl==="hb") return ["all",[">=",HGT,r[0]],["<=",HGT,r[1]]];
  if (hl==="yb") return ["all",[">",Y,0],["<",Y,r[0]]]; if (hl==="ya") return [">=",Y,r[0]]; return ["all",[">=",Y,r[0]],["<=",Y,r[1]]]; }
function bHlTest(p){ const r=bHlRange(); if (!r) return false; const h=p.h>MAX_H?0:p.h||0, y=p.y||0, hl=st.bldg.hl;
  return hl==="gt"?h>r[0]:hl==="lt"?h>0&&h<r[0]:hl==="hb"?h>=r[0]&&h<=r[1]:hl==="yb"?y>0&&y<r[0]:hl==="ya"?y>=r[0]:y>=r[0]&&y<=r[1]; }
function bHlText(){ const r=bHlRange(); if (!r) return ""; const [t,u]=B_HL[st.bldg.hl], n=v=>u?`${fmt(v)} ${u}`:String(v); return r.length===2?`${t} ${n(r[0])} and ${n(r[1])}`:`${t} ${n(r[0])}`; }
function bClassExpr(){ const c=st.bldg.color, h=["get","h"], y=["get","y"];
  if (c==="h") return ["case",[">",h,MAX_H],99,["step",h,0,...BH_STOPS.slice(1).flatMap((s,k)=>[s,k+1])]];
  if (c==="y") return ["case",["<=",y,0],99,["step",y,0,...BY_STOPS.slice(1).flatMap((s,k)=>[s,k+1])]];
  if (c==="lu") return ["case",["<",bGet("lu"),0],99,bGet("lu")];
  if (c==="ub") return ubClsExpr("b",bGet("ub"),98,99);
  return 0; }
function syncBldgPanel(){ const b=st.bldg, k=B_HL[b.hl];
  $("#bOn").checked=b.on; $("#b3d").checked=b.d3; $("#bColor").value=b.color; $("#bHl").value=b.hl; $("#bOth").value=b.oth; $("#bMore").hidden=!b.on;
  $("#bVals").hidden=!k; $("#bOthRow").hidden=!k; if (k){ $("#bAnd").hidden=$("#bB").hidden=k[2]!==2; $("#bUnit").textContent=k[1];
    const yr=!k[1]; for (const el of [$("#bA"),$("#bB")]){ el.placeholder=yr?"1930":"150"; el.step=yr?1:5; el.min=yr?1800:0; } } }
function applyBldg(){
  const b=st.bldg; syncBldgPanel(); renderBldgLegend(); if (!map||!map.getLayer("lots")) return;
  if (!map.getLayer("bldg-fill")){ if (!b.on) return; addBldgLayers(); }
  const c=bColorExpr(), M=bHlExpr(), dim=M&&b.oth==="dim", hide=M&&b.oth==="hide", BH=[...(b.hid[b.color]||[])], HX=BH.length?["!",["in",bClassExpr(),["literal",BH]]]:null;
  const F=hide&&HX?["all",M,HX]:hide?M:HX;
  vis("bldg-fill",b.on&&!b.d3); vis("bldg-line",b.on&&!b.d3); vis("bldg-3d",b.on&&b.d3); vis("bldg-over",b.on&&!!M&&!b.d3); vis("bldg-hl",b.on);
  map.setPaintProperty("bldg-fill","fill-color",dim?["case",M,c,"#E4E7EA"]:c); map.setPaintProperty("bldg-fill","fill-opacity",0.9);
  map.setPaintProperty("bldg-line","line-opacity",dim?["case",M,0.75,0.3]:0.75);
  map.setPaintProperty("bldg-3d","fill-extrusion-color",dim?["case",M,c,"#E4E7EA"]:c);
  ["bldg-fill","bldg-line","bldg-3d"].forEach(id=>map.setFilter(id,F));
  map.setFilter("bldg-over",M?(HX?["all",M,HX]:M):["==",["get","h"],-9]);
  const d3=b.on&&b.d3; $("#bHint").textContent=d3?"Right-drag, or Ctrl-drag, to turn and tilt. On a touchscreen, twist or slide two fingers. Drag the compass to do both.":"From zoom 15. Roof heights from NYC Open Data Building Footprints; land use and units from MapPLUTO 26v2.";
  if (d3){ map.setMaxPitch(85); map.dragRotate.enable(); map.touchPitch.enable(); map.touchZoomRotate.enableRotation(); map.keyboard.enable();
    if (!navRot){ navRot=new maplibregl.NavigationControl({showZoom:false,visualizePitch:true}); map.addControl(navRot,"top-left"); }
    if (map.getPitch()<20) map.easeTo({pitch:55,zoom:Math.max(map.getZoom(),BLDG_Z+0.5),duration:600}); }
  else { if (navRot){ map.removeControl(navRot); navRot=null; } map.dragRotate.disable(); map.touchPitch.disable(); map.touchZoomRotate.disableRotation();
    if (map.getPitch()>0||map.getBearing()!==0){ map.easeTo({pitch:0,bearing:0,duration:400}); map.once("moveend",()=>{ if (!(st.bldg.on&&st.bldg.d3)) map.setMaxPitch(0); }); } else map.setMaxPitch(0); }
}
function renderBldgLegend(){
  const b=st.bldg, el=$("#bSw"); if (!el) return;
  let rows=[];
  if (b.on&&b.color==="y") rows=BY_STOPS.map((s,k)=>[BY_COLORS[k],k===0?`Before ${BY_STOPS[1]}`:k===BY_STOPS.length-1?`${s} or later`:`${s}–${BY_STOPS[k+1]-1}`,k]).concat([[B_NONE,"No year",99]]);
  else if (b.on&&b.color==="lu"&&st.P) rows=st.P.dict.lu.map((t,i)=>[LU_COLORS[i],t,i]).concat([[B_NONE,"No lot match",99]]);
  else if (b.on&&b.color==="ub") rows=[[UB_ZERO,"0 units",98],...ubStarts().map((x,k)=>[UB_MAP[k],ubLbl(ubStarts(),k),k]),[B_NONE,"No lot match",99]];
  else if (b.on&&b.color==="h") rows=BH_STOPS.map((s,k)=>[BH_COLORS[k],k===BH_STOPS.length-1?`${s}+ ft`:`${s}–${BH_STOPS[k+1]} ft`,k]).concat([[B_NONE,"No height",99]]);
  const BH=b.hid[b.color]||new Set();
  const t=b.on&&bHlText();
  el.innerHTML=rows.map(([c,t,k])=>`<div class="lg${BH.has(k)?" hid":""}" data-bk="${k}" title="Click to hide or show. ${MOD}-click to show only this one"><i style="background:${c}"></i>${esc(t)}</div>`).join("")
    +(t?`<div class="lg bhl"><i style="background:transparent;border:2px solid ${OVER_COLOR}"></i>Outlined: ${esc(t)}${b.oth==="dim"?"; others faded":b.oth==="hide"?"; others hidden":""}</div>`:"");
}
function bldgsOf(bb){
  if (!map||!map.getSource("bldg")) return [];
  const seen=new Map();
  for (const f of map.querySourceFeatures("bldg",{sourceLayer:"bldg",filter:["==",["get","b"],bb]})){ const p=f.properties, k=p.n||`${p.h}/${p.y}`; if (!seen.has(k)) seen.set(k,p); }
  return [...seen.values()].sort((a,b)=>b.h-a.h);
}
const FEATURE={5100:"under construction",5110:"garage",2110:"skybridge"};
function fillBuildings(bb,tries=0){
  const el=document.getElementById("bldgList"); if (!el||!map) return;
  if (map.getLayer("bldg-hl")) map.setFilter("bldg-hl",["==",["get","b"],bb]);
  const wait=t=>{ el.innerHTML=`<p class="notyet">${t}</p>`; };
  if (map.getZoom()<BLDG_Z-0.01){ wait("Zoom in closer to list this lot's buildings."); map.once("idle",()=>fillBuildings(bb)); return; }
  const L=bldgsOf(bb);
  if (!L.length){ if (!map.areTilesLoaded()||tries<2){ wait("Loading…"); map.once("idle",()=>fillBuildings(bb,tries+1)); map.triggerRepaint(); } else wait("No building outlines on this lot."); return; }
  const ok=L.filter(p=>p.h>0&&p.h<=MAX_H), tall=ok.length?ok[0].h:0, cols="grid-template-columns:minmax(0,1fr) 64px 52px";
  el.innerHTML=`<div class="rows lotlist"><div class="r hd" style="${cols}"><span class="nm">Building</span><span class="val">Height</span><span class="val">Built</span></div>${L.map(p=>`<div class="r" style="${cols}"><span class="nm">${esc(p.nm||(p.n?"BIN "+p.n:"Building"))}${p.f&&FEATURE[p.f]?` <span class="soft">(${esc(FEATURE[p.f])})</span>`:""}</span><span class="val"${bHlTest(p)?` style="color:${OVER_COLOR};font-weight:700"`:""}>${p.h>MAX_H?`<span title="Listed as ${fmt(p.h)} ft, which can't be right">?</span>`:p.h?fmt(p.h)+" ft":"—"}</span><span class="val">${p.y||"—"}</span></div>`).join("")}</div>`+
    kvHTML([["Buildings on the lot",fmt(L.length)],["Tallest roof",tall?fmt(tall)+" ft":"—"]]);
}

const OVL=[["mih","Mandatory Inclusionary Housing","#D9480F"],["ih","Inclusionary Housing designated areas","#B8860B"],["tz","Transit zones","#2B8CBE"],["fr","FRESH food store areas","#5AA02C"],
  ["ed","E-designations","#5B4636"],["ldg","Lower Density Growth Management Areas","#8C6D46"],["cz","Coastal Zone","#1F78B4"],["wap","Waterfront Access Plans","#0E7C86"],
  ["uwa","Upland waterfront areas","#6BAED6"],["apj","Appendix J designated M districts","#C51B7D"]];
const TZ_COLORS={"Manhattan Core and Long Island City Parking Areas":"#54278F","Inner Transit Zone":"#2B8CBE","Outer Transit Zone":"#7BCCC4","Beyond the Greater Transit Zone":"#D9D9D9","Special 25-241 Parking Provisions":"#E66101"};
const ZON_LAYERS={zd:["zd-hit","zd-line","zd-label"],co:["co-fill","co-line","co-label"],sp:["sp-fill","sp-line","sp-label"],ss:["ss-fill","ss-line","ss-label"],lh:["lh-fill","lh-line","lh-label"],
  ...Object.fromEntries(OVL.map(([k])=>[k,k==="ed"?["o-ed"]:[`o-${k}-fill`,`o-${k}-line`]]))};
function applyMapOpts(){
  const o=st.map, B=st.base||{fills:[],syms:[]};
  B.fills.forEach(id=>vis(id,o.basemap==="map")); B.syms.forEach(id=>vis(id,o.labels&&o.basemap!=="none"));
  vis("sat",o.basemap==="sat"); vis("lot-line",o.lotLines); vis("blk-line",o.lotLines);
  vis("nta-fill",o.ntas); vis("nta-line",o.ntas); vis("tract-fill",o.tracts||st.mode==="tract"); vis("tract-line",o.tracts||st.mode==="tract");
  vis("nta-label",o.ntas&&o.ntaNames); markers.forEach(m=>m.getElement().style.display=o.ntas&&o.ntaNames?"":"none");
  for (const [k,ids] of Object.entries(ZON_LAYERS)) ids.forEach(id=>vis(id,o.zon[k]&&(!/label/.test(id)||o.zon.labels)));
  const modes=[...(o.sub.lines?["subway"]:[]),...(o.sub.rail?["path","lightrail","rail"]:[])], lf=["in",["get","m"],["literal",modes]];
  ["sub-line","sub-case"].forEach(id=>{ if(map&&map.getLayer(id)) map.setFilter(id,lf); vis(id,modes.length>0); }); vis("sub-rail-dash",o.sub.rail); vis("sub-ost",o.sub.rail&&o.sub.stations); vis("sub-plat",o.sub.platforms); vis("sub-plat-line",o.sub.platforms);
  vis("sub-ent",o.sub.entrances); vis("sub-st",o.sub.stations); updateStationLabels();
  vis("bus-line",o.bus.routes); vis("bus-name",o.bus.routes); vis("bus-stop",o.bus.stops);
  $("#satBtn").classList.toggle("on",o.basemap==="sat"); $("#basemap").value=o.basemap;
}
const EMPTY={type:"FeatureCollection",features:[]};

function buildColorBy(){
  const P=st.P, F=P.far, sel=$("#colorBy"), cur=st.colorBy, nt=F?"":" (not yet calculated)";
  const opts=[["lu","Land use"],["ub","Units per lot"],["yb","Year built"],["fl","Floors"],["bf","Built FAR"],
    ["mf","Maximum FAR"+nt],["fd","Unused FAR"+nt],["fc","FAR capacity category"+nt],["zc","Use and bulk vs zoning"+nt],["dq","PLUTO data issues"]];
  if (F) for (const c of F.cols.filter(c=>c.kind==="bonus")){ const k=c.key.slice(4), sh=c.short||k.toUpperCase();
    opts.push(["b_"+k,`Maximum FAR with ${sh}`],["g_"+k,`${sh} gain (FAR added)`]); VIEW_LABEL["b_"+k]=`Maximum FAR with ${sh}`; VIEW_LABEL["g_"+k]=`${sh} gain`; }
  sel.innerHTML=opts.map(([v,t])=>`<option value="${v}">${esc(t)}</option>`).join("");
  if (!opts.some(o=>o[0]===cur)) st.colorBy="lu";
  sel.value=st.colorBy;
}

async function loadBaseStyle(){
  try{
    const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),7000);
    const r=await fetch(STYLE_URL,{signal:ctl.signal}); clearTimeout(t); if(!r.ok) throw new Error(r.status);
    const s=await r.json(), abs=u=>typeof u==="string"?new URL(u,STYLE_URL).href:u;
    if (Array.isArray(s.sprite)) s.sprite=s.sprite.map(x=>({...x,url:abs(x.url)}));
    const org=new URL(STYLE_URL).origin, fix=u=>typeof u==="string"&&!/^https?:/.test(u)?org+(u.startsWith("/")?"":"/")+u:u;
    if (s.glyphs) s.glyphs=fix(s.glyphs); if (typeof s.sprite==="string") s.sprite=fix(s.sprite);
    for (const src of Object.values(s.sources||{})){ if (src.url) src.url=abs(src.url); if (src.tiles) src.tiles=src.tiles.map(abs); }
    return s;
  }catch(err){ console.warn("basemap unavailable, using plain background:", err.message||err); return null; }
}

let pmProto=null;
const absURL=p=>new URL(p,location.href).href;
function pmURL(path){
  if (!pmProto){ pmProto=new pmtiles.Protocol(); maplibregl.addProtocol("pmtiles",pmProto.tile); }
  const url=absURL(path);
  if (EMB && !pmProto.tiles.has(url)){
    pmProto.add(new pmtiles.PMTiles({getKey:()=>url, getBytes:async(off,len)=>({data:embBytes(path).slice(off,off+len).buffer})})); }
  return "pmtiles://"+url;
}
function hatch(color){ const c=document.createElement("canvas"); c.width=c.height=8; const g=c.getContext("2d"); g.strokeStyle=color; g.lineWidth=1.2;
  g.beginPath(); g.moveTo(-2,10); g.lineTo(10,-2); g.moveTo(-2,2); g.lineTo(2,-2); g.moveTo(6,10); g.lineTo(10,6); g.stroke(); return g.getImageData(0,0,8,8); }

function fallbackGlyphs(){
  if (!map) return; console.warn("map fonts unavailable; using Noto Sans");
  map.setGlyphs(GLYPHS_FALLBACK);
  for (const l of map.getStyle().layers) if (l.type==="symbol"){ const orig=l.metadata&&l.metadata["lp:font"];
    map.setLayoutProperty(l.id,"text-font",orig||["Noto Sans Bold"]); }
  st.font=["Noto Sans Bold"];
}

function initMap(style){
  const base = style || {version:8,sources:{},layers:[{id:"bg",type:"background",paint:{"background-color":"#E6E9EC"}}]};
  base.layers=(base.layers||[]).filter(l=>!/building/i.test(l.id));

  base.glyphs=GLYPHS;
  for (const l of base.layers) if (l.layout&&Array.isArray(l.layout["text-font"])){ l.metadata={...(l.metadata||{}),"lp:font":l.layout["text-font"]};
    l.layout["text-font"]=[...new Set(l.layout["text-font"].map(f=>/Bold/.test(f)?"Metropolis Bold":/Italic/.test(f)?"Metropolis Regular Italic":"Metropolis Regular"))]; }
  const syms=(base.layers||[]).filter(l=>l.type==="symbol").map(l=>l.id);
  st.base={fills:(base.layers||[]).filter(l=>l.type!=="symbol"&&l.type!=="background").map(l=>l.id), syms, before:syms[0]};
  const fonts=((base.layers||[]).find(l=>l.type==="symbol"&&l.layout&&l.layout["text-font"])||{layout:{}}).layout["text-font"];
  st.font=["Open Sans Bold"]; void fonts;
  map=new maplibregl.Map({container:"map",bounds:st.P.bbox,fitBoundsOptions:{padding:40},style:base,
    fadeDuration:0,boxZoom:false,dragRotate:false,pitchWithRotate:true,touchPitch:false,maxPitch:0,renderWorldCopies:false,attributionControl:{compact:true},minZoom:9,maxZoom:19.5});
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({showCompass:false}),"top-left");
  let glyphsOff=false;
  map.on("error",e=>{ const msg=e&&e.error&&(e.error.message||String(e.error))||"";
    if (!glyphsOff && /openmaptiles\.org|glyph|fonts?\//i.test(msg)){ glyphsOff=true; fallbackGlyphs(); return; }
    console.warn("map:",msg); });
  map.on("load",()=>{
    const U=st.base.before, add=(layer,above)=>map.addLayer(layer, above?undefined:U), P=st.P;
    map.addSource("sat",{type:"raster",tiles:[SATELLITE],tileSize:256,maxzoom:19,attribution:"Imagery © Esri, Maxar, Earthstar Geographics"});
    add({id:"sat",type:"raster",source:"sat",layout:{visibility:"none"}});

    map.addSource("blocks",{type:"vector",url:pmURL(P.dir+P.files.blockTiles),promoteId:{blocks:"b"},attribution:"NYC DCP MapPLUTO"});
    add({id:"blocks-fill",type:"fill",source:"blocks","source-layer":"blocks",paint:{"fill-color":NODATA,"fill-opacity":blockOpacity(),"fill-antialias":false}});
    add({id:"blocks-top",type:"fill",source:"blocks","source-layer":"blocks",maxzoom:LOT_MINZOOM,paint:{"fill-color":NODATA,"fill-opacity":0,"fill-antialias":false}});

    map.addSource("lots",{type:"vector",url:pmURL(P.dir+P.files.tiles),promoteId:{lots:"i"}});
    add({id:"lots",type:"fill",source:"lots","source-layer":"lots",minzoom:LOT_MINZOOM,paint:{"fill-color":fillColor(),"fill-opacity":lotOpacity(),"fill-antialias":false}});
    add({id:"lots-top",type:"fill",source:"lots","source-layer":"lots",minzoom:LOT_MINZOOM,paint:{"fill-color":fillColor(),"fill-opacity":0,"fill-antialias":false}});
    add({id:"lot-line",type:"line",source:"lots","source-layer":"lots",minzoom:LOT_MINZOOM,paint:{"line-color":"#4A4F55",
      "line-width":["interpolate",["linear"],["zoom"],14,0.2,16,0.55,18,1.1],"line-opacity":["interpolate",["linear"],["zoom"],13,0,14,0.25,15.5,0.7]}});
    add({id:"blk-line",type:"line",source:"blocks","source-layer":"blocks",minzoom:12.5,maxzoom:LOT_MINZOOM,paint:{"line-color":"#4A4F55","line-width":0.3,"line-opacity":0.35}});

    const zf=st.zoningFile;
    if (zf){ map.addSource("zoning",{type:"vector",url:pmURL("data/"+zf.file),attribution:"Zoning: NYC DCP"});
      if (!map.hasImage("hatch-co")) map.addImage("hatch-co",hatch("rgba(209,73,91,.75)"));
      const lbl=(id,sl,color,size,extra={})=>add({id,type:"symbol",source:"zoning","source-layer":sl,layout:{"text-field":["get","t"],"text-font":st.font,
        "text-size":["interpolate",["linear"],["zoom"],11,size-2,16,size+2],"symbol-sort-key":["-",0,["get","a"]],"text-padding":4,visibility:"none",...extra},
        paint:{"text-color":color,"text-halo-color":"rgba(255,255,255,.92)","text-halo-width":1.6}},true);
      const hit=(id,sl)=>add({id,type:"fill",source:"zoning","source-layer":sl,layout:{visibility:"none"},paint:{"fill-color":"#000","fill-opacity":0}});
      hit("zd-hit","zd");

      zdColor();
      map.setPaintProperty("zd-hit","fill-opacity",zdFillOp());
      add({id:"zd-line",type:"line",source:"zoning","source-layer":"zd",layout:{visibility:"none","line-join":"round"},paint:{"line-color":"#262A2F","line-width":["interpolate",["linear"],["zoom"],11,0.6,15,1.4,18,2.2],"line-opacity":0.85}});
      add({id:"co-fill",type:"fill",source:"zoning","source-layer":"co",layout:{visibility:"none"},paint:{"fill-pattern":"hatch-co","fill-opacity":0.8}});
      add({id:"co-line",type:"line",source:"zoning","source-layer":"co",layout:{visibility:"none"},paint:{"line-color":"#C23B4E","line-width":["interpolate",["linear"],["zoom"],12,0.6,16,1.6]}});
      hit("sp-fill","sp");
      add({id:"sp-line",type:"line",source:"zoning","source-layer":"sp",layout:{visibility:"none","line-join":"round"},paint:{"line-color":"#6A3FA0","line-width":["interpolate",["linear"],["zoom"],10,1.2,16,3],"line-dasharray":[3,1.5],"line-opacity":0.9}});
      hit("ss-fill","ss");
      add({id:"ss-line",type:"line",source:"zoning","source-layer":"ss",layout:{visibility:"none","line-join":"round"},paint:{"line-color":"#8E6CC0","line-width":["interpolate",["linear"],["zoom"],12,0.8,16,1.8],"line-dasharray":[1,1.5]}});
      hit("lh-fill","lh");
      add({id:"lh-line",type:"line",source:"zoning","source-layer":"lh",layout:{visibility:"none"},paint:{"line-color":"#C26A12","line-width":["interpolate",["linear"],["zoom"],12,1,16,2.4],"line-dasharray":[4,2]}});
      lbl("zd-label","zd_l","#262A2F",12);
      lbl("co-label","co_l","#B3243A",11);
      lbl("sp-label","sp_l","#5A2F90",13,{"text-padding":20});
      lbl("ss-label","ss_l","#7650AE",11);
      lbl("lh-label","lh_l","#A85508",11); }
    const of=st.overlayFile;
    if (of){ map.addSource("ovl",{type:"vector",url:pmURL("data/"+of.file),attribution:"Zoning layers: NYC DCP"});
      for (const [k,,c] of OVL){
        if (k==="ed"){ add({id:"o-ed",type:"circle",source:"ovl","source-layer":"ed",minzoom:14,layout:{visibility:"none"},paint:{"circle-radius":3.5,"circle-color":c,"circle-stroke-color":"#fff","circle-stroke-width":1}},true); continue; }
        add({id:`o-${k}-fill`,type:"fill",source:"ovl","source-layer":k,layout:{visibility:"none"},paint:{"fill-color":k==="tz"?["match",["get","t"],...Object.entries(TZ_COLORS).flat(),"#CCCCCC"]:c,"fill-opacity":k==="tz"?["match",["get","t"],"Beyond the Greater Transit Zone",0.12,0.28]:["cz","ldg","fr","uwa"].includes(k)?0.12:0.2}});
        add({id:`o-${k}-line`,type:"line",source:"ovl","source-layer":k,layout:{visibility:"none"},paint:{"line-color":k==="tz"?["match",["get","t"],...Object.entries(TZ_COLORS).flat(),"#999999"]:c,"line-width":k==="tz"?1:k==="mih"||k==="ih"?2:1.4,"line-opacity":0.85}}); } }
    map.addSource("tracts",{type:"geojson",data:areasGeoJSON(P,"tract")});
    add({id:"tract-fill",type:"fill",source:"tracts",paint:{"fill-color":"#1B62A5","fill-opacity":["case",["boolean",["feature-state","hover"],false],0.12,0]}});
    add({id:"tract-line",type:"line",source:"tracts",paint:{"line-color":"#14263B","line-width":0.8,"line-opacity":0.55}});
    map.addSource("ntas",{type:"geojson",data:areasGeoJSON(P,"nta")});
    add({id:"nta-fill",type:"fill",source:"ntas",paint:{"fill-color":"#1B62A5","fill-opacity":["case",["boolean",["feature-state","hover"],false],0.12,0]}});
    add({id:"nta-line",type:"line",source:"ntas",paint:{"line-color":"#14263B","line-width":["interpolate",["linear"],["zoom"],10,0.7,13,1.6],"line-opacity":0.8}});
    map.addSource("geos",{type:"geojson",data:geosGeoJSON(P)});
    add({id:"geo-fill",type:"fill",source:"geos",filter:["==",["get","k"],st.geoKind],layout:{visibility:"none"},paint:{"fill-color":"#1B62A5","fill-opacity":["case",["boolean",["feature-state","hover"],false],0.12,0]}});
    add({id:"geo-line",type:"line",source:"geos",filter:["==",["get","k"],st.geoKind],layout:{visibility:"none"},paint:{"line-color":"#14263B","line-width":["interpolate",["linear"],["zoom"],10,1,13,2],"line-opacity":0.85}});
    map.addSource("bus-line",{type:"geojson",data:EMPTY,tolerance:0.4,attribution:"Bus: MTA"});
    add({id:"bus-line",type:"line",source:"bus-line",layout:{visibility:"none","line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-opacity":0.75,"line-width":["interpolate",["linear"],["zoom"],10,0.7,14,1.6,17,3]}});
    add({id:"bus-name",type:"symbol",source:"bus-line",minzoom:13,layout:{visibility:"none","symbol-placement":"line","symbol-spacing":420,"text-field":["get","n"],"text-font":st.font,"text-size":10.5,"text-optional":true},paint:{"text-color":["get","c"],"text-halo-color":"#fff","text-halo-width":1.4}});
    map.addSource("bus-stop",{type:"geojson",data:EMPTY});
    add({id:"bus-stop",type:"circle",source:"bus-stop",minzoom:12.5,layout:{visibility:"none"},paint:{"circle-radius":["interpolate",["linear"],["zoom"],12.5,1.4,15,3,18,5.5],"circle-color":"#fff","circle-stroke-color":"#1F5F99","circle-stroke-width":["interpolate",["linear"],["zoom"],12.5,0.8,16,1.6]}});
    if (st.B) drawBus();
    map.addSource("sub-plat",{type:"geojson",data:EMPTY,attribution:"Subway: MTA Open Data, © OpenStreetMap contributors"});
    add({id:"sub-plat",type:"fill",source:"sub-plat",minzoom:13.5,filter:["==",["geometry-type"],"Polygon"],paint:{"fill-color":"#8D97A2","fill-opacity":0.85}});
    add({id:"sub-plat-line",type:"line",source:"sub-plat",minzoom:13.5,paint:{"line-color":"#4E5863","line-width":["case",["==",["geometry-type"],"LineString"],3,0.8]}});

    map.addSource("sub-line",{type:"geojson",data:EMPTY,tolerance:0.3});
    const k=["match",["get","m"],"subway",1,"path",0.8,"lightrail",0.75,0.7];
    const Z=[[10,1.4],[13,2.3],[16,4],[19,6.5]];
    const LW=add1=>["interpolate",["linear"],["zoom"],...Z.flatMap(([z,w])=>[z,["+",["*",k,w],add1]])];
    const slot=["-",["coalesce",["get","k"],0],["/",["-",["coalesce",["get","n"],1],1],2]];
    const OFF=["interpolate",["linear"],["zoom"],...Z.flatMap(([z,w])=>[z,["*",["*",k,w],slot]])];
    const sortKey=["match",["get","m"],"subway",4,"path",3,"lightrail",2,1];
    add({id:"sub-case",type:"line",source:"sub-line",layout:{"line-cap":"round","line-join":"round","line-sort-key":sortKey},
      paint:{"line-color":"#fff","line-width":LW(2),"line-offset":OFF,"line-opacity":0.9}});
    add({id:"sub-line",type:"line",source:"sub-line",layout:{"line-cap":"round","line-join":"round","line-sort-key":sortKey},
      paint:{"line-color":["get","c"],"line-width":LW(0),"line-offset":OFF}});
    add({id:"sub-rail-dash",type:"line",source:"sub-line",filter:["==",["get","m"],"rail"],layout:{"line-join":"round"},
      paint:{"line-color":"#fff","line-width":["interpolate",["linear"],["zoom"],10,0.3,16,0.9,19,1.6],"line-dasharray":[3,3]}});
    map.addSource("rings",{type:"geojson",data:EMPTY});
    add({id:"rings-fill",type:"fill",source:"rings",paint:{"fill-color":"#1B62A5","fill-opacity":0.06}});
    add({id:"rings-line",type:"line",source:"rings",paint:{"line-color":"#1B62A5","line-width":1.4,"line-dasharray":[3,2]}});

    add({id:"blk-hl",type:"line",source:"blocks","source-layer":"blocks",paint:{"line-color":"#1B62A5",
      "line-width":["case",["boolean",["feature-state","hover"],false],2.5,0],"line-opacity":["case",["boolean",["feature-state","hover"],false],1,0]}},true);
    map.addSource("exlots",{type:"geojson",data:EMPTY});
    add({id:"lot-x",type:"line",source:"exlots",minzoom:13,paint:{"line-color":"#D1495B","line-dasharray":[2,1.5],"line-width":2}},true);
    add({id:"lot-hl",type:"line",source:"lots","source-layer":"lots",minzoom:LOT_MINZOOM,paint:{
      "line-color":["case",["boolean",["feature-state","peek"],false],"#E08A1E","#1B62A5"],
      "line-width":["case",["boolean",["feature-state","peek"],false],3.5,["boolean",["feature-state","hover"],false],2.5,0],
      "line-opacity":["case",["any",["boolean",["feature-state","peek"],false],["boolean",["feature-state","hover"],false]],1,0]}},true);
    map.addSource("selo",{type:"geojson",data:EMPTY});
    add({id:"selo",type:"line",source:"selo",paint:{"line-color":["get","color"],"line-width":["get","w"],"line-opacity":["get","o"]}},true);
    map.addSource("peek",{type:"geojson",data:EMPTY});
    add({id:"peek",type:"line",source:"peek",paint:{"line-color":"#E08A1E","line-width":3.5}},true);
    map.addSource("nta-label",{type:"geojson",data:areaLabelsGeoJSON(P)});
    add({id:"nta-label",type:"symbol",source:"nta-label",minzoom:11,layout:{"text-field":["get","name"],"text-font":st.font,"text-size":["interpolate",["linear"],["zoom"],11,10.5,14,13],
      "text-max-width":9,"text-padding":6},paint:{"text-color":"#14263B","text-halo-color":"rgba(255,255,255,.95)","text-halo-width":2}},true);
    map.addSource("sub-ent",{type:"geojson",data:EMPTY});
    add({id:"sub-ent",type:"circle",source:"sub-ent",minzoom:14,paint:{"circle-radius":["interpolate",["linear"],["zoom"],14,2.5,17,5],
      "circle-color":["get","color"],"circle-stroke-color":"#fff","circle-stroke-width":1.2}},true);
    map.addSource("sub-ost",{type:"geojson",data:EMPTY});
    add({id:"sub-ost",type:"circle",source:"sub-ost",paint:{"circle-radius":["interpolate",["linear"],["zoom"],11,2.6,16,6],
      "circle-color":"#fff","circle-stroke-color":["match",["get","net"],"HBLR","#1C8FC7","NLR","#8C4FA3","LIRR","#0F61A9","MNR","#0F7B5F","#0B5FA5"],"circle-stroke-width":["interpolate",["linear"],["zoom"],11,1.3,16,2.3]}},true);
    map.addSource("sub-st",{type:"geojson",data:EMPTY});
    add({id:"sub-st",type:"circle",source:"sub-st",paint:{"circle-radius":["interpolate",["linear"],["zoom"],9,1.2,11,2.4,12,3,16,7],
      "circle-color":"#fff","circle-stroke-color":"#14263B","circle-stroke-width":["interpolate",["linear"],["zoom"],9,0.7,11,1.1,12,1.4,16,2.5]}},true);
    map.addSource("draw",{type:"geojson",data:EMPTY});
    map.addSource("measure",{type:"geojson",data:EMPTY});
    add({id:"meas-fill",type:"fill",source:"measure",filter:["==",["geometry-type"],"Polygon"],paint:{"fill-color":"#E08A1E","fill-opacity":0.15}},true);
    add({id:"meas-line",type:"line",source:"measure",paint:{"line-color":"#C26A00","line-width":2.5,"line-dasharray":[2,1.5]}},true);
    add({id:"meas-pt",type:"circle",source:"measure",filter:["all",["==",["geometry-type"],"Point"],["!",["has","t"]]],paint:{"circle-radius":4,"circle-color":"#fff","circle-stroke-color":"#C26A00","circle-stroke-width":2}},true);
    add({id:"meas-label",type:"symbol",source:"measure",filter:["has","t"],layout:{"text-field":["get","t"],"text-font":st.font,"text-size":13,"text-offset":[0,-1.3],"text-allow-overlap":true},
      paint:{"text-color":"#7A4300","text-halo-color":"#fff","text-halo-width":2}},true);
    add({id:"draw-fill",type:"fill",source:"draw",filter:["==",["geometry-type"],"Polygon"],paint:{"fill-color":"#1B62A5","fill-opacity":0.12}},true);
    add({id:"draw-line",type:"line",source:"draw",paint:{"line-color":"#1B62A5","line-width":2.5}},true);
    add({id:"draw-pt",type:"circle",source:"draw",filter:["==",["geometry-type"],"Point"],paint:{"circle-radius":4.5,"circle-color":"#fff","circle-stroke-color":"#1B62A5","circle-stroke-width":2}},true);
    map.addSource("plines",{type:"geojson",data:EMPTY});
    add({id:"pl-plat",type:"line",source:"plines",filter:["==",["get","t"],"plat"],layout:{"line-cap":"butt"},paint:{"line-color":["get","c"],"line-width":["interpolate",["linear"],["zoom"],12,2,16,9],"line-opacity":0.55}},true);
    add({id:"pl-line",type:"line",source:"plines",filter:["all",["==",["geometry-type"],"LineString"],["!=",["get","t"],"plat"]],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":["interpolate",["linear"],["zoom"],10,2.5,15,5],"line-dasharray":[1.6,0.9],"line-opacity":["case",["get","draft"],0.6,1]}},true);
    add({id:"pl-ent",type:"circle",source:"plines",filter:["==",["get","t"],"ent"],paint:{"circle-radius":["interpolate",["linear"],["zoom"],12,2,16,4.5],"circle-color":["get","c"],"circle-stroke-color":"#fff","circle-stroke-width":1}},true);
    add({id:"pl-st",type:"circle",source:"plines",filter:["all",["==",["geometry-type"],"Point"],["!",["get","draft"]],["!=",["get","t"],"ent"]],paint:{"circle-radius":["interpolate",["linear"],["zoom"],10,3,15,7],"circle-color":"#fff","circle-stroke-color":["get","c"],"circle-stroke-width":["interpolate",["linear"],["zoom"],10,1.5,15,3]}},true);
    add({id:"pl-draft",type:"circle",source:"plines",filter:["all",["==",["geometry-type"],"Point"],["get","draft"]],paint:{"circle-radius":5,"circle-color":"#fff","circle-stroke-color":["get","c"],"circle-stroke-width":2.5}},true);
    add({id:"pl-name",type:"symbol",source:"plines",minzoom:12.5,filter:["all",["==",["geometry-type"],"Point"],["has","n"]],layout:{"text-field":["get","n"],"text-font":st.font,"text-size":11.5,"text-offset":[0.9,0],"text-anchor":"left","text-optional":true},paint:{"text-color":"#14263B","text-halo-color":"#fff","text-halo-width":1.8}},true);
    map.addSource("pledit",{type:"geojson",data:EMPTY});
    add({id:"ple-ln",type:"line",source:"pledit",filter:["==",["geometry-type"],"LineString"],paint:{"line-color":["get","c"],"line-width":4,"line-opacity":0.6,"line-dasharray":[1,1]}},true);
    add({id:"ple-pt",type:"circle",source:"pledit",filter:["==",["geometry-type"],"Point"],paint:{"circle-radius":["match",["get","k"],"s",7,"m",4,5],"circle-color":["match",["get","k"],"s","#fff","m","rgba(255,255,255,0.9)",["get","c"]],"circle-stroke-color":["match",["get","k"],"s",["get","c"],"m",["get","c"],"#fff"],"circle-stroke-width":2}},true);
    drawPLines();
    styleBlocks(true); renderLegend(); applyMapOpts(); applyBldg(); drawSelection(); if (st.T) drawTransit();
    map.on("moveend",updateStationLabels);
    let pfT=null; map.on("idle",()=>{ clearTimeout(pfT); pfT=setTimeout(()=>prefetchGeom(st.P),250); });
    applyLotZoom();
    map.on("sourcedata",e=>{ if (e.sourceId==="lots"&&e.sourceDataType==="metadata") applyLotZoom(); });
    let lowZoom=map.getZoom()<lotZ();
    map.on("zoom",showZoom);
    if (innerWidth>820&&innerWidth<1366) $("#legend").open=false;
    const sidePad=()=>map.setPadding({left:matchMedia("(min-width:821px)").matches&&$("#legend").open?272:0,top:0,right:0,bottom:0});
    $("#legend").addEventListener("toggle",sidePad); addEventListener("resize",sidePad); sidePad();
    map.on("zoomend",()=>{ const lz=map.getZoom()<lotZ(); if (lz!==lowZoom){ lowZoom=lz; renderLegend(); } });
    map.once("idle",()=>{ $("#loading").hidden=true;
      if (innerWidth<=820){ const a=document.querySelector(".maplibregl-ctrl-attrib.maplibregl-compact-show"); if (a) a.classList.remove("maplibregl-compact-show"); } });
  });
  wireMap();
}
function placeLabels(){ if (map&&map.getSource("nta-label")) map.getSource("nta-label").setData(areaLabelsGeoJSON(st.P)); }
let peekId=null;
function setPeekState(i){ if (!map||!map.getSource("lots")) return;
  if (peekId!=null) map.setFeatureState({source:"lots",sourceLayer:"lots",id:peekId},{peek:false});
  peekId=i; if (i!=null) map.setFeatureState({source:"lots",sourceLayer:"lots",id:i},{peek:true});
  if (map.getLayer("bldg-hl")) map.setFilter("bldg-hl",["==",["get","b"],i!=null?Math.round(st.P.bbl[i]):-1]); }
function drawSelection(){
  st.curIdx = st.sel ? selIndices(st.P,st.sel) : null;
  if (!map||!map.getSource("selo")) return;
  const f=[], many=st.sels.length>1;
  st.sels.forEach((e,k)=>{ const on=!many||typeof st.view!=="number"||st.view===k;
    for (const r of selRings(st.P,e.sel)) f.push({type:"Feature",properties:{color:e.color,w:on?3:1.6,o:on?1:0.5},geometry:{type:"LineString",coordinates:r}}); });
  map.getSource("selo").setData({type:"FeatureCollection",features:f});
  applyFade(); if (map.getSource("exlots")) markExcluded();
}
function markExcluded(){
  const P=st.P, ids=[]; st.sels.forEach(e=>(e.sel.excl||[]).forEach(b=>{ const i=P.bblIdx.get(b); if (i!=null) ids.push(i); }));
  const miss=ids.filter(i=>!geomOf(P,i)); if (miss.length) needLots(P,miss).then(()=>{ if (P===st.P) markExcluded(); }).catch(()=>{});
  map.getSource("exlots").setData({type:"FeatureCollection",features:ids.filter(i=>geomOf(P,i)).map(i=>({type:"Feature",properties:{},geometry:{type:"MultiPolygon",coordinates:geomOf(P,i)}}))});
}

const normKeys=o=>{ const m={}; for (const k in o) m[k.toLowerCase().replace(/[^a-z0-9]/g,"")]=o[k]; return m; };
const pick=(m,...ks)=>{ for (const k of ks) if (m[k]!=null&&m[k]!=="") return m[k]; return null; };
function num(v){ const x=parseFloat(v); return Number.isFinite(x)?x:null; }
function geoPt(r,la,lo,geo){ let a=num(pick(r,...la)), b=num(pick(r,...lo));
  if ((a==null||b==null) && r[geo] && r[geo].coordinates){ b=+r[geo].coordinates[0]; a=+r[geo].coordinates[1]; } return [b,a]; }

function osmPlatforms(osm){
  const plats=[];
  for (const el of (osm&&osm.elements)||[]){ const t=el.tags||{};
    if (t.railway!=="platform" || t.access==="private" || t.public_transport==="no") continue;
    if (!(t.subway==="yes" || /NYC Subway|New York City Transit|Staten Island|PATH/.test((t.network||"")+" "+(t.operator||"")) || t["gtfs:stop_id"])) continue;
    const geoms = el.type==="way" ? [el.geometry] : (el.members||[]).filter(m=>m.role==="outer"&&m.geometry).map(m=>m.geometry);
    for (const g of geoms){ if(!g||g.length<2) continue; const c=g.map(p=>[p.lon,p.lat]);
      const closed=c.length>3&&c[0][0]===c[c.length-1][0]&&c[0][1]===c[c.length-1][1];
      plats.push({type:"Feature",properties:{name:t.name||""},geometry:closed?{type:"Polygon",coordinates:[c]}:{type:"LineString",coordinates:c}}); } }
  return {type:"FeatureCollection",features:plats};
}
function buildTransit(raw){
  const stations=new Map();
  for (const row of raw.stations||[]){ const r=normKeys(row), id=String(pick(r,"complexid","stationid")||"");
    const [lng,lat]=geoPt(r,["gtfslatitude","latitude","lat"],["gtfslongitude","longitude","lon","lng"],"georeference");
    if (!id||lng==null) continue;
    let s=stations.get(id); if (!s){ s={id,name:pick(r,"stopname","stationname","complexname")||"Station",routes:new Set(),ada:0,structure:pick(r,"structure")||"",pts:[]}; stations.set(id,s); }
    String(pick(r,"daytimeroutes","routes")||"").split(/[\s,]+/).filter(Boolean).forEach(x=>s.routes.add(x));
    s.ada=Math.max(s.ada,+(pick(r,"ada")||0)||0); s.pts.push([lng,lat]); }
  const list=[...stations.values()].map(s=>({id:s.id,name:s.name,ada:s.ada,structure:s.structure,
    routes:[...s.routes].sort((a,b)=>ROUTE_ORDER.indexOf(a)-ROUTE_ORDER.indexOf(b)),
    lng:s.pts.reduce((a,p)=>a+p[0],0)/s.pts.length, lat:s.pts.reduce((a,p)=>a+p[1],0)/s.pts.length}));

  const byStop=new Map();
  for (const row of raw.stations||[]){ const r=normKeys(row), g=String(pick(r,"gtfsstopid")||""), c=String(pick(r,"complexid","stationid")||""); if (g&&c) byStop.set(g,c); }
  const ctr=new Map(list.map(s=>[s.id,s])), far=(s,lng,lat)=>Math.hypot((lng-s.lng)*84300,(lat-s.lat)*111100)>600;
  const entrances=[], dropped=[];
  for (const row of raw.entrances||[]){ const r=normKeys(row); let sid=String(pick(r,"complexid")||"");
    const [lng,lat]=geoPt(r,["entrancelatitude","latitude","lat"],["entrancelongitude","longitude","lon","lng"],"entrancegeoreference");
    const gs=byStop.get(String(pick(r,"gtfsstopid")||"")); if (gs&&gs!==sid&&stations.has(gs)) sid=gs;
    if (!stations.has(sid)||lng==null) continue;
    if (far(ctr.get(sid),lng,lat)){ dropped.push(`${pick(r,"stopname")||sid} (${lat.toFixed(5)}, ${lng.toFixed(5)})`); continue; }
    const t=String(pick(r,"entrancetype","type")||"").toLowerCase();
    entrances.push({sid,lng,lat,type:pick(r,"entrancetype","type")||"Entrance",kind:/elev/.test(t)?"elevator":/escal/.test(t)?"escalator":/ramp/.test(t)?"ramp":/stair/.test(t)?"stair":"other",
      entry:!/^no/i.test(String(pick(r,"entryallowed")??"yes")), exit:!/^no/i.test(String(pick(r,"exitallowed")??"yes"))}); }

  const lines=raw.lines&&raw.lines.features?raw.lines:{type:"FeatureCollection",features:[]};
  const pathColor={}; for (const f of lines.features){ const p=f.properties; if (p.m==="path" && !/\s/.test(p.r)) pathColor[p.r]=p.c; }
  const T={stations:list, entrances, lines, platforms:raw.platforms&&raw.platforms.features?raw.platforms:osmPlatforms(raw.osm),
    sources:raw.sources||[], built:raw.built, date:raw.date||raw.built||"", gtfs:raw.gtfs||null, pathColor,
    other:(raw.other_stations||[]).filter(x=>x&&x.lng!=null)};
  if (dropped.length) console.info(`transit: left out ${dropped.length} entrance(s) over 600 m from their station:`, dropped.join("; "));
  T.byId=new Map(list.map(s=>[s.id,s])); T.stIndex=new Map(list.map((s,k)=>[s.id,k]));
  T.other.forEach((x,k)=>T.byId.set("o"+k,{id:"o"+k,name:`${x.name} (${netLabel(x)})`,lng:x.lng,lat:x.lat,routes:[],net:x.net}));
  for (const x of raw.other_entrances||[]) if (T.other[x.station]) T.entrances.push({sid:"o"+x.station,lng:x.lng,lat:x.lat,type:x.type||"Entrance",kind:/elev/i.test(x.type||"")?"elevator":"other",entry:true,exit:true});
  T.nameLower=list.map(s=>s.name.toLowerCase());
  return T;
}

let transitIndex=null, transitLoad=0;
const transitCache=new Map();
async function getTransitIndex(){
  if (transitIndex!==null) return transitIndex;
  if (window.__LP__) return transitIndex=window.__LP__.transitIndex||false;
  try{ const r=await fetch("data/transit_index.json"); transitIndex=r.ok?await r.json():false; }catch(_){ transitIndex=false; }
  return transitIndex;
}
const relDate=rel=>{ const s=(rel&&(rel.released||rel.built))||""; return /^\d{4}-\d{2}$/.test(s)?s+"-15":/^\d{4}-\d{2}-\d{2}/.test(s)?s.slice(0,10):null; };
function pickSnapshot(rel, idx){
  const S=(idx&&idx.snapshots||[]).slice().sort((a,b)=>a.date<b.date?-1:1); if (!S.length) return null;
  if (rel&&rel.transit){ const s=S.find(x=>x.file===rel.transit); if (s) return {s,how:"tied"}; }
  const d=relDate(rel); if (!d) return {s:S[S.length-1],how:"latest"};
  const t=Date.parse(d); let best=S[0], bd=Infinity;
  for (const s of S){ const dd=Math.abs(Date.parse(s.date)-t); if (dd<=bd){ bd=dd; best=s; } }
  return {s:best,how:best.date===d?"exact":"nearest"};
}
async function liveTransit(){
  const [w,s,e,n]=NYC_BOX;
  $("#subStatus").textContent="Subway data: downloading from MTA Open Data and OpenStreetMap…";
  const q=`[out:json][timeout:60];(way["railway"="platform"](${s},${w},${n},${e});relation["railway"="platform"](${s},${w},${n},${e}););out geom;`;
  const [sta,ent,osm]=await Promise.all([
    fetch("https://data.ny.gov/resource/39hk-dx4f.json?$limit=5000").then(r=>{ if(!r.ok) throw new Error("stations HTTP "+r.status); return r.json(); }),
    fetch("https://data.ny.gov/resource/i9wp-a4ja.json?$limit=10000").then(r=>{ if(!r.ok) throw new Error("entrances HTTP "+r.status); return r.json(); }),
    fetch("https://overpass-api.de/api/interpreter",{method:"POST",body:"data="+encodeURIComponent(q),headers:{"Content-Type":"application/x-www-form-urlencoded"}}).then(r=>r.ok?r.json():{elements:[]}).catch(()=>({elements:[]}))]);
  const inBox=row=>{ const r=normKeys(row), [lng,lat]=geoPt(r,["gtfslatitude","latitude","entrancelatitude"],["gtfslongitude","longitude","entrancelongitude"],"georeference"); return lng!=null&&lng>=w&&lng<=e&&lat>=s&&lat<=n; };
  return {stations:sta.filter(inBox), entrances:ent, osm, date:new Date().toISOString().slice(0,10), sources:["MTA Open Data (live)","© OpenStreetMap contributors"], live:true};
}
async function rawTransit(file){
  if (window.__LP__){ const F=window.__LP__.transitFiles; return F?F[file]||null:(file==="transit.json"?window.__LP__.transit||null:null); }
  if (!transitCache.has(file)) transitCache.set(file, fetch("data/"+file).then(r=>r.ok?r.json():null).catch(()=>null));
  return transitCache.get(file);
}
function transitStatus(){
  const T=st.T; if (!T) return; const rel=st.releases.find(r=>r.id===st.P.id), pk=T.pick, n={subway:0,path:0,rail:0};
  T.lines.features.forEach(f=>n[f.properties.m]=(n[f.properties.m]||0)+1);
  const when=T.live?"downloaded live just now":`as of ${T.date}`+(pk&&pk.how==="tied"?`, saved with PLUTO ${rel.id}`:pk&&pk.how==="nearest"?`, the closest snapshot to PLUTO ${rel.id}`:"");
  const lines=n.subway?`${n.subway} subway line segments${n.path||n.rail?`, ${n.path} PATH and ${n.rail} LIRR / Metro-North segments`:""}`+(T.gtfs&&T.gtfs.start?` (MTA GTFS schedule of ${T.gtfs.start})`:"")
    :"no route lines (this file predates 1.5; run python tools/transit.py)";
  $("#subStatus").textContent=`Subway map ${when}: ${T.stations.length} stations, ${T.entrances.length} entrances, ${lines}, ${T.platforms.features.length} platform shapes. Sources: MTA Open Data and GTFS; © OpenStreetMap contributors.`;
}
async function loadTransit(){
  const my=++transitLoad, idx=await getTransitIndex(), rel=st.releases.find(r=>r.id===st.P.id), pk=idx?pickSnapshot(rel,idx):null;
  const file=pk?pk.s.file:"transit.json";
  if (st.T && st.T.file===file){ st.T.pick=pk; transitStatus(); return; }
  let raw=await rawTransit(file);
  if (!raw && !pk && !window.__LP__) raw=await liveTransit();
  if (!raw) throw new Error(`data/${file} is missing`);
  if (my!==transitLoad) return;
  const first=!st.T, T=buildTransit(raw); T.file=file; T.pick=pk; T.live=!!raw.live;
  st.T=T; transitStatus(); drawTransit();
  if (st.pending){ const p=st.pending; st.pending=null; restore(p.sels,p.view,true); } else if (st.sels.length){ drawSelection(); renderProfile(); }
  if (!first) toast(`Subway map now shows ${T.date}${pk&&pk.how==="nearest"?`, the closest snapshot to ${rel.id}`:""}.`);
}
let busLoad=null, busOpen=null;
function busFile(){ if (window.__LP__) return Promise.resolve(window.__LP__.bus||null);
  return fetch("data/bus_index.json").then(r=>r.ok?r.json():null).then(x=>x?fetch("data/"+x.file).then(r=>r.ok?r.json():null):null); }
function loadBus(){ if (busLoad) return busLoad; const out=$("#busStatus"); out.textContent="Bus data: loading…";
  busLoad=busFile().then(B=>{ if (!B) throw new Error("bus data is missing"); st.B=B; drawBus();
    out.textContent=`Bus data: MTA feed of ${B.feed}. ${fmt(B.stops.length)} stops, ${fmt(B.routes.length)} routes.`; })
    .catch(err=>{ busLoad=null; console.warn("bus:",err); out.textContent=`Bus data didn't load (${err.message}).`; });
  return busLoad; }
function drawBus(){ const B=st.B; if (!B||!map||!map.getSource("bus-stop")) return;
  map.getSource("bus-stop").setData({type:"FeatureCollection",features:B.stops.map((s,k)=>({type:"Feature",properties:{k},geometry:{type:"Point",coordinates:[s[0],s[1]]}}))});
  map.getSource("bus-line").setData({type:"FeatureCollection",features:B.lines.map(l=>{ const r=B.routes[l.r]; return {type:"Feature",properties:{r:l.r,n:r.n,c:r.c},geometry:{type:"LineString",coordinates:l.g}}; })}); }
const busPill=r=>`<span class="brt" style="background:${esc(r.c)};color:${esc(r.t)}">${esc(r.n)}</span>`;
function busStopAt(pt){ if (!st.B||!st.map.bus.stops||!map.getLayer("bus-stop")) return [];
  return map.queryRenderedFeatures([[pt.x-5,pt.y-5],[pt.x+5,pt.y+5]],{layers:["bus-stop"]}); }
function busTip(pt){ if (!st.B||!st.map.bus.routes||!map.getLayer("bus-line")) return "";
  const f=map.queryRenderedFeatures([[pt.x-4,pt.y-4],[pt.x+4,pt.y+4]],{layers:["bus-line"]}), rs=[...new Set(f.map(x=>x.properties.r))]; if (!rs.length) return "";
  return `<div class="tipbus">${rs.slice(0,6).map(i=>{ const r=st.B.routes[i]; return `<div>${busPill(r)} ${esc(r.name)}</div>`; }).join("")}${rs.length>6?`<div>and ${rs.length-6} more</div>`:""}</div>`; }
function busPopup(k){ const s=st.B.stops[k], rs=s[3].map(i=>st.B.routes[i]);
  $("#maptip").hidden=true; busOpen=k;
  openPopup([s[0],s[1]],`<div class="stpop"><h3>${esc(s[2])}</h3><div class="stmeta">Bus stop, ${rs.length} route${rs.length>1?"s":""}</div>
    <div class="brts">${rs.map(r=>`<div>${busPill(r)} <span>${esc(r.name)}</span></div>`).join("")}</div>
    ${walkBox({ent:false,fromRow:false,go:`<button class="wgo" data-wbus="${k}">Select around this stop</button>`,bus:s[3]})}</div>`); }
function busLineSel(ri, m){
  const [[x0,y0],[x1,y1]]=st.P.bbox, pad=0.012, r=st.B.routes[ri], seen=new Set(), parts=[];
  for (const s of st.B.stops){ if (!s[3].includes(ri)||!(s[0]>x0-pad&&s[0]<x1+pad&&s[1]>y0-pad&&s[1]<y1+pad)) continue;
    const key=s[0].toFixed(4)+","+s[1].toFixed(4); if (seen.has(key)) continue; seen.add(key);
    parts.push({type:"radius",c:[s[0],s[1]],m,label:`Within ${miles(m)} of the ${s[2]} bus stop`,clip:st.clip}); }
  return parts.length?{type:"group",parts,name:`${miles(m)} around every ${r.n} stop (${parts.length} stops)`}:null; }
function drawTransit(){
  const T=st.T; if (!T||!map||!map.getSource("sub-st")) return;
  map.getSource("sub-line").setData(T.lines); map.getSource("sub-plat").setData(T.platforms);
  map.getSource("sub-ost").setData({type:"FeatureCollection",features:T.other.map((s,k)=>({type:"Feature",id:k,properties:{k,net:s.net},geometry:{type:"Point",coordinates:[s.lng,s.lat]}}))});
  map.getSource("sub-st").setData({type:"FeatureCollection",features:T.stations.map((s,k)=>({type:"Feature",id:k,properties:{k},geometry:{type:"Point",coordinates:[s.lng,s.lat]}}))});
  map.getSource("sub-ent").setData({type:"FeatureCollection",features:T.entrances.map((e,k)=>({type:"Feature",id:k,properties:{k,color:ENT_COLOR[e.kind]},geometry:{type:"Point",coordinates:[e.lng,e.lat]}}))});
  stMarkers.forEach(m=>m.remove()); stMarkers=new Map();
  updateStationLabels(); drawRings();
}

function updateStationLabels(){
  if (!map || !st.T) return;
  const on=st.map.sub.stations && st.map.sub.names && map.getZoom()>=14.2, want=new Set();
  if (on && map.getBounds){ const b=map.getBounds(), pad=0.004;
    st.T.stations.forEach(s=>{ if (s.lng>b.getWest()-pad&&s.lng<b.getEast()+pad&&s.lat>b.getSouth()-pad&&s.lat<b.getNorth()+pad) want.add(s.id); }); }
  for (const [id,m] of stMarkers) if (!want.has(id)){ m.remove(); stMarkers.delete(id); }
  for (const id of want) if (!stMarkers.has(id)){ const s=st.T.byId.get(id), el=document.createElement("div"); el.className="stLabel";
    el.innerHTML=`${esc(s.name)} ${s.routes.map(bullet).join("")}`; stMarkers.set(id,new maplibregl.Marker({element:el,anchor:"left"}).setLngLat([s.lng,s.lat]).addTo(map)); }
}
function drawRings(){
  if (!map||!map.getSource("rings")) return;
  const m=st.map.rings; if (!m||!st.T){ map.getSource("rings").setData(EMPTY); return; }
  map.getSource("rings").setData({type:"FeatureCollection",features:st.T.stations.map(s=>({type:"Feature",properties:{},geometry:{type:"Polygon",coordinates:[starUnion(walkPts(s.id),m)]}}))});
}
const PL_COLORS=["#8E44AD","#D35400","#16A085","#C0392B","#2C3E50","#B7950B"];
const IBX={name:"Interborough Express",color:"#8E44AD",preset:"ibx",stops:[[-74.02587,40.64016,"Brooklyn Army Terminal"],[-74.02169,40.63771,"4 Av"],[-74.01052,40.63457,"8 Av"],[-73.99687,40.62653,"New Utrecht Av"],[-73.97651,40.6273,"McDonald Av"],[-73.9612,40.62915,"East 16 St"],[-73.94746,40.63058,"Flatbush–Nostrand Avs"],[-73.92878,40.63677,"Utica Av"],[-73.91372,40.6472,"Remsen Av"],[-73.89994,40.65721,"Linden Blvd"],[-73.90069,40.66377,"Livonia Av"],[-73.90395,40.67599,"Atlantic Av"],[-73.90448,40.68864,"Wilson Av"],[-73.8943,40.70082,"Myrtle Av"],[-73.88885,40.71229,"Metropolitan Av"],[-73.88491,40.72237,"Eliot Av"],[-73.88631,40.7306,"Grand Av"],[-73.89387,40.74559,"Roosevelt Av"]],
  path:[[-74.02587,40.64016],[-74.02246,40.63809],[-74.02156,40.63765],[-74.013,40.63531],[-74.0102,40.63447],[-74.0095,40.63411],[-73.99827,40.62733],[-73.99643,40.62628],[-73.995,40.62569],[-73.99409,40.62547],[-73.99341,40.62537],[-73.99253,40.62533],[-73.9916,40.62536],[-73.98429,40.62607],[-73.97255,40.62793],[-73.9578,40.62952],[-73.95217,40.63006],[-73.94178,40.6312],[-73.94069,40.63137],[-73.93928,40.6317],[-73.9384,40.63197],[-73.93693,40.63255],[-73.92636,40.63803],[-73.92501,40.63879],[-73.92377,40.63961],[-73.91906,40.64337],[-73.91599,40.64572],[-73.90232,40.65461],[-73.90131,40.65537],[-73.90052,40.6562],[-73.89998,40.65708],[-73.89965,40.65826],[-73.89965,40.65936],[-73.89987,40.66053],[-73.90103,40.66511],[-73.90249,40.67073],[-73.90301,40.67232],[-73.90569,40.68279],[-73.90592,40.68421],[-73.90587,40.68535],[-73.90574,40.68607],[-73.90524,40.68745],[-73.90463,40.68846],[-73.90397,40.68925],[-73.90217,40.69102],[-73.90124,40.69208],[-73.90061,40.69301],[-73.89917,40.69548],[-73.89808,40.69696],[-73.89638,40.69877],[-73.89351,40.70159],[-73.89244,40.70283],[-73.89144,40.70428],[-73.89075,40.70589],[-73.88993,40.70945],[-73.88953,40.71079],[-73.88796,40.71424],[-73.88621,40.71781],[-73.88559,40.71926],[-73.88524,40.72039],[-73.88488,40.72257],[-73.88483,40.72358],[-73.88488,40.72457],[-73.88525,40.7268],[-73.88599,40.72969],[-73.88686,40.7322],[-73.88829,40.73559],[-73.88996,40.73884],[-73.89173,40.74212],[-73.89387,40.74559]],
  note:"18 stations from the MTA's preliminary plan, placed where the Bay Ridge Branch and Fremont Secondary tracks (OpenStreetMap) cross each station's street."};
const pStop=id=>{ const m=/^p(\d+)\.(\d+)$/.exec(id||""); if (!m) return null; const L=st.lines[+m[1]], s=L&&L.stops[+m[2]]; return s?{lng:s[0],lat:s[1],name:s[2],line:L,li:+m[1],si:+m[2]}:null; };
const PL_LITE=c=>lerpHex(c,"#FFFFFF",0.3);
const plAnchor=L=>L.ext?1:0;
const r5=a=>a.map(v=>+(+v).toFixed(5));
function catmull(P,n=10){ if (P.length<3) return P; const out=[P[0]];
  for (let i=0;i<P.length-1;i++){ const p0=P[i-1]||P[i], p1=P[i], p2=P[i+1], p3=P[i+2]||P[i+1];
    for (let t=1;t<=n;t++){ const u=t/n, u2=u*u, u3=u2*u; out.push([0,1].map(k=>0.5*(2*p1[k]+(-p0[k]+p2[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*u3))); } }
  return out; }
const segPts=(L,i)=>[[L.stops[i][0],L.stops[i][1]],...((L.bends&&L.bends[i])||[]),[L.stops[i+1][0],L.stops[i+1][1]]];
const segRender=(L,i)=>{ const P=segPts(L,i); return !L.angled&&P.length>2?catmull(P):P; };
const hasBends=L=>!!(L.bends&&L.bends.some(b=>b.length));
function linePath(L){ if (L.path&&!hasBends(L)) return L.path; const out=[];
  for (let i=0;i<L.stops.length-1;i++) out.push(...segRender(L,i).slice(i?1:0)); return out; }
function ensureBends(L){ L.bends=Array.from({length:L.stops.length-1},(_,i)=>(L.bends&&L.bends[i])||[]); }
const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const b64d=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g,"+").replace(/_/g,"/")))));
function lineX(L){ const x={}; if (L.ext){ x.r=L.ext; x.sid=L.sid; } if (hasBends(L)) x.b=L.bends.map(b=>b.map(r5));
  if (L.stops.some(q=>q[3]&&q[3].length)) x.e=L.stops.map(q=>(q[3]||[]).map(r5));
  if (L.stops.some(q=>q[4]&&q[4].length)) x.p=L.stops.map(q=>(q[4]||[]).map(pl=>pl.map(r5)));
  if (L.angled) x.a=1; return Object.keys(x).length?b64e(x):""; }
const encLine=L=>{ const x=lineX(L); return [L.name,L.color,L.stops.map(([x,y,n])=>`${x.toFixed(5)},${y.toFixed(5)},${n}`).join(";"),L.hidden?"h":""].concat(L.preset||x?[L.preset||""]:[]).concat(x?[x]:[]).join("~"); };
function parseLine(s){ const [name,color,stops,h,pre,xs]=s.split("~"); if (!stops||!/^#[0-9a-f]{6}$/i.test(color)) return null;
  const S=stops.split(";").map(t=>{ const [x,y,...n]=t.split(","); return [+x,+y,n.join(" ")||"Station"]; }).filter(([x,y])=>Number.isFinite(x)&&Number.isFinite(y));
  if (S.length<2) return null;
  const L={name:name||"New line",color,stops:S,...(h==="h"?{hidden:true}:{}),...(pre==="ibx"?{preset:"ibx",path:IBX.path}:{})};
  if (xs) try{ const x=b64d(xs), ok=a=>Array.isArray(a)&&a.length===S.length, pt=q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite);
    if (typeof x.r==="string"&&x.r){ L.ext=x.r.slice(0,8); L.sid=String(x.sid||""); }
    if (Array.isArray(x.b)&&x.b.length===S.length-1) L.bends=x.b.map(b=>Array.isArray(b)?b.filter(pt):[]);
    if (ok(x.e)) x.e.forEach((a,i)=>{ const v=(Array.isArray(a)?a:[]).filter(pt); if (v.length) S[i][3]=v; });
    if (ok(x.p)) x.p.forEach((a,i)=>{ const v=(Array.isArray(a)?a:[]).filter(q=>Array.isArray(q)&&q.length===2&&q.every(pt)); if (v.length) S[i][4]=v; });
    if (x.a) L.angled=true; }catch(_){}
  return L; }
function drawPLines(cursor){
  if (!map||!map.getSource("plines")) return; const f=[];
  st.lines.forEach((L,li)=>{ if (L.hidden) return; f.push({type:"Feature",properties:{c:L.color,draft:false},geometry:{type:"LineString",coordinates:linePath(L)}});
    L.stops.forEach((s,si)=>{ (s[4]||[]).forEach(q=>f.push({type:"Feature",properties:{c:L.color,t:"plat",draft:false},geometry:{type:"LineString",coordinates:q}}));
      (s[3]||[]).forEach(q=>f.push({type:"Feature",properties:{c:L.color,t:"ent",draft:false},geometry:{type:"Point",coordinates:q}}));
      if (si>=plAnchor(L)) f.push({type:"Feature",properties:{c:L.color,n:s[2],id:`p${li}.${si}`,draft:false},geometry:{type:"Point",coordinates:[s[0],s[1]]}}); }); });
  if (st.draft){ const c=st.draftExt?st.draftExt.color:PL_COLORS[st.lines.length%PL_COLORS.length], pts=st.draft.map(s=>[s[0],s[1]]).concat(cursor&&st.draft.length?[cursor]:[]);
    if (pts.length>1) f.push({type:"Feature",properties:{c,draft:true},geometry:{type:"LineString",coordinates:pts}});
    st.draft.forEach(s=>f.push({type:"Feature",properties:{c,n:s[2],draft:true},geometry:{type:"Point",coordinates:[s[0],s[1]]}})); }
  map.getSource("plines").setData({type:"FeatureCollection",features:f}); renderPLines(); if (st.ple) drawPLEdit(); }
function addLine(L){ st.lines.push(L); drawPLines(); writeHash(); const b=L.stops.reduce((q,[x,y])=>[Math.min(q[0],x),Math.min(q[1],y),Math.max(q[2],x),Math.max(q[3],y)],[180,90,-180,-90]);
  map.fitBounds([[b[0],b[1]],[b[2],b[3]]],{padding:80,duration:600,maxZoom:15}); }
function finishPLine(){ const d=st.draft||[], X=st.draftExt; if (d.length<2){ toast(X?"Add at least one new station.":"A line needs at least two stations."); return; }
  const nx=X?st.lines.filter(L=>L.ext===X.r).length:0;
  const L=X?{name:`${X.r} extension${nx?" "+(nx+1):""}`,color:X.color,stops:d,ext:X.r,sid:X.sid}:{name:`New line ${st.lines.length+1}`,color:PL_COLORS[st.lines.length%PL_COLORS.length],stops:d};
  st.draft=null; setMode("view"); addLine(L);
  toast(`${L.name} added with ${d.length-plAnchor(L)} ${X?"new ":""}stations. Click a station for walksheds. ✎ under Map layers bends the line and adds entrances and platforms.`); }
function pickExt(r){ const sid=st.draftPick, s=st.T&&st.T.byId.get(sid); st.draftPick=null; st.draftExt=r&&s?{r,sid,color:PL_LITE(MTA[r]||"#808183")}:null;
  if (st.draftExt&&st.draft&&st.draft.length) st.draft[0]=[+s.lng.toFixed(6),+s.lat.toFixed(6),s.name.replace(/[~;,]/g," ")]; setMode("pline"); drawPLines(); }
function extChoice(){ const s=st.draftPick&&st.T&&st.T.byId.get(st.draftPick); if (!s) return "";
  return ` <span class="cliphint">Starts at <b>${esc(s.name)}</b>. Continue an existing line? ${s.routes.map(r=>`<button class="extb" data-ext="${esc(r)}" title="Continue the ${esc(r)} from this station: the new part is dashed in a lighter ${esc(r)} color" aria-label="Continue the ${esc(r)}">${bullet(r)}</button>`).join("")} <button data-extno>No, a new line</button></span>`; }
const PLE_TOOLS=[["shape","Shape"],["station","＋ Station"],["ent","＋ Entrance"],["plat","＋ Platform"]];
const PLE_TIPS={shape:"Drag a station to move it. Drag the small dots on the line to bend it. Right-click a station, bend, entrance or platform end to remove it.",
  station:"Click on the line to insert a station, or past either end to extend the line.",ent:"Click to place an entrance. It belongs to the nearest station on this line.",plat:"Click both ends of a platform. It belongs to the nearest station."};
function plEditBar(){ const E=st.ple, L=st.lines[E.li];
  return `<span>Editing <b>${esc(L.name)}</b>. ${PLE_TIPS[E.tool]}</span> ${PLE_TOOLS.map(([k,t])=>`<button data-plt="${k}" class="${E.tool===k?"on":""}">${t}</button>`).join("")}${L.path&&!hasBends(L)?"":`<button data-plcurve class="${L.angled?"":"on"}" title="Draw bends as smooth curves instead of corners">Curved</button>`}<button data-pldone>Done</button>`; }
function plEdit(li){ const L=st.lines[li]; if (!L) return; if (popup) popup.remove(); delete L.hidden;
  st.ple={li,tool:"shape",p0:null,hist:[]}; setMode("pledit"); drawPLines(); }
const ptF=(c,props)=>({type:"Feature",properties:props,geometry:{type:"Point",coordinates:c}});
function drawPLEdit(cur){ if (!map||!map.getSource("pledit")) return; const E=st.ple, f=[];
  if (E&&st.lines[E.li]){ const L=st.lines[E.li], c=L.color, a=plAnchor(L);
    L.stops.forEach((s,i)=>{ (s[3]||[]).forEach((q,j)=>f.push(ptF(q,{k:"e",i,j,c}))); (s[4]||[]).forEach((pl,j)=>pl.forEach((q,z)=>f.push(ptF(q,{k:"pe",i,j,z,c})))); });
    if (!(L.path&&!hasBends(L))) for (let i=0;i<L.stops.length-1;i++){ const P=segPts(L,i), cv=P.length>2&&!L.angled, R=cv?catmull(P):P;
      ((L.bends&&L.bends[i])||[]).forEach((b,j)=>f.push(ptF(b,{k:"b",i,j,c})));
      for (let j=0;j<P.length-1;j++) f.push(ptF(cv?R[j*10+5]:[(P[j][0]+P[j+1][0])/2,(P[j][1]+P[j+1][1])/2],{k:"m",i,j,c})); }
    L.stops.forEach((s,i)=>{ if (i>=a) f.push(ptF([s[0],s[1]],{k:"s",i,c})); });
    if (E.p0&&cur) f.push({type:"Feature",properties:{c},geometry:{type:"LineString",coordinates:[E.p0,cur]}}); }
  map.getSource("pledit").setData({type:"FeatureCollection",features:f}); }
function pleHit(pt){ if (!map.getLayer("ple-pt")) return null; const f=map.queryRenderedFeatures([[pt.x-7,pt.y-7],[pt.x+7,pt.y+7]],{layers:["ple-pt"]}).map(x=>x.properties);
  return f.find(x=>x.k!=="m")||f[0]||null; }
function plSave(){ const E=st.ple; E.hist.push(JSON.stringify(st.lines[E.li])); if (E.hist.length>60) E.hist.shift(); }
function plRefresh(){ drawPLines(); writeHash(); }
function plUndo(){ const E=st.ple; if (!E.hist.length) return toast("Nothing to undo"); st.lines[E.li]=JSON.parse(E.hist.pop()); E.p0=null; plRefresh(); setMode("pledit"); }
function pleSet(h,c){ const L=st.lines[st.ple.li];
  if (h.k==="s"){ L.stops[h.i][0]=c[0]; L.stops[h.i][1]=c[1]; }
  else if (h.k==="b") L.bends[h.i][h.j]=c;
  else if (h.k==="e") L.stops[h.i][3][h.j]=c;
  else if (h.k==="pe") L.stops[h.i][4][h.j][h.z]=c; }
function pleRemove(h){ const E=st.ple, L=st.lines[E.li], a=plAnchor(L); if (h.k==="m") return; plSave();
  if (h.k==="b") L.bends[h.i].splice(h.j,1);
  else if (h.k==="e") L.stops[h.i][3].splice(h.j,1);
  else if (h.k==="pe") L.stops[h.i][4].splice(h.j,1);
  else if (h.k==="s"){ if (L.stops.length-a<2||L.stops.length<3){ E.hist.pop(); return toast(a?"An extension needs at least one new station.":"A line needs at least two stations."); }
    ensureBends(L); const i=h.i, B=L.bends; if (i===0) B.splice(0,1); else if (i===L.stops.length-1) B.splice(i-1,1); else B.splice(i-1,2,[...B[i-1],...B[i]]); L.stops.splice(i,1); }
  plRefresh(); }
function pxSegDist(p,a,b){ const dx=b.x-a.x, dy=b.y-a.y, l=dx*dx+dy*dy, t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l)):0; return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy); }
function pleClick(e,p){ const E=st.ple, L=st.lines[E.li], a=plAnchor(L); if (E.justDragged){ E.justDragged=false; return; }
  const h=pleHit(e.point); if (h&&h.k!=="m") return;
  const c=[+p[0].toFixed(6),+p[1].toFixed(6)], near=q=>{ let bi=a, bd=Infinity; L.stops.forEach((s,i)=>{ if (i<a) return; const d=distM([s[0],s[1]],q); if (d<bd){ bd=d; bi=i; } }); return bi; };
  if (E.tool==="ent"){ plSave(); const s=L.stops[near(c)]; (s[3]=s[3]||[]).push(c); return plRefresh(); }
  if (E.tool==="plat"){ if (!E.p0){ E.p0=c; return drawPLEdit(c); } plSave(); const s=L.stops[near([(E.p0[0]+c[0])/2,(E.p0[1]+c[1])/2])]; (s[4]=s[4]||[]).push([E.p0,c]); E.p0=null; return plRefresh(); }
  if (E.tool!=="station") return;
  plSave(); ensureBends(L); const sn=snap(e.point), q=sn?[+sn.c[0].toFixed(6),+sn.c[1].toFixed(6)]:c, ns=[q[0],q[1],sn?sn.label.replace(/^an entrance to /,"").replace(/[~;,]/g," "):`Station ${Math.max(L.stops.length-a,...L.stops.map(q=>+((/^Station (\d+)$/.exec(q[2])||[])[1]||0)))+1}`];
  let best=null; for (let i=a?0:0;i<L.stops.length-1;i++){ const R=segRender(L,i).map(x=>map.project(x)); for (let k=0;k<R.length-1;k++){ const d=pxSegDist(e.point,R[k],R[k+1]); if (!best||d<best.d) best={d,i,k}; } }
  if (best&&best.d<14){ const {i,k}=best, P=segPts(L,i), sp=P.length>2&&!L.angled?Math.floor(k/10):k, B=L.bends[i]; L.stops.splice(i+1,0,ns); L.bends.splice(i,1,B.slice(0,sp),B.slice(sp)); }
  else { const f=map.project([L.stops[a][0],L.stops[a][1]]), l=map.project([L.stops[L.stops.length-1][0],L.stops[L.stops.length-1][1]]);
    if (!a&&Math.hypot(f.x-e.point.x,f.y-e.point.y)<Math.hypot(l.x-e.point.x,l.y-e.point.y)){ L.stops.unshift(ns); L.bends.unshift([]); } else { L.stops.push(ns); L.bends.push([]); } }
  plRefresh(); }
const PLE_TIP={s:"Drag to move this station. Right-click removes it.",b:"Drag to move this bend. Double-click or right-click removes it.",m:"Drag to bend the line here.",e:"Drag to move this entrance. Right-click removes it.",pe:"Drag to move this platform end. Right-click removes the platform."};
function pleMove(e,p){ const E=st.ple; if (!E) return;
  if (E.drag){ const h=E.drag.h, c=[+p[0].toFixed(6),+p[1].toFixed(6)], L=st.lines[E.li];
    if (h.k==="m"){ ensureBends(L); L.bends[h.i].splice(h.j,0,c); E.drag.h={k:"b",i:h.i,j:h.j}; } else pleSet(h,c);
    E.drag.moved=true; $("#maptip").hidden=true; return drawPLines(); }
  const h=pleHit(e.point), dr=h&&(h.k!=="m"||E.tool==="shape");
  map.getCanvas().style.cursor=dr?"move":E.tool==="shape"?"":"crosshair";
  if (E.tool==="plat"&&E.p0) drawPLEdit(p);
  const t=dr?PLE_TIP[h.k]:E.tool==="station"?"Click on the line to insert a station, or past an end to extend it":E.tool==="ent"?"Click to place an entrance":E.tool==="plat"?(E.p0?"Click the other end of the platform":"Click one end of the platform"):"";
  if (t) tipAt(e.point,esc(t)); else $("#maptip").hidden=true; }
function removeLine(li){ const L=st.lines[li]; st.lines.splice(li,1); if (popup) popup.remove(); drawPLines(); writeHash();
  toast(`${L.name} removed.`,"Undo",()=>{ st.lines.splice(li,0,L); drawPLines(); writeHash(); }); }
function renderPLines(){ const el=$("#plines"); if (!el) return;
  el.innerHTML=st.lines.map((L,li)=>`<div class="plrow" data-li="${li}"><input type="checkbox" data-plshow${L.hidden?"":" checked"} aria-label="Show ${esc(L.name)}"><label class="plc" style="background:${L.color}" title="Line color"><input type="color" data-plcolor value="${L.color}" aria-label="Line color"></label><input class="pln" data-plname value="${esc(L.name)}" aria-label="Line name"><small title="${L.stops.length-plAnchor(L)} ${L.ext?"new ":""}stations">${L.stops.length-plAnchor(L)}</small><button data-pledit="${li}" title="Edit: move stations, bend the line, add entrances and platforms" aria-label="Edit line">✎</button><button data-plzoom title="Zoom to this line" aria-label="Zoom to line">⌖</button><button data-pldel title="Remove this line" aria-label="Remove line">✕</button></div>`).join("")+
    `<div class="plbtns"><button class="mini${st.mode==="pline"?" on":""}" data-plnew>＋ New line</button>${st.lines.some(L=>L.name===IBX.name)?"":`<button class="mini" data-plibx title="${esc(IBX.note)}">Add Interborough Express</button>`}</div>`; }
function wirePLines(){ const el=$("#plines"); if (!el) return;
  el.addEventListener("click",e=>{ const b=e.target.closest("button"); if (!b) return; const r=b.closest("[data-li]"), li=r?+r.dataset.li:null;
    if (b.matches("[data-plnew]")){ if (st.mode==="pline") return finishPLine(); st.draftExt=null; st.draftPick=null; setMode("pline"); renderPLines(); }
    else if (b.matches("[data-plibx]")){ addLine({...IBX,stops:IBX.stops.map(s=>[...s])}); toast("Interborough Express added along the existing freight tracks.",null,null); }
    else if (b.matches("[data-plzoom]")){ const L=st.lines[li]; const bx=L.stops.reduce((q,[x,y])=>[Math.min(q[0],x),Math.min(q[1],y),Math.max(q[2],x),Math.max(q[3],y)],[180,90,-180,-90]); map.fitBounds([[bx[0],bx[1]],[bx[2],bx[3]]],{padding:80,duration:600,maxZoom:15}); }
    else if (b.matches("[data-pldel]")){ if (st.ple&&st.ple.li===li) setMode("view"); removeLine(li); } });
  document.addEventListener("click",e=>{ const x=e.target.closest("[data-ext]"); if (x) return pickExt(x.dataset.ext); if (e.target.closest("[data-extno]")) return pickExt(null);
    const pe=e.target.closest("[data-pledit]"); if (pe) plEdit(+pe.dataset.pledit); });
  el.addEventListener("change",e=>{ const r=e.target.closest("[data-li]"); if (!r) return; const L=st.lines[+r.dataset.li];
    if (e.target.matches("[data-plshow]")) L.hidden=!e.target.checked||undefined;
    else if (e.target.matches("[data-plcolor]")) L.color=e.target.value;
    else if (e.target.matches("[data-plname]")) L.name=e.target.value.replace(/[~;,]/g," ").trim()||"New line";
    if (!L.hidden) delete L.hidden; drawPLines(); writeHash(); }); }
function plStopPopup(id){ const q=pStop(id); if (!q) return; const L=q.line, a=plAnchor(L), ne=(L.stops[q.si][3]||[]).length;
  openPopup([q.lng,q.lat],`<div class="stpop"><h3>${esc(q.name)} <span class="pp" style="background:${L.color}">${esc(L.name)}</span></h3>
    <div class="stmeta">Proposed station ${q.si+1-a} of ${L.stops.length-a}${L.ext?` on an extension of the ${esc(L.ext)}`:""}. ${ne?`${ne} proposed entrance${ne>1?"s":""}.`:"Measured from the station point."} <button class="link" data-pledit="${q.li}">Edit line</button></div>
    ${walkBox({ent:ne>0,fromRow:ne?undefined:false,go:`<button class="wgo" data-wgo="${id}">Select around this station</button>`}).replace('</div>\n    <p class="phint">',`<div class="wrow wlines"><span class="wl">Every station on</span><div class="wlb"><button class="wline" data-wline="#${q.li}" title="Select the same distance around every station on this line">${esc(L.name)}</button></div></div><div class="wrow wlines"><span class="wl">Newly served</span><div class="wlb"><button class="wline" data-wline="#${q.li}" data-wnew title="Every station on this line, minus lots already within the same distance of an existing subway entrance">Not near the subway now</button></div></div></div>\n    <p class="phint">`)}</div>`); }
function plineSel(li, m, onlyNew){
  const L=st.lines[li]; if (!L) return null;
  const S=L.stops.slice(plAnchor(L)), parts=S.map(s=>({type:"radius",c:[s[0],s[1]],m,label:`Within ${miles(m)} of ${s[2]} (proposed)`,clip:st.clip}));
  const g={type:"group",parts,name:`${miles(m)} around ${L.name} (${S.length} proposed stations)`};
  if (!onlyNew) return g; if (!st.T) return null;
  const reach=2*m+700, near=st.T.stations.filter(s=>L.stops.some(([x,y])=>((s.lng-x)*mlng(y))**2+((s.lat-y)*MLAT)**2<reach*reach));
  g.minus=near.map(s=>({type:"walk",sid:s.id,m,clip:st.clip})); g.name=`Newly served by ${L.name}: ${miles(m)}`; if (!g.minus.length) delete g.minus; return g; }
const WALK_PRESETS=[[402.336,"¼ mi"],[804.672,"½ mi"],[1609.344,"1 mi"]];
function walkBox(o){
  const W=st.walk, from=o.ent?W.from:"pt", pre=WALK_PRESETS.some(([m])=>Math.abs(m-W.m)<1), seg=(k,items)=>`<div class="seg wseg" data-wset="${k}">${items}</div>`;
  const fromRow=o.fromRow===false?"":`<div class="wrow"><span class="wl">Measure from</span>${seg("from",`<button data-v="pt" class="${from==="pt"?"on":""}">Station center</button><button data-v="ent" class="${from==="ent"?"on":""}"${o.ent?"":` disabled title="No entrance data for this station"`}>Entrances</button>`)}</div>`;
  const lines=o.bus&&o.bus.length?`<div class="wrow wlines"><span class="wl">Every stop on</span><div class="wlb">${o.bus.map(i=>{ const r=st.B.routes[i]; return `<button class="wline" data-wbusline="${i}" title="Select the same distance around every stop on the ${esc(r.n)}" aria-label="Every stop on the ${esc(r.n)}">${busPill(r)}</button>`; }).join("")}</div></div>`:(o.routes||[]).length?`<div class="wrow wlines"><span class="wl">Every station on</span><div class="wlb">${o.routes.map(r=>`<button class="wline" data-wline="${esc(r)}"${o.net?` data-net="${esc(o.net)}"`:""} title="Select the same distance around every station on the ${esc(r)} line" aria-label="Every station on the ${esc(r)} line">${o.net?esc(r.replace(/ Branch$/,"")):bullet(r)}</button>`).join("")}</div></div>`:"";
  return `<div class="wbox" data-from="${from}" data-m="${W.m}">${fromRow}
    <div class="wrow"><span class="wl">Distance</span><div class="wdist">${seg("m",WALK_PRESETS.map(([m,t])=>`<button data-v="${m}" class="${pre&&Math.abs(m-W.m)<1?"on":""}">${t}</button>`).join(""))}<label class="wcust${pre?"":" on"}">or <input type="number" min="0.05" max="3" step="0.05" inputmode="decimal" value="${pre?"":+(W.m/1609.344).toFixed(2)}" placeholder="0.75" aria-label="Distance in miles"> mi</label></div></div>
    <div class="wrow wgo-row">${o.go}</div>${lines}</div>
    <p class="phint">${st.addMode?"Add is on: these are added to your selections.":touchUI()?"Use the Tap menu next to ＋ Add to merge.":`Shift-click adds a selection; ${MOD}-click merges.`}</p>`;
}
const walkFrom=b=>{ const x=b.closest(".wbox"); return {from:x.dataset.from, m:+x.dataset.m}; };
const ENT_NAMES={"Stair":["staircase","staircases"],"Station House":["station house","station houses"],"Elevator":["elevator","elevators"],"Escalator":["escalator","escalators"],
  "Easement - Street":["entrance through a building","entrances through buildings"],"Easement - Passage":["passageway through a building","passageways through buildings"],
  "Stair/Escalator":["staircase with escalator","staircases with escalators"],"Ramp":["ramp","ramps"],"Underpass":["underpass","underpasses"],"Walkway":["walkway","walkways"],
  "Overpass":["overpass","overpasses"],"Stair/Ramp":["staircase with ramp","staircases with ramps"],"Stair/Ramp/Walkway":["staircase with ramp and walkway","staircases with ramps and walkways"]};
const entName=(t,n=1)=>{ const x=ENT_NAMES[t], lo=String(t||"entrance").toLowerCase(); return x?x[n===1?0:1]:n===1?lo:lo+"s"; };
const entTitle=t=>{ const x=entName(t); return x[0].toUpperCase()+x.slice(1); };
function stationPopup(k, lngLat){
  const s=st.T.stations[k], ne=st.T.entrances.filter(e=>e.sid===s.id);
  const kinds={}; ne.forEach(e=>kinds[e.type]=(kinds[e.type]||0)+1);
  const html=`<div class="stpop"><h3>${esc(s.name)} ${s.routes.map(bullet).join("")}</h3>
    <div class="stmeta">${esc(s.structure||"Subway")}, ${s.ada===1?"fully accessible":s.ada===2?"partially accessible":"not accessible"}</div><div class="stmeta">${ne.length?`${ne.length} entrance${ne.length>1?"s":""} (${Object.entries(kinds).map(([t,c])=>`${c} ${esc(entName(t,c))}`).join(", ")})`:"no entrance data"}</div>
    ${walkBox({ent:ne.length>0,routes:s.routes,go:`<button class="wgo" data-wgo="${esc(s.id)}">Select around this station</button>`})}</div>`;
  openPopup(lngLat||[s.lng,s.lat], html);
}
const LR={HBLR:["Hudson-Bergen Light Rail","#1C8FC7"],NLR:["Newark Light Rail","#8C4FA3"],LIRR:["LIRR","#0F61A9"],MNR:["Metro-North","#0F7B5F"]};
const isRail=s=>s.net==="LIRR"||s.net==="MNR";
const netLabel=s=>s.net==="PATH"?"PATH":LR[s.net]?LR[s.net][0]:s.net;
const netPills=s=>s.net==="PATH"?pathPills(s.routes):isRail(s)?`<span class="pp" style="background:${LR[s.net][1]}">${LR[s.net][0]}</span>`+(s.routes||[]).map(r=>`<span class="pp lite" style="border-color:${(s.colors||{})[r]||"#4F5B66"};color:${(s.colors||{})[r]||"#4F5B66"}">${esc(r.replace(/ Branch$/,""))}</span>`).join(""):`<span class="pp" style="background:${LR[s.net]?LR[s.net][1]:"#1C8FC7"}">${esc(netLabel(s))}</span>`;
const pathPills=rs=>(rs||[]).map(r=>`<span class="pp" style="background:${st.T.pathColor[r]||"#0079C1"}">${esc(r)}</span>`).join("");
function otherPopup(k){
  const s=st.T.other[k], ne=st.T.entrances.filter(e=>e.sid==="o"+k).length;
  openPopup([s.lng,s.lat],`<div class="stpop"><h3>${esc(s.name)}</h3><div class="pps">${netPills(s)}</div>
    <div class="stmeta">${ne?`${ne} entrance${ne>1?"s":""} (OpenStreetMap)`:`No entrance data for ${esc(netLabel(s))} yet`}</div>
    ${walkBox({ent:ne>0,routes:isRail(s)?s.routes:[],net:s.net,go:`<button class="wgo" data-wgo="o${k}">Select around this station</button>`})}</div>`);
}
function entrancePopup(k, lngLat){
  const e=st.T.entrances[k], s=st.T.byId.get(e.sid);
  openPopup(lngLat||[e.lng,e.lat], `<div class="stpop"><h3>${esc(entTitle(e.type))} to ${esc(s?s.name:"")} ${(s?s.routes:[]).map(bullet).join("")}</h3>
    <div class="stmeta">${e.entry&&e.exit?"Entry and exit":e.entry?"Entry only":"Exit only"}</div>
    ${walkBox({ent:true,fromRow:false,go:`<button class="wgo" data-went="${k}">From this entrance</button><button class="wgo sec" data-wgo="${esc(e.sid)}" data-wfrom="ent">From all its entrances</button>`})}</div>`);
}
function stationSel(sid, m, from){
  if (sid[0]==="p"){ const q=pStop(sid); if (!q) return null; const E=q.line.stops[q.si][3]||[], lb=`Within ${miles(m)} of an entrance to ${q.name} (proposed, ${q.line.name})`;
    if (from==="ent"&&E.length) return E.length===1?{type:"radius",c:[E[0][0],E[0][1]],m,label:lb,clip:st.clip}:{type:"group",parts:E.map(c=>({type:"radius",c:[c[0],c[1]],m,label:lb,clip:st.clip})),name:`${miles(m)} around the entrances to ${q.name} (proposed)`};
    return {type:"radius",c:[q.lng,q.lat],m,label:`Within ${miles(m)} of ${q.name} (proposed, ${q.line.name})`,clip:st.clip}; }
  const x=st.T.byId.get(sid); if (!x) return null;
  if (from==="ent") return {type:"walk",sid,m,clip:st.clip};
  const nm=sid[0]==="o"?x.name:`${x.name} station`;
  return {type:"radius",c:[x.lng,x.lat],m,label:`Within ${miles(m)} of ${nm}`,clip:st.clip};
}
function lineSel(r, net, m, from){
  const [[x0,y0],[x1,y1]]=st.P.bbox, pad=0.012, inb=s=>s.lng>x0-pad&&s.lng<x1+pad&&s.lat>y0-pad&&s.lat<y1+pad;
  const ids=net?st.T.other.map((s,k)=>[s,k]).filter(([s])=>s.net===net&&(s.routes||[]).includes(r)&&inb(s)).map(([,k])=>"o"+k)
    :st.T.stations.filter(s=>s.routes.includes(r)&&inb(s)).map(s=>s.id);
  const parts=[...new Set(ids)].map(sid=>stationSel(sid,m,from)).filter(Boolean);
  return parts.length?{type:"group",parts}:null;
}
let drawPts=[], radiusC=null, hov=null, rafQ=false, lastEv=null, popup=null;
const clipSelect=(v,mixed)=>`<select data-clip title="${esc(mixed?"":CLIP_DESC[v])}">${mixed?`<option value="" selected>Mixed</option>`:""}${Object.entries(CLIP_NAME).map(([k,t])=>`<option value="${k}" title="${esc(CLIP_DESC[k])}"${k===v&&!mixed?" selected":""}>${t}</option>`).join("")}</select>`;
const MAC=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent), MOD=MAC?"⌘":"Ctrl", ALT=MAC?"Option":"Alt";
const HINTS={
  lot:"Click a lot to open its record.",
  block:"Click a tax block to select it.",
  poly:"Click to add corners. Click the first corner or press Enter to finish. Esc cancels.",
  pline:"New line: click each station in order (clicks snap to existing stations). Double-click or Enter to finish, Backspace removes the last station, Esc cancels.",
  measure:"Click or tap to add points, then Done (or double-click / Enter).",
  radius:"Click the center, move out, then click again. Clicks snap to entrances and stations; with a fixed radius and Add on, click station after station. Radius:"};
const TAP_TEXT={merge:"Taps merge into the current selection.",out:"Taps leave a lot out of the selection."};
const touchUI=()=>matchMedia("(hover:none)").matches;
function keysHint(m){ if (!["lot","block","area","tract","geo","poly","radius"].includes(m)||touchUI()) return "";
  const k=[["Shift","add selection"],[MOD,"merge"],...(m==="poly"||m==="radius"?[]:[[ALT,"leave a lot out"]])];
  return `<span class="keys">${m==="poly"?"While finishing: ":""}${k.map(([a,b])=>`<kbd>${a}</kbd> ${b}`).join(" · ")}</span>`; }
const meas={kind:"line",pts:[],done:false};
const geoDist=(a,b)=>{ const m=(a[1]+b[1])/2; return Math.hypot((a[0]-b[0])*eLng(m),(a[1]-b[1])*eLat(m)); };
const fmtLen=m=>{ const ft=m*3.28084; return ft<2640?`${fmt(ft)} ft`:`${(ft/5280).toFixed(2)} mi (${fmt(ft)} ft)`; };
function measText(cursor){
  const pts=cursor&&!meas.done?[...meas.pts,cursor]:meas.pts;
  if (meas.kind==="line"){ if (pts.length<2) return "Click a starting point"; let d=0; for (let k=1;k<pts.length;k++) d+=geoDist(pts[k-1],pts[k]); return fmtLen(d); }
  if (pts.length<3) return "Click at least three corners";
  const kx=eLng(pts[0][1]), ky=eLat(pts[0][1]), r=pts.map(p=>[(p[0]-pts[0][0])*kx,(p[1]-pts[0][1])*ky]), sf=ringArea(r)*10.7639;
  let per=0; for (let k=0;k<pts.length;k++) per+=geoDist(pts[k],pts[(k+1)%pts.length]);
  return `${fmt(sf)} sq ft · ${(sf/43560).toFixed(2)} acres · perimeter ${fmtLen(per)}`;
}
function measFC(cursor){ const pts=cursor&&!meas.done?[...meas.pts,cursor]:meas.pts, f=[];
  if (meas.kind==="area"&&pts.length>2) f.push({type:"Feature",properties:{},geometry:{type:"Polygon",coordinates:[[...pts,pts[0]]]}});
  if (pts.length>1) f.push({type:"Feature",properties:{},geometry:{type:"LineString",coordinates:meas.kind==="area"&&pts.length>2?[...pts,pts[0]]:pts}});
  pts.forEach(p=>f.push({type:"Feature",properties:{},geometry:{type:"Point",coordinates:p}}));
  if (pts.length>1) f.push({type:"Feature",properties:{t:measText(cursor).replace(/ · perimeter.*/,"")},geometry:{type:"Point",coordinates:pts[pts.length-1]}});
  return {type:"FeatureCollection",features:f}; }
function drawMeas(cursor){ if (map.getSource("measure")) map.getSource("measure").setData(measFC(cursor)); const o=$("#measOut"); if (o) o.textContent=measText(cursor); }
function setMode(m){
  if (m==="measure"&&st.mode!=="measure"&&!meas.done){ meas.pts=[]; if (map&&map.getSource("measure")) map.getSource("measure").setData(EMPTY); }
  st.mode=m; drawPts=[]; radiusC=null; if (map.getSource("draw")) map.getSource("draw").setData(EMPTY);
  $$("#tools button[data-mode],#measBtn").forEach(b=>b.classList.toggle("on",b.dataset.mode===m));
  $("#geoBtn").textContent=m==="geo"?`${GEO_KINDS[st.geoKind][0]} ▾`:"More areas ▾"; applyGeo();
  const h=$("#hint"), kh=keysHint(m), th=st.tapMode&&m!=="view"&&m!=="measure"?`<span class="cliphint">${TAP_TEXT[st.tapMode]}</span>`:""; h.hidden=!HINTS[m]&&!kh&&!th;
  const tb=$("#tools"); h.style.top=matchMedia("(max-width:820px)").matches?(tb.offsetTop+tb.offsetHeight+6)+"px":"";
  h.innerHTML=(HINTS[m]?`<span>${esc(HINTS[m])}</span>`+(m==="radius"?[["¼ mi",402.336],["½ mi",804.672],["1 mi",1609.344],["Free",0]].map(([t,v])=>` <button data-r="${v}" class="${st.radiusPreset==v?"on":""}">${t}</button>`).join(""):"")
    +(m==="measure"?` <button data-mk="line" class="${meas.kind==="line"?"on":""}">Distance</button><button data-mk="area" class="${meas.kind==="area"?"on":""}">Area</button><button data-mdone>Done</button><button data-mclear>Clear</button> <b id="measOut">${measText()}</b>`:"")
    +(m==="radius"||m==="poly"?` <span class="cliphint">Lot inclusion: <b>${CLIP_NAME[st.clip]}</b> (change with ▾)</span>`:"")
    +(st.addTo!=null&&st.sels[st.addTo]?` <span class="cliphint">Adding to <b>${esc(groupName(st.sels[st.addTo].sel))}</b>. <button data-doneadd>Done</button></span>`:""):"")+kh+th;
  if (m==="pline"&&st.draftExt){ const sp=h.querySelector("span"); if (sp) sp.textContent=`Continuing the ${st.draftExt.r} from ${st.T.byId.get(st.draftExt.sid).name}: click each new station in order (clicks snap to existing stations). Double-click or Enter to finish, Backspace removes the last station, Esc cancels.`; }
  if (m==="pline"&&st.draftPick) h.insertAdjacentHTML("beforeend",extChoice());
  if (m==="pledit"&&st.ple){ h.hidden=false; h.innerHTML=plEditBar(); }
  map.getCanvas().style.cursor=m==="poly"||m==="radius"||m==="measure"||m==="pline"||(m==="pledit"&&st.ple&&st.ple.tool!=="shape")?"crosshair":"";
  if (m==="poly"||m==="measure"||m==="pline"||m==="pledit") map.doubleClickZoom.disable(); else map.doubleClickZoom.enable();
  if (m!=="pline"){ st.draftExt=null; st.draftPick=null; if (st.draft){ st.draft=null; drawPLines(); } }
  if (m!=="pledit"&&st.ple){ st.ple=null; drawPLEdit(); }
  clearHover(); $("#maptip").hidden=true; applyMapOpts();
}

const srcLayer=src=>src==="lots"||src==="blocks"?src:undefined;
function setHover(src, id){
  if (hov && hov.src===src && hov.id===id) return;
  clearHover(); if (id==null||!map.getSource(src)) return;
  hov={src,id}; map.setFeatureState({source:src,sourceLayer:srcLayer(src),id},{hover:true}); }
function clearHover(){ if (hov && map.getSource(hov.src)) map.setFeatureState({source:hov.src,sourceLayer:srcLayer(hov.src),id:hov.id},{hover:false}); hov=null; }
function tipAt(pt,html){ const t=$("#maptip"); t.innerHTML=html; t.hidden=false; const W=$("#mapbox").clientWidth;
  t.style.left=Math.min(pt.x+14,W-t.offsetWidth-8)+"px"; t.style.top=(pt.y+14)+"px"; }
function drawFC(cursor){ const pts=cursor?[...drawPts,cursor]:drawPts, f=[];
  if (pts.length>2) f.push({type:"Feature",properties:{},geometry:{type:"Polygon",coordinates:[[...pts,pts[0]]]}});
  else if (pts.length>1) f.push({type:"Feature",properties:{},geometry:{type:"LineString",coordinates:pts}});
  drawPts.forEach(p=>f.push({type:"Feature",properties:{},geometry:{type:"Point",coordinates:p}})); return {type:"FeatureCollection",features:f}; }
const radiusFC=(c,m)=>({type:"FeatureCollection",features:[{type:"Feature",properties:{},geometry:{type:"Point",coordinates:c}},{type:"Feature",properties:{},geometry:{type:"Polygon",coordinates:[circle(c,m)]}}]});

const hasIdx=(a,v)=>{ let lo=0,hi=a.length-1; while (lo<=hi){ const m=(lo+hi)>>1; if (a[m]===v) return true; if (a[m]<v) lo=m+1; else hi=m-1; } return false; };
const markCache=new WeakMap();
const markIdx=(P,sel)=>{ const c=markCache.get(sel); if (c&&c.P===P) return c.a; const a=selIdx0(P,sel); if (!a.provisional) markCache.set(sel,{P,a}); return a; };
function selMark(i){ if (!st.sels.length||st.peek!=null) return ""; const P=st.P, b=Math.round(P.bbl[i]), hit=[]; let out=false;
  for (const e of st.sels){ if (exclOf(e.sel).has(b)){ out=true; continue; } if (hasIdx(markIdx(P,e.sel),i)) hit.push(e.color); }
  if (hit.length) return `<span class="lc-in">${hit.map(c=>`<i style="background:${c}"></i>`).join("")}${st.sels.length>1&&hit.length>1?`In ${hit.length} selections`:"In selection"}</span>`;
  return out?`<span class="lc-in lc-out">Left out</span>`:""; }
function lotCard(i){ const P=st.P, y=P.year[i], {boro,block,lot}=bblParts(P.bbl[i]), lu=P.lu[i];
  const maxTxt=P.far?fmt(P.mfar[i],2):"—";
  return `<div class="lc"><div class="lc-h"><b>${esc(addrOf(P,i)||(P.addr?"No address":"…"))}</b><span>${BORO[boro]||""} ${block}-${lot}${selMark(i)}</span></div>
    <div class="lc-t"><i style="background:${LU_COLORS[lu]}"></i>${esc(P.dict.lu[lu])}${zoneChips(P,i)}</div>
    <dl class="lc-g"><div><dt>Lot area</dt><dd>${fmt(P.area[i])} sq ft</dd></div><div><dt>Housing units</dt><dd>${fmt(P.units[i])}</dd></div>
      <div><dt>Year built</dt><dd>${y||"—"}</dd></div><div><dt>Built / max FAR</dt><dd>${fmt(P.bfar[i],2)} <span>/ ${maxTxt}</span></dd></div></dl>
    ${(()=>{ const q=dqIssues(P,i); return q.length?`<div class="lc-f lc-dq">Possible data issue: ${q.map(k=>DQ_NAMES[k].toLowerCase()).join("; ")}</div>`:""; })()}</div>`; }
function blockCard(j, hint){ const P=st.P, b=P.blocks[j];
  return `<div class="lc"><div class="lc-h"><b>${blockName(b.key)}</b><span>${fmt(P.blkCount[j])} lots</span></div>${hint?`<div class="lc-f">${hint}</div>`:""}</div>`; }
function openPopup(ll,html){ if (popup) popup.remove(); popup=new maplibregl.Popup({maxWidth:"290px"}).setLngLat(ll).setHTML(html).addTo(map);
  if (html.includes('class="wbox"')) requestAnimationFrame(()=>fitPopup(popup)); }
function fitPopup(p){ if (!p||!p.isOpen()) return; const r=p.getElement().getBoundingClientRect(), m=map.getContainer().getBoundingClientRect(), tb=$("#tools").getBoundingClientRect();
  const top=Math.max(m.top,tb.bottom)+6, bot=m.bottom-8, dx=r.left<m.left+6?r.left-m.left-6:r.right>m.right-6?r.right-m.right+6:0;
  const dy=r.height>bot-top?r.top-top:r.bottom>bot?r.bottom-bot:r.top<top?r.top-top:0;
  if (dx||dy) map.panBy([dx,dy],{duration:250}); }
function snap(pt){
  if (!st.T) return null; let best=null, bd=14*14;
  const test=(lng,lat,label,sid)=>{ const p=map.project([lng,lat]), d=(p.x-pt.x)**2+(p.y-pt.y)**2; if(d<bd){bd=d;best={c:[lng,lat],label,sid};} };
  if (st.map.sub.entrances && map.getZoom()>=14) st.T.entrances.forEach(e=>test(e.lng,e.lat,`an entrance to ${st.T.byId.get(e.sid).name}`,e.sid));
  if (st.map.sub.stations) st.T.stations.forEach(s=>test(s.lng,s.lat,s.name,s.id));
  if (st.map.sub.stations && st.map.sub.rail) st.T.other.forEach(s=>test(s.lng,s.lat,`${s.name} (${netLabel(s)})`));
  return best;
}
function wireMap(){
  map.on("mousemove",e=>{ lastEv=e; if(rafQ) return; rafQ=true; requestAnimationFrame(()=>{ rafQ=false; onMove(lastEv); }); });
  map.on("mouseout",()=>{ $("#maptip").hidden=true; clearHover(); });
  map.on("click",onClick);
  map.on("mousedown",e=>{ const E=st.ple; if (st.mode!=="pledit"||!E||e.originalEvent.button!==0) return; const h=pleHit(e.point); if (!h||(h.k==="m"&&E.tool!=="shape")) return;
    e.preventDefault(); map.dragPan.disable(); plSave(); E.drag={h,moved:false}; });
  map.on("mouseup",()=>{ const E=st.ple; if (!E||!E.drag) return; map.dragPan.enable(); if (E.drag.moved){ E.justDragged=true; setTimeout(()=>{ if (st.ple) st.ple.justDragged=false; },0); writeHash(); } else E.hist.pop(); E.drag=null; });
  map.on("contextmenu",e=>{ if (st.mode!=="pledit"||!st.ple) return; const h=pleHit(e.point); if (h&&h.k!=="m"){ e.preventDefault(); pleRemove(h); } });
  map.on("dblclick",e=>{ if(st.mode==="pline"){ e.preventDefault(); return finishPLine(); }
    if (st.mode==="pledit"){ e.preventDefault(); const h=pleHit(e.point); if (h&&h.k==="b") pleRemove(h); return; }
    if(st.mode==="poly"){ e.preventDefault(); finishPoly(clickHow(e.originalEvent)); }
    else if (st.mode==="measure"){ e.preventDefault(); while (meas.pts.length>1&&geoDist(meas.pts[meas.pts.length-1],meas.pts[meas.pts.length-2])<0.5) meas.pts.pop(); meas.done=true; drawMeas(); } });
}
function subAt(point){ const L=["sub-st","sub-ost","sub-ent"].filter(l=>map.getLayer(l)&&map.getLayoutProperty(l,"visibility")!=="none");
  return L.length?map.queryRenderedFeatures([[point.x-6,point.y-6],[point.x+6,point.y+6]],{layers:L}):[]; }

const railName=r=>String(r||"").replace(/\b([A-Z])([A-Z]+)\b/g,(m,a,b)=>/^(LIRR|MNR)$/.test(m)?m:a+b.toLowerCase());

function lineTip(point){
  if (!st.T || !map.getLayer("sub-line") || map.getLayoutProperty("sub-line","visibility")==="none") return "";
  const f=map.queryRenderedFeatures([[point.x-5,point.y-5],[point.x+5,point.y+5]],{layers:["sub-line"]}); if (!f.length) return "";
  const sub=new Set(), path=new Set(), rail=new Set(), lr=new Set();
  for (const x of f){ const p=x.properties, set=p.m==="subway"?sub:p.m==="path"?path:p.m==="lightrail"?lr:rail;
    if (p.m==="rail") set.add(railName(p.r)); else String(p.r||"").split(" ").filter(Boolean).forEach(r=>set.add(r)); }
  const bits=[];
  if (sub.size) bits.push([...sub].sort((a,b)=>ROUTE_ORDER.indexOf(a)-ROUTE_ORDER.indexOf(b)).map(bullet).join(""));
  if (path.size) bits.push([...path].map(r=>`<span class="pp" style="background:${st.T.pathColor[r]||"#0079C1"}">PATH ${esc(r)}</span>`).join(""));
  if (lr.size) bits.push([...lr].map(r=>`<span class="pp" style="background:${LR[r]?LR[r][1]:"#1C8FC7"}">${esc(LR[r]?LR[r][0]:r)}</span>`).join(""));
  if (rail.size) bits.push([...rail].map(r=>`<span class="pp rail">${esc(r)}</span>`).join(""));
  return `<div class="tipln">${bits.join(" ")}</div>`;
}
function onMove(e){
  const p=[e.lngLat.lng,e.lngLat.lat];
  if (st.mode==="measure"){ $("#maptip").hidden=true; if (meas.pts.length&&!meas.done) drawMeas(p); return; }
  if (st.mode==="pledit") return pleMove(e,p);
  if (st.mode==="pline"){ const sn=snap(e.point), n=(st.draft||[]).length-(st.draftExt?1:0); drawPLines(sn?sn.c:p);
    tipAt(e.point,`${sn?`Snap to <b>${esc(sn.label)}</b><br>`:""}Click to add ${st.draftExt?"new ":""}station ${n+1}${n>(st.draftExt?0:1)?"; double-click or Enter to finish":""}`); return; }
  { const pf=map.getLayer("pl-st")?map.queryRenderedFeatures([[e.point.x-6,e.point.y-6],[e.point.x+6,e.point.y+6]],{layers:["pl-st"]}):[];
    if (pf.length&&st.mode!=="poly"&&st.mode!=="radius"){ const q=pStop(pf[0].properties.id); map.getCanvas().style.cursor="pointer"; clearHover(); tipAt(e.point,`<b>${esc(q.name)}</b> <span class="pp" style="background:${q.line.color}">${esc(q.line.name)}</span><br>Proposed station. Click for walksheds`); return; } }
  if (st.mode==="poly"){ if(!drawPts.length) return; map.getSource("draw").setData(drawFC(p));
    if (drawPts.length>1){ const r=selIndices(st.P,{type:"poly",ring:[...drawPts,p,drawPts[0]],clip:st.clip},true); tipAt(e.point,`${r.provisional?"About ":""}${fmt(r.length)} lots ${CLIP_PHRASE[st.clip]}`); } return; }
  if (st.mode==="radius"){ const sn=radiusC?null:snap(e.point), c=radiusC||(st.radiusPreset?(sn?sn.c:p):null);
    if (!c){ if (sn) tipAt(e.point,`Snap to ${esc(sn.label)}`); else $("#maptip").hidden=true; return; }
    const m=radiusC?distM(radiusC,p):st.radiusPreset; map.getSource("draw").setData(radiusFC(c,m));
    const r=selIndices(st.P,{type:"radius",c,m,clip:st.clip},true);
    tipAt(e.point,`${miles(m)}, ${r.provisional?"about ":""}${fmt(r.length)} lots ${CLIP_PHRASE[st.clip]}${sn&&!radiusC?`<br>from ${esc(sn.label)}`:""}`); return; }
  const sf=subAt(e.point);
  if (sf.length){ const f=sf[0]; map.getCanvas().style.cursor="pointer"; clearHover();
    if (f.layer.id==="sub-st"){ const s=st.T.stations[f.properties.k]; tipAt(e.point,`<b>${esc(s.name)}</b> ${s.routes.map(bullet).join("")}<br>Click for walksheds`); }
    else if (f.layer.id==="sub-ost"){ const s=st.T.other[f.properties.k]; tipAt(e.point,`<b>${esc(s.name)}</b> <span class="tipln">${netPills(s)}</span>Click for a radius`); }
    else { const en=st.T.entrances[f.properties.k]; tipAt(e.point,`<b>${esc(entTitle(en.type))}</b><br>${esc(st.T.byId.get(en.sid).name)}`); }
    return; }
  const bs=busStopAt(e.point);
  if (bs.length){ const s=st.B.stops[bs[0].properties.k]; map.getCanvas().style.cursor="pointer"; clearHover(); if (popup&&popup.isOpen()&&busOpen===bs[0].properties.k){ $("#maptip").hidden=true; return; } tipAt(e.point,`<b>${esc(s[2])}</b><div class="tipbus">${s[3].slice(0,8).map(i=>busPill(st.B.routes[i])).join(" ")}${s[3].length>8?" …":""}</div>Click for a radius`); return; }
  const lt=lineTip(e.point)+busTip(e.point)+zoneTip(e.point), bare=()=>{ if (lt) tipAt(e.point,lt); else $("#maptip").hidden=true; };
  if (st.mode==="lot"||st.mode==="block"||st.mode==="view"){
    const low=map.getZoom()<lotZ();
    if (st.mode==="block"||low){
      const f=map.queryRenderedFeatures(e.point,{layers:["blocks-fill"]});
      if (!f.length){ clearHover(); map.getCanvas().style.cursor=""; return bare(); }
      const j=f[0].id; setHover("blocks",j); map.getCanvas().style.cursor="pointer";
      return tipAt(e.point,blockCard(j,st.mode==="block"?"":"Zoom in to see its lots; click to zoom to this block.")+lt); }
    const f=map.queryRenderedFeatures(e.point,{layers:["lots"]});
    if (!f.length){ clearHover(); map.getCanvas().style.cursor=""; return bare(); }
    const i=f[0].id; setHover("lots",i); map.getCanvas().style.cursor="pointer";
    return tipAt(e.point,lotCard(i)+lt); }
  const layer=st.mode==="tract"?"tract-fill":st.mode==="geo"?"geo-fill":"nta-fill", src=st.mode==="tract"?"tracts":st.mode==="geo"?"geos":"ntas";
  if (!map.getLayer(layer)||map.getLayoutProperty(layer,"visibility")==="none") return bare();
  const f=map.queryRenderedFeatures(e.point,{layers:[layer]}), id=f.length?f[0].id:null;
  setHover(src,id);
  map.getCanvas().style.cursor=id!=null?"pointer":"";
  if (id!=null) tipAt(e.point,`<div class="lc"><div class="lc-h"><b>${esc(f[0].properties.name)}</b><span>${KIND_NAME[st.P.areas[id]&&st.P.areas[id].kind]||""}</span></div></div>${lt}`); else bare();
}

function zoneTip(point){
  const L=["zd-hit","co-fill","sp-fill","ss-fill","lh-fill",...OVL.map(([k])=>k==="ed"?"o-ed":`o-${k}-fill`)].filter(l=>map.getLayer(l)&&map.getLayoutProperty(l,"visibility")!=="none"); if (!L.length) return "";
  const f=map.queryRenderedFeatures([[point.x-3,point.y-3],[point.x+3,point.y+3]],{layers:L}), seen=new Set(), bits=[], ON=Object.fromEntries(OVL.map(([k,t])=>[k,t]));
  for (const x of f){ const p=x.properties, id=x.layer.id, ok=(id.match(/^o-([a-z]+)/)||[])[1], t=ok?(ok==="mih"?`MIH <b>${esc(p.o||"")}</b>${p.n?` · ${esc(p.n)}`:""}`:ok==="tz"?`<b>${esc(p.t)}</b>`:ok==="ed"?`E-designation <b>${esc(p.e||"")}</b>${p.d?` · ${esc(p.d)}`:""}`:`${esc(ON[ok])}${p.n?` · <b>${esc(p.n)}</b>`:""}`):id==="zd-hit"?`Zoning district <b>${esc(p.z)}</b>`:id==="co-fill"?`Commercial overlay <b>${esc(p.o)}</b>`:
      id==="sp-fill"?`<b>${esc(p.n)}</b>`:id==="ss-fill"?`${esc([p.s,p.a2,p.o2].filter(Boolean).join(", ")||"Subdistrict")}`:`Limited height district <b>${esc(p.l)}</b>`;
    if (!seen.has(t)){ seen.add(t); bits.push(t); } }
  return bits.length?`<div class="tipzn">${bits.join("<br>")}</div>`:"";
}
const ZR_URL="https://zr.planning.nyc.gov/";
const OVL_ABOUT={mih:["Mandatory Inclusionary Housing area: new housing here must include permanently affordable homes.","appendix-f-mandatory-inclusionary-housing-areas-and-former-inclusionary-housing-designated-areas","ZR Appendix F"],
  ih:["Inclusionary Housing designated area: developments can earn extra floor area by providing affordable housing.","appendix-f-mandatory-inclusionary-housing-areas-and-former-inclusionary-housing-designated-areas","ZR Appendix F"],
  tz:["","appendix-i","ZR Appendix I"],
  fr:["FRESH: zoning and/or tax incentives for full-line grocery stores in underserved neighborhoods.","",""],
  ed:["An (E) designation from environmental review: hazardous materials, air quality or noise requirements. The Mayor's Office of Environmental Remediation must sign off before the Department of Buildings issues permits for new buildings or certain changes.","appendix-c-table-1-city-environmental-quality-review-ceqr-environmental-requirements-e-designations","ZR Appendix C"],
  ldg:["Lower Density Growth Management Area: stricter parking, yard and driveway rules for new development.","",""],
  cz:["Coastal Zone: projects that need city, state or federal approval are reviewed under the Waterfront Revitalization Program.","",""],
  wap:["Waterfront Access Plan: public access rules tailored to this stretch of shoreline.","article-vi/chapter-2/62-90","ZR 62-90"],
  uwa:["Upland waterfront area, one of DCP's waterfront zoning layers.","",""],
  apj:["Designated manufacturing area: self-storage facilities are restricted here.","appendix-j-designated-areas-within-manufacturing-districts","ZR Appendix J"]};
const TZ_ABOUT={"Inner Transit Zone":"No parking is required for new housing.","Outer Transit Zone":"Parking requirements for new housing are reduced.",
  "Beyond the Greater Transit Zone":"Standard parking requirements apply.","Manhattan Core and Long Island City Parking Areas":"Parking is capped rather than required.","Special 25-241 Parking Provisions":""};
function zdAbout(z){
  if (/^M\d.*\/R/.test(z)) return ["Mixed-use district: light industry and housing side by side.","article-xii","ZR Article XII"];
  if (/^R/.test(z)) return ["Residence district: housing and community facilities. Higher numbers allow more density; a letter suffix (A, B, D, X) means contextual height and setback rules.","article-ii","ZR Article II"];
  if (/^C/.test(z)) return ["Commercial district. C1 and C2 serve local shopping; C4 to C6 are regional and central business districts; C3, C7 and C8 cover waterfront recreation, amusement parks and auto-related uses.","article-iii","ZR Article III"];
  if (/^M/.test(z)) return ["Manufacturing district. M1 is light industry, M2 medium and M3 heavy.","article-iv","ZR Article IV"];
  if (/^PARK/.test(z)) return ["Park land, not zoned.","",""];
  return ["","",""];
}
function zoneItems(point){
  const L=["zd-hit","co-fill","sp-fill","ss-fill","lh-fill",...OVL.map(([k])=>k==="ed"?"o-ed":`o-${k}-fill`)].filter(l=>map.getLayer(l)&&map.getLayoutProperty(l,"visibility")!=="none"); if (!L.length) return [];
  const f=map.queryRenderedFeatures([[point.x-3,point.y-3],[point.x+3,point.y+3]],{layers:L}), seen=new Set(), out=[], ON=Object.fromEntries(OVL.map(([k,t,c])=>[k,[t,c]]));
  for (const x of f){ const p=x.properties, id=x.layer.id, k=(id.match(/^o-([a-z]+)/)||[])[1]; let it;
    if (id==="zd-hit"){ const [d,u,t]=zdAbout(p.z); it={k:"zd",kind:"Zoning district",title:p.z,color:({R:ZD_KEY[0][1],C:ZD_KEY[1][1],M:ZD_KEY[2][1],P:ZD_KEY[3][1]})[(p.z||"")[0]]||ZD_KEY[4][1],about:d,u,t}; }
    else if (id==="co-fill") it={k:"co",kind:"Commercial overlay",title:p.o,color:"#B3243A",about:"Local retail and services allowed within a residence district.",u:"article-iii",t:"ZR Article III"};
    else if (id==="sp-fill") it={k:"sp",kind:"Special purpose district",title:p.n,color:"#5A2F90",about:"Rules written for this area modify the underlying zoning.",u:"appendix-b-index-special-purpose-districts",t:"ZR Appendix B"};
    else if (id==="ss-fill") it={k:"ss",kind:"Special district subarea",title:[p.s,p.a2,p.o2].filter(Boolean).join(", ")||"Subdistrict",color:"#7650AE",about:"",u:"",t:""};
    else if (id==="lh-fill") it={k:"lh",kind:"Limited height district",title:p.l,color:"#A85508",about:"Caps building height.",u:"",t:""};
    else { const [a,u,t]=OVL_ABOUT[k], kv=[];
      if (k==="mih"){ if (p.o) kv.push(["Option",esc(p.o)]); if (p.s) kv.push(["Status",esc(p.s)]); if (p.a) kv.push(["Date adopted",esc(p.a)]); if (p.u) kv.push(["ULURP",esc(p.u)]); }
      if (k==="ih"){ if (p.s) kv.push(["Status",esc(p.s)]); if (p.a) kv.push(["Date adopted",esc(p.a)]); }
      if (k==="ed"){ if (p.d) kv.push(["Requirement",esc(p.d)]); if (p.c) kv.push(["CEQR",esc(p.c)]); if (p.u) kv.push(["ULURP",esc(p.u)]); }
      if (k==="apj"&&p.x) kv.push(["Subarea",esc(p.x)]);
      if ((k==="ldg"||k==="uwa"||k==="apj")&&p.b) kv.push(["Borough",esc({SI:"Staten Island",BX:"Bronx"}[p.b]||p.b)]);
      it={k,kind:ON[k][0],title:k==="tz"?p.t:k==="ed"?p.e:p.n||"",color:k==="tz"?TZ_COLORS[p.t]||"#CCCCCC":ON[k][1],about:k==="tz"?TZ_ABOUT[p.t]||"":a,u,t,kv}; }
    const key=it.kind+"|"+it.title; if (!seen.has(key)){ seen.add(key); out.push(it); } }
  const rank=["zd","co","sp","ss","lh","mih","ih","tz","ed","fr","ldg","cz","wap","uwa","apj"];
  return out.sort((a,b)=>rank.indexOf(a.k)-rank.indexOf(b.k));
}
function zoneRecord(z){
  const lot=z.bbl!=null?`<div class="lotlinks"><button data-zlot="${z.bbl}">Open this lot's record</button></div>`:"";
  const sum=z.items.length>1?`<div class="zsum">${z.items.map((it,k)=>`<button class="zchip" data-zjump="${k}"><i style="background:${it.color}"></i>${esc(it.title||it.kind)}</button>`).join("")}</div>`:"";
  return lot+sum+z.items.map((it,k)=>`<section class="zcard" id="zc${k}" style="border-left-color:${it.color}"><p class="zkind">${esc(it.kind)}</p><h3>${esc(it.title||it.kind)}</h3>${it.about?`<p class="zabout">${esc(it.about)}</p>`:""}${it.kv&&it.kv.length?`<div class="kv">${it.kv.map(([a,b])=>`<span>${a}</span><b>${b}</b>`).join("")}</div>`:""}${it.u?`<p class="zlink"><a href="${ZR_URL+it.u}" target="_blank" rel="noopener">${it.t} ↗</a></p>`:""}</section>`).join("")
    +`<p class="note">Source: NYC Department of City Planning${st.overlayFile?`, zoning layers ${st.overlayFile.date}`:""}.</p>`;
}
const P_blockLots=j=>Array.from(st.P.blkLots.subarray(st.P.blkStart[j],st.P.blkStart[j+1]));
function toggleIn(arr,v){ const s=new Set(arr); s.has(v)?s.delete(v):s.add(v); return [...s]; }
const clickHow=oe=>oe.altKey?"out":(oe.ctrlKey||oe.metaKey)?"merge":oe.shiftKey?"new":st.tapMode||null;
function applyHow(sel,how,fit){
  if (how==="merge"&&st.sels.length) return mergeInto(sel);
  return select(sel,fit,{map:true,add:how==="new"}); }
function mergeInto(sel){
  const k=curIndex(), cur=st.sels[k].sel, list=t=>t==="lots"?"bbls":t==="blocks"?"keys":null;
  if (cur.type===sel.type&&list(sel.type)){ const f=list(sel.type), v=toggleIn(cur[f],sel[f][0]); return v.length?select({...cur,[f]:v},false,{edit:true}):removeSel(k); }
  const parts=cur.type==="group"?[...cur.parts]:[cur]; let changed=false;
  for (const s of sel.type==="group"?sel.parts:[sel]){
    const f=list(s.type), j=f?parts.findIndex(p=>p.type===s.type):-1;
    if (j>=0){ const v=toggleIn(parts[j][f],s[f][0]); if (v.length) parts[j]={...parts[j],[f]:v}; else parts.splice(j,1); changed=true; continue; }
    const d=parts.findIndex(p=>JSON.stringify(p)===JSON.stringify(s)); if (d>=0){ parts.splice(d,1); changed=true; continue; }
    if (s.type==="lots"&&selIndices(st.P,cur).includes(st.P.bblIdx.get(s.bbls[0]))){ toast(`That lot is already in the selection. ${ALT}-click it to leave it out.`); continue; }
    parts.push(s); changed=true; }
  if (!changed) return;
  if (!parts.length) return removeSel(k);
  select(parts.length===1?parts[0]:{...(cur.type==="group"?cur:{}),type:"group",parts},false,{edit:true}); }
function onClick(e){
  const p=[e.lngLat.lng,e.lngLat.lat];
  if (st.mode==="measure"){ if (meas.done){ meas.pts=[]; meas.done=false; } meas.pts.push(p); return drawMeas(); }
  if (st.mode==="pledit") return pleClick(e,p);
  if (st.mode==="pline"){ const sn=snap(e.point), d=st.draft||(st.draft=[]), q=sn?sn.c:p;
    if (d.length&&Math.hypot(...(([a,b])=>[a.x-b.x,a.y-b.y])([map.project(d[d.length-1]),e.point]))<6) return;
    const ss=!d.length&&sn&&sn.sid&&st.T.byId.get(sn.sid);
    d.push([+q[0].toFixed(6),+q[1].toFixed(6),sn?sn.label.replace(/^an entrance to /,"").replace(/[~;,]/g," "):`Station ${d.length+1}`]);
    if (d.length===1&&ss&&ss.routes&&ss.routes.length&&/^[^po]/.test(ss.id)){ st.draftPick=ss.id; setMode("pline"); }
    else if (st.draftPick){ st.draftPick=null; setMode("pline"); }
    return drawPLines(); }
  const oe=e.originalEvent||{};
  const how=clickHow(oe);
  if (how==="out"&&st.sels.length&&st.mode!=="poly"&&st.mode!=="radius"&&map.getZoom()>=lotZ()){ const f=map.queryRenderedFeatures(e.point,{layers:["lots"]}); if (f.length) return toggleExclude(Math.round(st.P.bbl[f[0].id])); }
  if (st.mode==="poly"){ if (drawPts.length>2){ const a=map.project(drawPts[0]); if(Math.hypot(a.x-e.point.x,a.y-e.point.y)<12) return finishPoly(how); }
    drawPts.push(p); map.getSource("draw").setData(drawFC()); return; }

  if (st.mode==="radius"){ const sn=radiusC?null:snap(e.point), c=sn?sn.c:p;
    if (st.radiusPreset) return finish({type:"radius",c,m:st.radiusPreset,label:sn?`Within ${miles(st.radiusPreset)} of ${sn.label}`:undefined,clip:st.clip},how);
    if (!radiusC){ radiusC=c; radiusC.label=sn&&sn.label; return; }
    const m=distM(radiusC,p); if (m<20) return;
    return finish({type:"radius",c:[radiusC[0],radiusC[1]],m:Math.round(m),label:radiusC.label?`Within ${miles(m)} of ${radiusC.label}`:undefined,clip:st.clip},how); }
  const pf=map.getLayer("pl-st")?map.queryRenderedFeatures([[e.point.x-6,e.point.y-6],[e.point.x+6,e.point.y+6]],{layers:["pl-st"]}):[];
  if (pf.length) return plStopPopup(pf[0].properties.id);
  const sf=subAt(e.point);
  if (sf.length){ const f=sf[0]; return f.layer.id==="sub-st"?stationPopup(f.properties.k):f.layer.id==="sub-ost"?otherPopup(f.properties.k):entrancePopup(f.properties.k); }
  const bf=busStopAt(e.point); if (bf.length) return busPopup(bf[0].properties.k);
  if (st.mode==="view"&&!st.map.fill){ const items=zoneItems(e.point); if (items.length){ const f=map.getZoom()>=lotZ()?map.queryRenderedFeatures(e.point,{layers:["lots"]}):[], bbl=f.length?Math.round(st.P.bbl[f[0].id]):null;
    st.peek=null; setPeekState(bbl==null?null:st.P.bblIdx.get(bbl)); st.zpeek={items,bbl}; renderProfile(); return; } }
  if ((st.mode==="view"||st.mode==="lot") && map.getZoom()<lotZ()){
    const f=map.queryRenderedFeatures(e.point,{layers:["blocks-fill"]}); if (!f.length) return;
    const bx=P_blockLots(f[0].id).reduce((q,i)=>{ const b=lotLL(st.P,i); return q?[Math.min(q[0],b[0]),Math.min(q[1],b[1]),Math.max(q[2],b[2]),Math.max(q[3],b[3])]:b; },null);
    if (bx) map.fitBounds([[bx[0],bx[1]],[bx[2],bx[3]]],{padding:60,duration:600,minZoom:lotZ()+0.6,maxZoom:18}); return; }
  if (st.mode==="view"){ const f=map.queryRenderedFeatures(e.point,{layers:["lots"]}); if (f.length) peekLot(Math.round(st.P.bbl[f[0].id])); return; }
  if (st.mode==="lot"||st.mode==="block"){
    if (st.mode==="lot"){ const f=map.queryRenderedFeatures(e.point,{layers:["lots"]}); if (!f.length) return; const bbl=Math.round(st.P.bbl[f[0].id]);
      return applyHow({type:"lots",bbls:[bbl]},how); }
    const f=map.queryRenderedFeatures(e.point,{layers:["blocks-fill"]}); if (!f.length) return;
    const key=st.P.blocks[f[0].id]&&st.P.blocks[f[0].id].key; if (key==null) return;
    return applyHow({type:"blocks",keys:[key]},how); }
  const f=map.queryRenderedFeatures(e.point,{layers:[st.mode==="tract"?"tract-fill":st.mode==="geo"?"geo-fill":"nta-fill"]});
  if (f.length){ const a=st.P.areas[f[0].id]; applyHow({type:"area",kind:a.kind,code:a.code},how); }
}
function finishPoly(how){ if (drawPts.length<3){ setMode("view"); return; }
  finish({type:"poly",ring:[...drawPts,drawPts[0]].map(([x,y])=>[+x.toFixed(6),+y.toFixed(6)]),clip:st.clip},how); }
function finish(sel,how){ const stay=st.mode==="radius"&&(st.addMode||how==="new"||how==="merge"||st.addTo!=null)&&st.radiusPreset;
  if (!stay && (st.mode==="radius"||st.mode==="poly")) setMode("view"); applyHow(sel,how); }

function nextColor(){ const used=new Set(st.sels.map(e=>e.color)); return SEL_COLORS.find(c=>!used.has(c))||SEL_COLORS[st.sels.length%SEL_COLORS.length]; }
function dropArea(key){
  const hit=s=>s.type==="area"&&s.kind+":"+s.code===key, fix=s=>s.parts?{...s,parts:s.parts.filter(p=>!hit(p)).map(fix)}:s;
  const next=st.sels.filter(x=>!hit(x.sel)).map(x=>({...x,sel:fix(x.sel)})).filter(x=>!x.sel.parts||x.sel.parts.length); if (!next.length) return;
  const a=st.P.areas[st.P.areaIdx.get(key)]; pushUndo(); st.sels=next.map(x=>x.sel.type==="group"&&x.sel.parts.length===1?{...x,sel:x.sel.parts[0]}:x);
  if (st.sels.length===1) st.view=0; else if (typeof st.view==="number"&&st.view>=st.sels.length) st.view="all";
  drawSelection(); renderProfile(); writeHash(); toast(`Removed ${a?a.name:key} from the selection.`,"Undo",undo);
}
const curIndex=()=>st.sels.length===1?0:typeof st.view==="number"?st.view:st.sels.length-1;
const needsT=sel=>sel&&(sel.type==="walk"||(sel.type==="group"&&(sel.parts.some(needsT)||(sel.minus||[]).some(needsT))));
function select(sel, fit, o={}){
  st.zpeek=null;
  if (sel && !o.edit && st.addTo==null && (o.add||(o.map&&st.addMode))){ const e=encSel(sel);
    if (st.sels.some(x=>encSel(x.sel)===e)){ if (popup) popup.remove(); toast(`${selTitle(st.P,sel,0)[0]} is already selected.`); return; } }
  if (needsT(sel) && !st.T){ const next=o.add||(o.map&&st.addMode)?[...st.sels,{sel,color:nextColor()}]:[{sel,color:SEL_COLORS[0]}];
    st.pending={sels:next.map(e=>e.sel),view:next.length>1?"all":0}; return; }
  if (!o.keepPrev) st.prevSel=null;
  if (st.peek!=null){ st.peek=null; setPeekState(null); }
  if (st.addTo!=null && sel && isShape(sel) && !o.edit && st.sels[st.addTo] && st.sels[st.addTo].sel.type==="group"){
    pushUndo(); const k=st.addTo, e=st.sels[k]; st.sels[k]={...e,sel:{...e.sel,parts:[...e.sel.parts,sel]}}; st.view=st.sels.length>1?k:0;
    if (popup) popup.remove(); drawSelection(); renderProfile(); writeHash(); return; }
  if (!o.noUndo) pushUndo();
  if (!sel){ if (st.sels.length) toast("Selection cleared.","Undo",undo); st.sels=[]; st.view="all"; }
  else if (o.edit && st.sels.length) st.sels[curIndex()].sel=sel;
  else if (o.add || (o.map && st.addMode)){ st.sels.push({sel,color:st.sels.length?nextColor():SEL_COLORS[0]}); st.view=st.sels.length>1?"all":0; }
  else { const c=st.sels, ps=o.map&&!o.keepPrev&&c.length&&!(c.length===1&&c[0].sel.type==="lots"&&c[0].sel.bbls.length===1)?snapshot():null;
    st.sels=[{sel,color:SEL_COLORS[0]}]; st.view=0; if (ps) st.prevSel=ps; }
  if (popup && sel) popup.remove(); drawSelection(); renderProfile(); writeHash();
  if (fit && sel) fitTo([sel]);
}
function restore(sels, view, fit, record){
  if (sels.some(needsT) && !st.T){ st.pending={sels,view}; return; }
  if (record) pushUndo();
  st.sels=sels.map((sel,k)=>({sel,color:SEL_COLORS[k%SEL_COLORS.length]})); st.view=sels.length>1?(view??"all"):0;
  drawSelection(); renderProfile(); writeHash(); if (fit && sels.length) fitTo(sels);
}

function mergeSels(ks){
  if (ks.length<2) return; pushUndo();
  const seen=new Set(), parts=ks.flatMap(k=>{ const x=st.sels[k].sel; return x.type==="group"?x.parts:[x]; }).filter(x=>{ const key=JSON.stringify(x); if (seen.has(key)) return false; seen.add(key); return true; }), color=st.sels[ks[0]].color;
  const at=ks[0]; st.sels=st.sels.filter((_,k)=>!ks.includes(k)); st.sels.splice(at,0,{sel:{type:"group",parts},color});
  st.combine=null; st.addTo=null; st.view=st.sels.length>1?at:0;
  drawSelection(); renderProfile(); writeHash(); toast(`Merged ${ks.length} selections into one area.`,"Undo",undo);
}
function splitSel(k){
  const e=st.sels[k]; if (!e||e.sel.type!=="group") return; pushUndo();
  const add=e.sel.parts.map((sel,i)=>({sel,color:i?null:e.color}));
  st.sels.splice(k,1,...add); st.sels.forEach(x=>{ if (!x.color) x.color=nextColor(); });
  st.addTo=null; st.view=st.sels.length>1?"all":0; drawSelection(); renderProfile(); writeHash(); toast(`Split into ${add.length} selections.`,"Undo",undo);
}
function toggleAddTo(){
  const k=curIndex(); st.addTo = st.addTo===k||!st.sels[k]||st.sels[k].sel.type!=="group" ? null : k;
  if (st.addTo!=null && st.mode!=="radius" && st.mode!=="poly") setMode("radius"); else setMode(st.mode);
  renderProfile();
}
function peekLot(bbl, fit){
  st.zpeek=null; st.peek=bbl; const i=bbl==null?null:st.P.bblIdx.get(bbl); setPeekState(i??null);
  if (fit&&i!=null) map.flyTo({center:[st.P.lng[i],st.P.lat[i]],zoom:Math.max(map.getZoom(),17),duration:600});
  renderProfile(); writeHash();
}
function removeSel(k){ if (st.addTo!=null) st.addTo = st.addTo===k?null:st.addTo>k?st.addTo-1:st.addTo; pushUndo(); const gone=selTitle(st.P,st.sels[k].sel,0)[0]; st.sels.splice(k,1); toast(`Removed ${gone}.`,"Undo",undo); st.view=st.sels.length>1?"all":0; drawSelection(); renderProfile(); writeHash(); }
function setView(v){ st.view=v; drawSelection(); renderProfile(); writeHash();
  if (typeof v==="number") fitTo([st.sels[v].sel]); }
function fitTo(sels){ const bx=sels.map(s=>selBox(st.P,s)).filter(Boolean); if (!bx.length) return;
  const x0=Math.min(...bx.map(b=>b[0])), y0=Math.min(...bx.map(b=>b[1])), x1=Math.max(...bx.map(b=>b[2])), y1=Math.max(...bx.map(b=>b[3]));
  map.fitBounds([[x0,y0],[x1,y1]],{padding:70,duration:500,maxZoom:18}); }
function snapshot(){ return {sels:st.sels.map(e=>({...e})), view:st.view}; }

const undoStack=[], redoStack=[];
const describe=s=>!s.sels.length?"no selection":s.sels.length===1?selTitle(st.P,s.sels[0].sel,0)[0]:`${s.sels.length} selections`;
function pushUndo(){ undoStack.push(snapshot()); if (undoStack.length>80) undoStack.shift(); redoStack.length=0; }
function applySnap(s){ st.sels=s.sels.map(e=>({...e})); st.view=s.view; st.prevSel=null; st.combine=null; if (st.addTo!=null && !(st.sels[st.addTo]&&st.sels[st.addTo].sel.type==="group")) st.addTo=null; drawSelection(); renderProfile(); writeHash(); }
function undo(){ if (!undoStack.length) return toast("Nothing to undo"); redoStack.push(snapshot()); const s=undoStack.pop(); applySnap(s); toast(`Undone. Now showing ${describe(s)}.`,"Redo",redo); }
function redo(){ if (!redoStack.length) return toast("Nothing to redo"); undoStack.push(snapshot()); const s=redoStack.pop(); applySnap(s); toast(`Redone. Now showing ${describe(s)}.`,"Undo",undo); }
let toastT=null;
function toast(msg, act, fn){ const t=$("#toast"); t.innerHTML=esc(msg)+(act?` <button>${act}</button>`:""); t.hidden=false;
  if (act) t.querySelector("button").onclick=()=>{ t.hidden=true; fn(); };
  clearTimeout(toastT); toastT=setTimeout(()=>t.hidden=true,3500); }

function renderTrack(){
  $("#track").innerHTML=st.releases.map(r=>`<li class="${r.id===st.P.id?"on":""} ${st.C&&r.id===st.C.id?"cmp":""}"><button data-rel="${r.id}" title="${esc(r.label)}: ${fmt(r.lots)} lots${r.coverage?` (${esc(r.coverage)})`:""}${r.released?`, released ${r.released}`:""}${r.id===st.P.id?" (showing)":""}" aria-pressed="${r.id===st.P.id}"></button><span data-rel="${r.id}">${r.id}${r.coverage&&!/New York City/.test(r.coverage)?`<small>${esc(shortCov(r.coverage))}</small>`:""}</span></li>`).join("")+
    `<li class="ghost"><button title="Add the next release: python tools/build.py path/to/MapPLUTO.gdb" aria-label="How to add a release"></button><span>next</span></li>`;
  const others=st.releases.filter(r=>r.id!==st.P.id);
  $("#cmp").innerHTML=`<option value="">${others.length?"nothing":"no other release yet"}</option>`+others.map(r=>`<option value="${r.id}" ${st.C&&st.C.id===r.id?"selected":""}>${r.id}</option>`).join("");
  $("#cmp").disabled=!others.length;
}
async function switchRelease(id){
  if (id===st.P.id) return; $("#loading").hidden=false; $("#loading").textContent=`Loading ${id}…`;
  st.P=await getPack(id); if (st.C&&st.C.id===id) st.C=null;

  clearHover(); setPeekState(null);
  for (const i of fadeLots) map.setFeatureState({source:"lots",sourceLayer:"lots",id:i},{s:false});
  for (const j of fadeBlocks) map.setFeatureState({source:"blocks",sourceLayer:"blocks",id:j},{s:false});
  map.getSource("lots").setUrl(pmURL(st.P.dir+st.P.files.tiles)); map.getSource("blocks").setUrl(pmURL(st.P.dir+st.P.files.blockTiles));
  map.getSource("ntas").setData(areasGeoJSON(st.P,"nta")); map.getSource("tracts").setData(areasGeoJSON(st.P,"tract"));
  blockKey=""; resetFade(); buildColorBy(); restyleLots(); placeLabels(); applyMapOpts(); renderTrack(); drawSelection(); renderProfile(); writeHash();
  map.once("idle",()=>$("#loading").hidden=true);
  loadTransit().catch(err=>console.warn("transit:",err));
}
const shortCov=c=>/five brooklyn ntas/i.test(c)?"5 NTAs":c.length>12?c.slice(0,11)+"…":c;

async function getOverlayFile(){
  try{ const idx=await (await fetch("data/overlays_index.json")).json(), S=(idx&&idx.snapshots)||[]; return S[S.length-1]||null; }catch(_){ return null; } }
async function getZoningFile(rel){
  try{ const idx=window.__LP__?window.__LP__.zoningIndex:await (await fetch("data/zoning_index.json")).json();
    const S=(idx&&idx.snapshots)||[]; return S.find(s=>s.file===rel.zoning)||S[S.length-1]||null; }catch(_){ return null; } }
async function setCompare(id){ st.C=id?await getPack(id):null; renderTrack(); renderProfile(); writeHash(); }

function writeHash(){
  const q=new URLSearchParams(); q.set("v",st.P.id); if (st.peek!=null) q.set("lot",st.peek); if(st.C) q.set("c",st.C.id); if(st.colorBy!=="lu") q.set("m",st.colorBy); if(!st.map.fill) q.set("lay","zoning"); if (st.opts.park!=="part") q.set("pk",st.opts.park);
  for (const L of st.lines) q.append("ln",encLine(L));
  for (const {sel:s} of st.sels) q.append("s", encSel(s));
  if (st.sels.length>1 && st.view!=="all") q.set("view",st.view);
  history.replaceState(null,"","#"+q.toString());
}
const MI=1609.344, MI_PRE=[MI/4,MI/2,MI], exactM=m=>{ const p=MI_PRE.find(v=>Math.abs(v-m)<0.06); return p!=null?p:m; }, encM=m=>String(+(+m).toFixed(3));
function encSel(s){
  if (s.type==="multi") return "m:"+s.parts.map(encSel).join("~");
  if (s.type==="group") return "g:"+s.parts.map(encSel).join("~")+(s.minus||[]).map(x=>"~-"+encSel(x)).join("")+(s.name?"~="+s.name.replace(/[~&#]/g," "):"");
  return (s.type==="area"?`a:${s.kind}:${s.code}`: s.type==="lots"?"l:"+s.bbls.join(","): s.type==="blocks"?"k:"+s.keys.join(","):
    (s.type==="walk"?`w:${s.sid},${encM(s.m)}`: s.type==="radius"?`r:${s.c[0].toFixed(6)},${s.c[1].toFixed(6)},${encM(s.m)}`:"p:"+s.ring.slice(0,-1).map(p=>p.join(",")).join(";"))
      +(s.clip?"!"+CLIP_CODE[s.clip]:""))+(s.excl&&s.excl.length?"^"+s.excl.join(","):"");
}
function parseSel(s){
  const h=s.lastIndexOf("^"); if (h>=0){ const ex=s.slice(h+1).split(",").map(Number).filter(Boolean), o=parseSel(s.slice(0,h)); if (o&&ex.length) o.excl=ex; return o; }
  if (s.startsWith("g:")){ const bits=s.slice(2).split("~"), nm=bits.find(b=>b[0]==="="), parts=bits.filter(b=>!/^[-=]/.test(b)).map(parseSel).filter(Boolean), minus=bits.filter(b=>b[0]==="-").map(b=>parseSel(b.slice(1))).filter(Boolean);
    if (!parts.length) return null; const g={type:"group",parts}; if (minus.length) g.minus=minus; if (nm) g.name=nm.slice(1); return g; }
  const t=s.slice(0,1); let rest=s.slice(2), clip;
  const bang=rest.lastIndexOf("!"); if (bang>=0){ clip=CLIP_FROM[rest.slice(bang+1)]; rest=rest.slice(0,bang); }
  const c=o=>(clip&&(o.clip=clip),o);
  try{
    if (t==="a"){ const [kind,code]=rest.split(":"); return {type:"area",kind,code}; }
    if (t==="l") return {type:"lots",bbls:rest.split(",").map(Number).filter(Boolean)};
    if (t==="k") return {type:"blocks",keys:rest.split(",").map(Number).filter(Boolean)};
    if (t==="w"){ const [sid,m]=rest.split(","); return c({type:"walk",sid,m:exactM(+m)}); }
    if (t==="r"){ const [x,y,m]=rest.split(",").map(Number); return c({type:"radius",c:[x,y],m:exactM(m)}); }
    if (t==="p"){ const pts=rest.split(";").map(x=>x.split(",").map(Number)); if (pts.length>2) return c({type:"poly",ring:[...pts,pts[0]]}); }
  }catch(_){}
  return null;
}
function readHash(){
  const q=new URLSearchParams(location.hash.slice(1)), v=q.get("view");
  return {lines:q.getAll("ln").map(parseLine).filter(Boolean),pk:q.get("pk"),v:q.get("v"),c:q.get("c"),m:q.get("m"),lay:q.get("lay"),lot:q.get("lot"),sels:q.getAll("s").map(parseSel).filter(Boolean),view:v==null?"all":/^\d+$/.test(v)?+v:v};
}

function showTip(x,y,html){ const t=$("#tip"); t.innerHTML=html; t.hidden=false;
  t.style.left=Math.min(x+14,innerWidth-t.offsetWidth-8)+"px"; t.style.top=Math.max(8,Math.min(y+14,innerHeight-t.offsetHeight-8))+"px"; }
function openLot(bbl){ const cur=st.sel, prev=cur && !(cur.type==="lots"&&cur.bbls.length===1 && st.sels.length===1) ? snapshot() : st.prevSel;
  select({type:"lots",bbls:[bbl]},true,{keepPrev:true}); st.prevSel=prev; renderProfile(); }
function wirePanel(){
  const panel=$("#panel");
  panel.addEventListener("mousemove",e=>{
    const pie=e.target.closest(".pie");
    if (pie){ const r=pie.getBoundingClientRect(), dx=e.clientX-r.left-r.width/2, dy=e.clientY-r.top-r.height/2, d=Math.hypot(dx,dy);
      if (d>r.width/2||d<r.width*0.28) return $("#tip").hidden=true;
      let a=Math.atan2(dx,-dy)*180/Math.PI; if(a<0) a+=360; let acc=0;
      for (const [k,p,v,m] of JSON.parse(pie.dataset.seg)){ acc+=p*3.6; if(a<=acc) return showTip(e.clientX,e.clientY,`<b>${esc(k)}</b><br>${p.toFixed(1)}% ${m}<br>${esc(v)}`); }
      return $("#tip").hidden=true; }
    const tp=e.target.closest("[data-tip]"); if (tp) return showTip(e.clientX,e.clientY,tp.dataset.tip);
    const el=e.target.closest("[data-k]");
    if (el&&el.dataset.p!=null&&el.dataset.p!=="") return showTip(e.clientX,e.clientY,`<b>${esc(el.dataset.k)}</b><br>${el.dataset.p}% ${el.dataset.m}${el.dataset.v?"<br>"+esc(el.dataset.v):""}`);
    $("#tip").hidden=true; });
  panel.addEventListener("mouseleave",()=>$("#tip").hidden=true);
  panel.addEventListener("click",e=>{
    const sa=e.target.closest("#profile [data-showall]"); if (sa){ delete st.opts.hideCat[sa.dataset.showall]; return renderProfile(); }
    const ffo=e.target.closest("#profile [data-ffomit],#profile [data-ffback]"); if (ffo){ const om=st.ffOmit||(st.ffOmit=new Set()); if (ffo.dataset.ffomit) ffo.dataset.ffomit.split("|").forEach(k=>om.add(k)); else om.delete(ffo.dataset.ffback); return renderProfile(); }
    const fd=e.target.closest("#profile [data-ffdrop]"); if (fd) return dropArea(fd.dataset.ffdrop);
    const hc=e.target.closest("#profile [data-hidecat]"); if (hc && !e.target.closest("button")){ const k=hc.dataset.hidecat, n=hc.dataset.name, H=st.opts.hideCat[k]||(st.opts.hideCat[k]=new Set());
      H.has(n)?H.delete(n):H.add(n); if (!H.size) delete st.opts.hideCat[k]; $("#tip").hidden=true; return renderProfile(); }
    const cm=e.target.closest("#profile [data-cmpm]"); if (cm){ const [k,m]=cm.dataset.cmpm.split(":"); st.opts.cmpMetric[k]=m; return renderProfile(); }
    const cr=e.target.closest("#profile [data-cmprel]"); if (cr){ st.opts.cmpRel=cr.dataset.cmprel; return renderProfile(); }
    const uf=e.target.closest("#profile [data-unf]"); if (uf){ const [t,v]=uf.dataset.unf.split(":");
      if (t==="lu"){ st.opts.luExcl.delete(+v); const x=$(`#luFilter [data-lu="${v}"]`); if (x){ x.checked=true; x.closest("label").classList.remove("off"); } restyleLots(); }
      if (t==="boro"){ st.opts.boroExcl.delete(+v); const x=$(`#boroFilter [data-boro="${v}"]`); if (x){ x.checked=true; x.closest("label").classList.remove("off"); } }
      if (t==="dq") return setDQ({mode:"pluto"});
      if (t==="rule"){ st.opts.rules.splice(+v,1); renderRules(); }
      if (t==="ex"){ pushUndo(); st.sels=st.sels.map(e=>{ const x={...e.sel}; delete x.excl; return {...e,sel:x}; }); drawSelection(); writeHash(); }
      return renderProfile(); }
    const u0=e.target.closest("#profile [data-ub0]"); if (u0){ st.opts.ub0=u0.dataset.ub0==="1"; return renderProfile(); }
    const dm=e.target.closest("#profile [data-dqmode]"); if (dm){ setDQ({mode:dm.dataset.dqmode}); return; }
    if (e.target.closest("#profile [data-dqview]")){ const s2=$("#colorBy"); s2.value="dq"; s2.dispatchEvent(new Event("change")); return; }
    const ct=e.target.closest("#profile [data-clipto]"); if (ct) return applyClip(ct.dataset.clipto);
    const pt=e.target.closest("#profile [data-parkto]"); if (pt) return setPark(pt.dataset.parkto);
    const so=e.target.closest("#profile [data-sort]"); if (so){ const [k,m]=so.dataset.sort.split(":"); st.opts.sort[k]=st.opts.sort[k]===m?"std":m; return renderProfile(); }
    const ab=e.target.closest("#profile [data-about]"); if (ab){ e.stopPropagation(); return aboutPop(ab); }
    const fo=e.target.closest("#profile [data-fold]"); if (fo){ const k=fo.dataset.fold, sec=fo.closest(".blk"), shut=!st.opts.shut.has(k);
      shut?st.opts.shut.add(k):st.opts.shut.delete(k); sec.classList.toggle("shut",shut); fo.setAttribute("aria-expanded",String(!shut)); fo.title=(shut?"Show":"Hide")+" this section"; return; }
    const rm=e.target.closest("#profile [data-x]"); if (rm){ e.stopPropagation(); return removeSel(+rm.dataset.x); }
    const x=e.target.closest("[data-export]"); if (x) return openExport("section",x.dataset.export);
    const l=e.target.closest("[data-lot]"); if (l) return openLot(+l.dataset.lot);
    const own=e.target.closest("[data-showowner]"); if (own){ st.ownerShown.add(+own.dataset.showowner); return renderProfile(); }    const cb=e.target.closest("[data-copybbl]"); if (cb){ navigator.clipboard&&navigator.clipboard.writeText(cb.dataset.copybbl).then(()=>{ cb.textContent="Copied"; setTimeout(()=>cb.textContent="Copy",1400); }); return; }
    const xl=e.target.closest("[data-exlot]"); if (xl){ toggleExclude(+xl.dataset.exlot); return; }
    const zl=e.target.closest("[data-zlot]"); if (zl) return peekLot(+zl.dataset.zlot);
    if (e.target.closest("#profile [data-faradj0]")){ st.farAdj.v=0; restyleLots(true); return renderProfile(); }
    const zj=e.target.closest("[data-zjump]"); if (zj){ const c=document.getElementById("zc"+zj.dataset.zjump); if (c) c.scrollIntoView({behavior:"smooth",block:"start"}); return; }
    if (e.target.closest("[data-addpeek]")){ const bbl=st.peek; st.peek=null; setPeekState(null); setMode("lot"); return mergeInto({type:"lots",bbls:[bbl]}); }
    if (e.target.closest("[data-selpeek]")){ const bbl=st.peek; st.peek=null; setMode("lot"); return select({type:"lots",bbls:[bbl]},false); }
    const b=e.target.closest("[data-goblock]"); if (b){ const prev=snapshot(); select({type:"blocks",keys:[+b.dataset.goblock]},true,{keepPrev:true}); st.prevSel=prev; renderProfile(); }
    const pick=e.target.closest("[data-pick]"); if (pick) setView(/^\d+$/.test(pick.dataset.pick)?+pick.dataset.pick:pick.dataset.pick); });
  $("#btnBack").onclick=()=>{ if (st.zpeek||st.peek!=null) return peekLot(null); const p=st.prevSel; st.prevSel=null; restore(p.sels.map(e=>e.sel),p.view,true,true); };
  $("#selbar").addEventListener("click",e=>{
    if (e.target.closest("[data-startc]")){ st.combine=new Set(st.sels.map((x,k)=>k).filter(k=>clippable(st.sels[k].sel))); if (st.combine.size<2) st.combine=new Set(st.sels.map((x,k)=>k)); return renderSelbar(); }
    if (e.target.closest("[data-cancelc]")){ st.combine=null; return renderSelbar(); }
    const pc=e.target.closest("[data-pick-c]"); if (pc){ const k=+pc.dataset.pickC; st.combine.has(k)?st.combine.delete(k):st.combine.add(k); return renderSelbar(); }
    if (e.target.closest("[data-merge]")) return mergeSels([...st.combine].sort((a,b)=>a-b));
    const x=e.target.closest("[data-x]"); if (x){ e.stopPropagation(); return removeSel(+x.dataset.x); }
    const b=e.target.closest("[data-v]"); if (!b) return; const v=b.dataset.v, n=st.sels.length, seq=["all","cmp",...st.sels.map((_,k)=>k)];
    if (v==="prev"||v==="next"){ const at=seq.indexOf(st.view); return setView(seq[(at+(v==="next"?1:seq.length-1))%seq.length]); }
    setView(/^\d+$/.test(v)?+v:v); });
  let dragKey=null;
  panel.addEventListener("mousedown",e=>{ const g=e.target.closest(".grip"); if(g) g.closest(".blk").draggable=true; });
  panel.addEventListener("dragstart",e=>{ const b=e.target.closest(".blk"); if(!b) return; dragKey=b.dataset.key; b.classList.add("dragging"); e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain",dragKey); });
  panel.addEventListener("dragend",()=>{ $$(".blk").forEach(b=>{ b.classList.remove("dragging","over-top","over-bot"); b.draggable=false; }); dragKey=null; });
  panel.addEventListener("dragover",e=>{ const b=e.target.closest(".blk"); if(!b||!dragKey||b.dataset.key===dragKey||b.dataset.key==="cmp") return; e.preventDefault();
    const r=b.getBoundingClientRect(), top=e.clientY<r.top+r.height/2; $$(".blk").forEach(x=>x.classList.remove("over-top","over-bot")); b.classList.add(top?"over-top":"over-bot"); });
  panel.addEventListener("drop",e=>{ const b=e.target.closest(".blk"); if(!b||!dragKey||b.dataset.key==="cmp") return; e.preventDefault();
    const r=b.getBoundingClientRect(), top=e.clientY<r.top+r.height/2, o=st.opts.order.filter(k=>k!==dragKey);
    let at=o.indexOf(b.dataset.key); if(!top) at++; o.splice(at,0,dragKey); st.opts.order=o; renderProfile(); });
  const bar=$("#dragbar"); let on=false;
  const move=(x,y)=>{ if(!on) return; if(innerWidth<=820) panel.style.height=Math.max(140,Math.min(innerHeight-180,innerHeight-y))+"px";
    else panel.style.width=Math.max(300,Math.min(innerWidth*0.8,innerWidth-x))+"px"; map.resize(); };
  bar.addEventListener("pointerdown",e=>{ on=true; bar.classList.add("on"); bar.setPointerCapture(e.pointerId); });
  bar.addEventListener("pointermove",e=>move(e.clientX,e.clientY));
  bar.addEventListener("pointerup",()=>{ on=false; bar.classList.remove("on"); map.resize(); });
}
function wireOptions(){
  const segBtns=(id,key,after)=>$$(`#${id} button`).forEach(b=>b.onclick=()=>{ st.opts[key]=b.dataset.v; $$(`#${id} button`).forEach(x=>x.classList.toggle("on",x===b)); after(); });
  segBtns("styleSeg","style",renderProfile);
  $$("#dqSeg button").forEach(b=>b.onclick=()=>setDQ({mode:b.dataset.v}));


  segBtns("sizeSeg","size",()=>{ const [bh,pd]=SIZES[st.opts.size]; document.documentElement.style.setProperty("--barH",bh); document.documentElement.style.setProperty("--pieD",pd); });
  const pills=()=>{ const g=st.opts.ubS, c=groupColors(g.length);
    $("#ubPills").innerHTML=g.map((x,i)=>`<span style="background:${c[i]};color:${i>=g.length/2&&g.length>1?"#fff":"#14263B"}">${ubLbl(g,i)}</span>`).join(""); };
  $("#ubPreset").onchange=e=>{ const v=e.target.value, box=$("#ubCustom"); box.hidden=v!=="custom"; $("#ubErr").hidden=true;
    if (v==="custom"){ box.value=divText(st.opts.ubS); box.focus(); return; }
    st.opts.ubS=v==="all"?[...UB_STARTS]:parseGroups(v).starts; pills(); renderProfile(); };
  $("#ubCustom").oninput=e=>{ const r=parseGroups(e.target.value); e.target.classList.toggle("bad",!!r.err);
    $("#ubErr").hidden=!r.err; $("#ubErr").textContent=r.err||""; if (r.starts){ st.opts.ubS=r.starts; pills(); renderProfile(); } };
  pills();
  $("#luFilter").innerHTML=st.P.dict.lu.map((t,i)=>`<label><input type="checkbox" data-lu="${i}" checked><i style="background:${LU_COLORS[i]}"></i><span>${t}</span></label>`).join("");
  $("#boroFilter").innerHTML=Object.entries(BORO).map(([b,t])=>`<label><input type="checkbox" data-boro="${b}" ${st.opts.boroExcl.has(+b)?"":"checked"}><span>${t}</span></label>`).join("");
  $("#boroFilter").onchange=e=>{ const b=+e.target.dataset.boro; e.target.checked?st.opts.boroExcl.delete(b):st.opts.boroExcl.add(b); e.target.closest("label").classList.toggle("off",!e.target.checked); renderProfile(); };
  for (const id of ["#mapRules","#profRules"]){ const b=$(id); b.addEventListener("click",rulesClick); b.addEventListener("change",rulesInput); b.addEventListener("input",rulesInput);
    b.addEventListener("keydown",e=>{ if (e.key==="Enter"&&e.target.matches("[data-rv],[data-rv2]")){ e.preventDefault(); rulesInput(e); b.querySelector("[data-rok]").click(); } }); }
  renderRules();
  $("#luFilter").onchange=e=>{ const i=+e.target.dataset.lu; e.target.checked?st.opts.luExcl.delete(i):st.opts.luExcl.add(i);
    e.target.closest("label").classList.toggle("off",!e.target.checked); restyleLots(); renderProfile(); };
  $("#btnClear").onclick=()=>{ st.addTo=null; select(null); };
  $("#btnSplit").onclick=()=>splitSel(curIndex());
  $("#btnAddTo").onclick=()=>toggleAddTo(); $("#btnX").onclick=()=>st.zpeek||st.peek!=null?peekLot(null):select(null);
  $("#btnLink").onclick=async()=>{ try{ await navigator.clipboard.writeText(location.href); $("#btnLink").textContent="Link copied"; }catch(_){ prompt("Copy this link:",location.href); }
    setTimeout(()=>$("#btnLink").textContent="Copy link",1600); };

  $("#colorBy").onchange=e=>{ st.colorBy=e.target.value; restyleLots(); renderProfile(); writeHash(); };
  $("#swatches").addEventListener("change",e=>{ const t=e.target;
    if (t.matches("[data-col]")){ const v=st.colorBy, i=t.dataset.col, c=t.value; setColors(C=>{ (C.custom[v]=C.custom[v]||{})[i]=c; }); }
    else if (t.matches("[data-zct]")){ zcT()[t.dataset.zct]=t.checked; restyleLots(true); if (st.sel) renderProfile(); }
    else if (t.id==="palSel"){ const v=st.colorBy; setColors(C=>{ C.scheme[v]=t.value; delete C.custom[v]; }); } });
  $("#swatches").addEventListener("click",e=>{ if ((e.ctrlKey||e.metaKey)&&e.target.closest(".pick")) e.preventDefault(); const r=e.target.closest("[data-resetcol]"); if (r){ e.stopPropagation(); const v=r.dataset.resetcol; setColors(C=>{ delete C.custom[v]; delete C.scheme[v]; }); } },true);
  $("#swatches").onclick=e=>{ if (!e.target.closest("[data-bkedit]")&&e.target.closest("#palSel,.palrow,[data-resetcol]")||(!(e.ctrlKey||e.metaKey)&&e.target.closest(".pick"))) return;
    if (e.target.closest(".bked")&&!e.target.closest("button")) return;
    const ub=e.target.closest("[data-bkedit],[data-bkdone],[data-ubdel],[data-ubadd],[data-ubreset],[data-ybdel],[data-ybadd],[data-ybreset],[data-fcdel],[data-fcadd],[data-fcreset]");
    if (ub){ const d=ub.dataset, S=ubStarts();
      if ("bkedit" in d){ st.bkEdit=st.bkEdit===st.colorBy?null:st.colorBy; return renderLegend(); }
      if ("bkdone" in d){ st.bkEdit=null; return renderLegend(); }
      if ("ubreset" in d) return setUbStarts([...UB_STARTS]);
      if ("ubadd" in d){ const x=Math.round(+$("#ubAdd").value); if (!(x>=2&&x<=9999)) return toast("Enter a number of units from 2 to 9,999."); if (S.includes(x)) return toast(`A bucket already starts at ${x}.`); return setUbStarts([...S,x]); }
      if ("ubdel" in d) return setUbStarts(S.filter(x=>x!==+d.ubdel));
      if ("fcreset" in d) return setFcBr([...FC_BR0]);
      if ("fcdel" in d) return setFcBr(fcBr().filter(x=>x!==+d.fcdel));
      if ("fcadd" in d){ const raw=$("#fcAdd").value, x=Math.round(+raw*100)/100; if (raw===""||!(Math.abs(x)<=50)||!x) return toast("Enter FAR left from −50 to 50, other than 0 (0 is always a break)."); if (fcBr().includes(x)) return toast(`A bucket already starts at ${fcNum(x*100)}.`); return setFcBr([...fcBr(),x]); }
      if ("ybreset" in d) return setYbBr([...YB_BR0]);
      if ("ybdel" in d) return setYbBr(ybBr().filter(y=>y!==+d.ybdel));
      if ("ybadd" in d){ const y=Math.round(+$("#ybAdd").value); if (!(y>=1800&&y<=2030)) return toast("Enter a year from 1800 to 2030."); if (ybBr().includes(y)) return toast(`${y} already starts a bucket.`); return setYbBr([...ybBr(),y]); } }
    const zk=e.target.closest("[data-zk]");
    if (zk){ const H=st.map.zdHid, k=+zk.dataset.zk;
      if (e.ctrlKey||e.metaKey){ const solo=!H.has(k)&&ZD_KEY.every((_,j)=>j===k||H.has(j)); H.clear(); if (!solo) ZD_KEY.forEach((_,j)=>j!==k&&H.add(j)); } else H.has(k)?H.delete(k):H.add(k);
      zdColor(); return renderLegend(); }
    const d=e.target.closest("[data-c]"); if(!d) return; const H=st.map.hidden[st.colorBy], c=+d.dataset.c;
    const grp=k=>[k], cs=grp(c);
    if (e.ctrlKey||e.metaKey){ const rest=$$("#swatches [data-c]").map(x=>+x.dataset.c).filter(k=>k!==c), solo=!H.has(c)&&rest.every(k=>H.has(k));
      H.clear(); if (!solo) rest.forEach(k=>grp(k).forEach(x=>H.add(x))); return restyleLots(); }
    const on=H.has(c); cs.forEach(x=>on?H.delete(x):H.add(x)); restyleLots(); };

  $("#swatches").addEventListener("keydown",e=>{ if (e.key==="Enter"&&(e.target.id==="ybAdd"||e.target.id==="ubAdd"||e.target.id==="fcAdd")){ e.preventDefault(); const b=$(`#swatches [data-${e.target.id.slice(0,2)}add]`); if (b) b.click(); } });
  $("#bOn").onchange=e=>{ st.bldg.on=e.target.checked; applyBldg(); renderProfile(); };
  $("#b3d").onchange=e=>{ st.bldg.d3=e.target.checked; if (st.bldg.d3&&!st.bldg.on){ st.bldg.on=true; $("#bOn").checked=true; renderProfile(); } applyBldg(); };
  $("#bColor").onchange=e=>{ st.bldg.color=e.target.value; applyBldg(); };
  const bRe=()=>{ applyBldg(); if (document.getElementById("bldgList")) renderProfile(); };
  $("#bHl").onchange=e=>{ const was=B_HL[st.bldg.hl], k=B_HL[e.target.value]; st.bldg.hl=e.target.value; if (!k||!was||was[1]!==k[1]){ st.bldg.a=st.bldg.b=null; $("#bA").value=$("#bB").value=""; } bRe(); if (k) $("#bA").focus(); };
  $("#bA").oninput=e=>{ st.bldg.a=+e.target.value||null; bRe(); };
  $("#bB").oninput=e=>{ st.bldg.b=+e.target.value||null; bRe(); };
  $("#bOth").onchange=e=>{ st.bldg.oth=e.target.value; applyBldg(); };
  $("#bSw").onclick=e=>{ const r=e.target.closest("[data-bk]"); if (!r) return; const H=st.bldg.hid[st.bldg.color]; if (!H) return; const k=+r.dataset.bk;
    if (e.ctrlKey||e.metaKey){ const rest=$$("#bSw [data-bk]").map(x=>+x.dataset.bk).filter(j=>j!==k), solo=!H.has(k)&&rest.every(j=>H.has(j)); H.clear(); if (!solo) rest.forEach(j=>H.add(j)); }
    else H.has(k)?H.delete(k):H.add(k); applyBldg(); };
  $("#lotOn").onchange=e=>{ st.map.colorsOff=!e.target.checked; setFillOpacity(); renderLegend(); };
  const setRange=()=>{ const a=parseFloat($("#rMin").value), b=parseFloat($("#rMax").value); if (Number.isFinite(a)&&Number.isFinite(b)&&b>a){ st.map.range[st.colorBy]=[a,b]; restyleLots(); } };
  $("#rMin").onchange=setRange; $("#rMax").onchange=setRange;
  let faT=0; const faGo=prof=>{ restyleLots(true); clearTimeout(faT); faT=setTimeout(()=>{ if (st.sel) renderProfile(); },prof?0:250); };
  $("#faR").oninput=e=>{ st.farAdj.v=Math.round(+e.target.value*10)/10; $("#faVal").textContent=st.farAdj.v?farAdjTxt():"No change"; faGo(false); };
  $("#faMode").onclick=e=>{ const b=e.target.closest("[data-m]"); if (!b||b.dataset.m===st.farAdj.mode) return; st.farAdj={mode:b.dataset.m,v:0}; faGo(true); };
  $("#faReset").onclick=()=>{ st.farAdj.v=0; faGo(true); };
  $("#rAuto").onclick=()=>{ if (RANGE_DEFAULT[st.colorBy]) st.map.range[st.colorBy]=[...RANGE_DEFAULT[st.colorBy]]; else delete st.map.range[st.colorBy]; restyleLots(); };
  $("#opacity").oninput=e=>{ st.map.opacity=+e.target.value; $("#opOut").textContent=Math.round(st.map.opacity*100)+"%"; setFillOpacity(); };
  $$("[data-opt]").forEach(cb=>cb.onchange=()=>{ const o=cb.dataset.opt; st.map[o]=cb.checked; $$(`[data-opt="${o}"]`).forEach(x=>x.checked=cb.checked);
    if (o==="tracts") clearHover(); if (o==="dim") applyFade(); if (o==="fill"){ setFillOpacity(); renderLegend(); } applyMapOpts(); });
  $$("[data-sub]").forEach(cb=>cb.onchange=()=>{ st.map.sub[cb.dataset.sub]=cb.checked; applyMapOpts(); });
  $$("[data-bus]").forEach(cb=>cb.onchange=()=>{ st.map.bus[cb.dataset.bus]=cb.checked; applyMapOpts(); if (cb.checked) loadBus(); });
  $("#ovlChecks").innerHTML=st.overlayFile?OVL.map(([k,t,c])=>`<label><input type="checkbox" data-zon="${k}"> <i class="zk" style="${k==="ed"?`background:${c};border-radius:50%;width:8px;height:8px;margin:0 7px 0 4px`:k==="tz"?`background:linear-gradient(90deg,${Object.values(TZ_COLORS).join(",")})`:`background:${c}55;border:1.5px solid ${c}`}"></i>${t}</label>`).join(""):"";
  $$("[data-zon]").forEach(cb=>cb.onchange=()=>{ st.map.zon[cb.dataset.zon]=cb.checked; if (cb.dataset.zon==="zd") st.map.zdAuto=false; applyMapOpts(); });
  $$("[data-opt]").forEach(cb=>{ if (cb.dataset.opt in st.map) cb.checked=!!st.map[cb.dataset.opt]; }); $$("[data-sub]").forEach(cb=>cb.checked=!!st.map.sub[cb.dataset.sub]);
  $$("[data-bus]").forEach(cb=>cb.checked=!!st.map.bus[cb.dataset.bus]); $$("[data-zon]").forEach(cb=>cb.checked=!!st.map.zon[cb.dataset.zon]);
  $("#opacity").value=st.map.opacity; $("#opOut").textContent=Math.round(st.map.opacity*100)+"%"; if ($("#basemap")) $("#basemap").value=st.map.basemap;
  $("#layerMode").onclick=e=>{ const b=e.target.closest("[data-lm]"); if (b) setLayerMode(b.dataset.lm); };
  const zs=$("#zonStatus"); if (zs) zs.textContent=st.zoningFile?`Source: NYC DCP, ${st.zoningFile.date}${st.overlayFile?`; supporting layers ${st.overlayFile.date}`:""}.`:"";
  $("#rings").onchange=e=>{ st.map.rings=+e.target.value; drawRings(); };
  $("#lzSeg").onclick=e=>{ const b=e.target.closest("[data-z]"); if (b) setLotZoom(+b.dataset.z); };
  $("#swatches").addEventListener("click",e=>{ const b=e.target.closest("[data-lotz]"); if (b){ e.stopPropagation(); setLotZoom(+b.dataset.lotz); } });
  $("#blockAgg").onchange=e=>{ const v=st.colorBy, k=aggKind(v); st.map.blockAgg[k]=e.target.value; styleBlocks(true); renderLegend(); };
}
function download(blob,name){ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1500); }
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const plain=s=>String(s).replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
const XF=(w,s)=>`${w} ${s}px "Helvetica Neue",Helvetica,Arial,sans-serif`;
const XC={ink:"#14263B",ink2:"#5B6B7C",ink3:"#8794A1",rule:"#E3E7EB"};
const WM="Lot Profiler · github.com/pogue242/lot-profiler", MX=document.createElement("canvas").getContext("2d");
const exp={kind:"map",key:null,scale:2,title:"",sub:"",inc:{legend:true,scalebar:true,north:true,sources:true},shot:null};
function grabMap(){ return new Promise(res=>{ map.once("render",()=>{ const c=map.getCanvas(), o=document.createElement("canvas"); o.width=c.width; o.height=c.height; o.getContext("2d").drawImage(c,0,0); res(o); }); map.triggerRepaint(); }); }
async function hiResMap(k){
  const dpr=devicePixelRatio||1; if (k<=dpr||typeof map.setPixelRatio!=="function") return exp.shot;
  map.setPixelRatio(k); await new Promise(r=>map.once("idle",r)); const shot=await grabMap(); map.setPixelRatio(dpr); return shot; }
function legendItems(){
  if (st.map.colorsOff&&st.map.fill) return null;
  const ramp=$("#swatches .ramp");
  if (ramp) return {ramp:(getComputedStyle(ramp).backgroundImage.match(/rgba?\([^)]+\)/g)||[]), labels:[...$$("#swatches .rl span")].map(e=>e.textContent)};
  return {items:[...$("#swatches").querySelectorAll(":scope > div")].filter(d=>d.querySelector("i,.pick")&&!d.classList.contains("hid")).map(d=>[getComputedStyle(d.querySelector("i,.pick")).backgroundColor,d.textContent.trim()])}; }
function niceScale(mpp, px){ const ft=mpp*3.28084*px, steps=[50,100,200,250,500,1000,2000,2500,5280/2,5280,2*5280,5*5280,10*5280];
  const f=steps.filter(s=>s<=ft).pop()||steps[0]; return {px:f/(mpp*3.28084), label:f>=5280/2?`${f/5280} mi`:`${fmt(f)} ft`}; }
function composeMap(shot,k){
  const mc=map.getCanvas(), W=mc.clientWidth, H=mc.clientHeight, v=st.colorBy, L=exp.inc.legend?legendItems():null;
  const src=exp.inc.sources?`NYC DCP MapPLUTO ${st.P.id} · © OpenStreetMap contributors, OpenMapTiles${st.map.basemap==="sat"?" · Imagery © Esri":""}`:"";
  MX.font=XF(400,10.5); const two=src&&MX.measureText(src).width+MX.measureText(WM).width+56>W;
  const cols=Math.max(1,Math.floor((W-40)/230)), n=L&&L.items?L.items.length:0, legH=!L?0:L.ramp?62:30+Math.ceil(n/cols)*19+8, head=exp.sub?66:50, foot=two?42:28;
  const cv=document.createElement("canvas"); cv.width=Math.round(W*k); cv.height=Math.round((head+H+legH+foot)*k); const g=cv.getContext("2d"); g.scale(k,k);
  g.fillStyle="#fff"; g.fillRect(0,0,W,head+H+legH+foot);
  g.fillStyle=XC.ink; g.font=XF(600,20); g.fillText(exp.title||"Lot Profiler",20,32);
  if (exp.sub){ g.fillStyle=XC.ink2; g.font=XF(400,12.5); g.fillText(exp.sub,20,52); }
  g.drawImage(shot,0,head,W,H); g.strokeStyle=XC.rule; g.lineWidth=1; g.strokeRect(0.5,head+0.5,W-1,H-1);
  if (exp.inc.scalebar){ const c=map.getCenter(), mpp=40075016.686*Math.cos(c.lat*Math.PI/180)/(512*Math.pow(2,map.getZoom())), s=niceScale(mpp,140), x=16, y=head+H-18;
    g.fillStyle="rgba(255,255,255,.88)"; g.fillRect(x-6,y-18,s.px+60,28); g.fillStyle=XC.ink; g.fillRect(x,y,s.px,3); g.fillRect(x,y-5,1.5,8); g.fillRect(x+s.px-1.5,y-5,1.5,8);
    g.font=XF(500,11); g.fillText(s.label,x+s.px+7,y+4); }
  if (exp.inc.north){ const x=W-26, y=head+16; g.fillStyle="rgba(255,255,255,.88)"; g.beginPath(); g.arc(x,y+10,15,0,2*Math.PI); g.fill();
    g.fillStyle=XC.ink; g.beginPath(); g.moveTo(x,y); g.lineTo(x+6,y+16); g.lineTo(x,y+12); g.lineTo(x-6,y+16); g.closePath(); g.fill();
    g.font=XF(600,9); g.textAlign="center"; g.fillText("N",x,y+25); g.textAlign="left"; }
  let y=head+H;
  if (L){ y+=24;
    if (L.ramp){ const gw=Math.min(320,W-40), gr=g.createLinearGradient(20,0,20+gw,0); L.ramp.forEach((c,i)=>gr.addColorStop(i/Math.max(1,L.ramp.length-1),c));
      g.fillStyle=gr; g.fillRect(20,y-10,gw,12); g.fillStyle=XC.ink2; g.font=XF(400,11);
      L.labels.forEach((t,i)=>{ g.textAlign=i===0?"left":i===L.labels.length-1?"right":"center"; g.fillText(t,20+gw*i/Math.max(1,L.labels.length-1),y+17); }); g.textAlign="left"; y+=38; }
    else { L.items.forEach(([c,t],i)=>{ const cx=20+(i%cols)*230, cy=y+Math.floor(i/cols)*19; g.fillStyle=c; g.fillRect(cx,cy-9,11,11); g.strokeStyle="rgba(0,0,0,.12)"; g.strokeRect(cx+.5,cy-8.5,10,10);
        g.fillStyle=XC.ink; g.font=XF(400,12); g.fillText(t.length>34?t.slice(0,33)+"…":t,cx+18,cy); }); y+=Math.ceil(n/cols)*19+8; } }
  g.fillStyle=XC.ink3; g.font=XF(400,10.5); const fy=head+H+legH+18;
  if (src) g.fillText(src,20,fy);
  g.textAlign=two?"left":"right"; g.fillText(WM,two?20:W-20,two?fy+14:fy); g.textAlign="left";
  return cv; }
function composeSection(key,k){
  const sp=st.specs[key], pies=st.opts.style==="pies"&&sp.charts, rows=(sp.rows||[]).filter(r=>!r.hid), kv=[...(sp.tiles||[]).map(t=>[t[0]+" ("+t[2]+")",t[1]]),...(sp.kv||[])], mr=(sp.mrows||[]).filter(r=>!r.hid), mc=sp.mcols||[];
  const W=Math.max(680,mr.length?250+mc.length*112:0), chartH=sp.charts?(pies?176:sp.charts.length*30+10):sp.hist?132:0;
  const top=exp.sub?0:-16, H=74+top+chartH+(rows.length?(rows.length+1)*24+14:0)+(mr.length?(mr.length+1)*26+14:0)+kv.length*24+40;
  const cv=document.createElement("canvas"); cv.width=Math.round(W*k); cv.height=Math.round(H*k); const g=cv.getContext("2d"); g.scale(k,k);
  g.fillStyle="#fff"; g.fillRect(0,0,W,H);
  g.fillStyle=XC.ink; g.font=XF(600,19); g.fillText(exp.title||sp.title,24,34);
  if (exp.sub){ g.fillStyle=XC.ink2; g.font=XF(400,12.5); g.fillText(exp.sub,24,54); }
  g.fillStyle=XC.rule; g.fillRect(24,64+top,W-48,1);
  let y=82+top; const rule=yy=>{ g.fillStyle=XC.rule; g.fillRect(24,yy,W-48,1); };
  if (sp.charts&&pies){ const n=sp.charts.length, R=56;
    sp.charts.forEach((ch,ci)=>{ const cx=24+(W-48)/n*(ci+.5), cy=y+R+6; let a=-Math.PI/2;
      ch.segs.filter(s=>s.pct>0).forEach(s=>{ const b=a+s.pct/100*2*Math.PI; g.beginPath(); g.moveTo(cx,cy); g.arc(cx,cy,R,a,b); g.closePath(); g.fillStyle=s.c; g.fill(); a=b; });
      g.beginPath(); g.arc(cx,cy,R*.58,0,2*Math.PI); g.fillStyle="#fff"; g.fill();
      g.fillStyle=XC.ink2; g.font=XF(500,12); g.textAlign="center"; g.fillText(ch.cap,cx,cy+R+20); g.textAlign="left"; }); y+=chartH; }
  else if (sp.charts){ sp.charts.forEach(ch=>{ g.fillStyle=XC.ink2; g.font=XF(500,12); g.fillText(ch.cap,24,y+12); let x=140;
      ch.segs.filter(s=>s.pct>0).forEach(s=>{ const w=(W-164)*s.pct/100; g.fillStyle=s.c; g.fillRect(x,y,w,16); x+=w; }); y+=30; }); y+=10; }
  else if (sp.hist){ const mx=Math.max(1,...sp.hist.map(b=>b[1])), bw=(W-48)/sp.hist.length;
    sp.hist.forEach(([d,p],i)=>{ const h=p/mx*96; g.fillStyle="#7E9CB8"; g.fillRect(24+i*bw+2,y+100-h,bw-4,h);
      g.fillStyle=XC.ink2; g.font=XF(400,10.5); g.textAlign="center"; g.fillText(d,24+i*bw+bw/2,y+116); g.textAlign="left"; }); y+=chartH; }
  if (rows.length){ const cw=Math.min(96,(W-300)/Math.max(1,sp.headers.length-1)); g.font=XF(600,11.5); g.fillStyle=XC.ink3; g.fillText(sp.headers[0].toUpperCase(),24,y+8);
    sp.headers.slice(1).forEach((h,j)=>{ g.textAlign="right"; g.fillText(h.toUpperCase(),W-24-(sp.headers.length-2-j)*cw,y+8); g.textAlign="left"; }); y+=14; rule(y);
    rows.forEach(r=>{ y+=24; g.fillStyle=r[0]; g.fillRect(24,y-11,11,11); g.fillStyle=XC.ink; g.font=XF(400,13); g.fillText(r[1],44,y);
      r.slice(2).forEach((v,j)=>{ g.textAlign="right"; g.fillText(v==null?"":sp.cnt&&j===r.length-3?fmt(v):fmt(v,1)+"%",W-24-(r.length-3-j)*cw,y); g.textAlign="left"; }); rule(y+7); }); y+=14; }
  if (mr.length){ const cw=(W-274)/mc.length; g.font=XF(600,11.5);
    mc.forEach((c,ci)=>{ const x=274+cw*(ci+1)-4; g.textAlign="right"; g.fillStyle=c.color||XC.ink2; g.fillText((c.name.length>16?c.name.slice(0,15)+"…":c.name),x,y+8); }); g.textAlign="left"; y+=14; rule(y);
    mr.forEach(r=>{ y+=26; if (r.color){ g.fillStyle=r.color; g.fillRect(24,y-11,11,11); } g.fillStyle=XC.ink; g.font=XF(400,13); g.fillText(plain(r[0]),r.color?44:24,y);
      r.slice(1).forEach((v,ci)=>{ g.textAlign="right"; g.fillText(plain(v),274+cw*(ci+1)-4,y); g.textAlign="left"; }); rule(y+8); }); y+=14; }
  kv.forEach(([a,b])=>{ y+=24; g.fillStyle=XC.ink2; g.font=XF(400,13); g.fillText(plain(a),24,y);
    g.fillStyle=XC.ink; g.font=XF(600,13); g.textAlign="right"; g.fillText(/data-showowner/.test(b)?"Not shown":plain(b),W-24,y); g.textAlign="left"; rule(y+8); });
  g.fillStyle=XC.ink3; g.font=XF(400,10.5); if (exp.inc.sources) g.fillText(`NYC DCP MapPLUTO ${st.P.id}`,24,H-14);
  g.textAlign="right"; g.fillText(WM,W-24,H-14); g.textAlign="left";
  return cv; }
const CRC32=(()=>{ const t=new Uint32Array(256); for (let n=0;n<256;n++){ let c=n; for (let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0; } return t; })();
function crc32(b){ let c=0xFFFFFFFF; for (const x of b) c=CRC32[(c^x)&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
function crc16(b){ let c=0xFFFF; for (const x of b){ c^=x<<8; for (let k=0;k<8;k++) c=c&0x8000?((c<<1)^0x1021)&0xFFFF:(c<<1)&0xFFFF; } return c; }
function markPixels(cv,text){
  const g=cv.getContext("2d"), W=cv.width, H=cv.height, im=g.getImageData(0,0,W,H), d=im.data, p=[...new TextEncoder().encode(text).slice(0,255)];
  const body=[p.length,...p], c=crc16(body), bits=[0x4C,0x50,...body,c>>8,c&255].flatMap(b=>[7,6,5,4,3,2,1,0].map(k=>(b>>k)&1)), n=bits.length;
  for (let y=0;y<H;y++){ const o=y*W*4+2; for (let x=0;x<W;x++){ const i=o+x*4; d[i]=(d[i]&254)|bits[x%n]; } }
  g.putImageData(im,0,0); }
async function tagPng(blob,fields){
  const b=new Uint8Array(await blob.arrayBuffer()), enc=new TextEncoder(), parts=[b.subarray(0,33)];
  for (const [k,v] of fields){ const data=new Uint8Array([...enc.encode("iTXt"),...enc.encode(k),0,0,0,0,0,...enc.encode(v)]), len=data.length-4, out=new Uint8Array(data.length+8), dv=new DataView(out.buffer);
    dv.setUint32(0,len); out.set(data,4); dv.setUint32(out.length-4,crc32(data)); parts.push(out); }
  parts.push(b.subarray(33)); return new Blob(parts,{type:"image/png"}); }
function expCanvas(k){ return exp.kind==="map"?composeMap(exp.shot,k):composeSection(exp.key,k); }
function drawExpPreview(){
  const cv=expCanvas(1), p=$("#expPrev"), box=p.parentElement, s=Math.min(1,(box.clientWidth-2)/cv.width,360/cv.height);
  p.width=Math.round(cv.width*s*2); p.height=Math.round(cv.height*s*2); p.style.width=Math.round(cv.width*s)+"px"; p.style.height=Math.round(cv.height*s)+"px";
  const g=p.getContext("2d"); g.scale(s*2,s*2); g.drawImage(cv,0,0);
  $("#expPx").textContent=`${fmt(cv.width*exp.scale)} × ${fmt(cv.height*exp.scale)} px`;
  $$("#expSize button").forEach(b=>b.classList.toggle("on",+b.dataset.s===exp.scale)); $("#expInc").hidden=exp.kind!=="map"; }
async function openExport(kind,key){
  exp.kind=kind; exp.key=key; exp.title=kind==="map"?(st.sel||st.peek!=null?$("#areaName").textContent:"Lot Profiler"):st.specs[key].title;
  exp.sub=`${kind==="map"?(st.map.fill?(VIEW_LABEL[st.colorBy]||st.colorBy):"Zoning districts"):$("#areaName").textContent}  ·  MapPLUTO ${st.P.id}`;
  if (kind==="map"){ $("#mapPng").disabled=true; try{ exp.shot=await grabMap(); }finally{ $("#mapPng").disabled=false; } }
  $("#expTitle").value=exp.title; $("#expSub").value=exp.sub; $("#expDlg").hidden=false;
  try{ drawExpPreview(); }catch(err){ console.warn("image preview:",err); $("#expDlg").hidden=true; toast(st.map.basemap==="sat"?"The satellite imagery can't be saved in an image. Switch the basemap to Map and try again.":"The image couldn't be made."); return; }
  $("#expTitle").focus(); }
async function saveExport(){
  const btn=$("#expGo"); btn.disabled=true;
  try{ const cv=exp.kind==="map"?composeMap(await hiResMap(exp.scale),exp.scale):composeSection(exp.key,exp.scale);
    const now=new Date(), day=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
    try{ markPixels(cv,`LP|pogue242/lot-profiler|${st.P.id}|${day}`); }catch(err){ console.warn("image mark:",err); }
    cv.toBlob(async b=>{ if (b){ try{ b=await tagPng(b,[["Software",WM],["Source",`NYC DCP MapPLUTO ${st.P.id}`],["Creation Time",now.toISOString()],["Title",exp.title||""],["Description",exp.sub||""]]); }catch(err){ console.warn("image tags:",err); }
        download(b,`${slug(exp.title||"lot-profiler")}-${exp.kind==="map"?"map":exp.key}-${st.P.id}.png`); } else toast("The image couldn't be saved."); btn.disabled=false; $("#expDlg").hidden=true; }); }
  catch(err){ console.warn("image:",err); toast("The image couldn't be saved."); btn.disabled=false; } }
function wireExport(){
  const d=$("#expDlg");
  d.addEventListener("click",e=>{ if (e.target===d||e.target.closest("[data-expclose]")) d.hidden=true;
    const b=e.target.closest("[data-s]"); if (b){ exp.scale=+b.dataset.s; drawExpPreview(); } });
  $("#expTitle").oninput=e=>{ exp.title=e.target.value; drawExpPreview(); };
  $("#expSub").oninput=e=>{ exp.sub=e.target.value; drawExpPreview(); };
  $("#expInc").onchange=e=>{ const t=e.target.closest("[data-inc]"); if (t){ exp.inc[t.dataset.inc]=t.checked; drawExpPreview(); } };
  $("#expGo").onclick=saveExport;
  addEventListener("keydown",e=>{ if (e.key==="Escape"&&!d.hidden) d.hidden=true; }); }

const ADDR_WORDS={st:"street",str:"street",ave:"avenue",av:"avenue",avn:"avenue",rd:"road",pl:"place",blvd:"boulevard",pkwy:"parkway",pky:"parkway",dr:"drive",ln:"lane",ct:"court",
  ter:"terrace",terr:"terrace",sq:"square",hwy:"highway",expy:"expressway",tpke:"turnpike",plz:"plaza",cres:"crescent",bway:"broadway",saint:"street",ste:"street",e:"east",w:"west",n:"north",s:"south",
  first:"1",second:"2",third:"3",fourth:"4",fifth:"5",sixth:"6",seventh:"7",eighth:"8",ninth:"9",tenth:"10",eleventh:"11",twelfth:"12"};
const DIRS=new Set(["e","w","n","s"]);
const SUFFIX=new Set(["street","avenue","road","place","boulevard","parkway","drive","lane","court","terrace","square","highway","expressway","turnpike","plaza","crescent","way","walk","loop","path","slip","row","oval","alley"]);
function normAddr(raw, partial){
  const t=raw.toLowerCase().replace(/(\d)-(\d)/g,"$1$2").replace(/[.,#']/g," ").replace(/\b(\d+)(st|nd|rd|th)\b/g,"$1").replace(partial?/(\d)(s|st|n|nd|r|rd|t|th)$/:/$^/,"$1").split(/\s+/).filter(Boolean);
  return t.map((w,k)=>{ const last=k===t.length-1, x=ADDR_WORDS[w];
    if (!x) return w; if (DIRS.has(w)) return last||/^av/.test(t[k-1]||"")?w:x; return partial&&last&&w.length<2?w:x; }).join(" ");
}
function parseLookup(q){
  const s=q.toLowerCase().trim(); if (/^\d{10}$/.test(s)) return {bbl:+s};
  let boro=null, t=s;
  for (const [w,c] of Object.entries(BORO_WORD)){ const re=new RegExp(`^${w}\\b[\\s,-]*`); if (re.test(t)){ boro=c; t=t.replace(re,""); break; } }
  const kw=/\b(block|blk|lot)\b/.test(t);
  t=t.replace(/\b(block|blk|lot)\b\.?/g," ").replace(/[,/-]/g," ").trim();
  if (!/^\d+(\s+\d+){0,2}$/.test(t)) return null;
  const n=t.split(/\s+/).map(Number);
  if (boro==null && n.length===3 && n[0]>=1 && n[0]<=5) boro=n.shift();
  else if (boro==null && n.length===2 && !kw && n[0]>=1 && n[0]<=5 && /^\d[\s\-/]/.test(s)) boro=n.shift();
  if (n.length>2 || n[0]>99999 || (n[1]!=null && n[1]>9999)) return null;
  if (n.length===1 && boro==null && !kw) return null;
  return {boro, block:n[0], lot:n[1]};
}
const titleCase=s=>s.toLowerCase().replace(/(^|[\s\-\/(])([a-z])/g,(m,p,c)=>p+c.toUpperCase());
const ordinal=n=>{ const v=+n, t=v%100; return n+(t>=11&&t<=13?"th":["th","st","nd","rd"][v%10]||"th"); };
const prettyStreet=s=>titleCase(s.toLowerCase().replace(/\b(\d+)(?= (street|avenue|road|drive|place|lane|terrace|court|walk|way|loop)\b)/g,m=>ordinal(m)));
function prettyAddr(p){ const name=String(p.name||p.label||""), h=String(p.housenumber||"");
  const out=h&&name.toLowerCase().startsWith(h.toLowerCase()+" ")?h+" "+prettyStreet(name.slice(h.length+1)):prettyStreet(name);
  return out.replace(/\bB'way\b/g,"Broadway").replace(/\b([A-Z][a-z]{1,3})\b/g,w=>/[aeiouy]/i.test(w)?w:w.toUpperCase()); }
const BORO_TAIL=[["staten island",5],["the bronx",2],["bronx",2],["brooklyn",3],["bklyn",3],["queens",4],["manhattan",1],["new york",1],["mn",1],["bx",2],["bk",3],["qn",4],["qns",4],["si",5]];
function cleanQuery(raw){
  let s=raw.toLowerCase().replace(/[’`]/g,"'").replace(/\s*&\s*|\s+\/\s+/g," & ").replace(/[;,]/g," , ").replace(/\s+/g," ").trim(), boro=null, cut=true;
  s=s.replace(/\s(apt|apartment|unit|ste|suite|fl|floor|rm|room|ph|bsmt)\.?\s*#?\s*[a-z]?\d[a-z0-9-]*\b/g,"").replace(/\s(apt|apartment|unit|suite)\.?\s+[a-z]\b/g,"").replace(/\s#\s*[a-z0-9-]+/g,"");
  while (cut){ cut=false; const before=s;
    s=s.replace(/\s*,\s*$/,"").replace(/(\S)\s+\d{5}(-\d{4})?$/,"$1").replace(/\s+(usa|us|united states|ny|n\.y\.|nyc|new york city|new york state)$/,"");
    for (const [w,c] of BORO_TAIL){ const m=new RegExp(`^(.+\\S)[\\s,]+${w.replace(" ","\\s+")}$`).exec(s); if (m&&!(w==="new york"&&m[1].split(" ").length<2)){ s=m[1]; boro=boro||c; break; } }
    cut=s!==before; }
  return {text:s.replace(/\s*,\s*/g," ").replace(/\s+/g," ").trim(), boro};
}
function splitAddr(n){ const m=/^(\d+[a-z]?)\s+(.+)$/.exec(n); return m&&!SUFFIX.has(m[2])?[m[1],m[2]]:["",n]; }
function streetIndex(P){ if (P.streetIdx) return P.streetIdx; if (!P.addr) return null;
  const N=P.addrNorm||(P.addrNorm=P.addr.map(a=>normAddr(a))), M=new Map();
  for (let i=0;i<N.length;i++){ const s=splitAddr(N[i])[1]; if (!s) continue; const a=M.get(s); if (a) a.push(i); else M.set(s,[i]); }
  return P.streetIdx=M; }
function editDist(a,b,max){ if (Math.abs(a.length-b.length)>max) return max+1; let p2=null, p=Array.from({length:b.length+1},(_,j)=>j);
  for (let i=1;i<=a.length;i++){ const c=[i]; let lo=i;
    for (let j=1;j<=b.length;j++){ let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); if (i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) v=Math.min(v,p2[j-2]+1); c.push(v); if (v<lo) lo=v; }
    if (lo>max) return max+1; p2=p; p=c; }
  return p[b.length]; }
function fixStreet(P,s){ const M=streetIndex(P); if (!M||!s) return null; if (M.has(s)) return s;
  const dig=s.replace(/\D/g,""), max=s.length<=7?1:2; let best=null, bd=max+1, bc=0;
  for (const [k,v] of M){ if (Math.abs(k.length-s.length)>max||k.replace(/\D/g,"")!==dig) continue; const d=editDist(s,k,max); if (d<bd||(d===bd&&v.length>bc)){ best=k; bd=d; bc=v.length; } }
  return best; }
function streetLots(P,s){ const M=streetIndex(P); if (!M) return [];
  const c=[s,"west "+s,"east "+s,"north "+s,"south "+s]; if (!/ (street|avenue|road|place|boulevard|parkway|drive|lane|court|terrace)$/.test(s)) c.push(s+" street",s+" avenue",s+" road",s+" place");
  let out=[]; for (const k of c){ const v=M.get(k); if (v) out=out.concat(v); }
  if (!out.length){ const f=fixStreet(P,s); if (f) out=M.get(f); }
  return out; }
function crossings(P,a,b,boro){
  const A=streetLots(P,a), B=streetLots(P,b), C=90, g=new Map(), key=(x,y)=>x+","+y, inB=i=>!boro||Math.floor(P.bbl[i]/1e9)===boro;
  if (!A.length||!B.length) return [];
  for (const j of B){ if (!inB(j)) continue; const k=key(Math.floor(P.X[j]/C),Math.floor(P.Y[j]/C)), L=g.get(k); if (L) L.push(j); else g.set(k,[j]); }
  const pairs=[];
  for (const i of A){ if (!inB(i)) continue; const cx=Math.floor(P.X[i]/C), cy=Math.floor(P.Y[i]/C);
    for (let dx=-1;dx<=1;dx++) for (let dy=-1;dy<=1;dy++){ const L=g.get(key(cx+dx,cy+dy)); if (!L) continue;
      for (const j of L){ if (j===i) continue; const d=Math.hypot(P.X[i]-P.X[j],P.Y[i]-P.Y[j]); if (d<=C) pairs.push([d,i,j]); } } }
  pairs.sort((p,q)=>p[0]-q[0]); let out=[];
  for (const [,i,j] of pairs){ const x=(P.X[i]+P.X[j])/2, y=(P.Y[i]+P.Y[j])/2; if (out.some(o=>Math.hypot(o.x-x,o.y-y)<600)) continue;
    out.push({x,y,lng:(P.lng[i]+P.lng[j])/2,lat:(P.lat[i]+P.lat[j])/2,boro:Math.floor(P.bbl[i]/1e9),a:splitAddr(P.addrNorm[i])[1],b:splitAddr(P.addrNorm[j])[1]}); if (out.length>=3) break; }
  if (map){ const c=map.getCenter(), d=o=>Math.hypot((o.lng-c.lng)*Math.cos(c.lat*Math.PI/180),o.lat-c.lat); out.sort((u,v)=>d(u)-d(v)); }
  return out; }
const GEO="https://geosearch.planninglabs.nyc/v2/", GEO_BOX="&boundary.rect.min_lon=-74.2923&boundary.rect.max_lon=-73.618&boundary.rect.min_lat=40.4772&boundary.rect.max_lat=40.9581", geoCache=new Map();
function geoFetch(ep,text,focus){
  const url=GEO+ep+"?text="+encodeURIComponent(text)+(ep==="search"?GEO_BOX+"&size=10":"")+(focus?`&focus.point.lat=${focus[1].toFixed(3)}&focus.point.lon=${focus[0].toFixed(3)}`:"");
  if (!geoCache.has(url)){ const ac=new AbortController(), to=setTimeout(()=>ac.abort(),5000);
    const job=fetch(url,{signal:ac.signal}).then(r=>{ if (!r.ok) throw new Error(r.status); return r.json(); }).then(d=>d.features||[]).finally(()=>clearTimeout(to));
    geoCache.set(url,job); job.catch(()=>geoCache.delete(url)); }
  return geoCache.get(url); }
function parseAddr(c){ const m=/^(\d+(?:-\d+)?[a-z]?)\s+(.+)$/.exec(c); if (!m) return {street:normAddr(c,false)};
  const st=normAddr(m[2],false); return SUFFIX.has(st)?{street:normAddr(c,false)}:{num:m[1].replace("-",""),rawNum:m[1],street:st}; }
const looseSame=(a,b)=>a===b||a.includes(b)||b.includes(a)||a.split(" ").some(w=>w.length>=4&&b.split(" ").includes(w));
function addrHits(P,fs,q,strict){ const out=[], seen=new Set();
  for (const f of fs){ const p=f.properties||{}, pad=p.addendum&&p.addendum.pad, bbl=pad&&+pad.bbl; if (!bbl||!p.borough||seen.has(bbl)) continue;
    if (strict&&q.num&&String(p.housenumber||"").replace("-","").toLowerCase()!==q.num) continue;
    if (strict&&q.street&&!looseSame(normAddr(p.street||p.name||"",false),q.street)) continue;
    seen.add(bbl); const [lng,lat]=f.geometry.coordinates, i=P.bblIdx.get(bbl), boro=Math.floor(bbl/1e9), label=prettyAddr(p), fs=normAddr(p.street||"",false);
    const score=(q.num&&String(p.housenumber||"").replace("-","").toLowerCase()===q.num?2:0)+(q.street&&fs?(fs===q.street?3:editDist(fs,q.street,2)<=2?2:fs.startsWith(q.street)?1:0):0);
    out.push({grp:"addr",boro,label,score,sub:BORO[boro]+(i==null?" · not a PLUTO lot":""),
      go:()=>{ if (i!=null) return peekLot(bbl,true); map.flyTo({center:[lng,lat],zoom:Math.max(map.getZoom(),17),duration:600}); toast(`${label} is BBL ${bbl}, which isn't a lot in PLUTO ${P.id}.`); }}); }
  const ranked=out.map((h,k)=>[h.score,k,h]).sort((x,y)=>y[0]-x[0]||x[1]-y[1]).map(x=>x[2]);
  return (q.boro?ranked.filter(h=>h.boro===q.boro):ranked).slice(0,5); }
async function addrSearch(P,c,q){
  const named=/\b(manhattan|bronx|brooklyn|queens|staten island)\b/.test(c), txt=c+(q.boro&&!named?" "+BORO[q.boro].toLowerCase():"");
  const fc=!q.boro&&map?[map.getCenter().lng,map.getCenter().lat]:null;
  let h=addrHits(P,await geoFetch("autocomplete",txt,fc),q,false); if (h.length) return {h};
  h=addrHits(P,await geoFetch("search",txt,fc),q,true); if (h.length) return {h};
  const fx=q.num&&q.street&&fixStreet(P,q.street);
  if (fx&&fx!==q.street){ const t2=(q.rawNum?q.rawNum+" ":"")+fx+(q.boro?" "+BORO[q.boro].toLowerCase():"");
    h=addrHits(P,await geoFetch("autocomplete",t2,fc),{...q,street:fx},false); if (h.length) return {h,fixed:(q.rawNum?q.rawNum+" ":"")+prettyStreet(fx)}; }
  return {h:[],near:q.num&&q.street?nearNumbers(P,q):[]}; }
function nearNumbers(P,q){ const L=streetLots(P,q.street), num=parseInt(q.num,10), near=[];
  for (const i of L){ if (q.boro&&Math.floor(P.bbl[i]/1e9)!==q.boro) continue; const h=parseInt(P.addrNorm[i],10); if (!(h>=0)) continue; near.push([Math.abs(h-num)+((h-num)%2?1e6:0),i]); }
  return near.sort((x,y)=>x[0]-y[0]).slice(0,3).map(([,i])=>({grp:"addr",label:niceAddr(P.addr[i]),sub:`${BORO[Math.floor(P.bbl[i]/1e9)]} · closest number listed`,go:()=>peekLot(Math.round(P.bbl[i]),true)})); }
function localAddr(P,q,boro){ if (!P.addrLower) return [];
  const A=P.addrLower, N=P.addrNorm||(P.addrNorm=P.addr.map(a=>normAddr(a))), nq=normAddr(q,true), out=[], inB=i=>!boro||Math.floor(P.bbl[i]/1e9)===boro;
  for (let i=0;i<A.length&&out.length<5;i++) if (inB(i)&&(A[i].startsWith(q)||N[i].startsWith(nq))) out.push(i);
  return out.map(i=>({grp:"addr",label:niceAddr(P.addr[i]),sub:BORO[Math.floor(P.bbl[i]/1e9)],go:()=>peekLot(Math.round(P.bbl[i]),true)})); }
const NBHD_ALIAS={lic:"long island city",ues:"upper east side",uws:"upper west side",les:"lower east side",fidi:"financial district",bedstuy:"bedford stuyvesant","bed stuy":"bedford stuyvesant",
  wburg:"williamsburg",billyburg:"williamsburg",pls:"prospect lefferts",plg:"prospect lefferts","hells kitchen":"hell s kitchen",hk:"hell s kitchen",soho:"soho",noho:"noho",dumbo:"dumbo",
  "bk heights":"brooklyn heights",stuy:"stuyvesant",ridgewood:"ridgewood",ews:"east williamsburg",ew:"east williamsburg"};
const AREA_SUB={nta:"Neighborhood",tract:"Census tract",cd:"Community district",cdta:"CDTA",boro:"Borough"}, NTA_BORO={MN:1,BX:2,BK:3,QN:4,SI:5};
const akey=s=>s.toLowerCase().replace(/[^a-z0-9.]+/g," ").trim();
function areaHit(a){ const b=areaBoro(a);
  return {grp:"place",label:a.name,sub:AREA_SUB[a.kind]+(b&&a.kind!=="tract"&&a.kind!=="boro"&&!a.name.includes(BORO[b])?", "+BORO[b]:""),
    go:()=>{ if (GEO_KINDS[a.kind]) st.geoKind=a.kind; setMode(a.kind==="nta"?"area":a.kind==="tract"?"tract":"geo"); select({type:"area",kind:a.kind,code:a.code},true,{map:true}); }}; }
const BORO_RX="manhattan|mn|bronx|the bronx|bx|brooklyn|bklyn|bk|queens|qns|qn|staten island|si";
const boroOf=w=>{ if (!w) return null; w=w.replace(/\s+/g," "); return BORO_WORD[w]||({"the bronx":2,bklyn:3,qns:4})[w]||null; };
function codeHits(P,c,boro0){ const out=[], add=(k,code)=>{ const i=P.areaIdx.get(k+":"+code); if (i!=null&&!out.some(h=>h.code===k+code)) out.push({...areaHit(P.areas[i]),code:k+code}); };
  let m;
  if ((m=new RegExp(`^(?:(${BORO_RX})\\s*)?(?:cd|cb|community\\s+(?:district|board)|district|board)\\s*#?(\\d{1,3})(?:\\s+(${BORO_RX}))?$`).exec(c))){ const n=+m[2], b=boroOf(m[1]||m[3])||boro0;
    if (n>100) add("cd",String(n)); else if (b) add("cd",String(b*100+n)); else for (let k=1;k<=5;k++) add("cd",String(k*100+n)); }
  if ((m=new RegExp(`^(mn|bx|bk|qn|si)\\s*(\\d{1,2})$`).exec(c))){ const b=boroOf(m[1]), n=+m[2], ct=()=>add("cdta",m[1].toUpperCase()+String(n).padStart(2,"0")); if (m[2].length===2) ct(); add("cd",String(b*100+n)); ct(); }
  if ((m=new RegExp(`^(?:(${BORO_RX})\\s+)?(?:census\\s+)?(?:tract|ct)\\s*(\\d{1,4}(?:\\.\\d{1,2})?)(?:\\s+(${BORO_RX}))?$`).exec(c))){ const t=String(Math.round(+m[2]*100)).padStart(6,"0"), b=boroOf(m[1]||m[3])||boro0;
    for (let k=1;k<=5;k++) if (!b||b===k) add("tract",k+t); }
  return out; }
const areaBoro=a=>a.kind==="nta"||a.kind==="cdta"?NTA_BORO[a.code.slice(0,2)]:a.kind==="cd"?Math.floor(+a.code/100):a.kind==="tract"||a.kind==="boro"?+a.code[0]:null;
function placeHits(P,c,boro){ if (!P.areas||c.length<3) return []; let q=akey(c); q=NBHD_ALIAS[q]||q; const qs=" "+q, rank={nta:0,boro:1,cdta:2,cd:3}, out=[];
  for (const a of P.areas){ if (!a.name||a.kind==="tract"||rank[a.kind]==null) continue; if (boro&&a.kind!=="boro"&&areaBoro(a)!==boro) continue;
    const n=" "+akey(a.name); if (n.includes(qs)) out.push([n.startsWith(qs)?0:1,rank[a.kind],a]); }
  return out.sort((x,y)=>x[0]-y[0]||x[1]-y[1]).slice(0,5).map(x=>areaHit(x[2])); }
function stationHits(c){ if (!st.T||c.length<2) return []; const q=c, sq=normAddr(q.replace(/-/g," "),true), out=[];
  const net=/^(lirr|long island rail ?road|metro.?north|mnr|path)$/.test(q)?(/^(lirr|long)/.test(q)?"LIRR":/^path/.test(q)?"PATH":"MNR"):null;
  const ok=n=>{ const a=n.toLowerCase(), b=normAddr(n.replace(/-/g," "),false); return a.startsWith(q)||b.startsWith(sq)?2:a.includes(q)||b.includes(sq)?1:0; };
  if (!net) st.T.stations.forEach((s,k)=>{ const r=ok(s.name); if (r) out.push([r,{grp:"station",label:s.name,sub:s.routes.join(" "),go:()=>{ map.flyTo({center:[s.lng,s.lat],zoom:16,duration:700}); map.once("moveend",()=>stationPopup(k)); }}]); });
  st.T.other.forEach((s,k)=>{ const r=net?(s.net===net?1:0):ok(s.name); if (r) out.push([r,{grp:"station",label:s.name,sub:netLabel(s),go:()=>{ map.flyTo({center:[s.lng,s.lat],zoom:16,duration:700}); map.once("moveend",()=>otherPopup(k)); }}]); });
  return out.sort((a,b)=>b[0]-a[0]).slice(0,net?8:4).map(x=>x[1]); }
function lotHits(P,raw){ const lk=parseLookup(raw), out=[]; if (!lk) return out;
  const lotHit=i=>{ const p=bblParts(P.bbl[i]); return {grp:"lot",label:addrOf(P,i)||"BBL "+Math.round(P.bbl[i]),sub:`${BORO[p.boro]} block ${p.block}, lot ${p.lot}`,go:()=>peekLot(Math.round(P.bbl[i]),true)}; };
  if (lk.bbl){ const i=P.bblIdx.get(lk.bbl); if (i!=null) out.push(lotHit(i)); else out.push({grp:"lot",none:true,label:`No lot with BBL ${lk.bbl}`,sub:"",go:()=>{}}); return out; }
  for (const key of P.blockIdx.keys()){ if (key%1e5!==lk.block||(lk.boro!=null&&Math.floor(key/1e5)!==lk.boro)) continue;
    if (lk.lot!=null){ const i=P.bblIdx.get(key*1e4+lk.lot); if (i!=null) out.push(lotHit(i)); }
    else out.push({grp:"lot",label:blockName(key),sub:`${fmt(P.blkCount[P.blockIdx.get(key)])} lots`,go:()=>{ setMode("block"); select({type:"blocks",keys:[key]},true,{map:true}); }}); }
  if (!out.length) out.push({grp:"lot",none:true,label:`No ${lk.lot!=null?"lot":"block"} ${lk.block}${lk.lot!=null?"-"+lk.lot:""}${lk.boro?" in "+BORO[lk.boro]:""}`,sub:"",go:()=>{}});
  return out.slice(0,6); }
function pointHit(P,c){ const m=/^(-?\d{1,3}\.\d+)\s*[, ]\s*(-?\d{1,3}\.\d+)$/.exec(c); if (!m) return null; let a=+m[1], b=+m[2]; if (Math.abs(a)>Math.abs(b)) [a,b]=[b,a];
  const lat=a, lng=b; if (lat<40.4||lat>41.1||lng<-74.4||lng>-73.5) return null;
  return {grp:"lot",label:`${lat.toFixed(5)}, ${lng.toFixed(5)}`,sub:"Point on the map",go:()=>{ map.flyTo({center:[lng,lat],zoom:Math.max(map.getZoom(),17),duration:600});
    map.once("moveend",()=>{ const f=map.queryRenderedFeatures(map.project([lng,lat]),{layers:["lots"]}); if (f.length) peekLot(Math.round(P.bbl[f[0].id]),false); }); }}; }
function crossHits(P,c,boro){ const m=/^(?:corner of\s+)?(.+?)\s+(?:and|&|at|@|x)\s+(.+)$/.exec(c); if (!m||!P.addrNorm&&!P.addr) return null;
  const a=normAddr(m[1],false), b=normAddr(m[2],false); if (splitAddr(a)[0]||splitAddr(b)[0]||/^\d+$/.test(a)||/^\d+$/.test(b)) return null;
  return crossings(P,a,b,boro).map(x=>({grp:"cross",label:`${prettyStreet(x.a)} & ${prettyStreet(x.b)}`,sub:BORO[x.boro],
    go:()=>map.flyTo({center:[x.lng,x.lat],zoom:Math.max(map.getZoom(),17.5),duration:700})})); }
const hlRx=raw=>{ const t=[...new Set(raw.toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>=2))].sort((a,b)=>b.length-a.length); return t.length?new RegExp(`(^|[^a-z0-9])(${t.join("|")})`,"gi"):null; };
function buildSearch(){
  const inp=$("#q"), res=$("#qres"); let hits=[], cur=-1, t=null, seq=0, pending=false, wantGo=false, typing=false, fixed="", raw="";
  const HEAD={addr:"Addresses",cross:"Intersections",lot:"Lots",place:"Areas",station:"Stations"};
  const draw=()=>{ const rx=hlRx(raw), hl=s=>{ const e=esc(s); return rx?e.replace(rx,(m,p,w)=>p+"<b>"+w+"</b>"):e; };
    inp.setAttribute("aria-expanded",String(hits.length>0||pending)); if (cur>=0) inp.setAttribute("aria-activedescendant","qr-"+cur); else inp.removeAttribute("aria-activedescendant");
    let html="", g=null;
    hits.forEach((h,k)=>{ if (h.grp!==g){ g=h.grp; html+=`<li class="qh" role="presentation">${HEAD[g]}${g==="addr"&&fixed?` <span>for ${esc(fixed)}</span>`:""}</li>`; }
      html+=h.none?`<li class="qn" role="presentation">${esc(h.label)}</li>`:`<li class="qo" role="option" id="qr-${k}" data-k="${k}" aria-selected="${k===cur}"><span class="qm">${hl(h.label)}</span><span class="qs">${esc(h.sub||"")}</span></li>`; });
    if (pending) html+=`<li class="qn" role="presentation">Looking up addresses…</li>`;
    else if (!hits.length&&raw.length>=3) html+=`<li class="qn" role="presentation">No matches for “${esc(raw)}”${/^1[01]\d{3}$/.test(raw)?". ZIP codes aren't searchable; try an address or neighborhood.":""}</li>`;
    res.innerHTML=html; };
  const go=h=>{ if (!h||h.none) return; res.innerHTML=""; hits=[]; inp.setAttribute("aria-expanded","false"); inp.value=h.label; h.go(); setTimeout(()=>{ const a=$("#areaName"); if (a) a.focus({preventScroll:false}); else inp.blur(); },60); };
  const order=(list,numFirst)=>{ const o=numFirst?["addr","cross","lot","place","station"]:["place","station","cross","addr","lot"]; return list.map((h,k)=>[o.indexOf(h.grp),k,h]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]); };
  const finish=()=>{ cur=hits.findIndex(h=>!h.none); if (cur<0) cur=-1; draw(); if (wantGo&&!pending){ wantGo=false; go(hits.find(h=>!h.none)); } };
  const run=()=>{ typing=false; const P=st.P, my=++seq; raw=inp.value.trim(); fixed=""; hits=[]; pending=false; cur=-1;
    if (raw.length<2){ wantGo=false; return draw(); }
    const {text:c, boro}=cleanQuery(raw), numFirst=/^\d/.test(c), pt=pointHit(P,c);
    if (pt){ hits=[pt]; return finish(); }
    const lots=lotHits(P,raw), codes=codeHits(P,c,boro), cross=crossHits(P,c,boro);
    const seenL=new Set(), local=[...lots,...(cross||[]),...codes,...placeHits(P,c,boro),...stationHits(c)].filter(h=>{ const k=h.grp+h.label; if (seenL.has(k)) return false; seenL.add(k); return true; });
    const cap=h=>!numFirst&&local.some(x=>x.grp==="place"||x.grp==="station")?h.slice(0,3):h;
    const lk=parseLookup(raw), wantAddr=!lk&&!codes.length&&!(cross&&cross.length)&&c.length>=3&&/[a-z]/.test(c);
    hits=order(local,numFirst);
    if (!wantAddr) return finish();
    pending=true; draw();
    const aText=cross?c.split(/\s+(?:and|&|at|@|x)\s+/)[0].replace(/^corner of\s+/,""):c, q={...parseAddr(aText),boro};
    addrSearch(P,aText,q).then(r=>{ if (my!==seq) return; pending=false; fixed=r.fixed||""; hits=order([...local,...cap(r.h.length?r.h:r.near)],numFirst); finish(); },
      ()=>{ if (my!==seq) return; pending=false; hits=order([...local,...localAddr(P,c,boro)],numFirst); finish(); }); };
  inp.oninput=()=>{ clearTimeout(t); typing=true; t=setTimeout(run,110); };
  inp.onkeydown=e=>{ const opts=hits.map((h,k)=>h.none?-1:k).filter(k=>k>=0);
    if (e.key==="Enter"){ e.preventDefault(); if (typing||pending){ wantGo=true; return; } if (cur>=0) go(hits[cur]); else if (opts.length) go(hits[opts[0]]); return; }
    if (!opts.length) return;
    if (e.key==="ArrowDown"){ const n=opts.find(k=>k>cur); cur=n==null?opts[opts.length-1]:n; draw(); e.preventDefault(); }
    else if (e.key==="ArrowUp"){ const p=[...opts].reverse().find(k=>k<cur); cur=p==null?opts[0]:p; draw(); e.preventDefault(); }
    else if (e.key==="Escape"){ hits=[]; pending=false; raw=""; draw(); } };
  inp.onfocus=()=>{ if (inp.value.trim().length>=2&&!hits.length) run(); };
  res.onmousedown=e=>{ const li=e.target.closest("li.qo"); if (li){ e.preventDefault(); go(hits[+li.dataset.k]); } };
  inp.onblur=()=>setTimeout(()=>{ res.innerHTML=""; inp.setAttribute("aria-expanded","false"); hits=[]; },150);
  const warm=P=>P.addrReady&&P.addrReady.then(()=>setTimeout(()=>{ try{ streetIndex(P); }catch(_){} },1500));
  warm(st.P);
}

function openGuide(on){
  const g=$("#guide"), b=$("#guideBtn"); g.hidden=!on; b.setAttribute("aria-expanded",on); b.classList.toggle("on",on);
  if (on) g.focus({preventScroll:true});
  $$(".gpulse").forEach(x=>x.classList.remove("gpulse"));
}
function wireGuide(){
  $("#guideBtn").onclick=()=>openGuide($("#guide").hidden);
  $("#guide").addEventListener("click",e=>{ if (e.target.closest("[data-gclose]")) openGuide(false); });

  const pulse=e=>{ const li=e.target.closest("[data-gfocus]"); $$(".gpulse").forEach(x=>x.classList.remove("gpulse"));
    if (!li) return; const el=$(li.dataset.gfocus); if (el && el.offsetParent) el.classList.add("gpulse"); };
  $("#guide").addEventListener("mouseover",pulse); $("#guide").addEventListener("focusin",pulse);
  $("#guide").addEventListener("mouseleave",()=>$$(".gpulse").forEach(x=>x.classList.remove("gpulse")));
  document.addEventListener("click",e=>{ if (e.target.closest("[data-guide]")) openGuide(true); });
  addEventListener("keydown",e=>{ if (e.key==="Escape" && !$("#guide").hidden) openGuide(false); });
  const w=$("#welcome"), close=()=>{ w.hidden=true; try{ if ($("#welOff").checked) localStorage.setItem("lp-welcome-off","1"); }catch(_){} };
  w.addEventListener("click",e=>{ if (e.target===w||e.target.closest("[data-welclose]")) close(); if (e.target.closest("[data-welguide]")){ close(); openGuide(true); } });
  addEventListener("keydown",e=>{ if (e.key==="Escape"&&!w.hidden) close(); });
  let off=false; try{ off=!!localStorage.getItem("lp-welcome-off"); }catch(_){}
  if (!off && !navigator.webdriver) w.hidden=false;
}
function setTapMode(v){ st.tapMode=v||null; $("#tapMode").value=v||""; if (st.tapMode&&st.addMode) toggleAdd(); else setMode(st.mode); }
function toggleAdd(){ st.addMode=!st.addMode; if (st.addMode&&st.tapMode) setTapMode(null); $("#addBtn").classList.toggle("on",st.addMode); $("#addBtn").setAttribute("aria-pressed",st.addMode); $("#addBtn").textContent=st.addMode?"Adding":"＋ Add";
  setMode(st.mode); }

async function boot(){
  try{
    const styleJob=loadBaseStyle();
    st.releases=window.__LP__?window.__LP__.releases:await (await fetch("data/releases.json")).json();
    if (!st.releases.length) throw new Error("No PLUTO releases found in data/releases.json. Build one with tools/build.py.");
    const h=readHash(), want=st.releases.find(r=>r.id===h.v)||st.releases[st.releases.length-1];
    st.P=await getPack(want.id);
    if (h.c&&h.c!==want.id&&st.releases.some(r=>r.id===h.c)) st.C=await getPack(h.c);
    if (h.m&&h.m!=="zn") st.colorBy=h.m; if (PARK_NAME[h.pk]) st.opts.park=h.pk; st.lines=h.lines;
    buildColorBy();
    st.zoningFile=await getZoningFile(want); st.overlayFile=window.__LP__?null:await getOverlayFile();
    if (innerWidth<=820) $("#legend").open=false;
    initMap(await styleJob); renderTrack(); renderProfile(); wirePanel(); wireOptions(); buildSearch(); wireGuide();
    $("#tools").onclick=e=>{ const b=e.target.closest("[data-mode]"); if (!b) return; if (b.id==="geoBtn") return openGeoMenu(e); setMode(b.dataset.mode); };
    const gm=$("#geoMenu"), gb=$("#geoBtn");
    function openGeoMenu(e){ e.stopPropagation(); if (!gm.hidden){ gm.hidden=true; gb.setAttribute("aria-expanded","false"); return; }
      gm.innerHTML=`<div class="cmh">More areas<small>Click one on the map to select it</small></div>`+Object.entries(GEO_KINDS).map(([k,[,t]])=>`<button role="menuitemradio" aria-checked="${st.mode==="geo"&&k===st.geoKind}" data-g="${k}" class="${st.mode==="geo"&&k===st.geoKind?"on":""}"><b>${t}</b></button>`).join("");
      const r=gb.getBoundingClientRect(), m=$("#mapbox").getBoundingClientRect(); gm.style.left=Math.max(8,r.left-m.left)+"px"; gm.style.top=(r.bottom-m.top+6)+"px"; gm.hidden=false; gb.setAttribute("aria-expanded","true"); }
    gm.onclick=e=>{ e.stopPropagation(); const b=e.target.closest("[data-g]"); if (!b) return; st.geoKind=b.dataset.g; gm.hidden=true; gb.setAttribute("aria-expanded","false"); setMode("geo"); };
    document.addEventListener("click",e=>{ if (!gm.hidden && !e.target.closest("#geoMenu,#geoBtn")){ gm.hidden=true; gb.setAttribute("aria-expanded","false"); } });
    $("#measBtn").onclick=()=>setMode(st.mode==="measure"?"view":"measure");
    $("#hint").onclick=e=>{ const b=e.target.closest("[data-r]"); if(!b) return; st.radiusPreset=+b.dataset.r; setMode("radius"); };
    $("#hint").addEventListener("click",e=>{ const k=e.target.closest("[data-mk]"); if (k){ meas.kind=k.dataset.mk; meas.pts=[]; meas.done=false; setMode("measure"); drawMeas(); return; }
      if (e.target.closest("[data-mdone]")){ meas.done=true; drawMeas(); return; }
      if (e.target.closest("[data-mclear]")){ meas.pts=[]; meas.done=false; drawMeas(); return; } });
    $("#mapPng").onclick=()=>openExport("map"); wireExport();
    $("#hint").addEventListener("click",e=>{ const E=st.ple; if (!E) return; const t=e.target.closest("[data-plt]");
      if (t){ E.tool=t.dataset.plt; E.p0=null; setMode("pledit"); drawPLEdit(); return; }
      if (e.target.closest("[data-plcurve]")){ plSave(); const L=st.lines[E.li]; L.angled=!L.angled||undefined; if (!L.angled) delete L.angled; plRefresh(); setMode("pledit"); return; }
      if (e.target.closest("[data-pldone]")) setMode("view"); });
    $("#hint").addEventListener("click",e=>{ if (e.target.closest("[data-doneadd]")){ st.addTo=null; setMode("view"); renderProfile(); } });

    const cm=$("#clipMenu"), cb=$("#clipBtn");
    const drawMenu=()=>{ cm.innerHTML=`<div class="cmh">Lot inclusion<small>Radius, walkshed and drawn selections</small></div>`+
      Object.keys(CLIP_NAME).map(k=>`<button role="menuitemradio" aria-checked="${k===st.clip}" data-c="${k}" class="${k===st.clip?"on":""}"><b>${CLIP_NAME[k]}${k==="touch"?" <em>default</em>":""}</b><span>${CLIP_DESC[k]}</span></button>`).join("")+
      (clipTargets().length?`<label class="cmall"><input type="checkbox" id="clipApply" checked> Apply to current selection</label>`:"");
      const r=cb.getBoundingClientRect(), m=$("#mapbox").getBoundingClientRect(); cm.style.left=Math.max(8,r.left-m.left-150)+"px"; cm.style.top=(r.bottom-m.top+6)+"px"; };
    cb.onclick=e=>{ e.stopPropagation(); const open=cm.hidden; if (open) drawMenu(); cm.hidden=!open; cb.setAttribute("aria-expanded",open); };
    cm.onclick=e=>{ e.stopPropagation(); const b=e.target.closest("[data-c]"); if (!b) return; const v=b.dataset.c, all=$("#clipApply");
      st.clip=v; cm.hidden=true; cb.setAttribute("aria-expanded","false");
      if (all&&all.checked&&clipTargets().length) applyClip(v); else toast(`Lot inclusion: ${CLIP_NAME[v].toLowerCase()}.`);
      if (st.mode==="radius"||st.mode==="poly") setMode(st.mode); };
    document.addEventListener("click",e=>{ if (!cm.hidden && !e.target.closest("#clipMenu,#clipBtn")){ cm.hidden=true; cb.setAttribute("aria-expanded","false"); } });
    $("#clipRow").onchange=e=>{ if (e.target.matches("[data-clip]") && e.target.value) applyClip(e.target.value); if (e.target.matches("[data-park]")) setPark(e.target.value); };
    $("#clipRow").onclick=e=>{ if (e.target.closest("[data-parkinfo]")){ st.parkInfo=!st.parkInfo; renderClipRow(); } };
    $("#track").onclick=e=>{ const b=e.target.closest("[data-rel]"); if(b) switchRelease(b.dataset.rel); };
    $("#cmp").onchange=e=>setCompare(e.target.value);
    document.addEventListener("click",e=>{ const ws=e.target.closest(".wbox .wseg button");
      if (ws&&!ws.disabled){ const box=ws.closest(".wbox"), k=ws.closest("[data-wset]").dataset.wset;
        ws.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===ws)); box.dataset[k]=ws.dataset.v; st.walk[k]=k==="m"?+ws.dataset.v:ws.dataset.v;
        if (k==="m"){ const c=box.querySelector(".wcust"); c.classList.remove("on"); c.querySelector("input").value=""; } return; }
      const go=e.target.closest("[data-wgo],[data-went],[data-wline],[data-wbus],[data-wbusline]"); if (!go) return;
      const how=clickHow(e)==="out"?null:clickHow(e), {from,m}=walkFrom(go);
      if (go.dataset.wbus!=null){ const x=st.B.stops[+go.dataset.wbus];
        return applyHow({type:"radius",c:[x[0],x[1]],m,label:`Within ${miles(m)} of the ${x[2]} bus stop`,clip:st.clip},how,true); }
      if (go.dataset.went!=null){ const x=st.T.entrances[+go.dataset.went], s=st.T.byId.get(x.sid);
        return applyHow({type:"radius",c:[x.lng,x.lat],m,label:`Within ${miles(m)} of an entrance to ${s.name}`,clip:st.clip},how,true); }
      if (go.dataset.wgo){ const sel=stationSel(go.dataset.wgo,m,go.dataset.wfrom||from); if (sel) applyHow(sel,how,true); return; }
      const bl=go.dataset.wbusline!=null?+go.dataset.wbusline:null, pl=bl==null&&go.dataset.wline[0]==="#"?+go.dataset.wline.slice(1):null;
      const grp=bl!=null?busLineSel(bl,m):pl!=null?plineSel(pl,m,go.dataset.wnew!=null):lineSel(go.dataset.wline,go.dataset.net,m,from); if (!grp) return toast(bl!=null?"No stops on that route are near the loaded lots.":pl!=null&&!st.T?"Subway data is still loading.":"No stations on that line are near the loaded lots.");
      if (popup) popup.remove();
      if (st.addTo!=null && st.sels[st.addTo]){ pushUndo(); const k=st.addTo, g=st.sels[k]; st.sels[k]={...g,sel:{...g.sel,parts:[...g.sel.parts,...grp.parts]}}; st.view=st.sels.length>1?k:0; drawSelection(); renderProfile(); writeHash(); return; }
      if (how==="merge"&&st.sels.length) return applyHow(grp,how,true);
      const keep=(st.addMode||how==="new")?st.sels.map(x=>x.sel):[];
      restore(keep.concat([grp]),keep.length?keep.length:0,true,true); });
    document.addEventListener("input",e=>{ const t=e.target; if (!t.matches(".wcust input")) return; const box=t.closest(".wbox"), v=parseFloat(t.value);
      if (!(v>=0.05&&v<=3)) return; const m=+(v*1609.344).toFixed(3); box.dataset.m=m; st.walk.m=m; t.parentNode.classList.add("on");
      box.querySelectorAll('[data-wset="m"] button').forEach(b=>b.classList.remove("on")); });
    document.addEventListener("keydown",e=>{ if (e.key==="Enter"&&e.target.matches(".wcust input")){ e.preventDefault(); const b=e.target.closest(".wbox").querySelector(".wgo"); if (b) b.click(); } });
    $("#addBtn").onclick=()=>toggleAdd();
    wirePLines();
    $("#tapMode").onchange=e=>setTapMode(e.target.value);
    $("#satBtn").onclick=()=>{ st.map.basemap=st.map.basemap==="sat"?"map":"sat"; applyMapOpts(); };
    $("#basemap").onchange=e=>{ st.map.basemap=e.target.value; applyMapOpts(); };
    addEventListener("keydown",e=>{ if (e.target.matches("input,select,textarea")) return;
      if (st.mode==="pledit"&&st.ple&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"&&!e.shiftKey){ e.preventDefault(); return plUndo(); }
      if ((e.ctrlKey||e.metaKey) && (e.key.toLowerCase()==="z"||e.key.toLowerCase()==="y")){ e.preventDefault();
        return (e.key.toLowerCase()==="y"||e.shiftKey) ? redo() : undo(); }
      if (st.mode==="pline"&&(e.key==="Enter"||e.key==="Backspace")){ e.preventDefault(); if (e.key==="Enter") finishPLine(); else if (st.draft&&st.draft.length){ st.draft.pop(); if (st.draft.length<2&&(st.draftExt||st.draftPick)){ if (!st.draft.length){ st.draftExt=null; st.draftPick=null; } setMode("pline"); } drawPLines(); } return; }
      if (e.key==="Escape"&&st.mode==="pledit"&&st.ple){ if (st.ple.p0){ st.ple.p0=null; drawPLEdit(); } else setMode("view"); return; }
      if (e.key==="Escape"){ if(st.mode==="poly"||st.mode==="radius"||st.mode==="measure"||st.mode==="pline") setMode("view"); else if(popup) popup.remove(); else if (st.peek!=null) peekLot(null); }
      else if (e.key==="Enter"&&st.mode==="poly") finishPoly(clickHow(e));
      else if (e.key==="Enter"&&st.mode==="measure"){ meas.done=true; drawMeas(); }
      else if ((e.key==="["||e.key==="]") && st.sels.length>1){ const seq=["all","cmp",...st.sels.map((_,k)=>k)], at=seq.indexOf(st.view); setView(seq[(at+(e.key==="]"?1:seq.length-1))%seq.length]); }
      else if (e.key==="+"||e.key==="=") toggleAdd();
      else { const m={v:"view",l:"lot",b:"block",n:"area",a:"area",t:"tract",d:"poly",r:"radius",m:"measure"}[e.key.toLowerCase()]; if(m&&!e.metaKey&&!e.ctrlKey) setMode(m); } });
    if (h.lay==="zoning") map.once("load",()=>setLayerMode("zoning"));
    if (h.sels.length) map.once("load",()=>restore(h.sels,h.view,true));
    if (h.lot && /^\d{10}$/.test(h.lot)) map.once("load",()=>setTimeout(()=>peekLot(+h.lot,!h.sels.length),0));
    writeHash();
    try{ for (const k of Object.keys(localStorage)) if (k.startsWith("lp-lines-")) localStorage.removeItem(k); }catch(_){}
    loadTransit().catch(err=>{ console.warn("transit:",err); $("#subStatus").textContent=`Subway data didn't load (${err.message}). Run python tools/transit.py to bundle it with the site.`; });
  }catch(err){
    console.error(err); $("#loading").hidden=false;
    $("#loading").innerHTML=`<div style="max-width:420px;text-align:center;line-height:1.5"><b>The lot data didn't load.</b><br>${esc(err.message)}</div>`;
  }
}
boot();
