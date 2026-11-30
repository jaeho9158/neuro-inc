// ===================== UI (파트 선택, 퀘스트 10개, 모의 임상 심사) =====================
if (typeof document !== 'undefined') (function(){
var $=function(s){return document.querySelector(s);},$$=function(s){return document.querySelectorAll(s);};
var muted=false,AC=null;
var PORT=matchMedia('(orientation:portrait) and (max-width:900px)'),RM=matchMedia('(prefers-reduced-motion: reduce)');
function calm(){return RM.matches;}
// 조사: 마지막 글자의 받침으로 고른다. 숫자는 읽는 소리(영 일 이 삼 사 오 육 칠 팔 구)의 받침으로 본다. 0 없음, 1 받침, 2 ㄹ받침
function jong(w){w=String(w);var ch=w.charAt(w.length-1),i='0123456789'.indexOf(ch),c;if(i>=0)return '013678'.indexOf(ch)<0?0:('178'.indexOf(ch)>=0?2:1);c=ch.charCodeAt(0)-44032;if(c<0||c>11171)return 0;c%=28;return c===0?0:(c===8?2:1);}
function eul(w){return w+(jong(w)?'을':'를');}
function qeul(w){return '「'+w+'」'+(jong(w)?'을':'를');}
function ro(w){return w+(jong(w)===1?'으로':'로');}
function fm(f){return String(f).replace(/\d+/g,'<sub>$&</sub>');} // 분자식의 숫자는 아래 첨자로 (HTML에만 씀)
try{muted=localStorage.getItem('neuroinc.mute')==='1';}catch(e){}
// ---------- 소리 (Kenney 표본을 재생하고, 표본을 풀지 못하면 직접 합성한 소리로 대신해요. 한 소리 1초 이하, 크기는 make-sfx.js 의 목표값) ----------
var SFXLOG=[],lastSfx=0,SFXVIA=[],SBUF={},SFXGAIN=.7071,VC=null,redec=true; // SFXGAIN: 표본 전체의 크기 손잡이. 표본은 한 채널로 재서 맞췄는데 재생은 양쪽 스피커로 같은 소리가 나가 3 LU 커지므로 .7071(-3 dB)로 되돌려요. VC: 합성 소리를 낼 컨텍스트(play 가 정해요)
function vo(t,f,d,ty,pk,f2,lp){var o=VC.createOscillator(),g=VC.createGain(),x=o;o.type=ty||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(pk||.06,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  if(lp){var l=VC.createBiquadFilter();l.type='lowpass';l.frequency.value=lp;o.connect(l);l.connect(g);}else o.connect(g);g.connect(VC.destination);o.start(t);o.stop(t+d+.02);}
var SFX={
 tap:function(t){vo(t,620,.05,'triangle',.05);},
 start:function(t){vo(t,523,.18,'triangle',.06);vo(t+.09,784,.25,'triangle',.06);},
 done:function(t){vo(t,659,.16,'sine',.06);vo(t+.08,784,.16,'sine',.06);vo(t+.16,1047,.3,'sine',.06);},
 bubble:function(t){vo(t,1568,.07,'sine',.04);vo(t+.07,2093,.09,'sine',.04);},
 alert:function(t){vo(t,220,.14,'square',.05,0,600);vo(t+.2,220,.14,'square',.05,0,600);},
 good:function(t){vo(t,523,.12,'sine',.06);vo(t+.1,659,.22,'sine',.06);},
 bad:function(t){vo(t,392,.14,'triangle',.06);vo(t+.12,370,.26,'triangle',.06);},
 aria:function(t){vo(t,300,.3,'sawtooth',.05,110,500);},
 pass:function(t){[523,659,784].forEach(function(f,i){vo(t+i*.07,f,.14,'triangle',.05);});vo(t+.21,1047,.3,'triangle',.05);},
 fail:function(t){vo(t,440,.18,'triangle',.06);vo(t+.16,330,.3,'triangle',.06);},
 win:function(t){[523,659,784,1047].forEach(function(f,i){vo(t+i*.1,f,.15,'sine',.06);});vo(t+.4,1319,.38,'sine',.06);},
 lose:function(t){vo(t,392,.2,'triangle',.06,0,900);vo(t+.2,330,.2,'triangle',.06,0,900);vo(t+.4,262,.35,'triangle',.06,0,900);}};
function play(c,n,t){var b=SBUF[n];if(b){var s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=SFXGAIN;s.connect(g);g.connect(c.destination);s.start(t);return 'sample';}if(SFX[n]){VC=c;SFX[n](t);return 'synth';}return 'off';}
function sfx(n){lastSfx=performance.now();SFXLOG.push(n);if(SFXLOG.length>20)SFXLOG.shift();var p='off';if(!muted&&AC)try{rs();p=play(AC,n,AC.currentTime+.01);}catch(e){p='off';}SFXVIA.push(n+':'+p);if(SFXVIA.length>20)SFXVIA.shift();}
// 표본 풀기: 어떤 실패도 밖으로 새지 않아요 (예외도, 잡히지 않은 거부도 없어요)
function decodeAll(C){if(typeof SFXDATA==='undefined'||!SFXDATA)return;Object.keys(SFXDATA).forEach(function(n){if(SBUF[n])return;try{var a=atob(SFXDATA[n]),u=new Uint8Array(a.length),i,no=function(){},p;for(i=0;i<a.length;i++)u[i]=a.charCodeAt(i);p=C.decodeAudioData(u.buffer,function(b){if(b)SBUF[n]=b;},no);if(p&&p.catch)p.catch(no);}catch(e){}});}
try{var OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;decodeAll(new OC(1,44100,44100));}catch(e){} // 사용자 조작 전에 AudioContext 를 만들면 경고가 떠서, 오프라인 컨텍스트로 풀어요. 못 푼 자리는 첫 조작에서 wake 가 AC 로 한 번 더 풀어요
function rs(){if(AC.state==='suspended'){var p=AC.resume();if(p&&p.catch)p.catch(function(){});}}
function wake(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();rs();if(redec){redec=false;decodeAll(AC);}}catch(e){}}
['pointerdown','touchend','keydown'].forEach(function(n){addEventListener(n,wake,{capture:true,passive:true});});
document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('button,[role=button],summary,.bub')&&performance.now()-lastSfx>40)sfx('tap');
  var bt=e.target&&e.target.closest&&e.target.closest('button,.st,summary'); // 마우스나 터치로 누른 버튼, 약 성능 줄, 요약 줄은 포커스를 풀어, 스페이스가 멈춤과 계속으로 동작하게 해요
  if(e.detail>0&&bt&&document.activeElement===bt)bt.blur();});
