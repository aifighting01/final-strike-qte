'use strict';
// Times in seconds, measured on the untrimmed web films at 30 fps.
// Each strike locks the last few frames of the wind-up until the button
// releases it. Keep reading time independent of how long a cut lasts.
function strike(hit,type,lead){
 const jump=type==='J', power=type.endsWith('+'), end=hit-(jump ? .085:.065);
 const runway=jump ? .94:type[0]==='P' ? .135:.15;
 return {type,start:end-Math.min(lead??runway,runway),end,hit,
  seconds:power?2.05:jump?1.7:1.55,key:jump?'Space':'Key'+type[0],
  second:power?'Space':null,name:jump?'높은 점프':(power?'강':'')+(type[0]==='P'?'펀치':'발차기')};
}
function elbow(hit){return {...strike(hit,'P'),name:'팔꿈치 공격'}}
function knee(hit){return {...strike(hit,'K'),name:'무릎 공격'}}
function rush(...hits){
 const n=hits.length,first=hits[0],hit=hits[n-1];
 // One continuous countdown, including reading time. A missed beat
 // slows the movement; it never wipes the taps already accepted.
 return {type:'P',key:'KeyP',name:'주먹 연타',rush:true,n,hits,start:first-.24,
  first,hit,end:hit+.12,seconds:1.12+.275*(n-1)};
}
function grapple(start,end,name){
 return {type:'PK',key:'KeyP',second:'KeyK',name,start,end,hit:end,seconds:1.85};
}
const stages=[
 {name:'골목길',art:'alley',poseAt:130.57,cues:[
 strike(.72,'K'),strike(.94,'P',.11),strike(2.98,'P'),strike(5.17,'J'),strike(5.83,'K+'),
 rush(7.99,8.24),strike(9.29,'K'),rush(10.15,10.53),strike(13.29,'P+'),
 strike(15.15,'K'),rush(15.79,16.10,16.43,16.79),elbow(21.22),rush(23.27,23.62,23.96,24.31),
 grapple(25.01,25.36,'두 팔 잡기'),knee(26.44),strike(27.94,'P'),
 strike(29.14,'J',.78),strike(29.98,'K+'),
 strike(32.57,'P'),rush(33.95,34.23,34.59),strike(35.57,'K'),strike(36.61,'P'),
 strike(38.78,'K'),strike(39.26,'K'),strike(39.52,'K',.11),strike(40.62,'K+'),
 rush(43.02,43.26,43.60),strike(44.44,'K+'),strike(46.78,'K'),strike(48.15,'P+'),
 strike(51.96,'J'),strike(52.60,'K+'),strike(54.30,'P'),strike(55.08,'J',.54),strike(57.21,'K+'),
 strike(60.17,'J',.58),strike(60.42,'K',.13),rush(61.98,62.29,62.67),strike(64.08,'P'),strike(64.53,'P+'),
 strike(68.30,'P'),strike(71.76,'J'),strike(72.38,'K+'),strike(73.76,'P'),
 knee(76.32),rush(77.47,77.71,78.16),strike(80.43,'J'),knee(80.98),knee(82.56),
 strike(85.29,'K'),strike(86.36,'K'),rush(87.12,87.36,87.56,87.86,88.28),rush(90.16,90.49,90.77),strike(92.02,'P+'),
 strike(95.02,'K'),strike(95.94,'P'),strike(98.91,'J'),strike(99.64,'K+'),
 rush(100.82,101.02,101.23,101.45,101.69,101.94),strike(103.72,'K'),rush(104.23,104.48,104.85,105.19,105.46),
 strike(107.21,'J'),strike(107.89,'K'),strike(108.85,'K+'),strike(111.40,'K'),
 strike(112.80,'K'),rush(113.79,114.18,114.44,114.79),rush(115.97,116.36,116.96,117.32),
 strike(118.67,'J',.74),strike(120.58,'K+'),knee(123.98),rush(124.76,125.03,125.26,125.50,125.90),strike(126.83,'P+')
 ]},
 {name:'주차장',art:'parking',poseAt:91.23,cues:[
 strike(1.40,'P'),knee(4.03),grapple(5.24,5.94,'두 팔 잡기'),
 strike(7.02,'K'),strike(7.35,'K'),strike(9.62,'J'),elbow(10.86),strike(12.29,'K'),
 strike(15.71,'P'),strike(16.30,'K+'),knee(19.96),strike(22.17,'P'),
 grapple(25.26,26.21,'잡아 넘기기'),strike(28.53,'K'),rush(29.88,30.12,30.32),
 strike(32.94,'K'),strike(33.79,'J',.60),strike(34.21,'K'),strike(35.22,'P'),strike(36.60,'K+'),
 knee(42.59),strike(46.53,'K'),strike(48.27,'J'),strike(48.98,'K+'),
 rush(50.41,50.77,51.09,51.42),strike(53.10,'J',.68),strike(53.46,'K'),elbow(54.88),
 strike(57.13,'K'),strike(58.82,'P'),strike(59.99,'K+'),rush(61.91,62.11,62.46),strike(63.39,'K+'),
 strike(66.74,'P'),knee(67.00),strike(69.15,'P+'),strike(73.55,'K'),knee(75.28),
 rush(76.51,76.92,77.25),strike(77.81,'P+'),knee(80.21),rush(80.95,81.26,81.64),
 strike(83.36,'J'),strike(84.28,'K'),strike(84.59,'K'),strike(85.25,'K+'),strike(89.01,'K+')
 ]},
 {name:'육교밑',art:'bridge',poseAt:82.05,cues:[
 strike(1.90,'P'),knee(3.83),strike(5.01,'J',.83),grapple(6.25,7.15,'업어치기'),
 strike(10.04,'K'),rush(11.47,11.85,12.32),strike(14.79,'J'),strike(15.24,'K+'),strike(16.16,'P'),
 strike(18.62,'K'),strike(21.07,'K'),rush(23.27,23.80),strike(24.57,'K+'),elbow(27.94),
 knee(30.79),rush(32.46,32.87),grapple(33.38,34.11,'꺾어 던지기'),elbow(35.98),
 strike(39.22,'J'),strike(39.70,'K'),elbow(40.04),rush(41.63,41.82,42.02,42.23,42.42,42.61),
 strike(43.13,'K'),strike(44.17,'K+'),strike(47.79,'P'),knee(49.98),strike(51.80,'K'),
 strike(54.40,'K'),rush(56.18,56.74,57.14),rush(58.59,58.78,59.04,59.36),strike(60.08,'K+'),
 rush(64.03,64.29),grapple(64.59,64.96,'업어치기'),strike(66.01,'J',.80),
 rush(68.78,69.00,69.23,69.42,69.62,69.84,70.07,70.33),grapple(70.82,71.48,'밀어붙이기'),strike(72.30,'J',.54),strike(73.02,'K'),
 strike(73.72,'P'),elbow(74.46),strike(76.22,'K+'),rush(78.44,78.69,78.93,79.17,79.36),strike(80.25,'K+')
 ]},
 {name:'폐공장',art:'cover',poseAt:78.78,cues:[
 strike(1.48,'P'),strike(3.81,'K'),grapple(6.03,6.40,'팔 꺾기'),
 strike(7.21,'K'),strike(9.23,'J'),rush(11.15,11.66,12.22,12.73,13.04),
 strike(15.31,'J',.58),strike(15.90,'K'),elbow(16.64),strike(19.69,'K'),strike(20.35,'K'),
 rush(23.39,23.70,24.04),strike(24.99,'K+'),strike(28.84,'P+'),knee(30.87),rush(32.14,32.40,32.64,33.03),
 strike(36.31,'J',.64),strike(36.80,'K'),elbow(37.85),strike(39.90,'K'),strike(41.47,'K+'),
 rush(43.94,44.14,44.40,44.69),strike(45.56,'K+'),elbow(49.69),knee(52.50),
 strike(53.17,'J',.43),grapple(54.32,55.47,'꺾어 던지기'),
 rush(57.19,57.52,57.79,58.12,58.49),strike(60.97,'J',.78),knee(61.48),grapple(62.48,63.26,'잡아 던지기'),
 strike(64.27,'K'),strike(65.12,'K'),strike(66.49,'K'),strike(68.80,'K+'),
 rush(71.18,71.43,71.72,72.03,72.32,72.59),strike(73.38,'K'),rush(74.95,75.29,75.61),strike(76.68,'K+')
 ]}
];

