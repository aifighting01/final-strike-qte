'use strict';
// Original film timeline in seconds. [impact or takeoff, move, optional repeat count]
// A final black tail starts at 79.3s. Preserve the last kick beneath the score.
const cues=[
 [1.39,'P'],[3.73,'K'],[6.28,'P',3],[7.10,'K'],[9.23,'J'],
 [11.16,'P',4],[15.82,'K'],[19.96,'K'],[23.09,'P',3],[24.96,'K+'],
 [28.79,'P+'],[32.11,'P',3],[36.78,'K'],[39.73,'K'],[41.34,'K+'],
 [43.88,'P',3],[45.5,'K+'],[49.58,'P+'],[52.99,'J'],[56.91,'P',5],
 [62.24,'P',3],[64.23,'K'],[66.31,'K'],[68.65,'K+'],[71.04,'P',5],
 [73.4,'K'],[74.91,'P',3],[76.65,'K+']
].map(([hit,type,n=1],i,list)=>{
 const power=type.endsWith('+'), jump=type==='J', rush=n>1;
 const end=hit-.085;
 const span=Math.min(hit===52.99?.44:power?1.23:rush?1.08:.94,end-(i?list[i-1][0]+.20:0));
 const seconds=power?2.05:rush?1.6+n*.24:jump?1.7:1.55;
 return {hit,type,n,power,rush,start:end-span,end,span,seconds,
 key:jump?'Space':'Key'+type[0], name:jump?'높은 점프':rush?'주먹 연타':(power?'강':'')+(type[0]==='P'?'펀치':'발차기')};
});
const $=id=>document.getElementById(id), v=$('film'), cue=$('cue'),reaction=$('reaction'), legend=$('legend');
const modes=['play','cue','miss'], pad=x=>String(x).padStart(2,'0');
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
const held=new Set(), pointers=new Map();
let state='home',resumeState,index=0,hp=3,combo=0,best=0,misses=0,count=0,primary,secondary;
let feedbackEnd=0,previous=0,seconds=0,buffer=0,bufferKey='',retryAt=0,pausedRetry=0,seekThen=null;
let touch=matchMedia('(pointer:coarse)').matches;
let seed=8421;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let scratches='';
for(let j=0;j<2250;j++){
 let w=rand()**5*2.8+.13;
 scratches+='M'+(rand()*422).toFixed(1)+' '+(rand()*208).toFixed(1)+'l'+w.toFixed(2)+' -0.35 -0.45 '+(rand()*.98+.28).toFixed(2)+'Z';
}
$('scratches').setAttribute('d',scratches);
for(let j=0;j<45;j++){
 const m=document.createElement('i'),size=rand()*2+.5;
 m.style.cssText='left:'+rand()*100+'%;top:'+(rand()*115+5)+'%;height:'+size+'px;width:'+size+'px;animation-duration:'+(5+rand()*10)+'s;animation-delay:-'+rand()*14+'s';
 $('motes').append(m);
}
$('total').textContent=cues.length;
function setMode(mode){
 state=mode;document.body.dataset.mode=mode;
 const game=modes.includes(mode);
 $('brand').hidden=game;$('hud').hidden=!game;$('pause').hidden=!game;
 $('battle').hidden=!game;$('panel').hidden=game||mode==='home';
 $('home').hidden=mode!=='home';$('touch').hidden=!touch||!game;
 document.body.classList.toggle('touch',touch);
 cue.hidden=mode!=='cue';
 $('arena').querySelector('header').inert=!game&&mode!=='home';
}
function hud(){
 $('health').querySelectorAll('i').forEach((el,i)=>el.classList.toggle('live',i<hp));
 $('health').setAttribute('aria-label','남은 체력 '+hp);
 $('chain').textContent=pad(combo);$('step').textContent=pad(Math.min(index+1,cues.length));
}
function dialog(mode,sub,title,body,yes,action,no,other){
 setMode(mode);$('heading').textContent=title;$('eyebrow').textContent=sub;
 $('details').innerHTML=body;
 $('primary').textContent=yes;primary=action;
 $('secondary').hidden=!other;$('secondary').textContent=no||'';secondary=other;
 $('primary').focus({preventScroll:true});
}
$('primary').onclick=()=>primary();
$('secondary').onclick=()=>secondary?.();
function instructions(){
 dialog('help','CONTROLS','조작법',
 '시간 막대가 사라지기 전에 표시된 키를 누르세요.<br>강공격은 두 키를 함께, 연타는 표시된 횟수만큼 누르세요.<br>실패하면 체력이 한 칸 줄고 같은 동작에 재도전합니다.<br><strong>Esc</strong> 일시 정지　 <strong>M</strong> 소리　 <strong>F</strong> 전체 화면'+
 (touch?'<br>터치 조작은 아래쪽 버튼을 사용하세요. 강공격은 두 손가락으로 누르세요.':''),
 '배틀 시작',start,'돌아가기',home);
 $('details').prepend(legend);
}
function clearInput(){
 held.clear();pointers.clear();buffer=0;bufferKey='';drawInput();
}
function resetUI(){
 clearInput();reaction.hidden=true;feedbackEnd=0;seekThen=null;
 $('caption').textContent='';v.pause();v.playbackRate=1;
}
function home(){
 resetUI();$('home').querySelector('footer').prepend(legend);
 if(v.readyState&&v.currentTime>0)v.currentTime=0;
 setMode('home');$('start').focus({preventScroll:true});
}
function handleError(){
 v.pause();
 dialog('error','VIDEO','영상을 열 수 없습니다','네트워크 연결을 확인하고 다시 시도해 주세요.<br>휴대폰에서는 Safari 또는 Chrome으로 열어 주세요.','다시 불러오기',()=>location.reload());
}
function play(){
 if(!['play','cue'].includes(state))return;
 v.play().catch(e=>{if(e.name!=='AbortError'&&modes.includes(state))pauseGame()});
}
function start(){
 if(v.error)return handleError();
 resetUI();index=combo=best=misses=0;hp=3;
 hud();setMode('play');$('progress').style.transform='scaleX(0)';
 if(v.currentTime>0)v.currentTime=0;
 play();
}
function pauseGame(){
 if(!modes.includes(state))return;
 resumeState=state;pausedRetry=retryAt-performance.now();v.pause();clearInput();
 dialog('paused','PAUSED','일시 정지','진행도 <strong>'+index+' / '+cues.length+'</strong>　 남은 체력 <strong>'+hp+' / 3</strong><br>Enter 또는 Esc로 계속할 수 있어요.','계속하기',resume,'시작 화면',home);
}
function resume(){
 previous=performance.now();retryAt=previous+pausedRetry;setMode(resumeState);
 if(seekThen&&!v.seeking)finishSeek();else if(!seekThen)play();
}
function complete(){
 resetUI();
 dialog('done',misses===0?'PERFECT CLEAR':'BATTLE CLEAR','배틀 클리어',
 '성공 <strong>'+index+' / '+cues.length+'</strong>　 최고 콤보 <strong>'+best+'</strong>　 실수 <strong>'+misses+'</strong>',
 '다시 플레이',start,'시작 화면',home);
}
function openCue(){
 const c=cues[index];count=0;buffer=0;bufferKey='';
 reaction.hidden=true;feedbackEnd=0;cue.className=c.power?'power':c.rush?'rush':'normal';
 cue.style.setProperty('--accent',c.type==='J'?'var(--ice)':'var(--gold)');
 const cap=k=>'<kbd data-key="'+k+'" class="'+(k==='Space'?'space':'')+'">'+(k==='Space'?'SPACE':k.slice(-1))+'</kbd>';
 $('keys').innerHTML=cap(c.key)+(c.power?'<em>+</em>'+cap('Space'):'');
 $('caption').innerHTML='<span>'+c.name+'</span><b>'+(c.rush?'0 / '+c.n+'회':c.power?'동시에 누르세요':'지금 누르세요')+'</b>';
 $('pips').innerHTML=c.rush?'<i></i>'.repeat(c.n):'';
 seconds=c.seconds;previous=performance.now();
 v.playbackRate=Math.min(1,Math.max(.25,(c.end-v.currentTime)/seconds));
 setMode('cue');drawInput();drawTimer();
}
function drawTimer(){
 const left=Math.max(0,seconds/cues[index].seconds);
 $('timer').firstElementChild.style.transform='scaleX('+left+')';
 cue.classList.toggle('low',left<.25);
}
function drawInput(){
 document.querySelectorAll('[data-key],[data-action]').forEach(el=>{
 const k=el.dataset.key||el.dataset.action;
 el.classList.toggle('down',held.has(k)||bufferKey===k);
 });
}
function pop(el){
 if(!lowMotion.matches)el.animate([{transform:'translateY(9%) scale(.9)'},{transform:'scale(1.08)'},{transform:'none'}],{duration:158,easing:'ease-out'});
}
function showFeedback(text,bad=false,reason=''){
 reaction.hidden=true;reaction.className=bad?'miss':'';
 reaction.innerHTML=text+(reason?'<small>'+reason+'</small>':'');
 void reaction.offsetWidth;reaction.hidden=false;feedbackEnd=performance.now()+(bad?890:535);
}
function success(){
 const c=cues[index];buffer=0;bufferKey='';drawInput();
 index++;combo++;best=Math.max(best,combo);
 setMode('play');hud();v.playbackRate=1;
 showFeedback(c.power?'POWER!':c.rush?'RUSH!':c.type==='J'?'JUMP!':'HIT!');
 pop($('chain'));
 if(v.paused)play();
}
function fail(reason){
 if(state!=='cue')return;
 v.pause();v.playbackRate=1;clearInput();hp--;misses++;combo=0;
 setMode('miss');hud();showFeedback('MISS',true,reason+'　·　체력 −1');
 retryAt=performance.now()+880;
}
function retry(){
 const c=cues[index];clearInput();reaction.hidden=true;setMode('play');
 seekThen='retry';v.currentTime=Math.max(0,c.start-.24);
}
function finishSeek(){
 if(!seekThen||state!=='play')return;
 seekThen=null;play();
}
v.addEventListener('seeked',finishSeek);
function knockout(){
 dialog('lost','GAME OVER','체력 소진','성공 <strong>'+index+' / '+cues.length+'</strong>　 최고 콤보 <strong>'+best+'</strong><br>체력을 회복하고 놓친 동작부터 이어갈 수 있어요.',
 '이어서 도전',()=>{hp=3;hud();retry()},'처음부터',start);
}
function press(k){
 if(held.has(k)||!['play','cue'].includes(state))return;
 held.add(k);drawInput();
 if(state!=='cue')return;
 const c=cues[index],now=performance.now();
 if(buffer&&now>buffer)return fail('두 키를 함께 누르세요');
 if(c.power){
   if(k!==c.key&&k!=='Space')return fail('잘못된 키');
   if(k==='Space'&&!buffer)return;
   if((k===c.key&&held.has('Space'))||(k==='Space'&&buffer))return success();
   buffer=now+260;bufferKey=k;drawInput();return;
 }
 if(k!==c.key||(k!=='Space'&&held.has('Space')))return fail('잘못된 키');
 if(!c.rush)return success();
 count++;$('caption').lastElementChild.textContent=count+' / '+c.n+'회';
 $('pips').children[count-1].classList.add('lit');pop($('keys').firstElementChild);
 if(count===c.n)success();
}
function release(k){held.delete(k);drawInput()}
function tick(now){
 requestAnimationFrame(tick);
 const loading=(state==='play'||state==='cue')&&v.readyState<3&&!v.paused;
 if($('loading').hidden===loading)$('loading').hidden=!loading;
 if(!modes.includes(state)||seekThen||v.seeking)return;
 if(feedbackEnd&&now>=feedbackEnd){reaction.hidden=true;feedbackEnd=0}
 if(state==='miss'){if(now>=retryAt)hp?retry():knockout();return}
 const t=v.currentTime;
 $('progress').style.transform='scaleX('+Math.min(1,t/78.82)+')';
 if(state==='play'){
 if(index===cues.length){if(t>=78.82)complete();return}
 if(t>=cues[index].start)openCue();
 return;
 }
 const c=cues[index];
 const delta=Math.max(0,now-previous)/1000;previous=now;
 if(!v.paused&&v.readyState<3)return;
 seconds-=delta;
 // Guard the contact frame when the browser rounds very slow playback rates.
 if(t>=c.end&&!v.paused)v.pause();
 drawTimer();
 if(buffer&&now>=buffer)return fail('두 키를 함께 누르세요');
 if(seconds<=0&&!buffer)fail('시간 초과');
}
function toggleMute(){
 v.muted=!v.muted;$('sound').classList.toggle('active',v.muted);
 const s=v.muted?'소리 켜기':'소리 끄기';$('sound').title=s+' (M)';$('sound').setAttribute('aria-label',s);
}
async function toggleScreen(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await $('arena').requestFullscreen()}catch{$('full').hidden=true}
}
$('full').hidden=!document.fullscreenEnabled;
document.addEventListener('fullscreenchange',()=>{
 const yes=!!document.fullscreenElement;
 $('full').classList.toggle('active',yes);$('full').setAttribute('aria-label',yes?'전체 화면 종료':'전체 화면');
 $('full').title=$('full').getAttribute('aria-label')+' (F)';
});
$('start').onclick=start;$('sound').onclick=toggleMute;$('full').onclick=toggleScreen;
$('help').onclick=instructions;$('pause').onclick=pauseGame;
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.code;
 if(['KeyP','KeyK','Space'].includes(k)&&modes.includes(state)){
 e.preventDefault();if(!e.repeat)press(k);return;
 }
 if(e.repeat)return;
 if(k==='KeyM')toggleMute();
 if(k==='KeyF')toggleScreen();
 if(k==='Escape'){
   if(state==='paused')resume();else if(state==='help')home();else pauseGame();
 }
 if(k==='Enter'||k==='NumpadEnter'){
   if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&k==='Enter')return;
   e.preventDefault();
   if(state==='home')start();else if(modes.includes(state))pauseGame();else primary();
 }
});
document.addEventListener('keyup',e=>release(e.code));
$('touch').querySelectorAll('button').forEach(b=>{
 b.onpointerdown=e=>{
  e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.action);press(b.dataset.action);
 };
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
  const k=pointers.get(e.pointerId);pointers.delete(e.pointerId);
  if(k&&![...pointers.values()].includes(k))release(k);
 };
 b.oncontextmenu=e=>e.preventDefault();
});
document.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&!touch){
 touch=true;document.body.classList.add('touch');$('touch').hidden=!modes.includes(state);
 }
});
window.addEventListener('blur',pauseGame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
v.addEventListener('error',handleError);
v.addEventListener('ended',()=>{if(state==='play'&&index===cues.length)complete()});
if(v.error)handleError();else setMode('home');
requestAnimationFrame(tick);
