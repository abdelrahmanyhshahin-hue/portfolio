/* Glacimo real ranking: Supabase Auth (Google or guest) + glacimo_scores.
   Publishable key is safe to ship; RLS + RPC enforce ownership. */
(function(){
const URL_='https://lrhmcpuegwhwhdhlzlmk.supabase.co';
const KEY='sb_publishable_3nFk4X_hQwnRKpWGdM3SSQ_OoMxu1gD';
const $=id=>document.getElementById(id);
let sb=null,user=null,myRank=null;
const savedName=()=>localStorage.getItem('glacimo_name')||'';
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function setStatus(t){const e=$('rankStatus');if(e)e.textContent=t;}
function renderAuth(){
  const logged=!!user, anon=user&&user.is_anonymous;
  $('rankLogin').classList.toggle('hidden',logged&&!anon);
  $('rankGuest').classList.toggle('hidden',logged);
  $('rankLogout').classList.toggle('hidden',!logged);
  $('rankNameRow').classList.toggle('hidden',!logged);
  if(logged){
    const meta=user.user_metadata||{};
    const name=savedName()||meta.full_name||meta.name||(anon?'Guest climber':'Player');
    if(!$('rankName').value)$('rankName').value=name.slice(0,24);
    setStatus((anon?'👤 Guest: ':'✅ ')+name+(myRank?' · Rank #'+myRank:''));
  }else setStatus('Sign in to join the ranking 🏆');
}
async function loadBoard(){
  if(!sb)return;
  const{data,error}=await sb.rpc('glacimo_leaderboard',{p_limit:50});
  const el=$('rankList');if(!el)return;
  if(error){el.innerHTML='<p class="note">Ranking unavailable right now.</p>';return;}
  if(!data||!data.length){el.innerHTML='<p class="note">No climbers yet — be the first! 🧗</p>';return;}
  el.innerHTML=data.map(r=>'<div class="rankRow'+(r.is_me?' me':'')+'"><span class="rk">#'+r.rank+'</span><span class="rn">'+esc(r.display_name)+(r.is_me?' (you)':'')+'</span><span>🏔️ '+r.best_floor+'</span><span>⭐ '+r.best_score+'</span><span>🔥×'+r.best_combo+'</span></div>').join('');
  const me=data.find(r=>r.is_me);if(me){myRank=me.rank;renderAuth();}
}
async function ensureGuest(){
  if(user)return true;
  const{data,error}=await sb.auth.signInAnonymously();
  if(error){setStatus('Guest sign-in failed — try Google.');return false;}
  user=data.user;renderAuth();return true;
}
async function submit(state){
  if(!sb||!state||state.maxFloor<=0)return;
  if(!user){setStatus('Sign in to save your rank 🏆');return;}
  const name=($('rankName').value||savedName()||'Player').trim().slice(0,24)||'Player';
  localStorage.setItem('glacimo_name',name);
  const{data,error}=await sb.rpc('glacimo_submit',{p_name:name,p_floor:state.maxFloor,p_score:state.score,p_combo:state.bestCombo});
  if(error){setStatus('Could not save score — check connection.');return;}
  if(data&&data[0]){myRank=data[0].rank;setStatus('🏆 Rank #'+myRank+' · best floor '+data[0].best_floor);}
  loadBoard();
}
function init(){
  if(!window.supabase){setStatus('Ranking loading…');return;}
  sb=window.supabase.createClient(URL_,KEY);
  sb.auth.getSession().then(({data})=>{user=data.session?data.session.user:null;renderAuth();loadBoard();});
  sb.auth.onAuthStateChange((_e,session)=>{user=session?session.user:null;renderAuth();loadBoard();});
  $('rankLogin').onclick=()=>sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
  $('rankGuest').onclick=async()=>{if(await ensureGuest()){setStatus('👤 Guest ready — climb to rank!');loadBoard();}};
  $('rankLogout').onclick=async()=>{await sb.auth.signOut();user=null;myRank=null;renderAuth();loadBoard();};
  $('rankSaveName').onclick=async()=>{
    const name=$('rankName').value.trim().slice(0,24);if(!name)return;
    localStorage.setItem('glacimo_name',name);
    if(user){await sb.rpc('glacimo_submit',{p_name:name,p_floor:0,p_score:0,p_combo:0});loadBoard();}
    renderAuth();
  };
  document.querySelectorAll('[data-rank]').forEach(b=>b.onclick=()=>{$('ranking').classList.remove('hidden');loadBoard();});
  $('closeRank').onclick=()=>$('ranking').classList.add('hidden');
}
window.GlacimoRanking={submit,loadBoard};
document.addEventListener('DOMContentLoaded',init);
})();
