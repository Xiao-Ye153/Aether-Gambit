// Aturan catur murni (tanpa DOM/three) — aman dipakai client, worker, dan server.
/* ===== ENGINE ===== */
export const VAL={p:100,n:320,b:330,r:500,q:900,k:0},NN=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],K8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],OR=[[1,0],[-1,0],[0,1],[0,-1]],DG=[[1,1],[1,-1],[-1,1],[-1,-1]];
export const own=(q,w)=>q&&(q===q.toUpperCase())===w;
export function init(){const b=[];for(const ch of 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'.replace(/\//g,''))isNaN(+ch)?b.push(ch):b.push(...Array(+ch).fill(''));return{b,c:{K:1,Q:1,k:1,q:1},t:'w'}}
export function gen(b,c,w,A?){const m=[];for(let i=0;i<64;i++){const p=b[i];if(!own(p,w))continue;const r=i>>3,f=i&7,t=p.toLowerCase();
const add=(r2,f2)=>{if(r2<0||r2>7||f2<0||f2>7)return 0;const j=r2*8+f2,q=b[j];if(own(q,w))return 0;m.push({f:i,t:j,x:q?1:0});return !q};
if(t==='p'){const d=w?-1:1;for(const df of[-1,1]){const f2=f+df,r2=r+d;if(f2<0||f2>7||r2<0||r2>7)continue;const j=r2*8+f2,q=b[j];if(A?!own(q,w):(q&&!own(q,w)))m.push({f:i,t:j,x:q?1:0})}
if(!A){const j=i+d*8;if(r+d>=0&&r+d<=7&&!b[j]){m.push({f:i,t:j,x:0});if(r===(w?6:1)&&!b[j+d*8])m.push({f:i,t:j+d*8,x:0})}}}
else if(t==='n'||t==='k'){for(const[a,e]of t==='n'?NN:K8)add(r+a,f+e);
if(t==='k'&&!A){const h=w?60:4,R=w?'R':'r';if(i===h){if(c[w?'K':'k']&&!b[h+1]&&!b[h+2]&&b[h+3]===R&&![h,h+1,h+2].some(x=>attacked(b,x,!w)))m.push({f:h,t:h+2,x:0,cas:1});
if(c[w?'Q':'q']&&!b[h-1]&&!b[h-2]&&!b[h-3]&&b[h-4]===R&&![h,h-1,h-2].some(x=>attacked(b,x,!w)))m.push({f:h,t:h-2,x:0,cas:1})}}}
else{for(const[a,e]of t==='b'?DG:t==='r'?OR:[...OR,...DG]){let r2=r+a,f2=f+e;while(add(r2,f2)){r2+=a;f2+=e}}}}return m}
export const attacked=(b,sq,byW)=>gen(b,{},byW,1).some(m=>m.t===sq),kSq=(b,w)=>b.indexOf(w?'K':'k');
export function ap(s,m){const b=s.b.slice(),c={...s.c},p=b[m.f];b[m.t]=p;b[m.f]='';
if(m.cas){const[rf,rt]=m.t>m.f?[m.f+3,m.f+1]:[m.f-4,m.f-1];b[rt]=b[rf];b[rf]=''}
if(p==='P'&&m.t<8)b[m.t]='Q';if(p==='p'&&m.t>55)b[m.t]='q';
if(p==='K'){c.K=c.Q=0}if(p==='k'){c.k=c.q=0}
for(const q of[m.f,m.t]){if(q===63)c.K=0;if(q===56)c.Q=0;if(q===7)c.k=0;if(q===0)c.q=0}
return{b,c,t:s.t==='w'?'b':'w'}}
export const legal=s=>{const w=s.t==='w';return gen(s.b,s.c,w).filter(m=>{const n=ap(s,m);return !attacked(n.b,kSq(n.b,w),!w)})};
export const inChk=s=>attacked(s.b,kSq(s.b,s.t==='w'),s.t!=='w');
export function ev(b){let s=0;for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const t=p.toLowerCase(),w=p===p.toUpperCase(),r=i>>3,f=i&7,c=3.5-Math.max(Math.abs(r-3.5),Math.abs(f-3.5));let v=VAL[t]+(t==='p'?(w?6-r:r-1)*8+c*3:t==='k'?0:c*(t==='q'?3:10));s+=w?v:-v}return s}
export function srch(s,d,a,b2){if(!d)return ev(s.b);const ms=legal(s);if(!ms.length)return inChk(s)?(s.t==='w'?-99999-d:99999+d):0;
const cv=m=>s.b[m.t]?VAL[s.b[m.t].toLowerCase()]+1:0;ms.sort((x,y)=>cv(y)-cv(x));
if(s.t==='w'){let v=-1e9;for(const m of ms){v=Math.max(v,srch(ap(s,m),d-1,a,b2));a=Math.max(a,v);if(a>=b2)break}return v}
let v=1e9;for(const m of ms){v=Math.min(v,srch(ap(s,m),d-1,a,b2));b2=Math.min(b2,v);if(a>=b2)break}return v}
