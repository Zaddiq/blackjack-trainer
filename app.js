"use strict";
(function(){
const $=id=>document.getElementById(id), S=Strategy, MOVES=["hit","stand","double","split"], KEY="bj-trainer";
const fresh=()=>({n:0,right:0,streak:0,top:0,due:[],last:null,focus:"all",h17:true});
let s=fresh(); try{ Object.assign(s,JSON.parse(localStorage.getItem(KEY))); }catch(e){}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(s)); }catch(e){} };
let sit=null, deal=null, timer=null;
const card=c=>c?'<span class="card'+(c.s==="♥"||c.s==="♦"?" red":"")+'"><b>'+c.r+'</b><i>'+c.s+'</i></span>':'<span class="card back" aria-label="face-down card"></span>';
function score(){ $("score").textContent=(s.n?s.right+" right of "+s.n+" ("+Math.round(100*s.right/s.n)+"%) · streak "+s.streak+" · best "+s.top+" · ":"")+s.due.length+" to review"; }
function show(){
  clearTimeout(timer); $("next").hidden=true; $("msg").textContent=""; $("msg").className="";
  if(s.focus==="missed"&&!s.due.length){ sit=null; $("dc").innerHTML=$("hand").innerHTML=""; $("total").textContent=""; $("msg").textContent="Nothing to review. Pick another kind of practice."; for(const m of MOVES) $(m).disabled=true; return score(); }
  if(s.focus==="missed"&&s.due.length===1) s.last=null;   /* a lone missed hand may repeat */
  sit=S.next(s,s.focus); deal=S.cards(sit);
  const t=S.total(deal.hand);
  $("dc").innerHTML=card(deal.up)+card(null); $("hand").innerHTML=deal.hand.map(card).join("");
  $("total").textContent=(t.soft?"soft ":"")+t.t;
  for(const m of MOVES) $(m).disabled=m==="split"&&sit.kind!=="pair";
  score();
}
function answer(m){
  if(!sit||$(m).disabled) return;
  const b=S.best(sit,s.h17), ok=m===b;
  S.record(s,sit.key,ok); if(ok){ s.right++; s.top=Math.max(s.top,++s.streak); } else s.streak=0;
  for(const x of MOVES) $(x).disabled=true;
  $("msg").className=ok?"ok":"bad";
  $("msg").textContent=ok?"✓ "+b.toUpperCase():"✗ "+b.toUpperCase()+". "+S.why(sit,b);
  save(); score();
  if(ok) timer=setTimeout(show,700); else $("next").hidden=false;
}
for(const m of MOVES) $(m).onclick=()=>answer(m);
$("next").onclick=show;
$("focus").value=s.focus; $("focus").onchange=()=>{ s.focus=$("focus").value; save(); show(); };
$("s17").value=s.h17?"1":"0"; $("s17").onchange=()=>{ s.h17=$("s17").value==="1"; save(); show(); };
$("reset").onclick=()=>{ if(confirm("Clear your score and review list?")){ s=fresh(); $("focus").value=s.focus; $("s17").value="1"; save(); show(); } };
show();
})();
