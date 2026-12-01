import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const V={e:'#VALUE!'},U={e:'#NUM!'},A={e:'#N/A'},G={e:'#REF!'},H={e:'#DIV/0!'},M={e:'#NAME?'},C={e:'#CIRC!'};
const isE=v=>v&&v.e;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let Q=[];
function workbook(text){
const cells=[],order=[];
const TN=v=>{
if(v===+v||v===null)return v||0;
if(isE(v))return v;
if(v===!!v)return v?1:0;
const m=/^\s*([+-]?(\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);
return m?m[3]?+m[1]/100:+m[1]:V;
};
const TT=v=>{
if(v===v+''||v===null)return v||'';
if(isE(v))return v;
if(v===!!v)return v?'TRUE':'FALSE';
return v===0?'0':+v.toPrecision(15)+'';
};
const TB=v=>{
if(v===!!v||isE(v))return v;
if(v===null)return false;
if(v===+v)return v!==0;
const u=v.toUpperCase();
return u==='TRUE'?true:u==='FALSE'?false:V;
};
const rk=v=>v===+v?0:v===v+''?1:2;
const ord=(a,b)=>{
if(a===null)a=[0,'',false][rk(b)];
if(b===null)b=[0,'',false][rk(a)];
const x=rk(a),y=rk(b);
if(x!==y)return x<y?-1:1;
if(x===1){a=a.toLowerCase();b=b.toLowerCase();}
return(a>b)-(a<b);
};
const B=(o,a,b)=>{
if(o==='&'){const s=TT(a);if(isE(s))return s;const t=TT(b);return isE(t)?t:s+t;}
if('=<>'.includes(o[0])){
if(isE(a))return a;if(isE(b))return b;
const r=ord(a,b);
return o==='='?r===0:o==='<>'?r!==0:o==='<'?r<0:o==='>'?r>0:o==='<='?r<=0:r>=0;
}
const x=TN(a);if(isE(x))return x;
const y=TN(b);if(isE(y))return y;
if(o==='/')return y===0?H:fin(x/y);
if(o==='^'){if(x===0&&y===0)return U;if(x===0&&y<0)return H;const p=Math.pow(x,y);return Number.isNaN(p)?U:fin(p);}
return fin(o==='+'?x+y:o==='-'?x-y:x*y);
};
const NP=(o,a)=>{if(o==='+')return a;const x=TN(a);if(isE(x))return x;return o==='-'?(x===0?0:-x):x/100;};
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
const nums=a=>{const o=[];for(const t of a){const p=t(),q=p[1];if(q){for(const v of all(q)){if(isE(v))return v;if(v===+v)o.push(v);}}else{const v=TN(p[0]);if(isE(v))return v;o.push(v);}}return o;};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}return f;};
const mm=(a,h)=>{const x=nums(a);if(isE(x))return x;let m=x.length?x[0]:0;for(const v of x)if(h?v>m:v<m)m=v;return m;};
const cnt=(a,l,h)=>a.length>=l&&a.length<=h;
const fin=x=>Number.isFinite(x)?x:U;
const ia=n=>{const v=TN(n()[0]);return isE(v)?v:Math.trunc(v);};
const side=(a,l)=>{
if(!cnt(a,1,2))return V;
const t=TT(a[0]()[0]);if(isE(t))return t;
const n=a.length===2?ia(a[1]):1;if(isE(n))return n;
if(n<0)return V;
return l?t.slice(0,n):n===0?'':t.slice(-n);
};
const part=(a,k)=>{
if(a.length!==1)return V;
let n=TN(a[0]()[0]);if(isE(n))return n;
if((n=Math.floor(n))<61||n>2958465)return U;
const d=new Date((n-25569)*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];
};
const F={
SUM(a){const x=nums(a);return isE(x)?[x,0]:[fin(x.reduce((s,v)=>s+v,0)),0];},
AVERAGE(a){const x=nums(a);if(isE(x))return[x,0];return x.length?[fin(x.reduce((s,v)=>s+v,0)/x.length),0]:[H,0];},
MIN:a=>[mm(a,0),0],
MAX:a=>[mm(a,1),0],
COUNT(a){let n=0;for(const t of a){const p=t(),q=p[1];if(q){for(const v of all(q))if(v===+v)n++;}else{const v=p[0];if(v===+v)n++;else if(v===!!v||v===v+''&&!isE(TN(v)))n++;}}return[n,0];},
IF(a){if(!cnt(a,2,3))return[V,0];const c=TB(a[0]()[0]);if(isE(c))return[c,0];return c?a[1]():a.length===3?a[2]():[false,0];},
VLOOKUP(a){
if(!cnt(a,3,4))return[V,0];
const v=a[0]()[0];if(isE(v))return[v,0];if(v===null)return[A,0];
const q=a[1]()[1];if(!q)return[V,0];
const col=ia(a[2]);if(isE(col))return[col,0];
const ap=a.length===4?TB(a[3]()[0]):true;if(isE(ap))return[ap,0];
if(col<1)return[V,0];
if(col>q[2]-q[0]+1)return[G,0];
const k=look(v,all([q[0],q[1],q[0],q[3]]),ap?1:0);
return k<0?[A,0]:[get(q[0]+col-1,q[1]+k),0];
},
INDEX(a){
if(!cnt(a,2,3))return[V,0];
const q=a[0]()[1];if(!q)return[V,0];
let row=ia(a[1]);if(isE(row))return[row,0];
let col=1;
if(a.length===3){col=ia(a[2]);if(isE(col))return[col,0];}
else if(q[1]===q[3]&&q[2]>q[0]){col=row;row=1;}
if(row<1||col<1)return[V,0];
if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return[G,0];
return[get(q[0]+col-1,q[1]+row-1),0];
},
MATCH(a){
if(!cnt(a,2,3))return[V,0];
const v=a[0]()[0];if(isE(v))return[v,0];if(v===null)return[A,0];
const q=a[1]()[1];if(!q)return[V,0];
let t=1;
if(a.length===3){t=ia(a[2]);if(isE(t))return[t,0];t=Math.sign(t);}
if(q[1]!==q[3]&&q[0]!==q[2])return[A,0];
const k=look(v,all(q),t);
return k<0?[A,0]:[k+1,0];
},
CONCAT(a){let s='';for(const t of a){const p=t(),q=p[1];for(const v of q?all(q):[p[0]]){const x=TT(v);if(isE(x))return[x,0];s+=x;}}return[s,0];},
LEFT:a=>[side(a,true),0],
RIGHT:a=>[side(a,false),0],
LEN(a){if(a.length!==1)return[V,0];const t=TT(a[0]()[0]);return isE(t)?[t,0]:[t.length,0];},
DATE(a){
if(a.length!==3)return[V,0];
const p=a.map(ia),e=p.find(isE);if(e)return[e,0];
const y=p[0],m=p[1],d=p[2];
if(y<1900||y>9999)return[U,0];
const s=Date.UTC(y,m-1,d)/864e5+25569;
return s>=61&&s<=2958465?[s,0]:[U,0];
},
YEAR:a=>[part(a,0),0],
MONTH:a=>[part(a,1),0],
DAY:a=>[part(a,2),0],
};
const R=v=>v===null?0:v;
const get=(c,r)=>{const x=(cells[r]||0)[c];if(!x)return null;if(!x.t)return x.v;if(cyc.has(x))return C;if(!('v' in x))x.v=R(x.t()[0]);return x.v;};
function parse(src){
const ts=[];let m;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
let i=0;
const P=['=<><=>=','&','+-','*/','^'];
const op=v=>ts[i]?.[5]===v;
const ex=l=>{if(l>4)return pct();let a=ex(l+1);while(ts[i]&&P[l].includes(ts[i][5])){const o=ts[i++][5],b=a,c=ex(l+1);a=()=>[B(o,b()[0],c()[0]),0];}return a;};
const prim=()=>{
const t=ts[i++];
if(t[1])return()=>[+t[1],0];
if(t[2])return()=>[t[2].slice(1,-1).replaceAll('""','"'),0];
if(t[3]){const r=t[3].replaceAll('$','').split(':').map(at),p=r[0],q=r[1]||p;const g=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];Q.push(g);return p===q?()=>[get(p[0],p[1]),g]:()=>[V,g];}
if(t[4]){const w=t[4].toUpperCase();
if(op('(')){const a=[];for(i++;!op(')');op(',')&&i++)a.push(ex(0));i++;return Object.hasOwn(F,w)?()=>F[w](a):()=>[M,0];}
return w==='TRUE'?()=>[true,0]:w==='FALSE'?()=>[false,0]:()=>[M,0];}
const e=ex(0);i++;return e;
};
const un=()=>{if(op('-')||op('+')){const o=ts[i++][5],a=un();return()=>[NP(o,a()[0]),0];}return prim();};
const pct=()=>{let a=un();for(;op('%');i++){const b=a;a=()=>[NP('%',b()[0]),0];}return a;};
return ex(0);
}
for(const l of text.split('\n')){
if(!l)continue;
const[ref,s]=l.split('\t'),q=at(ref),x={c:q[0],r:q[1],ref};
if(s[0]==='='){Q=[];x.t=parse(s.slice(1));x.q=Q;order.push(x);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
(cells[q[1]]??=[])[q[0]]=x;
}
const forms=cells.flat().filter(x=>x&&x.t);
for(const f of forms){const d=[];for(const q of f.q)for(const g of forms)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])d.push(g);f.d=d;}
const cyc=new Set();
for(const f of forms){const s=new Set([f]);const r=y=>y.d.some(z=>z===f||!s.has(z)&&s.add(z)&&r(z));if(r(f))cyc.add(f);}
const fmt=v=>isE(v)?v.e:v===v+''?JSON.stringify(v):v===!!v?(v?'TRUE':'FALSE'):String(v||0);
return order.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
for(const id of readdirSync(I)){
mkdirSync(O+'/'+id,{recursive:true});
writeFileSync(O+'/'+id+'/values.txt',workbook(readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