// ---------- 게임 안 대화 상자 (alert/confirm 대신) ----------
var dlgB=[];
function dropTa(){var t=$('#dlgTa');if(t)t.parentNode.removeChild(t);}
function dlg(title,body,btns){dropTa();$('#dlgT').textContent=title;$('#dlgB').textContent=body;var box=$('#dlgBtns');box.innerHTML='';dlgB=btns;
  btns.forEach(function(b,i){var e=document.createElement('button');e.className='btn'+(b[2]?' gh':'');e.textContent=b[0];e.onclick=function(){dlgClose(i);};box.appendChild(e);});
  $('#dlg').classList.add('show');box.firstChild.focus();}
function dlgClose(i){$('#dlg').classList.remove('show');dropTa();var b=dlgB[i];dlgB=[];if(b&&b[1])b[1]();}
function smallOpen(){return $('#small').classList.contains('show');}
// ---------- 상태와 기록 ----------
var st=null,qBusy=false,smallShown=false,noteT=0;
var BK='neuroinc.best2';
function bestGet(){try{var b=JSON.parse(localStorage.getItem(BK)||'{}');return b&&typeof b==='object'?b:{};}catch(e){return {};}}
function bestSet(id,score,grade){var b=bestGet(),old=b[id],imp=!old||score>old.score;if(imp){b[id]={score:score,grade:grade};try{localStorage.setItem(BK,JSON.stringify(b));}catch(e){}}return {prev:old||null,improved:imp};}
function h(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function note(t){var n=$('#note');n.textContent=t;n.style.display='block';clearTimeout(noteT);noteT=setTimeout(function(){n.style.display='none';},2500);}
function burst(el){if(calm())return;try{var r=el.getBoundingClientRect(),n=10;for(var i=0;i<n;i++){var p=document.createElement('i');p.className='spk';var a=i/n*6.283,d=30+Math.random()*30;p.style.left=(r.left+r.width/2)+'px';p.style.top=(r.top+r.height/2)+'px';p.style.setProperty('--dx',Math.cos(a)*d+'px');p.style.setProperty('--dy',Math.sin(a)*d+'px');document.body.appendChild(p);setTimeout((function(q){return function(){if(q.parentNode)q.parentNode.removeChild(q);};})(p),700);}}catch(e){}}
var IC_HELIX='<path d="M7 3c0 6 10 6 10 12M17 3c0 6-10 6-10 12M8 6h8M8 18h8"/>',IC_LOCK='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
function svgIc(p,s){return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
function show(id){$(id).classList.add('show');}
function hide(id){$(id).classList.remove('show');}
function blocked(){return !st||$$('.ov.show').length>0;} // 판이 없거나 창이 열려 있으면 위쪽 버튼은 아무 일도 안 해요

// ---------- 시작, 파트 고르기, 브리핑 ----------
$('#goBtn').onclick=function(){showSel();};
function showSel(){
  var b=bestGet();
  $('#cos').innerHTML=COMMISSIONS.map(function(c,i){var lk=isLocked(c),bs=b[c.id];
    return '<button class="co'+(lk?' lock':'')+'" data-i="'+i+'"'+(lk?' aria-disabled="true"':'')+'><span class="ic">'+svgIc(lk?IC_LOCK:IC_HELIX,40)+'</span><b>'+h(c.name)+'</b><small>'+h(c.blurb)+'</small><i class="tg">'+(lk?'준비 중이에요':(bs?'최고 기록 '+bs.score+'점, '+bs.grade:'열려 있어요'))+'</i></button>';}).join('');
  $$('#cos .co').forEach(function(e){e.onclick=function(){var c=COMMISSIONS[+e.dataset.i];if(isLocked(c)){note('준비 중이에요');return;}showBrief(c);};});
  hide('#start');hide('#brief');show('#sel');}
$('#selBack').onclick=goHome;
function showBrief(c){
  var n=c.quests.length;
  $('#briefBox').innerHTML='<div class="logo" style="font-size:26px">의뢰 브리핑</div><h2>'+h(c.name)+'</h2><p>'+h(c.brief)+'</p>'+
   '<div class="rule"><b>퀘스트 '+n+'개, 퀘스트마다 '+K.PTS+'점이에요.</b> 퀘스트는 개발, 품질 검증, 한 번 수정 순서로 풀어요. <b>'+K.PASS_LINE+'점 이상이면 임상 진입 승인</b>이에요.</div>'+
   '<div class="bt"><button class="btn gh" id="briefBack">파트 고르기로</button><button class="btn" id="briefGo">시작하기</button></div>';
  show('#brief');
  $('#briefBack').onclick=function(){hide('#brief');};
  $('#briefGo').onclick=function(){sfx('done');hide('#brief');hide('#sel');beginRun(c);var seen=false;try{seen=localStorage.getItem('neuroinc.tut')==='1';}catch(e){}if(!seen)coach(0);};}
function beginRun(c){st=newRun(c);initQuest();}

// ---------- 퀘스트 화면 ----------
function initQuest(){
  var q=curQuest(st);st.vals={};st.phase='edit';st.shown=null;
  q.inputs.forEach(function(i){if(i.type==='slider')st.vals[i.key]=String(i.def);});
  paintTop();paintLeft(q);paintMid(q);paintRight();
  ['#qLeft','#qMid','#qRight'].forEach(function(s){$(s).scrollTop=0;});}
function paintTop(){
  var n=st.comm.quests.length;
  $('#qNo').textContent='퀘스트 '+(st.idx+1)+'/'+n;
  var d='';for(var i=0;i<n;i++){var p=st.pts[i],c=(i<st.idx||(i===st.idx&&st.settled))&&p!==undefined?(p>0?'p':'f'):(i===st.idx?'c':'');d+='<i class="'+c+'"></i>';}
  $('#qDots').innerHTML=d;
  $('#qScore').textContent='지금 점수 '+scoreOf(st)+'점';}
function paintLeft(q){
  $('#qLeft').innerHTML='<h2>'+h(q.title)+'</h2><div class="goal">'+h(q.goal)+'</div>'+
   '<h4>요구 조건</h4><ul>'+q.req.map(function(r){return '<li>'+h(r)+'</li>';}).join('')+'</ul>'+
   (q.facts?'<h4>계산에 쓰는 값</h4><div class="facts">'+q.facts.map(h).join('<br>')+'</div>':'')+
   '<h4>이 퀘스트에 쓰는 시스템</h4><div class="sys"><div class="sn">'+h(q.system.name)+'</div>'+
   q.system.evos.map(function(e){return '<div class="ev"><b>'+h(e.name)+'</b>'+e.mons.map(function(m){return '<span class="mon">'+h(m)+'</span>';}).join('')+'</div>';}).join('')+'</div>';}
function graphSvg(pts){
  var W=420,H=170,x=function(t){return 46+t/20*340;},y=function(c){return 16+(1-c)*110;},g='',i;
  for(i=0;i<=4;i++){var c=i*.25;g+='<line x1="46" x2="396" y1="'+y(c)+'" y2="'+y(c)+'" stroke="#2b3d55"/><text x="40" y="'+(y(c)+4)+'" font-size="11" fill="#8da2ba" text-anchor="end">'+c.toFixed(2)+'</text>';}
  var d=pts.map(function(p,k){return (k?'L':'M')+x(p[0])+' '+y(p[1]);}).join('');
  g+='<path d="'+d+'" fill="none" stroke="#3da5ff" stroke-width="3"/>';
  pts.forEach(function(p){g+='<circle cx="'+x(p[0])+'" cy="'+y(p[1])+'" r="5" fill="#3da5ff"/><text x="'+x(p[0])+'" y="150" font-size="12" fill="#eef4fb" text-anchor="middle">'+p[0]+'분</text>';});
  return '<div class="gp"><svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="시간에 따른 농도 그래프(M)">'+g+'</svg></div>';}
function inputHtml(i){
  var v=st.vals[i.key],k=h(i.key);
  if(i.type==='num')return '<div class="in"><label for="i_'+k+'">'+h(i.label)+'</label><div class="nr"><input type="text" inputmode="decimal" autocomplete="off" id="i_'+k+'" data-k="'+k+'" value="'+h(v==null?'':v)+'" placeholder="쉼표 없이 숫자"><span class="u">'+h(i.unit)+'</span></div></div>';
  if(i.type==='slider')return '<div class="in"><label for="i_'+k+'">'+h(i.label)+'<b class="sv" id="sv_'+k+'">'+h(v)+' '+h(i.unit)+'</b></label><input type="range" id="i_'+k+'" data-k="'+k+'" min="'+i.min+'" max="'+i.max+'" step="'+i.step+'" value="'+h(v)+'"></div>';
  return '<div class="in"><div class="lb">'+h(i.label)+'</div><div class="opts">'+i.options.map(function(o){return '<button class="pill'+(String(v)===String(o[0])?' on':'')+'" data-k="'+k+'" data-v="'+h(o[0])+'">'+h(o[1])+'</button>';}).join('')+'</div></div>';}
function paintMid(q){
  var lock=st.phase!=='edit';
  $('#qMid').innerHTML='<h3>개발</h3>'+(q.rules?'<h4>규칙</h4><div class="facts">'+q.rules.map(h).join('<br>')+'</div>':'')+(q.graph?graphSvg(q.graph):'')+q.inputs.map(inputHtml).join('')+
   (lock?'':'<button class="btn mkb" id="mk">'+(st.tries?'고친 시제품 만들기':'시제품 만들기')+'</button>');
  $$('#qMid [data-k]').forEach(function(e){
    if(lock){e.disabled=true;return;}
    var inp=q.inputs.filter(function(x){return x.key===e.dataset.k;})[0];
    if(e.tagName==='BUTTON')e.onclick=function(){st.vals[inp.key]=e.dataset.v;$$('#qMid [data-k="'+inp.key+'"]').forEach(function(b){b.classList.toggle('on',b===e);});};
    else{e.oninput=function(){st.vals[inp.key]=e.value;if(inp.type==='slider')$('#sv_'+inp.key).textContent=e.value+' '+inp.unit;};
      if(inp.type==='num')e.onkeydown=function(ev){if(ev.key==='Enter')onMake();};}});
  var mk=$('#mk');if(mk)mk.onclick=onMake;}
function paintRight(){
  var r=st.shown,o='<h3>품질 검증</h3>',last=st.idx+1>=st.comm.quests.length;
  if(!r){
    o+='<p class="dim">'+(st.tries?'한 번 더 고치는 중이에요. 다시 만들면 마지막 검증이에요.':'시제품을 만들면 기준마다 통과와 미달을 알려 줘요. 통과하면 '+K.PTS+'점이고, 미달이면 한 번 더 고칠 수 있어요.')+'</p>';
  }else{
    o+=r.rows.map(function(x){return '<div class="qr '+(x.ok?'ok':'no')+'"><span class="tag">'+(x.ok?'통과':'미달')+'</span><div><div>'+h(x.label)+'</div>'+(!x.ok&&x.hint?'<div class="hn">'+h(x.hint)+'</div>':'')+'</div></div>';}).join('');
    if(r.pass)o+='<div class="res ok"><b>'+K.PTS+'점</b>을 얻었어요.</div><button class="btn nxb" id="nx">'+(last?'모의 임상 심사 보기':'다음 퀘스트')+'</button>';
    else if(r.retry)o+='<div class="res">미달이에요. 힌트를 보고 한 번 더 고칠 수 있어요.</div><button class="btn nxb" id="rt">한 번 더 고치기</button>';
    else o+='<div class="res no">이번에도 미달이라 <b>0점</b>이에요.</div><div class="ex"><b>해설</b><br>'+h(r.explain)+'</div><button class="btn nxb" id="nx">'+(last?'모의 임상 심사 보기':'다음 퀘스트')+'</button>';}
  $('#qRight').innerHTML=o;
  var nx=$('#nx'),rt=$('#rt');
  if(nx)nx.onclick=onNext;
  if(rt)rt.onclick=function(){st.phase='edit';st.shown=null;paintMid(curQuest(st));paintRight();var f=$('#qMid [data-k]');if(f)f.focus();};}
function onMake(){
  if(!st||qBusy||st.phase!=='edit'||blocked())return;
  var q=curQuest(st),bad=inputError(q,st.vals);if(bad){note(bad);return;}
  sfx('start');qBusy=true;var mk=$('#mk');if(mk)mk.disabled=true;
  $('#qRight').innerHTML='<h3>품질 검증</h3><p class="dim">시제품을 검증하는 중이에요.</p>';
  var run=st;setTimeout(function(){qBusy=false;if(st!==run)return;applyResult(submitRun(st,st.vals));},calm()?0:600);}
function applyResult(r){
  if(r.invalid){note(r.msg);paintRight();return r;}
  st.shown=r;st.phase=r.pass?'passed':(r.retry?'fail1':'fail2');
  sfx(r.pass?'good':(r.retry?'bad':'fail'));
  paintTop();paintMid(curQuest(st));paintRight();
  if(r.pass){var b=$('#qScore');burst(b);}
  return r;}
function onNext(){
  if(!st||!st.settled)return;
  var last=st.idx+1>=st.comm.quests.length;
  if(st.phase==='passed'&&!last)sfx('pass');
  if(nextRun(st))showEnd();else initQuest();}

// ---------- 모의 임상 심사(끝) ----------
function resultText(){var o=st.over,c=st.comm,L=['NEURO INC. 모의 임상 심사','파트: '+c.name,'합계 '+o.score+'점, 등급 '+o.grade+', '+o.title];
  c.quests.forEach(function(q,i){L.push((i+1)+'. '+q.title+': '+(st.pts[i]>0?'통과':'미달'));});
  L.push('https://jaeho9158.github.io/neuro-inc/');return L.join('\n');}
function copyResult(btn){var tx=resultText(),old=btn.textContent;
  function fb(){dlg('결과 복사','아래 글을 모두 골라 복사해 주세요.',[['닫기']]);var ta=document.createElement('textarea');ta.id='dlgTa';ta.className='cp';ta.readOnly=true;ta.value=tx;$('#dlgB').parentNode.insertBefore(ta,$('#dlgBtns'));ta.focus();ta.select();ta.setSelectionRange(0,ta.value.length);}
  try{navigator.clipboard.writeText(tx).then(function(){btn.textContent='복사했어요';setTimeout(function(){btn.textContent=old;},2000);},fb);}catch(e){fb();}}
function showEnd(){
  var o=st.over,c=st.comm,bs=bestSet(c.id,o.score,o.grade),pb=bs.prev;
  var rows=c.quests.map(function(q,i){var ok=st.pts[i]>0;return '<div class="qrow '+(ok?'ok':'no')+'"><span class="n">'+(i+1)+'</span><span class="t">'+h(q.title)+'</span><span class="tag">'+(ok?'통과':'미달')+'</span><span class="p">'+(st.pts[i]||0)+'점</span></div>';}).join('');
  var best=bs.improved?(pb?'새 최고 기록이에요(지난 최고 '+pb.score+'점, '+pb.grade+')':'첫 기록이에요'):'최고 기록 '+pb.score+'점, '+pb.grade;
  $('#endBox').innerHTML='<div class="top"><div class="gr'+(o.approved?'':' l')+'" id="endGrade">'+o.grade+'</div><div><div class="ttl">'+o.title+'</div><div class="why">'+h(o.line)+'</div><div class="sub">'+h(c.name)+'</div>'+
   '<div class="prow"><span class="pill m on">합계 '+o.score+'점</span><span class="pill m">'+best+'</span></div></div></div>'+
   '<div class="rule">'+DISCLAIMER+'</div><h3>퀘스트별 결과</h3><div class="tbl">'+rows+'</div>'+
   '<details><summary>등급 기준</summary><div class="gt">'+GRADES.map(function(g){return '<b>'+g.g+'</b> '+g.range+', '+(g.ok?'승인':'불승인');}).join('<br>')+'</div></details>'+
   '<div class="ft"><div class="note">모든 수치는 교육용으로 단순화한 값이에요.</div><button class="btn gh" id="endCopy">결과 복사</button><button class="btn gh" id="endSel">파트 고르기로</button><button class="btn big" id="endAgain">같은 의뢰 다시</button></div>';
  $('#endCopy').onclick=function(){copyResult(this);};$('#endSel').onclick=goSel;$('#endAgain').onclick=again;
  if($('#coach').style.display==='block')coach(-1);
  show('#end');sfx(o.approved?'win':'lose');if(o.approved)burst($('#endGrade'));}

// ---------- 도움말 (새 흐름 설명 3장) ----------
var STEPS=[
 {t:'#qLeft',h:'퀘스트 정보',b:'왼쪽에는 퀘스트 이름, 목표, 요구 조건, 계산에 쓰는 값이 있어요. 아래 <b>시스템 카드</b>는 이 퀘스트에 쓰는 시스템과 그 안의 진화형, 케미몬 이름이에요.'},
 {t:'#qMid',h:'개발과 시제품',b:'가운데에서 값을 정하거나 골라요. 숫자는 쉼표 없이 적고, 소수도 돼요. 다 정했으면 <b>시제품 만들기</b>를 눌러요.'},
 {t:'#qRight,#qTop',h:'품질 검증과 점수',b:'오른쪽에서 기준마다 <b class="good">통과</b>와 <b class="bad">미달</b>을 알려 줘요. 통과하면 10점이에요. 미달이면 힌트를 보고 <b>한 번 더</b> 고칠 수 있고, 또 미달이면 0점과 해설이 나와요. 열 개를 마치면 모의 임상 심사에서 등급이 나와요.'}];
function coach(i){$$('.hl').forEach(function(e){e.classList.remove('hl');});var c=$('#coach');if(i<0||i>=STEPS.length){c.style.display='none';try{localStorage.setItem('neuroinc.tut','1');}catch(e){}return;}
  var s=STEPS[i];$$(s.t).forEach(function(e){e.classList.add('hl');});
  c.innerHTML='<b>'+s.h+'</b><p>'+s.b+'</p><div class="nav"><button class="btn gh" id="cSkip">닫기</button><span class="dim">'+(i+1)+' / '+STEPS.length+'</span><span>'+(i?'<button class="btn gh" id="cPrev">이전</button> ':'')+'<button class="btn" id="cNext">'+(i===STEPS.length-1?'알겠어요':'다음')+'</button></span></div>';
  c.style.display='block';$('#cSkip').onclick=function(){coach(-1);};$('#cNext').onclick=function(){coach(i+1);};if(i)$('#cPrev').onclick=function(){coach(i-1);};}
$('#bHelp').onclick=function(){if(!blocked())coach(0);};

// ---------- 메뉴 ----------
function menuOpen(){return $('#menu').classList.contains('show');}
function openMenu(){if(!st||st.over||$$('.ov.show').length)return;renderMenu();show('#menu');var f=$('#menuBox .ch');if(f)f.focus();}
function closeMenu(){if(menuOpen())hide('#menu');}
function renderMenu(){var M=[['go','이어 하기',''],['again','같은 의뢰 다시','이 파트를 처음 퀘스트부터 새로 시작해요'],['home','처음 화면으로','파트 고르기부터 다시 해요'],['snd',muted?'소리 끔':'소리 켬',muted?'누르면 소리가 켜져요':'누르면 소리가 꺼져요'],['help','도움말','사용법 안내를 다시 봐요'],['about','출처와 안내','']];
  $('#menuBox').innerHTML='<h2 style="margin:0">메뉴</h2>'+M.map(function(m){return '<button class="ch" data-m="'+m[0]+'">'+m[1]+(m[2]?'<small>'+m[2]+'</small>':'')+'</button>';}).join('');
  $$('#menuBox [data-m]').forEach(function(b){b.onclick=function(){menuDo(b.dataset.m);};});}
function menuDo(k){
  if(k==='go')closeMenu();
  else if(k==='again')dlg('같은 의뢰를 다시 할까요?','지금까지의 진행은 사라져요. 같은 파트를 첫 퀘스트부터 새로 시작해요.',[['취소',null,1],['같은 의뢰 다시',again]]);
  else if(k==='home')dlg('처음 화면으로 갈까요?','지금까지의 진행은 사라져요.',[['취소',null,1],['처음 화면으로',goHome]]);
  else if(k==='snd'){muted=!muted;try{localStorage.setItem('neuroinc.mute',muted?'1':'0');}catch(e){}renderMenu();var s=$('#menuBox [data-m=snd]');if(s)s.focus();}
  else if(k==='help'){closeMenu();coach(0);}
  else if(k==='about')dlg('출처와 안내','글꼴은 Noto Sans KR이고 SIL Open Font License 1.1로 쓸 수 있어요. Google Fonts에서 불러와요.\n효과음은 Kenney(kenney.nl)의 Interface Sounds와 Music Jingles예요. Creative Commons Zero로 공개되어 누구나 쓸 수 있어요.\n수치는 교육용으로 단순화한 값이에요. 실제 치료 판단에 쓰면 안 돼요.',[['닫기']]);}
$('#bMenu').onclick=openMenu;
// 화면 상태를 처음 값으로 되돌려요. 영구 설정(소리 끔, 한 번 본 안내 기록)과 디버그 소리 기록은 그대로 둬요
function resetUi(){
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  st=null;qBusy=false;
  $$('.ov').forEach(function(e){e.classList.remove('show');});dlgB=[];dropTa();
  clearTimeout(noteT);var nt=$('#note');nt.style.display='none';nt.textContent='';
  $('#coach').style.display='none';$('#coach').innerHTML='';
  $$('.hl').forEach(function(e){e.classList.remove('hl');});$$('.spk').forEach(function(e){e.parentNode.removeChild(e);});
  ['#qDots','#qLeft','#qMid','#qRight','#endBox','#menuBox','#briefBox'].forEach(function(s){$(s).innerHTML='';});$('#qNo').textContent='';$('#qScore').textContent='';}
function again(){var c=st.comm;resetUi();beginRun(c);}
function goHome(){resetUi();show('#start');}
function goSel(){resetUi();showSel();}
// Esc: 위에 있는 닫을 수 있는 창부터 닫아요. 끝 화면은 닫지 않아요. [창 id, 닫는 함수]
var CLOSERS=[['small',function(){hide('#small');}],['dlg',function(){dlgClose(-1);}],['brief',function(){hide('#brief');}],['menu',closeMenu],['coach',function(){coach(-1);}]];
addEventListener('keydown',function(e){if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.key!=='Escape')return;
  for(var i=0;i<CLOSERS.length;i++){var el=document.getElementById(CLOSERS[i][0]);if(el&&(el.classList.contains('show')||el.style.display==='block')){CLOSERS[i][1]();return;}}});

// ---------- 디버그 (테스트용) ----------
// begin(id) 파트 시작, go(n) n번 퀘스트로 이동, submit(values) 값 제출, solve() 정답 제출, next() 다음으로, end(pts) 점수 배열로 끝 화면
window.__dbg={get st(){return st;},
  begin:function(id){resetUi();var c=COMMISSIONS.filter(function(x){return x.id===(id||'alz');})[0];if(!c||isLocked(c))return null;beginRun(c);return st;},
  go:function(n){jumpTo(st,n-1);hide('#end');initQuest();return st.idx+1;},
  submit:function(v){return applyResult(submitRun(st,v));},
  solve:function(){return applyResult(submitRun(st,curQuest(st).ans));},
  next:function(){onNext();return st&&st.idx+1;},
  end:function(pts){if(!st)this.begin();st.pts=pts.slice();st.settled=true;st.over=finish(st);showEnd();return st.over;},
  get sfxLog(){return SFXLOG.slice();},get ac(){return AC;},get sfxVia(){return SFXVIA.slice();},sbuf:SBUF,
  render:function(n){return new Promise(function(ok,no){var OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new OC(1,88200,44100),p=play(c,n,0);c.startRendering().then(function(buf){var x=buf.getChannelData(0),pk=0,a=0,b,i,sq=0;for(i=0;i<x.length;i++)if(Math.abs(x[i])>pk)pk=Math.abs(x[i]);
    if(!pk)return ok({path:p,lead:0,dur:0,peak:-99,rms:-99});while(Math.abs(x[a])<pk*.01)a++;b=x.length-1;while(Math.abs(x[b])<pk*.01)b--;for(i=a;i<=b;i++)sq+=x[i]*x[i];
    ok({path:p,lead:Math.round(a/441*10),dur:+((b+1)/44100).toFixed(3),peak:+(20*Math.log10(pk)).toFixed(1),rms:+(10*Math.log10(sq/(b-a+1))).toFixed(1)});},no);});},
  _:0};
function fit(){var s=Math.min(innerWidth/1440,innerHeight/900);$('#stage').style.transform='translate('+((innerWidth-1440*s)/2)+'px,'+((innerHeight-900*s)/2)+'px) scale('+s+')';
  if(s<.6&&!smallShown&&!PORT.matches){smallShown=true;$('#small').classList.add('show');$('#smallBtn').focus();}} // 배율이 0.6보다 작으면 한 번만, 세로 안내가 떠 있을 때는 안 띄워요
$('#smallBtn').onclick=function(){$('#small').classList.remove('show');};
addEventListener('resize',fit);fit();
})();
