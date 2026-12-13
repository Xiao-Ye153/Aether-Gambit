import { legal, ap, srch } from './chess'
/* Bot: memilih langkah sesuai level (lv) */
export function pick(S,lv){const ms=legal(S);if(lv===0){const c=ms.filter(m=>m.x),p=c.length&&Math.random()<.5?c:ms;return p[Math.random()*p.length|0]}
const w=S.t==='w',dp=lv===1?2:3;let best=ms[0],bs=w?-1e9:1e9;for(const m of ms){const v=srch(ap(S,m),dp-1,-1e9,1e9)+(Math.random()-.5)*(lv===1?30:5);if(w?v>bs:v<bs){bs=v;best=m}}return best}
