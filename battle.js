'use strict';
// All timestamps use film time. A rush opens on the first swing and
// accepts fresh P presses only while the flurry is visible.
function strike(hit,type,lead=type.endsWith('+')?1.23:.94){
 const jump=type==='J', power=type.endsWith('+'), end=hit-.085;
 return {type,start:end-lead,end,
  seconds:power?2.05:jump?1.7:1.55,key:jump?'Space':'Key'+type[0],
  second:power?'Space':null,name:jump?'높은 점프':(power?'강':'')+(type[0]==='P'?'펀치':'발차기')};
}
function elbow(hit,lead=.76){
 return {...strike(hit,'P',lead),name:'팔꿈치 공격'};
}
function rush(start,end,n){
 return {type:'P',key:'KeyP',name:'주먹 연타',rush:true,n,start,end,seconds:1.6+n*.24};
}
function grapple(start,end,name){
 return {type:'PK',key:'KeyP',second:'KeyK',name,start,end,seconds:1.85};
}
const cues=[
 strike(1.39,'P'),strike(3.73,'K'),grapple(5.94,6.43,'팔 꺾기'),
 strike(7.10,'K',.42),strike(9.23,'J'),rush(11.06,13.20,4),
 strike(15.82,'K'),elbow(16.52,.41),strike(19.96,'K'),rush(22.99,24.11,3),
 strike(24.96,'K+',.54),strike(28.79,'P+'),rush(32.00,33.17,3),
 strike(36.78,'K'),elbow(37.73,.54),strike(39.73,'K'),strike(41.34,'K+'),
 rush(43.80,44.60,3),strike(45.5,'K+',.55),elbow(49.59),
 strike(52.99,'J',.44),grapple(54.23,55.29,'꺾어 던지기'),
 rush(56.80,58.97,5),strike(61.56,'P'),grapple(62.31,62.92,'잡아 던지기'),
 strike(64.23,'K'),strike(66.31,'K'),strike(68.65,'K+'),
 rush(70.97,72.69,5),strike(73.40,'K',.43),rush(74.84,75.87,3),
 strike(76.65,'K+',.51)
];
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
// Use a separate clock for the heartbeat so it never follows slow motion.
let muted=false, audio, beatBuffer, activeBeat, nextBeat=0, fadeStart=0;
function enableHeartbeat(){
 if(muted)return;
 try{
  if(!audio){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   audio=new Audio();
   const rate=audio.sampleRate;
   beatBuffer=audio.createBuffer(1,Math.ceil(rate*.41),rate);
   const samples=beatBuffer.getChannelData(0);
   // Two soft, descending knocks. Upper harmonics carry on small speakers.
   function knock(offset,hz,level,decay){
    let phase=0;
    for(let i=Math.round(offset*rate);i<samples.length;i++){
     const t=i/rate-offset;
     phase+=2*Math.PI*hz*(1+.62*Math.exp(-t*30))/rate;
     const env=level*(1-Math.exp(-t*310))*Math.exp(-t*decay);
     samples[i]+=env*(Math.sin(phase)+.46*Math.sin(2*phase)+.24*Math.sin(3*phase));
    }
   }
   knock(0,67,.18,22);
   knock(.165,84,.125,29);
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
 }catch{ /* The film still plays when Web Audio is unavailable. */ }
}
function stopBeat(){
 nextBeat=0;
 if(!activeBeat)return;
 const {source,gain}=activeBeat,now=audio.currentTime;
 gain.gain.linearRampToValueAtTime(0,now+.018);
 source.stop(now+.02);
 activeBeat=null;
}
function heartbeat(){
 if(muted||!beatBuffer||audio.state!=='running'||audio.currentTime<nextBeat)return;
 const source=audio.createBufferSource(),gain=audio.createGain(),now=audio.currentTime;
 source.buffer=beatBuffer;
 source.connect(gain).connect(audio.destination);
 source.onended=()=>{if(activeBeat?.source===source)activeBeat=null};
 activeBeat={source,gain};
 source.start();
 nextBeat=now+.46+.32*Math.max(0,seconds/cues[index].seconds);
}
function syncSound(){
 const slow=state==='cue'||(state==='paused'&&resumeState==='cue');
 if(!slow&&v.muted&&!muted){
  fadeStart=performance.now();
  v.volume=0;
 }
 v.muted=muted||slow;
 if(muted||state!=='cue')stopBeat();
}
function filmVolume(now,t){
 // Fade out before slowing down, then restore the impact at normal speed.
 const untilCue=index<cues.length?cues[index].start-t:Infinity;
 const level=Math.max(0,Math.min(1,untilCue/.075,(now-fadeStart)/65));
 if(v.volume!==level)v.volume=level;
}
function setMode(mode){
 state=mode;document.body.dataset.mode=mode;syncSound();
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
 '시간 막대가 사라지기 전에 표시된 키를 누르세요.<br>강공격과 잡기 기술은 두 키를 동시에 누르세요.<br>주먹 연타가 시작되면 P를 표시된 횟수만큼 누르세요.<br>실패하면 체력이 한 칸 줄고 같은 동작에 재도전합니다.<br><strong>Esc</strong> 일시 정지　 <strong>M</strong> 소리　 <strong>F</strong> 전체 화면'+
 (touch?'<br>잡기 기술은 아래의 P와 K를 두 손가락으로 누르세요.':''),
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
 pose.hidden=true;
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
 enableHeartbeat();
 pose.hidden=true;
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
 enableHeartbeat();
 previous=performance.now();retryAt=previous+pausedRetry;setMode(resumeState);
 if(seekThen&&!v.seeking)finishSeek();else if(!seekThen)play();
}
// Keep the finishing pose visible through the original audio outro.
const pose=document.createElement('canvas');
pose.id='pose';pose.hidden=true;pose.setAttribute('aria-hidden','true');v.after(pose);
function holdPose(){
 if(!pose.hidden||!v.videoWidth||v.readyState<2)return;
 pose.width=v.videoWidth;pose.height=v.videoHeight;
 pose.getContext('2d').drawImage(v,0,0);
 pose.hidden=false;
}
function complete(){
 resetUI();
 dialog('done',misses===0?'PERFECT CLEAR':'BATTLE CLEAR','배틀 클리어',
 '성공 <strong>'+index+' / '+cues.length+'</strong>　 최고 콤보 <strong>'+best+'</strong>　 실수 <strong>'+misses+'</strong>',
 '다시 플레이',start,'시작 화면',home);
}
function openCue(){
 const c=cues[index];count=0;buffer=0;bufferKey='';
 reaction.hidden=true;feedbackEnd=0;cue.className=c.second?'power':c.rush?'rush':'normal';
 cue.style.setProperty('--accent',c.type==='PK'?'#ffac74':c.type==='J'?'var(--ice)':'var(--gold)');
 const cap=k=>'<kbd data-key="'+k+'" class="'+(k==='Space'?'space':'')+'">'+(k==='Space'?'SPACE':k.slice(-1))+'</kbd>';
 $('keys').innerHTML=cap(c.key)+(c.second?'<em>+</em>'+cap(c.second):'');
 $('caption').innerHTML='<span>'+c.name+'</span><b>'+(c.rush?'0 / '+c.n+'회':c.second?'동시에 누르세요':'지금 누르세요')+'</b>';
 $('pips').innerHTML=c.rush?'<i></i>'.repeat(c.n):'';
 seconds=c.seconds;previous=performance.now();
 setMode('cue');heartbeat();
 v.playbackRate=Math.min(1,Math.max(.25,(c.end-v.currentTime)/seconds));
 drawInput();drawTimer();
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
 v.playbackRate=1;setMode('play');hud();
 showFeedback(c.type==='PK'?'GRAB!':c.second?'POWER!':c.rush?'RUSH!':c.type==='J'?'JUMP!':'HIT!');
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
 if(state==='lost')enableHeartbeat();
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
 if(c.second){
   if(k!==c.key&&k!==c.second)return fail('잘못된 키');
   if(c.type==='PK'&&held.has('Space'))return fail('P와 K만 누르세요');
   // Space can be held in advance. Both grapple buttons need a fresh press.
   if(c.second==='Space'&&k===c.key&&held.has('Space'))return success();
   if(buffer&&k!==bufferKey)return success();
   if(k==='Space'||buffer)return;
   buffer=now+260;bufferKey=k;drawInput();return;
 }
 if(c.rush){
   if(v.currentTime<c.start||v.seeking||v.readyState<3||v.paused)return;
   if(v.currentTime>=c.end)return fail('시간 초과');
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
 $('progress').style.transform='scaleX('+Math.min(1,t/(v.duration||82.5))+')';
 if(state==='play'){
 filmVolume(now,t);
 if(index===cues.length){if(t>=78.78)holdPose();return}
 if(t>=cues[index].start)openCue();
 return;
 }
 const c=cues[index];
 const delta=Math.max(0,now-previous)/1000;previous=now;
 if(!v.paused&&v.readyState<3){stopBeat();return}
 heartbeat();
 if(c.rush){
   // Follow video time so a stall or a pause cannot consume the input window.
   seconds=c.seconds*(c.end-t)/(c.end-c.start);
   drawTimer();
   if(t>=c.end)fail('시간 초과');
   return;
 }
 seconds-=delta;
 // Guard the contact frame when the browser rounds very slow playback rates.
 if(t>=c.end&&!v.paused)v.pause();
 drawTimer();
 if(buffer&&now>=buffer)return fail('두 키를 함께 누르세요');
 if(seconds<=0&&!buffer)fail('시간 초과');
}
function toggleMute(){
 muted=!muted;enableHeartbeat();syncSound();
 $('sound').classList.toggle('active',muted);
 const s=muted?'소리 켜기':'소리 끄기';$('sound').title=s+' (M)';$('sound').setAttribute('aria-label',s);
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
