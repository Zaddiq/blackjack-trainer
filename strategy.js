"use strict";
/* strategy.js: multi-deck basic strategy and the drill's choice of hands. No screen code. */
(function(root){
function total(cards){ let t=0,aces=0; for(const c of cards){ if(c.r==="A"){ aces++; t+=1; } else t+=["J","Q","K"].includes(c.r)?10:+c.r; }
  const soft=aces>0&&t+10<=21; return {t:soft?t+10:t, soft}; }
/* basic strategy for a multi-deck shoe, double after split allowed, no surrender: the best of the allowed moves */
function advice(cards,up,allowed,hitSoft17){
  const u=up.r==="A"?11:total([up]).t, {t,soft}=total(cards), can=a=>allowed.includes(a), in_=(a,b)=>u>=a&&u<=b;
  const dbl=other=>can("double")?"double":other;
  if(can("split")){ const r=cards[0].r, v=r==="A"?11:total([cards[0]]).t;
    if(v===11||v===8||(v===9&&u!==7&&u<10)||((v===7||v===3||v===2)&&in_(2,7))||(v===6&&in_(2,6))||(v===4&&in_(5,6))) return "split"; }
  if(soft){
    if(t>=20) return "stand";
    if(t===19) return u===6&&hitSoft17?dbl("stand"):"stand";
    if(t===18){ if(in_(3,6)||(u===2&&hitSoft17)) return dbl("stand"); return u<=8?"stand":"hit"; }
    if(t===17) return in_(3,6)?dbl("hit"):"hit";
    if(t>=15) return in_(4,6)?dbl("hit"):"hit";
    if(t>=13) return in_(5,6)?dbl("hit"):"hit";
    return "hit";
  }
  if(t>=17) return "stand";
  if(t>=13) return u<=6?"stand":"hit";
  if(t===12) return in_(4,6)?"stand":"hit";
  if(t===11) return u<11||hitSoft17?dbl("hit"):"hit";
  if(t===10) return u<=9?dbl("hit"):"hit";
  if(t===9) return in_(3,6)?dbl("hit"):"hit";
  return "hit";
}
const UPS=["2","3","4","5","6","7","8","9","10","A"];
const ALL=[];
for(const up of UPS){
  for(let t=5;t<=19;t++) ALL.push({kind:"hard",v:t,up,key:"H"+t+"-"+up});
  for(let v=2;v<=9;v++) ALL.push({kind:"soft",v,up,key:"S"+v+"-"+up});
  for(const v of ["2","3","4","5","6","7","8","9","10","A"]) ALL.push({kind:"pair",v,up,key:"P"+v+"-"+up});
}
const pick=(list,rnd)=>list[Math.floor(rnd()*list.length)];
const SUITS=["♠","♥","♦","♣"];
/* turn a situation into actual cards */
function cards(sit,rnd=Math.random){
  const card=r=>({r:r==="10"?pick(["10","J","Q","K"],rnd):r,s:pick(SUITS,rnd)});
  let ranks;
  if(sit.kind==="soft") ranks=["A",String(sit.v)];
  else if(sit.kind==="pair"){ const a=card(sit.v); return {hand:[a,{r:a.r,s:pick(SUITS,rnd)}],up:card(sit.up)}; }
  else { const o=[]; for(let a=2;a<=10;a++){ const b=sit.v-a; if(b>=2&&b<=10&&a!==b) o.push([String(a),String(b)]); } ranks=pick(o,rnd); }
  if(rnd()<.5) ranks=[ranks[1],ranks[0]];
  return {hand:ranks.map(card),up:card(sit.up)};
}
function best(sit,hitSoft17){ const c=cards(sit,()=>0); return advice(c.hand,c.up,sit.kind==="pair"?["hit","stand","double","split"]:["hit","stand","double"],hitSoft17); }
/* a short reason to hang the answer on */
function why(sit,move){
  const u=sit.up==="A"?11:+sit.up, weak=u<=6;
  const dealer=weak?"A dealer "+sit.up+" busts often":"A dealer "+sit.up+" is strong";
  if(sit.kind==="pair"){
    if(move==="split") return sit.v==="A"?"Two chances to start from 11.":sit.v==="8"?"16 is a poor hand; two 8s are better.":dealer+", and two hands do better than one here.";
    if(sit.v==="10") return "20 is too good to break up.";
    if(sit.v==="5") return "Treat 5,5 as a 10, never split it.";
  }
  if(move==="double") return (sit.kind==="soft"?"One card can't bust you, and ":"A good total to build on, and ")+(weak?"the dealer is weak.":"you're ahead of the dealer's "+sit.up+".");
  if(move==="stand") return sit.kind==="hard"&&sit.v<17?dealer+", so don't risk busting.":"Your total is good enough to keep.";
  if(sit.kind==="soft") return "You can't bust with one card, so try to improve.";
  return sit.v<=11?"You can't bust, so take a card.":dealer+", so standing on this loses too often.";
}
/* state: {n: hands asked, due: [{key, at, streak}]}. A missed hand returns a few hands later and
   leaves the review list after two right answers in a row. */
function next(state,focus,rnd=Math.random){
  const fits=x=>focus==="all"||focus==="missed"||x.kind===focus;
  const byKey=k=>ALL.find(x=>x.key===k), mine=state.due.filter(d=>fits(byKey(d.key))&&d.key!==state.last).sort((a,b)=>a.at-b.at);
  if(mine.length&&(focus==="missed"||(state.n%2===0&&mine[0].at<=state.n)))   /* at most every other hand, so new ones keep coming */
    return byKey(mine[0].key);
  const pool=ALL.filter(x=>fits(x)&&x.key!==state.last);
  const w=x=>x.kind==="hard"&&(x.v<=7||x.v>=18)?.15:1;   /* few drills on the obvious ones */
  let r=rnd()*pool.reduce((t,x)=>t+w(x),0);
  for(const x of pool){ r-=w(x); if(r<=0) return x; }
  return pool[pool.length-1];
}
function record(state,key,right){
  state.n++; state.last=key;
  const i=state.due.findIndex(d=>d.key===key), d=state.due[i];
  if(!right){ if(d){ d.streak=0; d.at=state.n+3; } else state.due.push({key,streak:0,at:state.n+3}); }
  else if(d){ if(++d.streak>=2) state.due.splice(i,1); else d.at=state.n+10; }
}
root.Strategy={total,advice,ALL,cards,best,why,next,record};
})(typeof window!=="undefined"?window:globalThis);