let stage=0,cues=stages[0].cues;
const $=id=>document.getElementById(id), v=$('film'), cue=$('cue'),reaction=$('reaction'), legend=$('legend');
const modes=['play','cue','miss'], pad=x=>String(x).padStart(2,'0');
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
const held=new Set(), pointers=new Map();
let state='home',resumeState,index=0,hp=3,combo=0,best=0,misses=0,count=0,primary,secondary;
let feedbackEnd=0,previous=0,seconds=0,buffer=0,bufferKey='',retryAt=0,pausedRetry=0,seekThen=null;
let landed=0,rushIdle=0,rushHold=false;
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
// Decode only the chosen stage, at its native rate, including offline play.
const loopTime=2.048,preRoll=.14;
let decoded=null,decoding=-1,tail=null,filmGain=null;
let slow=false,retrying=false,levelNow=1,returnFrom=1;
// Spend only spare film time on the natural-speed lead-in. Preserve the full
// response window, with headroom above the browser's minimum playback rate.
function slowAt(c){
 if(c.rush)return c.start;
 const spare=(c.end-c.start-.275*c.seconds)/.725;
 return c.start+Math.max(0,Math.min(.23,spare));
}
async function prepareTails(){
 const n=stage;
 if(!window.filmTails||decoding===n)return;
 decoding=n;decoded=null;
 try{
  const Decoder=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  const decoder=new Decoder(1,1,16000);
  const bytes=Uint8Array.from(atob(window.filmTails[n]),ch=>ch.charCodeAt(0));
  const track=await decoder.decodeAudioData(bytes.buffer);
  if(n===stage)decoded=track;
 }catch{if(n===stage)decoding=-1}
}
$('ambience').addEventListener('load',prepareTails);
function chooseStage(i,focus=false){
 stage=i;cues=stages[i].cues;
 prepareTails();
 $('total').textContent=cues.length;
 $('selection').textContent='STAGE '+pad(i+1)+'  /  '+cues.length+' QTE';
 $('poster').style.backgroundImage='url('+stages[i].art+'.jpg)';
 $('poster').dataset.stage=i+1;
 [...$('maps').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 if(focus)$('maps').children[i].focus({preventScroll:true});
}
stages.forEach(({name},i)=>{
 const b=document.createElement('button');
 b.innerHTML='<img alt="" src="map'+(i+1)+'.jpg"><b>'+pad(i+1)+'</b><strong>'+name+'</strong>';
 b.onclick=()=>chooseStage(i);
 $('maps').append(b);
});
chooseStage(0);
// Use a separate clock for the heartbeat so it never follows slow motion.
let muted=false, audio, beatBuffers, activeBeat, beatIndex=0, nextBeat=0, fadeStart=0;
function enableHeartbeat(){
 if(muted)return;
 try{
  if(!audio){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   audio=new Audio({latencyHint:'interactive'});
   // Some phones keep the element at full volume. Automate its Web Audio
   // gain there. Leave local-file playback on the native audio path.
   if(location.protocol==='https:'){
    v.volume=.5;
    if(v.volume===1){
     try{
      const bus=audio.createGain();
      audio.createMediaElementSource(v).connect(bus).connect(audio.destination);
      filmGain=bus;
     }catch{}
    }
    v.volume=1;
   }
   beatBuffers=recordings.map(str=>{
    const bytes=Uint8Array.from(atob(str),c=>c.charCodeAt(0));
    const pcm=new DataView(bytes.buffer);
    const buffer=audio.createBuffer(1,bytes.length/2,8000);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=pcm.getInt16(i*2,true)/32768;
    return buffer;
   });
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
 }catch{ /* The film still plays when Web Audio is unavailable. */ }
}
function stopBeat(release=.018){
 nextBeat=0;
 if(!activeBeat)return;
 const {source,gain}=activeBeat,now=audio.currentTime;
 gain.gain.setValueAtTime(gain.gain.value,now);
 gain.gain.linearRampToValueAtTime(0,now+release);
 source.stop(now+release+.005);
 activeBeat=null;
}
// Crossfade into a loop made from this exact scene. It runs independently
// of film time, so neither dialogue nor the upcoming strike plays twice.
function startTail(lead=0){
 if(muted||!decoded||!audio||audio.state!=='running'||index>=cues.length)return;
 if(tail?.index===index&&tail.stage===stage)return;
 endTail(.045);
 const source=audio.createBufferSource(),gain=audio.createGain(),now=audio.currentTime;
 source.buffer=decoded;
 source.loopStart=index*loopTime;
 source.loopEnd=Math.min(decoded.duration,(index+1)*loopTime);
 source.loop=true;
 const attack=Math.max(.035,lead);
 gain.gain.setValueAtTime(0,now);
 gain.gain.linearRampToValueAtTime(.64,now+attack*.5);
 gain.gain.linearRampToValueAtTime(.92,now+attack);
 gain.gain.setTargetAtTime(.78,now+attack,.26);
 source.connect(gain).connect(audio.destination);
 source.start(now,source.loopStart);
 tail={source,gain,index,stage};
}
function endTail(release=.024){
 if(!tail)return;
 const {source,gain}=tail,now=audio.currentTime;
 const amount=gain.gain.value;
 gain.gain.cancelScheduledValues(now);
 gain.gain.setValueAtTime(amount,now);
 gain.gain.linearRampToValueAtTime(amount*.32,now+release*.36);
 gain.gain.linearRampToValueAtTime(0,now+release);
 source.stop(now+release+.005);
 tail=null;
}
function heartbeat(){
 if(!slow)return;
 startTail();
 if(muted||!beatBuffers||audio.state!=='running'||audio.currentTime<nextBeat)return;
 const source=audio.createBufferSource(),gain=audio.createGain(),now=audio.currentTime;
 source.buffer=beatBuffers[beatIndex++%beatBuffers.length];
 source.connect(gain).connect(audio.destination);
 source.onended=()=>{if(activeBeat?.source===source)activeBeat=null};
 activeBeat={source,gain};
 source.start();
 nextBeat=now+.46+.32*Math.max(0,seconds/cues[index].seconds);
}
function syncSound(){
 if(state!=='cue'&&!(state==='paused'&&resumeState==='cue'))slow=false;
 const hit=state==='play'&&tail&&tail.index!==index;
 if(!slow&&!muted&&(v.muted||hit)){
  fadeStart=performance.now();
  returnFrom=v.muted?0:levelNow;
  setFilmLevel(returnFrom);
 }
 v.muted=muted||slow;
 if(muted||state!=='cue')stopBeat(!muted&&state==='play' ? .045 : .018);
 if(muted||!modes.includes(state))endTail();
 else if(hit)endTail(.22);
 else if(retrying)startTail();
}
function setFilmLevel(level){
 levelNow=level;
 if(filmGain)filmGain.gain.setTargetAtTime(level,audio.currentTime,.005);
 else if(v.volume!==level)v.volume=level;
}
function filmVolume(now,t){
 // Don't replay a stray syllable or impact from the short rewind on a miss.
 if(retrying){
  startTail();
  if(tail){setFilmLevel(0);return}
 }
 const target=index;
 const untilCue=target<cues.length?slowAt(cues[target])-t:Infinity;
 if(untilCue<=preRoll&&v.readyState>=3)startTail(untilCue);
 const fadeOut=tail?preRoll:.075;
 const restore=Math.max(0,Math.min(1,(now-fadeStart)/60));
 const level=returnFrom+(1-returnFrom)*Math.sin(restore*Math.PI/2);
 const leave=Math.max(0,Math.min(1,untilCue/fadeOut));
 setFilmLevel(strikeMix(Math.min(level,Math.sin(leave*Math.PI/2)),now));
}
function updateCueAudio(c,now,t){
 if(!slow){
  filmVolume(now,t);
  if(t<slowAt(c))return;
  slow=true;syncSound();
  v.playbackRate=c.rush ? .25:Math.min(1,Math.max(.25,(c.end-t)/Math.max(.01,seconds)));
 }
 heartbeat();
}
function setMode(mode){
 if(!['play','cue'].includes(mode))stopImpact(mode==='paused');
 state=mode;document.body.dataset.mode=mode;syncSound();
 const game=modes.includes(mode);
 $('brand').hidden=game;$('hud').hidden=!game;$('pause').hidden=!game;
 $('battle').hidden=!game;$('panel').hidden=game||mode==='home';
 $('home').hidden=mode!=='home';$('touch').hidden=!touch||!game;
 document.body.classList.toggle('touch',touch);
 cue.hidden=mode!=='cue';
 const rushing=mode==='cue'&&!!cues[index]?.rush;
 $('touch').classList.toggle('rush',rushing);
 $('pLabel').textContent=rushing?(count===cues[index].n?'연타 완료':'빠르게 연타'):'펀치·팔꿈치';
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
 '시간 막대가 사라지기 전에 표시된 키를 누르세요.<br>강공격과 잡기 기술은 두 키를 동시에 누르세요.<br>주황색 P가 뜨면 모든 칸이 찰 때까지 빠르게 연타하세요.<br>실패하면 체력이 한 칸 줄고 같은 동작에 재도전합니다.<br><strong>Esc</strong> 일시 정지　 <strong>M</strong> 소리　 <strong>F</strong> 전체 화면'+
 (touch?'<br>잡기 기술은 아래의 P와 K를 두 손가락으로 누르세요.':''),
 '배틀 시작',start,'스테이지 선택',home);
 $('details').prepend(legend);
}
function clearInput(){
 held.clear();pointers.clear();buffer=0;bufferKey='';drawInput();
}
function resetUI(){
 stopImpact(false);
 retrying=false;
 clearInput();reaction.hidden=true;feedbackEnd=0;seekThen=null;
 $('caption').textContent='';v.pause();v.playbackRate=1;
}
function home(){
 pose.hidden=true;
 resetUI();
 setMode('home');$('start').focus({preventScroll:true});
}
function handleError(){
 v.pause();
 dialog('error','VIDEO','영상을 열 수 없습니다','연결 상태 또는 KIM'+pad(stage+1)+'.mp4 파일을 확인해 주세요.','다시 불러오기',start,'스테이지 선택',home);
}
function play(){
 if(!['play','cue'].includes(state))return;
 v.play().catch(e=>{if(e.name!=='AbortError'&&modes.includes(state))pauseGame()});
}
function start(){
 enableHeartbeat();
 prepareTails();
 pose.hidden=true;
 resetUI();index=combo=best=misses=0;hp=3;
 const src='KIM'+pad(stage+1)+'.mp4';
 if(v.error||v.getAttribute('src')!==src){v.src=src;v.load()}
 hud();setMode('play');$('progress').style.transform='scaleX(0)';
 if(v.currentTime>0)v.currentTime=0;
 play();
}
function pauseGame(){
 if(!modes.includes(state))return;
 resumeState=state;pausedRetry=retryAt-performance.now();v.pause();clearInput();
 dialog('paused','STAGE '+pad(stage+1)+' · '+stages[stage].name,'일시 정지','진행도 <strong>'+index+' / '+cues.length+'</strong>　 남은 체력 <strong>'+hp+' / 3</strong><br>Enter 또는 Esc로 계속할 수 있어요.','계속하기',resume,'스테이지 선택',home);
}
function resume(){
 enableHeartbeat();
 previous=performance.now();retryAt=previous+pausedRetry;setMode(resumeState);
 if(state==='cue'&&(cues[index].rush ? rushHold : v.currentTime>=cues[index].end))return;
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
 dialog('done',misses===0?'PERFECT CLEAR':'BATTLE CLEAR',stages[stage].name+' 클리어',
 '성공 <strong>'+index+' / '+cues.length+'</strong>　 최고 콤보 <strong>'+best+'</strong>　 실수 <strong>'+misses+'</strong>',
 stage<3?'다음 스테이지':'다시 플레이',()=>{if(stage<3)chooseStage(stage+1);start()},'스테이지 선택',home);
}
function openCue(){
 const c=cues[index];count=landed=rushIdle=0;rushHold=false;buffer=0;bufferKey='';
 reaction.hidden=true;feedbackEnd=0;cue.className=c.second?'power':c.rush?'rush':'normal';
 cue.style.setProperty('--accent',c.rush?'var(--rush)':c.type==='PK'?'#ffac74':c.type==='J'?'var(--ice)':'var(--gold)');
 const cap=k=>'<kbd data-key="'+k+'" class="'+(k==='Space'?'space':'')+'">'+(k==='Space'?'SPACE':k.slice(-1))+'</kbd>';
 $('keys').innerHTML=cap(c.key)+(c.second?'<em>+</em>'+cap(c.second):'');
 $('caption').innerHTML='<span>'+(c.rush?'빠르게 연타':c.name)+'</span><b>'+(c.rush?'0 / '+c.n+'회':c.second?'동시에 누르세요':'지금 누르세요')+'</b>';
 $('pips').innerHTML=c.rush?'<i></i>'.repeat(c.n):'';
 seconds=c.seconds;previous=performance.now();
 setMode('cue');updateCueAudio(c,previous,v.currentTime);
 drawInput();drawTimer();
}
function drawTimer(){
 const c=cues[index];
 const full=c.seconds;
 const left=Math.max(0,Math.min(1,seconds/full));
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
// Use the film clock for contact so a stall, a pause or an early input can't
// move the recoil away from the actual hit. Never pause or seek the soundtrack.
const shock=$('shock'),glint=document.createElement('div');
glint.id='glint';glint.setAttribute('aria-hidden','true');shock.before(glint);
let flash=null,lastFlash=-Infinity;
function flashContact(heavy){
 const now=performance.now();
 if(now-lastFlash<400)return;
 lastFlash=now;
 const opacity=heavy ? .15:.085;
 flash=glint.animate([{opacity},{opacity:opacity*.72,offset:.32},{opacity:0}],
  {duration:50,easing:'linear'});
}
// Hold the contact image for one or two frames while the real video and
// soundtrack continue. Keep it separate from the ending still.
const freeze=document.createElement('canvas');
freeze.id='freeze';freeze.setAttribute('aria-hidden','true');v.after(freeze);
let still=null;
function holdContact(frames,heavy){
 if(v.readyState<2||!v.videoWidth)return;
 try{
  if(freeze.width!==v.videoWidth||freeze.height!==v.videoHeight){
   freeze.width=v.videoWidth;freeze.height=v.videoHeight;
  }
  freeze.getContext('2d',{alpha:false}).drawImage(v,0,0);
  const ms=heavy?67:36;
  still=freeze.animate([{opacity:1,transform:frames[0].transform},
   {opacity:1,transform:frames[1].transform,offset:.34},
   {opacity:1,transform:frames[2].transform,offset:.78},
   {opacity:0,transform:frames[2].transform}],{duration:ms+14});
 }catch{} // Playback and input still work on devices without canvas video.
}
let contact=null,recoil=null,burst=null,thud=null,thudVoice=null;
function sizeShock(){
 const aspect=v.videoWidth/v.videoHeight;
 if(!aspect)return;
 shock.style.width='min(100%,'+(100*aspect)+'vh)';
 shock.style.height='min(100%,'+(100/aspect)+'vw)';
 glint.style.width=shock.style.width;glint.style.height=shock.style.height;
}
v.addEventListener('loadedmetadata',sizeShock);
function stopImpact(keep){
 if(!keep)contact=null;
 duckStart=-Infinity;
 recoil?.cancel();burst?.cancel();still?.cancel();flash?.cancel();thudVoice?.stop();
 recoil=burst=thudVoice=null;
}
function tapPulse(ms){
 if(!touch||lowMotion.matches||!navigator.vibrate)return;
 try{
  if(window.parent===window)navigator.vibrate(ms);
  else window.parent.postMessage({type:'bbg-impact',ms},'https://freehtmlhost.com');
 }catch{}
}
function animateFilm(frames,duration){
 recoil?.cancel();
 recoil=v.animate(frames,{duration,easing:'linear'});
}
function followThrough(c){
 if(lowMotion.matches)return;
 const lift=c.type==='J';
 animateFilm([{transform:'none'},{transform:lift?'scale(1.023) translateY(0.65%)':'scale(1.018)',offset:.22},
  {transform:'none'}],lift?205:120);
}
// A short glove transient under the film. The wrist catch gets a
// separate, brighter slap. Do not play a second full-volume soundtrack.
let catchBuffer=null,kickBuffer=null,duckStart=-Infinity,duckDepth=0;
function effectBuffer(pcm){
 const raw=Uint8Array.from(atob(pcm),c=>c.charCodeAt(0));
 const clip=audio.createBuffer(1,raw.length/2,12000);
 const samples=clip.getChannelData(0),data=new DataView(raw.buffer);
 for(let j=0;j<samples.length;j++)samples[j]=data.getInt16(j*2,true)/32768;
 return clip;
}
// Independent of the muted slow-motion film. Let the initial contact
// cut through, then smoothly return to the current film fade.
function strikeMix(level,now){
 const elapsed=now-duckStart;
 if(elapsed>=145)return level;
 const x=Math.max(0,(elapsed-40)/105);
 return level*(1-duckDepth*(1+Math.cos(Math.PI*x))*.5);
}
function impactSound(c,light,heavy){
 if(muted||audio?.state!=='running')return;
 const catchArm=c.type==='PK'&&(c.name==='두 팔 잡기'||c.name==='팔 꺾기');
 const voice=audio.createBufferSource(),level=audio.createGain();
 const kick=c.key==='KeyK'||(c.type==='PK'&&!catchArm);
 voice.buffer=catchArm?(catchBuffer??=effectBuffer(catchPCM)):
  kick?(kickBuffer??=effectBuffer(kickPCM)):(thud??=effectBuffer(punchPCM));
 voice.playbackRate.value=catchArm?1.05:light?1+(landed%3)*.048:heavy ? .86:c.key==='KeyK' ? .94:1.05;
 level.gain.value=catchArm ? .75:light ? .54:heavy ? .83:kick ? .76:.73;
 duckStart=performance.now();
 duckDepth=light ? .31:heavy ? .56:.49;
 setFilmLevel(strikeMix(levelNow,duckStart));
 voice.connect(level).connect(audio.destination);
 voice.onended=()=>{if(thudVoice===voice)thudVoice=null};
 thudVoice?.stop();thudVoice=voice;voice.start();
}
function land(c,light=false){
 const throwMove=c.type==='PK',heavy=!!c.second||c.rush&&!light;
 const strength=light ? .53:heavy?1.5:c.key==='KeyK'?1.12:1;
 impactSound(c,light,heavy);
 if(!light&&!c.rush)showFeedback(throwMove?'GRAB!':heavy?'POWER!':'HIT!');
 if(lowMotion.matches)return;
 const direction=(c.rush?landed:index)%2?1:-1;
 const x=(throwMove ? .25:c.key==='KeyK' ? .65:.81)*direction*strength;
 const y=(throwMove ? .9:c.key==='KeyK'?-.56:-.26)*strength;
 const frame=(a,z,offset)=>({offset,transform:'translate('+x*a+'%,'+y*a+'%) scale('+(1+z*strength)+')'});
 const frames=[frame(.46,.026,0),frame(1,.047,.095),frame(.82,.045,.22),
  frame(-.44,.027,.39),frame(.18,.016,.62),frame(0,0,1)];
 still?.cancel();
 animateFilm(frames,light?100:heavy?216:154);
 if(!light){holdContact(frames,heavy);flashContact(heavy)}
 burst?.cancel();
 burst=shock.animate([{opacity:light ? .18:heavy ? .58:.34,transform:'scale(.99)'},
  {opacity:0,transform:'scale(1.24)'}],{duration:light?78:heavy?171:123,easing:'ease-out'});
}
function checkContact(t){
 if(contact&&t>=contact.hit){
  const c=contact;contact=null;
  if(t-c.hit<.18)land(c);
 }
}
function success(){
 retrying=false;
 const c=cues[index];buffer=0;bufferKey='';drawInput();
 index++;combo++;best=Math.max(best,combo);
 v.playbackRate=1;setMode('play');hud();
 if(c.rush){
  showFeedback('RUSH!',false,'연타 성공');
  reaction.className='rush';
  land(c);
 }
 else{
  tapPulse(c.second?27:c.type==='J'?6:13);
  if(c.type==='J'){followThrough(c);showFeedback('JUMP!')}
  else{
   contact=c;
   if(c.hit-v.currentTime>.065)followThrough(c);
   checkContact(v.currentTime);
  }
 }
 pop($('chain'));
 if(v.paused)play();
}
function fail(reason){
 if(state!=='cue')return;
 retrying=true;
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
// Accepted taps and displayed punches run on separate clocks: a fast
// burst can lead the movie, but no hit is scored or sounded before contact.
function setRushRate(rate){
 if(Math.abs(rate-v.playbackRate)>.025)v.playbackRate=rate;
}
function runRush(c,t,delta){
 // Keep the pitch-stable scene audio during rate changes. The heartbeat
 // recedes while punching. Hit sounds use the independent effects channel.
 startTail();
 if(count<c.n)seconds=Math.max(0,seconds-delta);
 rushIdle+=delta;
 if(landed<count && t+Math.min(.02,v.playbackRate/120)>=c.hits[landed]){
  landed++;
  tapPulse(landed===c.n?19:8);
  if(landed===c.n)return success();
  land(c,true);
 }
 if(count<c.n&&seconds<=0)return fail(count?'연타를 끝까지 이어가세요':'시간 초과');
 const left=c.hits[landed]-t;
 if(count>landed){
  const gap=landed?c.hits[landed]-c.hits[landed-1]:.24;
  // Preserve continuous movement during a burst and catch up to fast taps.
  const rate=Math.min(1.7,Math.max(1,gap/.24+(count-landed-1)*.20));
  setRushRate(left<.095?1:rate);
 }else{
  // Ease out when the player falls behind. Only hold an idle shot if
  // it would otherwise show a punch that hasn't been requested yet.
  const ease=Math.max(0,Math.min(1,(rushIdle-.20)/.17));
  const runway=Math.max(0,Math.min(1,(left-.075)/.13));
  setRushRate(count ? .25+.75*Math.min(1-ease,runway):.25);
  if(left<=.052&&!rushHold){rushHold=true;v.pause()}
  if(!count||rushIdle>.48)heartbeat();
 }
 drawTimer();
}
function press(k){
 if(held.has(k)||!['play','cue'].includes(state))return;
 held.add(k);drawInput();
 // Mobile browsers can suspend Web Audio after the phone locks.
 if(!muted&&audio?.state!=='running')enableHeartbeat();
 if(state!=='cue')return;
 const c=cues[index],now=performance.now();
 if(c.rush&&count>=c.n)return;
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
 if(c.rush&&(v.seeking||v.readyState<3||(v.paused&&!rushHold)))return;
 if(k!==c.key||(k!=='Space'&&held.has('Space')))return fail('잘못된 키');
 if(!c.rush)return success();
 count++;rushIdle=0;retrying=false;
 stopBeat(.04);
 $('caption').lastElementChild.textContent=count+' / '+c.n+'회';
 $('pips').children[count-1].classList.add('lit');
 pop($('keys').firstElementChild);
 if(count===c.n){
  cue.classList.add('charged');
  $('caption').firstElementChild.textContent='연타 완료';
  $('pLabel').textContent='연타 완료';
 }
 if(rushHold){rushHold=false;play()}
 runRush(c,v.currentTime,0);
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
 checkContact(t);
 $('progress').style.transform='scaleX('+Math.min(1,t/(v.duration||82.5))+')';
 if(state==='play'){
 filmVolume(now,t);
 if(index===cues.length){if(t>=stages[stage].poseAt)holdPose();return}
 if(t>=cues[index].start)openCue();
 return;
 }
 const c=cues[index];
 const delta=Math.max(0,now-previous)/1000;previous=now;
 if(v.readyState<3&&(!v.paused||c.rush)){stopBeat();return}
 if(c.rush)return runRush(c,t,delta);
 seconds-=delta;
 updateCueAudio(c,now,t);
 // Guard the contact frame when the browser rounds very slow playback rates.
 if(t>=c.end&&!v.paused)v.pause();
 drawTimer();
 if(buffer&&now>=buffer)return fail('두 키를 함께 누르세요');
 if(seconds<=0&&!buffer)fail('시간 초과');
}
function toggleMute(){
 if(!muted){thudVoice?.stop();duckStart=-Infinity}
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
 if(state==='home'){
  if(/^Digit[1-4]$|^Numpad[1-4]$/.test(k))return chooseStage(Number(k.slice(-1))-1,true);
  if(k==='ArrowLeft'||k==='ArrowRight'){
   e.preventDefault();chooseStage((stage+(k==='ArrowRight'?1:3))%4,true);return;
  }
  if(k==='Enter'&&e.target.parentElement===$('maps')){e.preventDefault();start();return}
 }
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

// James Heilman, MD, CC0. https://commons.wikimedia.org/wiki/File:HROgg.ogg
// Four pairs, trimmed, equalized, compressed and encoded as 8 kHz PCM16 LE.
const recordings=[
 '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'
];

// 120 ms glove and kick mixes from KIM04 and KIM02, 12 kHz PCM16.
const punchPCM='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';
const kickPCM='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';

// Filtered 96 ms arm block from KIM02.
const catchPCM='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';
