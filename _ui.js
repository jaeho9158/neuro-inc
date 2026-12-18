// ===================== UI (전염병 주식회사 스타일 · 비전공자용 쉬운말) =====================
if (typeof document !== 'undefined') (function(){
var $=function(s){return document.querySelector(s);},$$=function(s){return document.querySelectorAll(s);};
var st=null,diff='normal',tab='A',selId=null,prev={},acc=0,last=0,resumeAfter=false,muted=false,AC=null,bubKey='',evOpen=false,seenOwned=0,seenAria=0,prevPipe=[],menuWas=false,bannerT=0,spaceDown=false,smallShown=false;
var PORT=matchMedia('(orientation:portrait) and (max-width:900px)'),RM=matchMedia('(prefers-reduced-motion: reduce)');
function calm(){return RM.matches;}
// ---------- 손맛(juice): 이미 있는 사건에 눈과 귀의 반응만 붙여요. 규칙, 숫자, 문구, 시간은 그대로예요. 움직임은 transform 과 opacity 로만 하고, 모션 줄이기 설정이면 색 변화만 남겨요 ----------
var JX=(function(){
  var J={},L=null,T={},lastB=0,stepB=0,PL=[];
  function lay(){if(!L||!L.parentNode){L=document.createElement('div');L.id='jx';L.innerHTML='<div id="jxv"></div>';document.body.appendChild(L);}return L;}
  function sc(){var r=$('#stage').getBoundingClientRect();return r.width/1440||1;}
  function rc(e){if(!e)return null;var r=e.getBoundingClientRect();return r.width||r.height?r:null;}
  function gone(e,ms){setTimeout(function(){if(e.parentNode)e.parentNode.removeChild(e);},ms);}
  function again(e,c){e.classList.remove(c);void e.getBoundingClientRect();e.classList.add(c);}
  function rnd(a,b){return a+Math.random()*(b-a);}
  function fly(txt,e,cls,dy){if(calm())return null;var r=rc(e);if(!r)return null;var s=sc(),d=document.createElement('div'),b=document.createElement('b');
    d.className='jxf '+(cls||'');d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top+r.height*(dy==null?.5:dy))+'px';d.style.fontSize=Math.round(22*s)+'px';d.style.setProperty('--rise',Math.round(36*s)+'px');
    b.textContent=txt;d.appendChild(b);lay().appendChild(d);gone(d,900);return d;}
  function dots(x,y,color,n,dist){if(calm())return;var s=sc(),i,p,a,d;for(i=0;i<n;i++){p=document.createElement('i');p.className='jxp';a=i/n*6.283+rnd(0,.5);d=dist*s*rnd(.6,1.2);
    p.style.left=x+'px';p.style.top=y+'px';p.style.setProperty('--c',color);p.style.setProperty('--dx',Math.cos(a)*d+'px');p.style.setProperty('--dy',Math.sin(a)*d+'px');lay().appendChild(p);gone(p,650);}}
  function ring(e,color){if(calm())return;var r=rc(e);if(!r)return;var z=Math.max(r.width,r.height)*.9+8,k,d;
    for(k=0;k<2;k++){d=document.createElement('div');d.className='jxr';d.style.cssText='left:'+(r.left+r.width/2-z/2)+'px;top:'+(r.top+r.height/2-z/2)+'px;width:'+z+'px;height:'+z+'px;animation-delay:'+(k*.12)+'s';d.style.setProperty('--c',color||'#3fe08a');lay().appendChild(d);gone(d,800);}}
  // 1) 거품: 누른 거품은 곧바로 사라지므로 복제본이 하얗게 번쩍이고 찌그러졌다가 터져요. 60 ms 동안 뇌 지도의 CSS 애니메이션만 멈춰요(게임 시간은 그대로)
  J.pitch=function(){var n=performance.now(),r;stepB=n-lastB<1500?stepB+1:0;lastB=n;r=+(1+Math.min(.3,.06*stepB)).toFixed(3);PL.push(r);if(PL.length>20)PL.shift();return r;};
  J.bub=function(b){if(calm()||!jxG)return;var col=b.rv?'#3da5ff':'#3fe08a',k,i,p,a,d,list=[];
    svg.classList.add('jxhold');clearTimeout(T.h);T.h=setTimeout(function(){svg.classList.remove('jxhold');},60);
    k=el('g',{class:'jxb'},jxG);el('circle',{cx:b.x,cy:b.y,r:13,fill:col,stroke:b.rv?'#c4e4ff':'#b9ffd5','stroke-width':2},k);el('circle',{class:'jxbw',cx:b.x,cy:b.y,r:14,fill:'#fff'},k);list.push(k);
    for(i=0;i<7;i++){a=i/7*6.283+rnd(0,.6);d=rnd(14,24);p=el('circle',{class:'jxbp',cx:b.x,cy:b.y,r:2.2,fill:col},jxG);p.style.setProperty('--dx',Math.cos(a)*d+'px');p.style.setProperty('--dy',Math.sin(a)*d+'px');list.push(p);}
    setTimeout(function(){list.forEach(function(e){if(e.parentNode)e.parentNode.removeChild(e);});},900);};
  // 2) 막대: 줄어들면 하얀 잔상이 옛 너비에 남았다가 400 ms 뒤 300 ms 동안 새 너비로 줄고, 늘면 초록 하이라이트가 잠깐 나와요. 한 번에 1.5 이상 바뀔 때만 보여서 천천히 흐르는 값은 조용해요
  function ghost(i,from){var b=i.parentNode,g=b._jg,s=i._jx;
    if(!g){g=document.createElement('u');g.className='jg';b.insertBefore(g,b.firstChild);b._jg=g;}
    if(s.on)return;s.on=1;g.style.transition='none';g.style.transform='scaleX('+Math.max(0,Math.min(1,from/100))+')';g.className='jg dn';void g.getBoundingClientRect();
    s.t=setTimeout(function(){g.style.transition='transform .3s ease';g.style.transform='scaleX('+Math.max(0,Math.min(1,s.v/100))+')';s.t=setTimeout(function(){g.className='jg';s.on=0;},330);},400);}
  function lift(i,to,bad){var b=i.parentNode,h=b._jh;if(!h){h=document.createElement("u");h.className="jg up";b.appendChild(h);b._jh=h;}h.classList.toggle("bad",!!bad);h.style.transform='scaleX('+Math.max(0,Math.min(1,to/100))+')';again(h,'on');}
  J.bar=function(i,v,bad){if(!i)return;var s=i._jx,d;if(!s){i._jx={v:v};return;}d=v-s.v;s.v=v;if(Math.abs(d)<1.5)return;if(d<0){if(!calm())ghost(i,v-d);}else lift(i,v,bad);};
  J.fxDrop=function(i,from,to){if(!i)return false;var s=i._jx||(i._jx={v:to});s.v=to;ghost(i,from);return true;};
  J.fxRise=function(i,to){if(!i)return false;lift(i,to);return true;};
  // 3) 연구점수: 한 번에 2 이상 얻으면 "+N" 이 떠오르고, 숫자판은 바뀔 때마다 톡 튀어요. 천천히 쌓이는 1점씩은 숫자판만 튀어요
  J.rp=function(d){var c=$('#rp');again(c,'jxpop');if(d>=2)fly('+'+d,c.parentNode,'',.9);};
  // 4) 개발 완료 고리, 관문 통과의 초록 번쩍임과 돌려받는 숫자 튀기
  J.ring=function(e){ring(e,'#3fe08a');};
  function wrapNum(root,n){var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),t,k='연구점수 '+n,i,a,s;while((t=w.nextNode())){i=t.data.indexOf(k);if(i>=0){a=t.splitText(i+5);a.splitText(String(n).length);s=document.createElement('span');s.className='jxn';a.parentNode.insertBefore(s,a);s.appendChild(a);return s;}}return null;}
  J.gate=function(res,n){if(!res)return false;again(res,'jxgf');var s=wrapNum(res,n);if(s)again(s,'p');ring(res,'#3fe08a');return true;};
  // 5) 타우가 새 영역에 닿으면 그 영역이 한 번 붉게 번쩍이고 250 ms 흔들려요
  J.tauFx=function(id){var e=regEl[id];if(!e||!e.fl)return false;again(e.fl,'on');again(e.g,'on');return true;};
  J.tau=function(id,hot){var h=T.hot||(T.hot={}),p=h[id];h[id]=hot;if(p===false&&hot)J.tauFx(id);};
  // 6) 붉은 테두리 번쩍임(300 ms)
  J.vig=function(){lay();again($('#jxv'),'on');return true;};
  // 7, 8) 제출 결과: 통과는 줄이 50 ms 간격으로 나타나고 통과 글자가 커지며 점수가 올라가요. 미달은 틀린 줄이 가로로 흔들리며 붉게 번쩍여요
  J.sc=function(){var m=($('#mScore').textContent||'').match(/\d+/);return m?+m[0]:0;};
  function digits(e){var w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),t,m,a,s;while((t=w.nextNode())){m=t.data.match(/\d+/);if(m){a=t.splitText(m.index);a.splitText(m[0].length);s=document.createElement('span');s.className='jxc';a.parentNode.insertBefore(s,a);s.appendChild(a);return s;}}return null;}
  // 숫자 세기: 진짜 글자는 항상 최종값이고, 세는 동안에만 그 위에 덮개 숫자를 보여줘서 읽는 쪽이 중간값을 보지 않아요
  function count(e,from,to,ms){if(calm()||from===to)return;var s=digits(e),t0,col;if(!s)return;col=getComputedStyle(e).color;s.style.setProperty('--cc',col);s.dataset.v=from;s.classList.add('cnt');t0=performance.now();ms=ms||600;
    (function f(now){var k=Math.min(1,((now||performance.now())-t0)/ms);s.dataset.v=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));if(k<1&&s.isConnected)requestAnimationFrame(f);else s.classList.remove('cnt');})(t0);
    setTimeout(function(){s.classList.remove('cnt');},ms+250);}
  J.count=count;
  J.score=function(from){var e=$('#mScore'),to=J.sc();if(!e||to<=from)return false;again(e,'jxpop');fly('+'+(to-from),e,'g');count(e,from,to,500);return true;};
  J.pass=function(rows,res,from){var a=$$(rows),n=a.length,r=$(res);a.forEach(function(e,i){e.style.animationDelay=i*50+'ms';again(e,'jxrow');});if(r){r.style.animationDelay=n*50+'ms';again(r,'jxpass');}if(from!=null)J.score(from);return n;};
  J.miss=function(rows){var a=$$(rows);a.forEach(function(e){again(e,'jxmiss');});return a.length;};
  J.fly=function(txt,e,cls){return !!fly(txt,e,cls);};
  // 9) 연구실: 걷기 시작과 멈춤에 아바타가 살짝 찌그러지고, 걷는 동안 먼지가 나요. 장소가 열리면 자물쇠가 튀어 나가요
  J.walk=function(mv,x,y,face){if(mv===null){T.mv=undefined;return;}var first=T.mv===undefined,n;if(mv!==T.mv){T.mv=mv;if(!first)J.squash();}
    if(mv&&!calm()){n=performance.now();if(n-(T.d||0)>120){T.d=n;J.dust(x,y,face);}}};
  J.squash=function(){var s=$('#lAvS');if(!s)return false;again(s,'sq');return true;};
  J.dust=function(x,y,face){var g=$('#lDust'),c;if(!g||calm())return false;c=el('circle',{cx:x-(face||1)*8,cy:y+16,r:rnd(5,8),fill:'#8da2ba',class:'jxd'},g);setTimeout(function(){if(c.parentNode)c.parentNode.removeChild(c);},520);while(g.childNodes.length>14)g.removeChild(g.firstChild);return true;};
  J.unlock=function(g){if(calm()||!g)return false;var k=g.querySelector('.lk'),r=rc(k),q,z,e,x,y;
    if(!r){q=g.getBoundingClientRect();z=26*(q.width/192);r={left:q.left+q.width*.85-z/2,top:q.top+q.height*.1-z/2,width:z,height:z*36/26};}
    e=document.createElement('div');e.className='jxlk';e.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
    e.innerHTML='<svg viewBox="-13 -20 26 36" aria-hidden="true"><rect x="-13" y="-6" width="26" height="22" rx="5" fill="#8da2ba"/><path d="M-8 -6 V-12 a8 8 0 0 1 16 0 V-6" fill="none" stroke="#8da2ba" stroke-width="4"/></svg>';lay().appendChild(e);gone(e,600);
    x=r.left+r.width/2;y=r.top+r.height/2;dots(x,y,'#8da2ba',3,26);dots(x,y,'#ffb454',3,32);return true;};
  // 10) 끝 화면: 등급 글자가 1.4배에서 60 ms 머물렀다가 내리꽂히고, 숫자는 위로 세어 올라가요
  J.slam=function(e){if(!e)return false;again(e,'jxslam');return true;};
  J.reset=function(){T={};};
  Object.keys(J).forEach(function(k){var f=J[k];J[k]=function(){try{return f.apply(J,arguments);}catch(e){return k==='pitch'?1:undefined;}};});
  J.dots=dots;J.pl=function(){return PL.slice();};
  return J;})();
// 조사: 마지막 글자의 받침으로 고른다. 숫자는 읽는 소리(영 일 이 삼 사 오 육 칠 팔 구)의 받침으로 본다. 0 없음, 1 받침, 2 ㄹ받침
function jong(w){w=String(w);var ch=w.charAt(w.length-1),i='0123456789'.indexOf(ch),c;if(i>=0)return '013678'.indexOf(ch)<0?0:('178'.indexOf(ch)>=0?2:1);c=ch.charCodeAt(0)-44032;if(c<0||c>11171)return 0;c%=28;return c===0?0:(c===8?2:1);}
function eul(w){return w+(jong(w)?'을':'를');}
function qeul(w){return '「'+w+'」'+(jong(w)?'을':'를');}
function ro(w){return w+(jong(w)===1?'으로':'로');}
function fm(f){return String(f).replace(/\d+/g,'<sub>$&</sub>');} // 분자식의 숫자는 아래 첨자로 (HTML에만 씀)
try{muted=localStorage.getItem('neuroinc.mute')==='1';}catch(e){}
var ATOM={C:'탄소',H:'수소',O:'산소',N:'질소'},ATOMTIP='실험실에서 화합물을 만드는 원료예요. 자동으로 쌓이지 않아요. 실험실에서 연구점수로 주문해야 하고, 주문할수록 비싸져요.',CONDK={cool:'냉각',heat:'가열',catalyst:'촉매'};
// ---------- 소리 (Kenney 표본을 재생하고, 표본을 풀지 못하면 직접 합성한 소리로 대신해요. 한 소리 1초 이하, 크기는 make-sfx.js 의 목표값) ----------
var SFXLOG=[],lastSfx=0,SFXVIA=[],SBUF={},SFXGAIN=.7071,VC=null,redec=true; // SFXGAIN: 표본 전체의 크기 손잡이. 표본은 한 채널로 재서 맞췄는데 재생은 양쪽 스피커로 같은 소리가 나가 3 LU 커지므로 .7071(-3 dB)로 되돌려요. VC: 합성 소리를 낼 컨텍스트(play 가 정해요)
var PR=1;
function vo(t,f,d,ty,pk,f2,lp){f*=PR;if(f2)f2*=PR;var o=VC.createOscillator(),g=VC.createGain(),x=o;o.type=ty||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(pk||.06,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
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
function play(c,n,t,r){var b=SBUF[n];if(b){var s=c.createBufferSource(),g=c.createGain();s.buffer=b;if(r&&r!==1)s.playbackRate.value=r;g.gain.value=SFXGAIN;s.connect(g);g.connect(c.destination);s.start(t);return 'sample';}if(SFX[n]){VC=c;PR=r||1;SFX[n](t);PR=1;return 'synth';}return 'off';}
function sfx(n,r){lastSfx=performance.now();SFXLOG.push(n);if(SFXLOG.length>20)SFXLOG.shift();var p='off';if(!muted&&AC)try{rs();p=play(AC,n,AC.currentTime+.01,r);}catch(e){p='off';}SFXVIA.push(n+':'+p);if(SFXVIA.length>20)SFXVIA.shift();}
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
function halted(){return PORT.matches||smallOpen()||$('#dlg').classList.contains('show')||(gateEl&&gateEl.classList.contains('show'))||$('#quizOv').classList.contains('show')||['evoOv','labOv','pick','trOv','menu','brief'].some(function(id){var e=document.getElementById(id);return e&&e.classList.contains('show');});}
function smallOpen(){return $('#small').classList.contains('show');}
function blocked(){return !st||$$('.ov.show').length>0;} // 게임이 없거나 창이 열려 있으면 HUD 버튼은 아무 일도 안 해요
// [쉬운 이름, 무슨 일을 하나, 좋은 점, 대가]
var EASY={
A1:['기름과 친해지기','뇌 혈관벽은 기름막이에요. 약을 기름과 친하게 바꾸면 장벽을 더 쉽게 통과해요.','뇌 장벽 통과율 조금 올라요','물에 덜 녹아요'],
A2:['수소 손잡이 줄이기','약 표면의 물과 붙는 "손잡이"를 줄이면 막을 슥 지나가요.','뇌 장벽 통과율 조금 올라요','표적에 붙는 힘이 약간 내려가요'],
A3:['표면 전기끌림 줄이기','약 표면의 전기적 끌림(극성)이 작을수록 기름막을 잘 넘어요.','뇌 장벽 통과율 올라요','혈액 단백질에 붙어 쓸 수 있는 약이 줄어요'],
A4:['약 크기 줄이기','작을수록 좁은 틈을 통과해요.','뇌 장벽 통과율 조금 올라요','표적에 붙는 힘이 내려가요'],
A5:['퍼내는 펌프 피하기','뇌 혈관벽의 "약 퍼내는 펌프"에 안 걸리면 들어간 약이 오래 머물러요.','뇌 안에 머무는 약 +35%','없음'],
A6:['택배 셔틀 붙이기','뇌 혈관벽의 철분 수송 문을 열쇠처럼 써서 약을 통째로 들여보내요. 가장 강력한 방법!','뇌 장벽 통과율 크게 올라요, 부작용 줄어요','연구점수가 많이 들어요 · 주입 반응·빈혈 위험'],
A7:['피하주사로 바꾸기','병원 정맥주사 대신 간단한 피하주사로 바꿔요.','연구점수 획득 +25%','없음'],
B1:['떠다니는 응집체 노리기','아밀로이드가 굳기 전 떠다니는 덩어리를 먼저 잡아요. 타우가 덜 번지고 부작용이 비교적 적어요.','타우 번짐 -20%','찌꺼기 제거는 약간 느려져요'],
B2:['굳은 찌꺼기 직접 제거','이미 쌓여 굳은 아밀로이드 찌꺼기를 강하게 지워요.','아밀로이드 제거 +35%','뇌 부종·출혈 위험이 올라요'],
B3:['접착력 두 배','약이 표적에 두 배 세게 붙어요. 같은 양으로 효과가 올라요.','표적 결합 올라요','없음'],
B4:['변형된 찌꺼기 노리기','변형돼 더 독한 찌꺼기를 골라 지워요.','아밀로이드 제거 +25%','없음'],
B5:['청소 세포 호출','뇌 청소 세포를 불러 빨리 치워요. (‘면역 반응 낮추기’와 둘 중 하나만)','아밀로이드 제거 +30%','혈관 염증으로 부작용이 늘어요'],
B6:['면역 반응 낮추기','청소 세포를 덜 자극해 안전해져요. (‘청소 세포 호출’과 둘 중 하나만)','부작용 위험 -30%','제거 속도 -15%'],
B7:['타우 막는 약 추가','아밀로이드를 지워도 타우는 계속 번져요. 타우를 따로 막는 약을 함께 써요.','타우 번짐 -45%','연구점수가 매우 많이 들어요'],
C1:['정기 MRI 촬영','뇌 부종은 겉으로 안 보여요. MRI로 일찍 찾으면 신뢰도 피해가 줄어요.','부작용 조기 발견, 피해 -60%','연구점수 소모'],
C2:['APOE4 유전자 검사','APOE4 유전자가 있으면 부작용 위험이 훨씬 높아요. 미리 가려내 위험을 줄여요.','고위험 환자 위험 제거','연구점수 소모'],
C3:['혈액으로 조기 진단','혈액 검사(p-tau217)로 환자를 일찍 찾아 덜 진행된 상태로 시작해요.','병 진행 단계 -1, 연구점수 +10%','없음'],
C4:['천천히 늘려 투여','용량을 서서히 올려 혈관이 적응하게 해요.','부작용 위험 -35%','첫 26주는 효과 -20%'],
C5:['이상 시 자동 감량','부작용이 나오면 자동으로 약을 줄이고 피해도 반으로 줄여요.','부작용 피해 -50%','없음'],
C6:['규제 패스트트랙','허가 심사를 앞당겨요. 경쟁사 진척도 늦춰요.','연구점수 +20%, 경쟁사 -8','없음'],
C7:['환자 모집 확대','환자를 많이 모아요. 연구는 빨라지지만 드문 부작용도 더 드러나요.','연구점수 +30%','부작용 위험 +15%']};
var REC={
early:[['C1','부작용은 눈에 안 보여요. MRI부터 갖추세요.'],['B2','초기 환자는 반응이 좋아요. 굳은 찌꺼기를 강하게 지우세요.'],['B3','약이 더 세게 붙으면 같은 양으로 효과가 올라요.'],['C4','천천히 올려 부작용을 줄이세요.'],['A1','이제 약이 뇌에 들어가게 만들 차례예요.'],['A3','뇌 장벽 통과율을 더 올려요.'],['C3','혈액 진단으로 더 일찍 시작해요.'],['A6','셔틀로 뇌 장벽을 통째로 돌파!'],['C5','부작용이 나와도 자동으로 줄여요.']],
apoe4:[['C1','이 환자들은 부작용에 약해요. MRI부터!'],['C2','APOE4 환자가 많아요, 유전자 검사로 위험을 먼저 줄이세요.'],['C4','천천히 늘려 투여하면 혈관이 적응해요.'],['A1','뇌 장벽 통과를 개선해요.'],['A3','뇌 장벽 통과율을 더 올려요.'],['C3','혈액 진단으로 환자를 일찍 찾아요.'],['A6','셔틀은 부작용도 줄여 줘요.'],['B1','굳은 찌꺼기보다 안전한 응집체 표적이 이 환자들에겐 맞아요.'],['B3','접착력으로 낮은 용량의 효과를 보완해요.'],['C5','부작용이 나오면 자동 감량.']],
advanced:[['C1','MRI부터 갖추세요.'],['A1','일단 약이 뇌에 들어가게 해요.'],['A3','뇌 장벽 통과율을 올려요.'],['C3','혈액 진단으로 진행 단계를 낮춰요.'],['A6','셔틀로 뇌 장벽 돌파.'],['B1','타우가 이미 퍼진 환자는 타우를 덜 번지게 하는 약이 중요해요.'],['B3','접착력 강화.'],['C4','부작용 줄이기.'],['B7','이미 퍼진 타우는 항타우 약이 필요해요, 가장 중요!']]};
var P_={
A1:'<path d="M12 3C12 3 5 11 5 15a7 7 0 0014 0C19 11 12 3 12 3z"/>',
A2:'<circle cx="12" cy="12" r="3"/><path d="M3 12h4M17 12h4M12 3v3"/>',
A3:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
A4:'<path d="M4 4l6 6M10 6v4H6M20 20l-6-6M14 18v-4h4"/>',
A5:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M8 12h8"/>',
A6:'<path d="M12 2c4 3 5 8 3 13H9c-2-5-1-10 3-13z"/><path d="M9 15l-3 4M15 15l3 4"/><circle cx="12" cy="9" r="1.2"/>',
A7:'<path d="M18 3l3 3M16 5l3 3M15 6L6 15l-2 5 5-2 9-9"/><path d="M9 12l3 3"/>',
B1:'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="8" r="2"/><circle cx="14" cy="16" r="4"/>',
B2:'<path d="M12 3l7 4v10l-7 4-7-4V7z"/><path d="M12 8v8"/>',
B3:'<path d="M5 4v8a7 7 0 0014 0V4h-4v8a3 3 0 01-6 0V4z"/>',
B4:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
B5:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',
B6:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l4 6M21 9l-4 6"/>',
B7:'<path d="M3 18c4-10 6 4 8-6s4 6 8-6"/><path d="M3 6c4 4 6-2 9 2"/>',
C1:'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="12" cy="12" r="4"/>',
C2:'<path d="M7 3c0 6 10 6 10 12M17 3c0 6-10 6-10 12M8 6h8M8 18h8"/>',
C3:'<path d="M12 4C12 4 6 11 6 15a6 6 0 0012 0C18 11 12 4 12 4z"/><path d="M12 12v5M9.5 14.5h5"/>',
C4:'<path d="M3 20h5v-5h5v-5h5V5h3"/>',
C5:'<path d="M8 5v14M16 5v14"/>',
C6:'<path d="M4 5l8 7-8 7zM12 5l8 7-8 7z"/>',
C7:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6M14 20c0-3 2-5 5-5s3 2 3 5"/>'};
var IC={x:'<path d="M6 6l12 12M18 6L6 18"/>',pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="M8 5v14l11-7z" fill="currentColor"/>'};
function gl(k,s){return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>';}
function ico(id,s){return '<svg viewBox="0 0 24 24" width="'+(s||30)+'" height="'+(s||30)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+P_[id]+'</svg>';}
var CAT={A:['침투','뇌 장벽 돌파','A6'],B:['표적','병의 원인 공략','B4'],C:['임상','안전·운영','C1']};
var COCO={antibody_house:['A','Antibody House','결합력이 강한 항체 약물. ‘표적’ 계열 연구가 20% 싸요. 무난한 시작.'],shuttle_lab:['S','Shuttle Lab','뇌 장벽 통과 기술이 좋아요. 핵심 연구 「택배 셔틀 붙이기」가 싸고 바로 개발할 수 있어요.'],small_lab:['M','Small-Molecule Lab','처음부터 작은 분자 약. 뇌엔 잘 들어가지만 병을 늦추는 힘이 약해요.']};

// 화면에는 A1·X3 같은 코드 대신 항상 이름만 보여준다
function clean(t){return String(t).replace(/\b([ABC][1-7])\b/g,function(m,id){return EASY[id]?'「'+EASY[id][0]+'」':m;}).replace(/\bX[1-5]\b/g,function(m){var c=COMBOS.filter(function(x){return x.id===m;})[0];return c?'「'+c.name+'」':m;});}
// 거절 사유는 하단 뉴스에도 남기고, 화면 위쪽에도 잠깐 띄워요 (창이 열려 있어도 보여요)
var noteT=0;
function note(t){var n=$('#note');n.textContent=clean(t);n.style.display='block';clearTimeout(noteT);noteT=setTimeout(function(){n.style.display='none';},2500);}
function refuse(t){say(st,t);note(t);}
function ownedOrRun(id){return st.owned.indexOf(id)>=0||st.pipeline.some(function(p){return p&&p.nodeId===id;});}
function costStr(c){return '연구점수 '+c.rp;}
function nextRec(){var l=REC[st.profile];for(var i=0;i<l.length;i++)if(!ownedOrRun(l[i][0])&&canBuy(st,l[i][0]).ok)return l[i];return null;}
function reqText(n){var t=[];n.req.forEach(function(r){t.push(r+' '+EASY[r][0]);});if(n.reqAny.length)t.push('다음 중 하나: '+n.reqAny.map(function(r){return r+' '+EASY[r][0];}).join(' / '));return t.join(', ');}

// ---------- 시작 ----------
var DL={easy:['쉬움','부작용·타우가 느리고 경쟁사가 늦어요'],normal:['보통','기본 난이도'],hard:['어려움','부작용·타우가 빠르고 경쟁사가 일찍 승인받아요']};
Object.keys(DIFF).forEach(function(k){var b=document.createElement('button');b.className='pill'+(k===diff?' on':'');b.textContent=DL[k][0];b.title=DL[k][1];b.dataset.d=k;b.onclick=function(){diff=k;$$('#diffs .pill').forEach(function(x){x.classList.toggle('on',x.dataset.d===k);});dsc();};$('#diffs').appendChild(b);});
// 파트 줄: 알츠하이머는 원래 게임, 나머지 셋은 미션 모드예요. 미션 파트는 난이도, 시나리오, 회사 줄을 숨겨요
var P2D=(function(){try{return localStorage.getItem('ni_p2diff')==='easy'?'easy':'hard';}catch(e){return 'hard';}})(); // 파트 2 난이도(쉬움, 어려움). 기본은 어려움이에요
var FINE0=null; // 시작 화면 맨 아래 글: 알츠하이머에만 실제 사례 안내를 보여 줘요
var P4D=(function(){try{return localStorage.getItem('ni_p4diff')==='easy'?'easy':'hard';}catch(e){return 'hard';}})(); // 파트 4 난이도(쉬움, 어려움). 기본은 어려움이에요
function p4dSync(){$$('#p4d .pill').forEach(function(x){x.classList.toggle('on',x.dataset.d===P4D);x.onclick=function(){P4D=x.dataset.d;try{localStorage.setItem('ni_p4diff',P4D);}catch(e){}paintParts();};});$('#p4dD').textContent=P4D==='easy'?'한 줄 암산으로 풀어요. 틀려도 점수가 깎이지 않아요.':'교과 개념으로 계산해서 풀어요.';}
function p2dSync(){$$('#p2d .pill').forEach(function(x){x.classList.toggle('on',x.dataset.d===P2D);x.onclick=function(){P2D=x.dataset.d;try{localStorage.setItem('ni_p2diff',P2D);}catch(e){}paintParts();};});$('#p2dD').textContent=P2D==='easy'?'계산 없이 보고, 누르고, 맞혀요. 틀려도 점수가 깎이지 않아요.':'교과 개념으로 계산해서 풀어요.';}
var partId='alz',PARTS=[['alz','알츠하이머 치료제','알츠하이머를 막는 약을 설계하세요','']].concat(MISSION.parts.map(function(p){return [p.id,p.short||p.name,p.sub,p.blurb];}));
function paintParts(){var box=$('#parts');box.innerHTML='';PARTS.forEach(function(p){var b=document.createElement('button');b.className='pill'+(p[0]===partId?' on':'');b.textContent=p[1];b.dataset.p=p[0];b.onclick=function(){partId=p[0];syncStart();var f=$('#parts [data-p="'+p[0]+'"]');if(f)f.focus();};box.appendChild(b);});
  $('#start').classList.toggle('mp',partId!=='alz');var c=PARTS.filter(function(p){return p[0]===partId;})[0],ez=partId==='p2'&&P2D==='easy'?MISSION.partById('p2e'):(partId==='p4'&&P4D==='easy'?MISSION.partById('p4e'):null);$('#start .sub').textContent=ez?ez.sub:c[2];$('#partD').textContent=ez?ez.blurb:c[3];var fn=$('#fineTx');if(fn){if(FINE0===null)FINE0=fn.textContent;fn.textContent=partId==='alz'?FINE0:'수치는 교육용으로 단순화한 값이에요.';}$('#start').classList.toggle('p2s',partId==='p2');$('#start').classList.toggle('p4s',partId==='p4');p2dSync();p4dSync();}paintParts();
var scn='std';Object.keys(SCN).forEach(function(k){var b=document.createElement('button');b.className='pill'+(k===scn?' on':'');b.textContent=SCN[k].ko;b.title=SCN[k].d;b.dataset.s=k;b.onclick=function(){scn=k;$$('#scns .pill').forEach(function(x){x.classList.toggle('on',x.dataset.s===k);});dsc();};$('#scns').appendChild(b);});
function dsc(){$('#diffD').textContent=DL[diff][1];$('#scnD').textContent=SCN[scn].d;}dsc();
var selCo=Object.keys(COMPANIES)[0],TAG=['추천 · 첫 플레이','','고난도'];Object.keys(COMPANIES).forEach(function(k,i){var c=COCO[k],b=document.createElement('button');b.className='co'+(i===0?' on':'');b.dataset.k=k;b.innerHTML='<span class="ic">'+c[0]+'</span><span><b>'+c[1]+'</b><small>'+c[2]+'</small>'+(TAG[i]?'<em class="tg'+(i===2?' hd':'')+'">'+TAG[i]+'</em>':'')+'</span>';b.onclick=function(){selCo=k;$$('#cos .co').forEach(function(x){x.classList.toggle('on',x.dataset.k===k);});};$('#cos').appendChild(b);});
function syncStart(){paintParts();$$('#diffs .pill').forEach(function(x){x.classList.toggle('on',x.dataset.d===diff);});$$('#scns .pill').forEach(function(x){x.classList.toggle('on',x.dataset.s===scn);});$$('#cos .co').forEach(function(x){x.classList.toggle('on',x.dataset.k===selCo);});dsc();}
var MANUAL={'alz':'목표: 156주(3년) 안에 인지 기능 50% 이상, 아밀로이드 20 미만을 만들면 승리예요. 타우가 맨 위 감각운동피질에 닿거나, 신뢰도가 0이 되거나, 경쟁사가 먼저 승인받으면 패배예요.\n\n1. 연구 본부에서 조이스틱, 방향키, 화면 클릭으로 걸어가 오른쪽 뇌 분석 모니터 앞에서 E 키나 열기 버튼을 눌러요.\n2. 오른쪽 아래 재생 버튼(또는 스페이스바)을 누르면 시간이 흘러요. 1x, 2x로 빠르기를 바꿔요.\n3. 연구점수가 모이면 왼쪽 아래 개발 버튼으로 약 개발 트리를 열어요. 주황 동그라미는 지금 살 수 있는 기술이에요. 눌러서 설명을 보고 개발하기를 눌러요.\n4. 합성이 필요한 기술은 냉각, 가열, 촉매 중 하나를 골라요. 열을 내는 반응은 식히고, 단백질 부분은 데우지 않아요.\n5. 시스템 관문 문제가 뜨면 풀어서 비용의 절반을 돌려받아요. 틀리면 힌트와 해설을 바로 보여 주고, 개발은 그대로 진행돼요.\n6. 임상 시험 버튼으로 약의 성능을 시험해 연구점수를 벌어요.\n7. 오른쪽 투여량 막대를 올리면 찌꺼기가 빨리 지워지지만 부작용 위험도 올라가요.\n8. 사건 카드가 뜨면 하나를 골라요. 가장 알맞은 선택이면 연구점수를 더 받아요.\n\n창이 열려 있는 동안은 시간이 멈춰요. 오른쪽 위 메뉴에서 도움말과 처음부터 다시를 고를 수 있어요.','p2':'미션 8개를 순서대로 풀어요. 통과한 미션 수로 100점 만점 점수가 나오고, 60점 이상이면 승인이에요.\n\n1. 맵에서 조이스틱, 방향키, 화면 클릭으로 걸어가 장소 앞에서 E 키나 열기 버튼을 눌러 미션을 열어요. 한 맵의 장소 2곳을 끝내면 오른쪽 문이 열려요.\n2. 미션 화면 왼쪽에서 목표, 요구 조건, 계산에 쓰는 값을 읽어요.\n3. 가운데에서 숫자 칸에 값을 적고(쉼표 없이), 고르는 문항은 버튼을 눌러요. 다 채우면 시제품 만들기를 눌러요.\n4. 오른쪽에 기준마다 통과와 미달이 나와요. 미달이면 힌트를 보고 한 번 더 고칠 수 있고, 두 번째도 미달이면 0점과 해설이 나와요.\n5. 위쪽 조작 방법 버튼을 누르면 지금 미션에서 할 일을 다시 볼 수 있어요.\n\n쉬움을 고르면 카드와 버튼으로 하는 쉬운 미션이고, 틀려도 몇 번이든 다시 할 수 있어요.','p3':'장소 5곳(접수대, 농도 계산실, 용액 제조실, 삼투압 검사실, 최종 품질 검사실)을 순서대로 끝내서 0.9% NaCl 용액을 만들어요. 60점 이상이면 성공이에요.\n\n1. 조이스틱, 방향키, 화면 클릭으로 걸어가 장소 앞에서 E 키나 열기 버튼을 눌러요. 맵은 3개이고, 앞 장소를 끝내면 문이 열려요.\n2. 창 왼쪽에서 할 일과 계산식을 읽고, 가운데 장치를 보고, 오른쪽에 값을 적거나 골라요.\n3. 아래 버튼(계산 확인, 제조 시작 등)을 누르면 결과 표가 나와요.\n4. 틀릴 때마다 그 장소 점수가 5점씩 깎이지만, 통과할 때까지 다시 할 수 있어요.\n5. 통과하면 다음 장소로 버튼을 눌러요. 캐릭터가 다음 장소로 걸어가요.\n6. 장소를 통과하면 연구 포인트를 받고, 포인트가 모여야 다음 장소가 열려요.','p4':'미션 8개를 순서대로 풀어요. 통과한 미션 수로 100점 만점 점수가 나오고, 60점 이상이면 승인이에요.\n\n1. 맵에서 조이스틱, 방향키, 화면 클릭으로 걸어가 장소 앞에서 E 키나 열기 버튼을 눌러 미션을 열어요.\n2. 왼쪽에서 목표, 주어진 값과 공식, 풀이 순서를 읽어요.\n3. 가운데에서 숫자 칸에 값을 적고(쉼표 없이), 고르는 문항은 버튼을 눌러요. 다 채우면 아래 버튼을 눌러요.\n4. 오른쪽에 기준마다 통과와 미달이 나와요. 어려움은 미달이면 한 번 더 고칠 수 있고, 쉬움은 틀려도 몇 번이든 다시 할 수 있어요.\n5. 위쪽 조작 방법 버튼을 누르면 지금 미션에서 할 일을 다시 볼 수 있어요.'};
$('#manBtn').onclick=function(){var pb=$('#parts .pill.on');dlg('설명서'+(pb?': '+pb.textContent:''),MANUAL[partId]||MANUAL.p2,[['알겠어요']]);};
$('#goBtn').onclick=function(){if(partId==='alz')aeOpen(selCo);else if(partId==='p4'&&P4D==='easy')mBegin('p4e');else mBegin(partId==='p2'&&P2D==='easy'?'p2e':partId);};
var AK='neuroinc.adv',selAdv=null;function advGet(){try{return JSON.parse(localStorage.getItem(AK)||'[]');}catch(e){return [];}}
function advBox(){var a=advGet();selAdv=null;if(!a.length)return '<div class="rule dim">자문위원: 아직 없어요. 승리할 때마다 한 명이 합류해요.</div>';return '<div class="rule"><b>자문위원 선임</b> <span class="dim">한 명만 고를 수 있어요</span><div id="advs" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">'+a.map(function(id){return ADVISORS[id]?'<button class="pill" data-a="'+id+'" title="'+ADVISORS[id].d+'">'+ADVISORS[id].ko+' · '+ADVISORS[id].d+'</button>':'';}).join('')+'</div></div>';}
function advUnlock(){var a=advGet(),left=Object.keys(ADVISORS).filter(function(k){return a.indexOf(k)<0;});if(!left.length)return null;var k=left[Math.floor(Math.random()*left.length)];a.push(k);try{localStorage.setItem(AK,JSON.stringify(a));}catch(e){}return k;}
function start(c,profile){
  st=newState(c,Date.now()&0xffff,diff,profile,scn);st.paused=true;$('#start').classList.remove('show');build(); // 브리핑 뒤 HUD에 빈 값이 비치지 않게 먼저 그려요
  var P=PROFILES[st.profile],r=REC[st.profile][0];
  $('#briefBox').innerHTML='<div class="logo" style="font-size:26px">이번 임상 환자들</div><h2 style="margin-top:12px" class="warn">'+P.ko+'</h2><p>'+P.brief+(profile?'':' <span class="dim">환자군은 판마다 바뀌어요.</span>')+'</p>'+
   '<div class="rule">처음 할 일: <b>「'+EASY[r[0]][0]+'」</b> 개발. '+r[1]+'</div>'+
   advBox()+'<div class="rule"><b>목표</b> 3년 안에 인지 기능(기억하고 판단하는 힘) 50% 이상, 아밀로이드 20 미만.<br><b>패배</b> 타우가 맨 위 감각운동피질에 닿거나, 신뢰도 0, 인지 기능 25% 미만.<br><span class="dim">스페이스바로 시작하고 멈춰요(태블릿은 오른쪽 아래 재생 버튼). 멈춘 동안 천천히 생각해도 돼요.</span></div><div style="text-align:right"><button class="btn" id="briefGo">시작하기</button></div>';
  $('#brief').classList.add('show');$$('#advs .pill').forEach(function(b){b.onclick=function(){selAdv=selAdv===b.dataset.a?null:b.dataset.a;$$('#advs .pill').forEach(function(x){x.classList.toggle('on',x.dataset.a===selAdv);});};});$('#briefGo').onclick=function(){if(selAdv&&applyAdvisor(st,selAdv))say(st,ADVISORS[selAdv].ko+' 선임: '+ADVISORS[selAdv].d);$('#brief').classList.remove('show');paint();var seen=false;try{seen=localStorage.getItem('neuroinc.tut')==='1';}catch(e){}if(!seen)coach(0);};
}
// ---------- 튜토리얼 ----------
var STEPS=[
 {t:'#brain',h:'뇌 지도, 시간과의 싸움',b:'<b class="bad">빨간 원</b>은 나쁜 단백질 <b>타우</b>예요(숫자는 농도). 점선을 따라 시간이 지나면 다음 영역으로 번지고, <b>감각운동피질</b>이 빨개지면 져요. 주황 점은 아밀로이드 찌꺼기고, 약으로 지울 수 있어요.'},
 {t:'#goal,#bEvo',h:'지금 할 일과 개발 버튼',b:'위쪽 초록 상자 <b class="good">지금 할 일</b>이 다음에 할 일을 알려 줘요. 왼쪽 아래 <b class="good">개발</b> 버튼을 누르면 약을 강화하는 트리가 열려요. 비용은 왼쪽 위 <b>연구점수</b>이고, 시간이 지나면 쌓여요.'},
 {t:'#hudR',h:'약 성능과 투여량',b:'오른쪽은 지금 약의 성능이에요. 줄을 누르면 설명이 열리고, 개발할 때마다 <b class="good">초록</b>(좋아짐)이나 <b class="warn">주황</b>(나빠짐)으로 깜빡여요. <b>투여량</b>을 올리면 찌꺼기가 빨리 지워지지만 <b class="warn">부작용</b>(뇌 부종·출혈) 위험이 커져 신뢰도가 깎여요.'},
 {t:'#speed',h:'시작과 경쟁사',b:'게임은 멈춘 채로 시작해요. 오른쪽 아래 재생 버튼이나 스페이스바를 누르면 흘러가요. 위쪽 <b>경쟁사 승인까지</b> 막대가 100%가 되면 경쟁사가 먼저 허가를 받아 최고 등급이 제한돼요. 개발 항목 열 개에는 <b>시스템 관문</b>이 있어요. 처음 개발할 때 퀴즈를 풀면 비용의 절반을 돌려받고, 못 풀어도 개발은 진행돼요.'}];
function coach(i){$$('.hl').forEach(function(e){e.classList.remove('hl');});var c=$('#coach');if(i<0||i>=STEPS.length){c.style.display='none';try{localStorage.setItem('neuroinc.tut','1');}catch(e){}return;}
  var s=STEPS[i];$$(s.t).forEach(function(e){e.classList.add('hl');});
  c.innerHTML='<b>'+s.h+'</b><p>'+s.b+'</p><div class="nav"><button class="btn gh" id="cSkip">닫기</button><span class="dim">'+(i+1)+' / '+STEPS.length+'</span><span>'+(i?'<button class="btn gh" id="cPrev">이전</button> ':'')+'<button class="btn" id="cNext">'+(i===STEPS.length-1?'알겠어요':'다음')+'</button></span></div>';
  c.style.display='block';$('#cSkip').onclick=function(){coach(-1);};$('#cNext').onclick=function(){coach(i+1);};if(i)$('#cPrev').onclick=function(){coach(i-1);};}
$('#bHelp').onclick=function(){if(!blocked()){st.paused=true;coach(0);}};
$('#hintX').onclick=function(){$('#hint').dataset.off='1';};

// ---------- 뇌 지도 ----------
var svg=$('#brain'),NS='http://www.w3.org/2000/svg',regEl={},bubG,jxG;
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e;}
function buildMap(){
  svg.innerHTML='';
  // 뇌 옆모습(오른쪽이 앞). 소뇌·뇌간, 대뇌 외곽, 엽(lobe), 깊은 구조(해마·편도체·내후각피질) 순서로 그린다
  el('path',{d:'M70 214 C84 250 136 268 176 246 C150 242 112 238 92 214Z',fill:'#16222f',stroke:'#2b3d55','stroke-width':2.5});
  [0,1,2,3].forEach(function(i){el('path',{d:'M'+(84+i*14)+' '+(222+i*5)+' C'+(110+i*10)+' '+(236+i*3)+' '+(140+i*8)+' '+(240+i*1)+' '+(160+i*4)+' '+(240-i*0),fill:'none',stroke:'#2b3d55','stroke-width':1.2});});
  el('path',{d:'M176 244 C182 262 184 280 190 292 L212 292 C212 276 214 256 222 246Z',fill:'#16222f',stroke:'#2b3d55','stroke-width':2.5});
  el('path',{d:'M55 150 C50 95 95 48 165 40 C235 30 310 52 348 98 C376 132 372 172 346 192 C332 203 304 202 288 210 C270 222 258 246 222 246 C198 246 186 236 166 240 C138 246 108 236 90 212 C68 194 57 174 55 150Z',fill:'#1c2a3a',stroke:'#3a4a5e','stroke-width':2});
  var LOBE={occ:'M55 150 C50 98 90 56 150 44 C152 80 158 130 166 166 C140 172 110 176 90 200 C68 190 57 172 55 150Z',
   assoc:'M150 44 C185 38 220 36 250 40 C252 80 256 130 262 178 C230 176 196 170 166 166 C158 130 152 80 150 44Z',
   sm:'M250 40 C260 42 270 44 278 46 C280 100 284 170 292 208 C282 204 270 190 262 178 C256 130 252 80 250 40Z',
   pfc:'M278 46 C322 54 362 96 372 140 C376 170 354 192 340 198 C322 204 304 202 292 208 C284 170 280 100 278 46Z',
   itc:'M90 206 C110 178 140 172 166 168 C200 174 240 180 262 182 C272 190 282 200 292 208 C274 220 262 244 224 246 C198 246 186 236 166 240 C138 246 108 236 90 206Z',
   hippo:'M168 218 C180 200 214 198 232 214 C236 218 230 222 226 218 C212 208 190 208 178 224 C172 228 164 224 168 218Z',
   amyg:'M243 213 a12 9 0 1 0 24 0 a12 9 0 1 0 -24 0Z',ento:'M221 232 a11 7 0 1 0 22 0 a11 7 0 1 0 -22 0Z'};
  var BASE={occ:'#1f2f40',assoc:'#223445',sm:'#26394c',pfc:'#1f2f40',itc:'#1c2d3d',hippo:'#2d4660',amyg:'#2d4660',ento:'#2d4660'};
  var ORDER=['occ','assoc','sm','pfc','itc','ento','hippo','amyg'],R={};REGIONS.forEach(function(r){R[r.id]=r;});
  var SZ={occ:30,assoc:34,sm:20,pfc:36,itc:30,hippo:14,amyg:10,ento:9};
  // 시냅스 경로(점선)
  REGIONS.forEach(function(r){r.to.forEach(function(t){var o=R[t];el('line',{x1:r.xy[0],y1:r.xy[1],x2:o.xy[0],y2:o.xy[1],stroke:'#5d7390','stroke-width':1.6,'stroke-dasharray':'4 4',opacity:.7});});});
  // 대뇌 주름(장식)
  ['M110 90 C130 80 150 96 170 84','M180 70 C200 60 224 76 240 62','M290 80 C310 70 330 86 350 100','M300 150 C320 140 340 152 358 150','M96 160 C112 150 128 160 146 152','M190 150 C210 140 232 152 250 146','M120 196 C150 188 180 196 210 190'].forEach(function(d){el('path',{d:d,fill:'none',stroke:'#2b3d55','stroke-width':1.4,'stroke-linecap':'round'});});
  ORDER.forEach(function(id){var r=R[id],deep=SZ[id]<15;
    el('path',{d:LOBE[id],fill:BASE[id],'fill-opacity':deep?1:.55,stroke:deep?'#4a6a8a':'#3a4a5e','stroke-width':deep?1.8:1.4});});
  // 위에 덮는 타우 층 + 아밀로이드 점 + 숫자
  ORDER.forEach(function(id){var r=R[id],g=el('g',{class:'jxsk'}),deep=SZ[id]<15;
    var c=el('path',{d:LOBE[id],fill:'#e0242b','fill-opacity':0,stroke:'#e0242b','stroke-width':deep?2:2.4,'stroke-opacity':0},g);
    var fl=el('path',{d:LOBE[id],fill:'#ff3b3b','fill-opacity':1,class:'jxfl'},g);
    var amy=el('g',{},g);
    var t=el('text',{x:r.xy[0],y:r.xy[1]+4,'text-anchor':'middle',fill:'#fff','font-size':deep?10:13,'font-weight':900,'pointer-events':'none','paint-order':'stroke',stroke:'#0a1220','stroke-width':3},g);
    regEl[id]={c:c,t:t,ring:c,amy:amy,n:-1,sz:SZ[id],g:g,fl:fl};});
  // 이름표
  var LAB={occ:[88,150,'후두엽'],assoc:[205,128,'두정 연합'],sm:[264,122,'감각운동'],pfc:[325,158,'전두엽'],itc:[130,226,'하측두엽'],hippo:[196,194,'해마'],amyg:[262,196,'편도체'],ento:[232,244,'내후각']};
  Object.keys(LAB).forEach(function(k){el('text',{x:LAB[k][0],y:LAB[k][1],'text-anchor':'middle',fill:'#9db3c9','font-size':8.5,'font-weight':700,'pointer-events':'none','paint-order':'stroke',stroke:'#0a1220','stroke-width':2.5},svg).textContent=LAB[k][2];});
  bubG=el('g',{});jxG=el('g',{'pointer-events':'none'});JX.reset();
}
buildMap();

// ---------- 개발 트리 ----------
function depth(id,tr,memo){if(memo[id]!==undefined)return memo[id];var n=NODE[id],d=0;n.req.concat(n.reqAny).forEach(function(r){if(NODE[r].tree===tr)d=Math.max(d,depth(r,tr,memo)+1);});return memo[id]=d;}
function nState(n){if(st.owned.indexOf(n.id)>=0)return 'own';if(st.pipeline.some(function(p){return p&&p.nodeId===n.id;}))return 'run';var cb=canBuy(st,n.id);if(cb.ok)return 'buy';if(cb.why.some(function(w){return w.indexOf('배타')===0;}))return 'x';return 'lock';}
function renderTree(){
  $$('#evoTabs .pill').forEach(function(b){b.classList.toggle('on',b.dataset.t===tab);});
  $$('#cats .rbtn').forEach(function(b){b.classList.toggle('on',b.dataset.t===tab&&$('#evoOv').classList.contains('show'));});
  $('#evoRp').textContent='연구점수 '+Math.floor(st.rp)+'';
  var list=NODES.filter(function(n){return n.tree===tab;}),memo={},cols={},pos={},maxC=0,maxR=0;
  list.forEach(function(n){var d=depth(n.id,tab,memo);cols[d]=(cols[d]||0)+1;pos[n.id]=[d,cols[d]-1];maxC=Math.max(maxC,d);maxR=Math.max(maxR,cols[d]);});
  var W=70+(maxC+1)*130,H=60+maxR*105,h='<svg width="'+W+'" height="'+H+'">';
  list.forEach(function(n){n.req.concat(n.reqAny).forEach(function(r){if(!pos[r])return;var a=pos[r],b=pos[n.id];h+='<line x1="'+(50+a[0]*130+32)+'" y1="'+(30+a[1]*105+32)+'" x2="'+(50+b[0]*130+32)+'" y2="'+(30+b[1]*105+32)+'" stroke="'+(st.owned.indexOf(r)>=0?'#3fe08a':'#3a4a5e')+'" stroke-width="4"/>';});});
  h+='</svg>';
  list.forEach(function(n){var s=nState(n),p=pos[n.id],c=nodeCost(st,n.id);
    h+='<button class="nd '+s+(n.id===selId?' sel':'')+'" data-id="'+n.id+'" style="left:'+(50+p[0]*130)+'px;top:'+(30+p[1]*105)+'px">'+ico(n.id,30)+(s==='own'?'':'<span class="cost">'+c.rp+'</span>')+'<span class="nm">'+EASY[n.id][0]+'</span></button>';});
  $('#tree').style.width=W+'px';$('#tree').style.height=H+'px';$('#tree').innerHTML=h;
  $$('#tree .nd').forEach(function(b){b.onclick=function(){selId=b.dataset.id;renderTree();renderDesc();};});
  renderDesc();
}
function leadsTo(id,t){var n=NODE[t];return n.req.concat(n.reqAny).some(function(r){return r===id||leadsTo(id,r);});}
// 개발하면 약이 어떻게 달라지는지 계산해 보여 줘요(실험실 groupPreview와 같은 방식). 연구점수 수입처럼 이 네 수치에 안 잡히는 효과는 위 설명에 있어요
function nodePreview(id){var cur=derive(st),o2=st.owned.concat([id]),c2=st.combos.slice();
  COMBOS.forEach(function(c){if(c2.indexOf(c.id)<0&&c.req.every(function(r){return o2.indexOf(r)>=0;}))c2.push(c.id);});
  var nd=computeDrug(st.company,o2,c2,st.groups),nv=derive(Object.assign({},st,{drug:nd}));
  return '<div class="pv">개발하면: 뇌 장벽 통과 '+pvTxt(st.drug.uptake,nd.uptake,'%p',true)+' · 표적에 붙는 정도 '+pvTxt(cur.theta*100,nv.theta*100,'%p',true)+' · 찌꺼기 제거 '+pvTxt(cur.clear*100,nv.clear*100,'%p/주',true)+' · 부작용 위험 '+pvTxt(cur.aria*100,nv.aria*100,'%p',false)+'</div>'+
   (st.drug.type==='ab'&&(id==='A1'||id==='A2'||id==='A3')?'<div class="pv dim">항체 약에는 이 단계만으로는 효과가 거의 없어요.'+(leadsTo(id,'A6')?' 「'+EASY.A6[0]+'」로 가는 길을 열어 줘요.':'')+'</div>':'');}
function whyTxt(w){var m=w.match(/^선행: (\w+)$/),x;if(m)return '먼저 「'+EASY[m[1]][0]+'」 필요';
  m=w.match(/^선행\(택1\): (.*)$/);if(m)return '다음 중 하나 필요: '+m[1].split(' 또는 ').map(function(x){return '「'+EASY[x][0]+'」';}).join(', ');
  m=w.match(/^배타: (\w+)$/);if(m)return qeul(EASY[m[1]][0])+' 이미 골라서 고를 수 없어요';return w;}
function renderDesc(){
  if(!selId){return;}
  var n=NODE[selId],e=EASY[selId],s=nState(n),cb=canBuy(st,selId),c=nodeCost(st,selId);
  var why='';if(s==='lock'||s==='x'){why='<div class="rule" style="margin:6px 0 0"><b class="warn">아직 못 사요</b> '+cb.why.map(whyTxt).join(' / ')+'</div>';}
  $('#desc').innerHTML='<h3>'+ico(n.id,20)+' '+e[0]+' <span class="dim" style="font-size:12px">['+CAT[n.tree][0]+']</span>'+(n.dH?' <span class="dim" style="font-size:12px">합성 필요(시간 걸림)</span>':' <span class="dim" style="font-size:12px">즉시 적용</span>')+'</h3>'+e[1]+
   '<div><span class="g">좋은 점 '+e[2]+'</span> &nbsp; <span class="r">대가 '+e[3]+'</span></div><div class="dim" style="margin-top:3px">비용: '+costStr(c)+'</div>'+gateLine(selId)+(s==='buy'||s==='lock'?nodePreview(selId):'')+why+
   '<details><summary>전문 용어로 / 실제 사례</summary><div>'+n.gain+' · '+n.tradeoff+'<br>'+n.concept+'</div></details>';
  var aff=st.rp>=c.rp;$('#evoGo').disabled=!(s==='buy'&&aff);$('#evoGo').textContent=s==='own'?'보유 중':s==='run'?'합성 중':s==='buy'&&!aff?'연구점수 부족':'개발하기';
}
$('#evoGo').onclick=function(){if(selId)onNode(selId);};
['A','B','C'].forEach(function(t){var b=document.createElement('button');b.className='pill';b.dataset.t=t;b.innerHTML=ico(CAT[t][2],18)+' '+CAT[t][0]+' <span style="font-weight:600;font-size:12px">'+CAT[t][1]+'</span>';b.style.display='inline-flex';b.style.gap='6px';b.style.alignItems='center';b.onclick=function(){tab=t;selId=null;renderTree();$('#desc').innerHTML=DESC0;$('#evoGo').disabled=true;$('#evoGo').textContent='개발하기';};$('#evoTabs').appendChild(b);});
function openEvo(t){if(blocked())return;if(t)tab=t;$('#evoOv').classList.add('show');renderTree();}
function closeEvo(){$('#evoOv').classList.remove('show');$$('#cats .rbtn').forEach(function(b){b.classList.remove('on');});}
$('#bEvo').onclick=function(){var r=st&&nextRec();openEvo(r?NODE[r[0]].tree:undefined);}; /* 추천 항목이 있는 갈래를 열어요 */ $('#evoX').onclick=closeEvo;
$$('#cats .rbtn').forEach(function(b){b.innerHTML=ico(CAT[b.dataset.t][2],26)+'<small>'+CAT[b.dataset.t][0]+'</small>';b.onclick=function(){openEvo(b.dataset.t);};});

// ---------- 합성 조건 선택 ----------
function onNode(id){
  if(gs)return; // 관문이 열려 있으면 개발하기가 다시 눌려도 관문을 건너뛰지 않아요
  var n=NODE[id],cb=canBuy(st,id);if(!cb.ok){refuse(EASY[id][0]+' 개발 불가: '+cb.why.map(whyTxt).join(', '));return;}
  // 비용과 조건을 지금 규칙대로 확인한 뒤에야 시스템 관문이 떠요. 관문이 끝나면(닫아도) 원래 개발 흐름이 이어져요
  if(GATE.pending(st,id)&&st.rp>=nodeCost(st,id).rp&&(n.dH===0||st.pipeline.indexOf(null)>=0)&&openGate(id,function(){onNodeGo(id);}))return;
  onNodeGo(id);
}
function gPaid(id){var g=st.gates&&st.gates[id];return !!(g&&g.paid);}
function gFly(id,p0){var g=st.gates&&st.gates[id];if(!p0&&g&&g.paid&&g.rp)JX.rp(g.rp);}
function onNodeGo(id){
  var n=NODE[id];
  if(n.dH===0){var gp0=gPaid(id),r=buy(st,id);if(r!==true)refuse(r);else gFly(id,gp0);renderTree();return;}
  var c=nodeCost(st,id),prot=isProtein(st,n);
  var cu=st.pipeline.filter(function(p){return p&&p.cond==='cool';}).length,hu=st.pipeline.filter(function(p){return p&&p.cond==='heat';}).length;
  $('#pickBox').innerHTML='<h2>'+EASY[id][0]+', 어떻게 만들까요?</h2><p>알맞게 고르면 평형이 생성물 쪽으로 기울어 같은 시간에 더 많이 얻어요. 그래서 개발이 빨리 끝나요. 틀리면 느려져요.</p>'+
   '<div class="rule"><b>지금 상황</b><br>· 이 반응은 <b>'+(n.dH<0?'열을 내는(발열)':'열을 먹는(흡열)')+'</b> 반응이에요<br>· <b>'+(st.drug.type!=='ab'?'지금 만드는 약은 작은 분자예요. 데워도 괜찮아요.':prot?'항체(단백질) 부분이에요. 데우면 망가져요.':'이 단계는 단백질이 아닌 부분을 만들어요. 데워도 괜찮아요.')+'</b><br>· 냉각기 '+cu+'/2 사용 중 · 가열기 '+hu+'/2 사용 중</div>'+
   '<div class="rule"><b>고르는 법</b> 첫째, 열을 내는 반응은 식히고, 열을 먹는 반응은 데우면 잘 돼요 (르샤틀리에 원리). 둘째, 단백질(항체) 부분을 만드는 단계는 데우면 망가지니 항상 식히세요. 셋째, 냉각기·가열기는 2대뿐이라 꽉 차면 효율이 떨어져요. 이럴 땐 실험실에서 만든 아세트산(촉매)이 도움이 돼요. 넷째, 에탄올 용매는 작은 분자 약엔 득, 항체엔 독이에요.</div>'+
   ['cool','heat','catalyst'].map(function(k){var no=k==='catalyst'&&st.lab.acetic<1;return '<button class="ch" data-c="'+k+'"'+(no?' disabled':'')+'>'+CONDK[k]+'<small>'+({cool:'식혀서 반응시키기',heat:'데워서 반응시키기',catalyst:'아세트산 1개로 속도 올리기 ('+(no?'아세트산이 없어요':'보유 '+st.lab.acetic)+')<br>실제 촉매는 반응 뒤에도 그대로 남지만, 이 게임에서는 한 번 쓰면 없어져요.'})[k]+'</small></button>';}).join('')+
   '<label class="rule" style="display:flex;gap:8px;align-items:center;margin-top:8px;min-height:54px"><input type="checkbox" id="solv"> 에탄올 용매 쓰기 (보유 '+st.lab.ethanol+')</label><button class="btn gh" data-c="" style="margin-top:6px">취소</button> <span class="dim" style="font-size:12px">'+costStr(c)+'</span>';
  $('#pick').classList.add('show');
  $$('#pickBox [data-c]').forEach(function(b){b.onclick=function(){$('#pick').classList.remove('show');if(!b.dataset.c)return;var sv=$('#solv')&&$('#solv').checked;var gp1=gPaid(id),r=buy(st,id,b.dataset.c,sv);if(r!==true)refuse(r);else{sfx('start');gFly(id,gp1);}renderTree();};});
}

// ---------- 시스템 관문 창 (개발하기를 처음 누를 때 한 번. 열려 있는 동안 halted()가 시간을 멈춰요) ----------
var gateEl=document.createElement('div');gateEl.className='ov';gateEl.id='gateOv';gateEl.innerHTML='<div class="card gate" role="dialog" aria-modal="true" aria-labelledby="gateT"><div class="in" id="gateBox"></div></div>';$('#stage').insertBefore(gateEl,$('#event'));
var gs=null; // {id, q, g(관문 진행), vals, phase: edit|passed|fail1|fail2, shown, cont}
function gh(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function gateLine(id){var q=GATE.questFor(id),r=GATE.result(st,id);if(!q)return '';
  return '<div class="dim" style="margin-top:3px">이 항목의 시스템: '+gh(q.system.name)+(r?(r==='pass'?' <b class="good">가동 중</b>':' <b class="warn">미가동</b>'):'')+'</div>';}
function openGate(id,cont){var q=GATE.pending(st,id);if(!q||gs)return false;
  gs={id:id,q:q,g:GATE.open(q),vals:{},phase:'edit',shown:null,cont:cont||null};
  q.inputs.forEach(function(i){if(i.type==='slider')gs.vals[i.key]=String(i.def);});
  paintGate();gateEl.classList.add('show');var f=$('#gateBox [data-k]');if(f&&f.type!=='text'&&f.inputMode!=='decimal')f.focus();return true;}
function closeGate(){if(!gs)return;var s=gs,res;gs=null;gateEl.classList.remove('show');
  res=GATE.settle(st,s.id,s.g);
  say(st,res==='pass'?'시스템 가동: '+s.q.system.name:'시스템 미가동: '+s.q.system.name);
  if($('#evoOv').classList.contains('show'))renderTree();
  if(s.cont)s.cont();}
function gateRetry(){if(!gs||gs.phase!=='fail1')return;gs.phase='edit';gs.shown=null;paintGate();var f=$('#gateBox [data-k]');if(f)f.focus();}
function gateMake(){
  if(!gs||gs.phase!=='edit')return null;
  var bad=GATE.inputError(gs.q,gs.vals);if(bad){note(bad);return {invalid:true,msg:bad};}
  var r=GATE.submit(gs.g,gs.vals);
  gs.shown=r;gs.phase=r.pass?'passed':(r.retry?'fail1':'fail2');
  sfx(r.pass?'good':(r.retry?'bad':'fail'));
  paintGate();if(r.pass){burst($('#gRight'));JX.gate($('#gRight .res.ok'),GATE.reward(nodeCost(st,gs.id).rp));}
  return r;}
function gateInput(i){
  var v=gs.vals[i.key],k=gh(i.key);
  if(i.type==='num')return '<div class="gin"><label for="gi_'+k+'">'+gh(i.label)+'</label><div class="nr"><input type="text" inputmode="decimal" autocomplete="off" id="gi_'+k+'" data-k="'+k+'" value="'+gh(v)+'" placeholder="쉼표 없이 숫자"><span class="u">'+gh(i.unit)+'</span></div></div>';
  if(i.type==='slider')return '<div class="gin"><label for="gi_'+k+'">'+gh(i.label)+'<b class="sv" id="gsv_'+k+'">'+gh(v)+' '+gh(i.unit)+'</b></label><input type="range" id="gi_'+k+'" data-k="'+k+'" min="'+i.min+'" max="'+i.max+'" step="'+i.step+'" value="'+gh(v)+'"></div>';
  return '<div class="gin"><div class="lb">'+gh(i.label)+'</div><div class="opts">'+i.options.map(function(o){return '<button class="pill'+(String(v)===String(o[0])?' on':'')+'" data-k="'+k+'" data-v="'+gh(o[0])+'">'+gh(o[1])+'</button>';}).join('')+'</div></div>';}
function gateGraph(pts){
  var W=420,H=170,x=function(t){return 46+t/20*340;},y=function(c){return 16+(1-c)*110;},g='',i;
  for(i=0;i<=4;i++){var c=i*.25;g+='<line x1="46" x2="396" y1="'+y(c)+'" y2="'+y(c)+'" stroke="#2b3d55"/><text x="40" y="'+(y(c)+4)+'" font-size="11" fill="#8da2ba" text-anchor="end">'+c.toFixed(2)+'</text>';}
  g+='<path d="'+pts.map(function(p,k){return (k?'L':'M')+x(p[0])+' '+y(p[1]);}).join('')+'" fill="none" stroke="#3da5ff" stroke-width="3"/>';
  pts.forEach(function(p){g+='<circle cx="'+x(p[0])+'" cy="'+y(p[1])+'" r="5" fill="#3da5ff"/><text x="'+x(p[0])+'" y="150" font-size="12" fill="#eef4fb" text-anchor="middle">'+p[0]+'분</text>';});
  return '<div class="gp"><svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="시간에 따른 농도 그래프(M)">'+g+'</svg></div>';}
function paintGate(){
  var q=gs.q,id=gs.id,c=nodeCost(st,id).rp,lock=gs.phase!=='edit',r=gs.shown,done=gs.g.settled;
  var left='<h3>시스템 카드</h3><div class="sys"><div class="sn">'+gh(q.system.name)+'</div>'+q.system.evos.map(function(e){return '<div class="ev"><b>'+gh(e.name)+'</b>'+e.mons.map(function(m){return '<span class="mon">'+gh(m)+'</span>';}).join('')+'</div>';}).join('')+(q.system.links?q.system.links.map(function(l){return '<div class="ev dim">'+gh(l)+'</div>';}).join(''):'')+'</div>';
  var mid='<h3>'+gh(q.title)+'</h3><div class="goal">'+gh(q.goal)+'</div><h4>요구 조건</h4><ul>'+q.req.map(function(x){return '<li>'+gh(x)+'</li>';}).join('')+'</ul>'+
   (q.facts?'<h4>계산에 쓰는 값</h4><div class="facts">'+q.facts.map(gh).join('<br>')+'</div>':'')+(q.rules?'<h4>규칙</h4><div class="facts">'+q.rules.map(gh).join('<br>')+'</div>':'')+(q.graph?gateGraph(q.graph):'')+
   q.inputs.map(gateInput).join('')+(lock?'':'<button class="btn mkb" id="gMk">'+(gs.g.tries?'고쳐서 다시 내기':'시제품 만들기')+'</button>');
  var rt='<h3>품질 검증</h3>';
  if(!r)rt+='<p class="dim">'+(gs.g.tries?'한 번 더 고치는 중이에요. 다시 내면 마지막 검증이에요.':'시제품을 만들면 기준마다 통과와 미달을 알려 줘요. 미달이면 힌트와 해설을 바로 보여 줘요.')+'</p>';
  else{
    rt+=whyBox(r.rows)+r.rows.map(function(x){return '<div class="qr '+(x.ok?'ok':'no')+'"><span class="tag">'+(x.ok?'통과':'미달')+'</span><div><div>'+gh(x.label)+'</div>'+(!x.ok&&x.hint?'<div class="hn">'+gh(x.hint)+'</div>':'')+'</div></div>';}).join('');
    if(r.pass)rt+='<div class="res ok"><b>시스템 가동</b> 개발을 시작하면 연구점수 '+eul(GATE.reward(c))+' 돌려받아요.</div>';
    else if(r.retry)rt+='<div class="res">미달이에요. 힌트를 보고 한 번 더 고칠 수 있어요.</div><button class="btn nxb" id="gRt">한 번 더 고치기</button>';
    else rt+='<div class="res no">미달이라 시스템이 <b>미가동</b>이에요. 보상은 없고 개발은 그대로 진행돼요.</div><div class="ex"><b>해설</b><br>'+gh(r.explain)+'</div>';
    if(done)rt+='<button class="btn nxb" id="gGo">개발 계속하기</button>';}
  $('#gateBox').innerHTML='<div class="gtop"><div><div class="gk">시스템 관문</div><h2 id="gateT">'+gh(EASY[id][0])+', 개발 전 점검</h2></div>'+(done?'':'<button class="btn gh" id="gSkip">건너뛰고 개발하기</button>')+'</div>'+
   '<p class="gnote">문제를 풀어 시스템을 가동하면 개발 비용(연구점수 '+c+')의 절반인 '+eul(GATE.reward(c))+' 돌려받아요. 못 풀어도 개발은 그대로 진행돼요. 이 창이 열려 있는 동안 시간은 멈춰요.</p>'+
   '<div class="gcols"><div class="gpn" id="gLeft">'+left+'</div><div class="gpn" id="gMid">'+mid+'</div><div class="gpn" id="gRight">'+rt+'</div></div>';
  $$('#gateBox [data-k]').forEach(function(e){
    if(lock){e.disabled=true;return;}
    var inp=q.inputs.filter(function(x){return x.key===e.dataset.k;})[0];
    if(e.tagName==='BUTTON')e.onclick=function(){gs.vals[inp.key]=e.dataset.v;$$('#gateBox [data-k="'+inp.key+'"]').forEach(function(b){b.classList.toggle('on',b===e);});};
    else{e.oninput=function(){gs.vals[inp.key]=e.value;if(inp.type==='slider')$('#gsv_'+inp.key).textContent=e.value+' '+inp.unit;};
      if(inp.type==='num')e.onkeydown=function(ev){if(ev.key==='Enter')gateMake();};}});
  var b;if((b=$('#gMk')))b.onclick=gateMake;if((b=$('#gRt')))b.onclick=gateRetry;if((b=$('#gGo')))b.onclick=closeGate;if((b=$('#gSkip')))b.onclick=closeGate;}

// ---------- 합성 실험실 ----------
var DESC0=$('#desc').innerHTML;
var labEl=document.createElement('div');labEl.className='ov';labEl.id='labOv';labEl.innerHTML='<div class="card"><div class="in" id="labBox"></div></div>';$('#stage').insertBefore(labEl,$('#event'));function closeLab(){labEl.classList.remove('show');}
function pvTxt(a,b,unit,goodUp){var d=b-a;if(Math.abs(d)<.005)return '변화 없음';var s=(d>0?'+':'')+d.toFixed(2)+unit;return '<span class="'+((d>0)===goodUp?'u':'d')+'">'+s+'</span>';}
function groupPreview(id){if(!GROUPS[id]||st.groups.indexOf(id)>=0||st.groups.length>=K.MAX_GROUPS)return '';var cur=derive(st),nd=computeDrug(st.company,st.owned,st.combos,st.groups.concat([id])),nv=derive(Object.assign({},st,{drug:nd}));
  return '<div class="pv">붙이면: 뇌 장벽 통과 '+pvTxt(st.drug.uptake,nd.uptake,'%p',true)+' · 표적에 붙는 정도 '+pvTxt(cur.theta*100,nv.theta*100,'%p',true)+' · 부작용 위험 '+pvTxt(cur.aria*100,nv.aria*100,'%p',false)+'</div>';}
// 구조식: 격자 위에 원자 글자와 결합선. 원자 [원소,열,행,작용기여부], 결합 [원자a,원자b,차수]. 작용기 원자는 호박색, 이름표는 글자로도 알려 줘요.
var STRUCT={
 ethanol:{a:[['C',1,1],['C',2,1],['O',3,1,1],['H',4,1,1],['H',0,1],['H',1,0],['H',1,2],['H',2,0],['H',2,2]],b:[[0,1],[1,2],[2,3],[0,4],[0,5],[0,6],[1,7],[1,8]]},
 acetic:{a:[['C',1,1],['C',2,1,1],['O',2,0,1],['O',3,1,1],['H',4,1,1],['H',0,1],['H',1,0],['H',1,2]],b:[[0,1],[1,2,2],[1,3],[3,4],[0,5],[0,6],[0,7]]},
 ammonia:{a:[['N',1,1,1],['H',0,1],['H',2,1,1],['H',1,2,1]],b:[[0,1],[0,2],[0,3]]},
 amide:{a:[['C',1,1],['C',2,1,1],['O',2,0,1],['N',3,1,1],['H',4,1,1],['H',3,2,1],['H',0,1],['H',1,0],['H',1,2]],b:[[0,1],[1,2,2],[1,3],[3,4],[3,5],[0,6],[0,7],[0,8]]}};
function structSVG(id,size,label){
  var S=STRUCT[id],CL=44,W=216,H=132,x0=9,x1=0,y0=9,y1=0,i;
  S.a.forEach(function(p){x0=Math.min(x0,p[1]);x1=Math.max(x1,p[1]);y0=Math.min(y0,p[2]);y1=Math.max(y1,p[2]);});
  var ox=(W-(x1-x0)*CL)/2-x0*CL,oy=(H-(y1-y0)*CL)/2-y0*CL,P=S.a.map(function(p){return [p[1]*CL+ox,p[2]*CL+oy];}),AM='var(--amber)',TX='var(--txt)',s='';
  S.b.forEach(function(b){var A=P[b[0]],B=P[b[1]],dx=B[0]-A[0],dy=B[1]-A[1],d=Math.sqrt(dx*dx+dy*dy),ux=dx/d,uy=dy/d,r=12,n=b[2]||1,g=S.a[b[0]][3]&&S.a[b[1]][3];
    for(i=0;i<n;i++){var o=n===1?0:(i?3.5:-3.5);s+='<line x1="'+(A[0]+ux*r-uy*o).toFixed(1)+'" y1="'+(A[1]+uy*r+ux*o).toFixed(1)+'" x2="'+(B[0]-ux*r-uy*o).toFixed(1)+'" y2="'+(B[1]-uy*r+ux*o).toFixed(1)+'" style="stroke:'+(g?AM:TX)+'" stroke-width="2.6" stroke-linecap="round"/>';}});
  S.a.forEach(function(p,k){s+='<text x="'+P[k][0].toFixed(1)+'" y="'+P[k][1].toFixed(1)+'" text-anchor="middle" dominant-baseline="central" font-size="21" font-weight="800" style="fill:'+(p[3]?AM:TX)+'">'+p[0]+'</text>';});
  var h=H+(label?22:0);
  if(label)s+='<text x="'+W/2+'" y="'+(H+11)+'" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="800" style="fill:'+AM+'">'+GROUPS[id].ko+'</text>';
  return '<svg role="img" aria-label="'+(label?LAB[id].ko+'의 구조식, 작용기는 '+GROUPS[id].ko:'이름을 맞힐 화합물의 구조식, 분자식 '+LAB[id].f)+'" width="'+size+'" height="'+Math.round(size*h/W)+'" viewBox="0 0 '+W+' '+h+'" style="flex:none">'+s+'</svg>';}
// 처음 합성할 때 이름 맞히기 (열려 있는 동안 게임 시간이 멈춰요)
var QZ={
 ethanol:{o:['에탄올','메탄올','아세트산','다이메틸 에터'],y:'탄소 2개 사슬 끝에 하이드록시기(-OH)가 붙은 알코올이에요. 탄소가 1개면 메탄올이에요.'},
 acetic:{o:['아세트산','폼산','에탄올','아세톤'],y:'메틸기(-CH3)에 카복실기(-COOH)가 붙은, 탄소 2개짜리 산이에요. 식초의 신맛을 내요.'},
 ammonia:{o:['암모니아','메테인','물','하이드라진'],y:'질소 1개에 수소 3개가 붙었어요. 수소 하나가 빠진 자리(-NH2, 아미노기)로 다른 분자와 이어져요.'},
 amide:{o:['아세트아마이드','아세트산','요소','메틸아민'],y:'카보닐기(C=O) 바로 옆에 질소가 붙은 아마이드 결합이 있어요. 단백질의 펩타이드 결합과 같은 종류예요.'}};
var quizEl=document.createElement('div');quizEl.className='ov';quizEl.id='quizOv';quizEl.innerHTML='<div class="card"><div class="in" id="quizBox"></div></div>';$('#stage').insertBefore(quizEl,$('#event'));
function iyo(n){var c=n.charCodeAt(n.length-1)-44032;return n+((c%28)?'이에요':'예요');}
function closeQuiz(){quizEl.classList.remove('show');if(st)renderLab();}
function openQuiz(id){var q=QZ[id],o=q.o.slice(),i,j,t;for(i=o.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=o[i];o[i]=o[j];o[j]=t;}
  $('#quizBox').innerHTML='<h2 style="margin-top:0">이 구조의 이름은?</h2><div style="display:flex;gap:20px;align-items:center;margin-bottom:6px">'+structSVG(id,300,false)+'<div class="dim" style="font-size:16px">분자식 <b style="color:var(--txt);font-size:22px">'+fm(LAB[id].f)+'</b></div></div>'+
   o.map(function(n){return '<button class="ch" data-n="'+n+'" style="min-height:54px;font-size:16px;font-weight:800">'+n+'</button>';}).join('')+'<div style="text-align:right;margin-top:8px"><button class="btn gh" id="quizX">그만두기</button></div>';
  $$('#quizBox [data-n]').forEach(function(b){b.onclick=function(){var ok=b.dataset.n===LAB[id].ko,res=labCraft(st,id,ok);if(res!==true){refuse(res);closeQuiz();return;}sfx(ok?'good':'bad');
    $('#quizBox').innerHTML='<h2 style="margin-top:0" class="'+(ok?'good':'warn')+'">'+(ok?'맞아요! '+iyo(LAB[id].ko)+'.':'아쉬워요. 정답은 '+iyo(LAB[id].ko)+'.')+'</h2><div style="display:flex;gap:20px;align-items:center">'+structSVG(id,300,true)+'<div><b style="font-size:20px">'+LAB[id].ko+'</b> <span class="dim">'+fm(LAB[id].f)+'</span><p style="margin:8px 0">'+q.y+'</p><p style="margin:0"><b class="'+(ok?'good':'warn')+'">도감에 올리고 연구점수 '+(ok?K.DISC_RP+'을':K.DISC_RP_MISS+'를')+' 받았어요</b></p></div></div><div style="text-align:right;margin-top:10px"><button class="btn" id="quizOk">확인</button></div>';
    $('#quizOk').onclick=closeQuiz;$('#quizOk').focus();};});
  $('#quizX').onclick=closeQuiz;quizEl.classList.add('show');var qc=quizEl.querySelector('.card');qc.setAttribute('tabindex','-1');qc.focus();} // 포커스는 카드에 둬서 창이 뜬 직후 스페이스나 엔터로 답이 골라지지 않아요
function renderLab(){
  var nd=Object.keys(st.disc||{}).length,nl=Object.keys(LAB).length;
  var h='<h2 style="margin-top:0">합성 실험실</h2><p class="dim" style="margin:0 0 4px">원료(탄소·수소·산소·질소)로 화합물을 만들어요. 만든 화합물은 <b>합성할 때 재료</b>로 쓰거나, <b>약에 작용기로 붙여</b> 성능을 바꿀 수 있어요. 작용기는 '+K.MAX_GROUPS+'개까지, 한 번 붙이면 떼지 못해요.</p><p class="dim" style="margin:0 0 4px">조합 효과(게임 규칙): 하이드록시기와 카복실기를 함께 붙이면 에스터 결합으로 보고 붙는 힘이 늘어요. 아미노기와 카복실기를 함께 붙이면 아마이드 결합으로 보고 머무는 시간이 늘어요. 처음 합성할 때는 구조를 보고 이름을 맞혀요. 맞히면 연구점수 '+K.DISC_RP+', 틀려도 '+K.DISC_RP_MISS+'를 받고 도감에 올라요. 도감 <b>'+nd+'/'+nl+'</b></p>'+
   '<div class="rule" style="margin:4px 0">시약 주문: 연구점수 '+ro(orderCost(st))+' 원료 '+K.ORDER_ATOMS+'개 (주문할수록 비싸져요) '+['C','H','O','N'].map(function(a){return '<button class="btn gh" data-o="'+a+'" style="padding:8px 14px;font-size:13px">'+ATOM[a]+'</button>';}).join(' ')+'</div><div class="stock" style="margin:4px 0 6px">내 원료 '+['C','H','O','N'].map(function(a){return '<span class="sk">'+ATOM[a]+' <b>'+st.atoms[a]+'</b></span>';}).join('')+' <span style="margin-left:auto">붙인 작용기 <b>'+st.groups.length+'/'+K.MAX_GROUPS+'</b></span></div>';
  h+='<div class="labgrid">';
  Object.keys(LAB).forEach(function(id){var x=LAB[id],can=true,known=!!(st.disc||{})[id],att=st.groups.indexOf(id)>=0,rows=Object.keys(x.atoms).map(function(a){var have=st.atoms[a],need=x.atoms[a],ok=have>=need;if(!ok)can=false;return '<tr><td>'+ATOM[a]+'</td><td>'+need+'</td><td>'+have+'</td>'+(ok?'<td>'+(have-need)+'</td>':'<td class="no">'+(need-have)+'개 부족</td>')+'</tr>';}).join('');
    h+='<div class="rule lab" data-id="'+id+'"><div class="t1"><b>'+(known?x.ko:fm(x.f))+'</b>'+(known?' <span class="dim">'+fm(x.f)+'</span>':'')+'<span class="good">보유 '+st.lab[id]+'개</span></div>'+
     '<div class="r1">'+structSVG(id,165,known)+'<div><div style="margin:0 0 3px">'+x.use+'</div>'+(known?'':'<div class="dim" style="margin:0 0 3px">처음 합성하면 이름을 맞혀 도감에 올려요</div>')+groupPreview(id)+'</div></div>'+
     '<div class="r2"><table class="lt"><tr><th></th><th>필요</th><th>보유</th><th>합성 후</th></tr>'+rows+'</table><div class="lbtn"><button class="btn" data-a="mk" '+(can?'':'disabled')+'>합성하기</button><button class="btn gh" data-a="at" '+((st.lab[id]<1||att||st.groups.length>=K.MAX_GROUPS)?'disabled':'')+'>'+(att?'이미 붙였어요':'약에 붙이기: '+GROUPS[id].ko)+'</button></div></div></div>';});
  h+='</div><div style="text-align:right;margin-top:6px"><button class="btn" id="labX">닫기</button></div>';
  $('#labBox').innerHTML=h;$('#labX').onclick=closeLab;
  $$('#labBox [data-o]').forEach(function(b){b.onclick=function(){var res=labOrder(st,b.dataset.o);if(res!==true)refuse(res);else sfx('tap');renderLab();};});
  $$('#labBox .lab').forEach(function(d){d.querySelectorAll('button[data-a]').forEach(function(b){b.onclick=function(){var id=d.dataset.id;
    if(b.dataset.a==='mk'&&!(st.disc||{})[id]){openQuiz(id);return;}
    var res=b.dataset.a==='mk'?labCraft(st,id):labAttach(st,id);if(res!==true)refuse(res);else sfx(b.dataset.a==='mk'?'done':'start');renderLab();};});});
}
function openLab(){if(blocked())return;labEl.classList.add('show');renderLab();}
document.addEventListener('click',function(e){if(e.target&&e.target.id==='bLab')openLab();});
function burst(el){if(calm())return;try{var r=el.getBoundingClientRect(),n=10;for(var i=0;i<n;i++){var p=document.createElement('i');p.className='spk';var a=i/n*6.283,d=30+Math.random()*30;p.style.left=(r.left+r.width/2)+'px';p.style.top=(r.top+r.height/2)+'px';p.style.setProperty('--dx',Math.cos(a)*d+'px');p.style.setProperty('--dy',Math.sin(a)*d+'px');document.body.appendChild(p);setTimeout((function(q){return function(){if(q.parentNode)q.parentNode.removeChild(q);};})(p),700);}}catch(e){}}
// ---------- 임상 시험 ----------
var trEl=document.createElement('div');trEl.className='ov';trEl.id='trOv';trEl.innerHTML='<div class="card"><div class="in" id="trBox"></div></div>';$('#stage').insertBefore(trEl,$('#event'));function closeTr(){trEl.classList.remove('show');}
function pc(x){return (x>=0?'+':'')+Math.round(x*100)+'%';}
// 시험 예상 한 줄. 판정은 엔진의 trialForecast 하나만 써서 예상과 실제 결과가 어긋나지 않아요
function trialLine(fc){var need=Math.round(fc.need*100),from=fc.first?'시작할 때보다':'지난 시험보다';
  if(fc.pass)return '지금 시험하면 통과할 수 있어요.';
  if(fc.score>=K.TRIAL_OK)return from+' 나아진 게 없어요. 약은 충분히 좋으니 조금이라도 더 좋아지면 통과해요.';
  return from+' '+(fc.gain>0?pc(fc.gain)+' 좋아졌어요.':'나아진 게 없어요.')+' 통과하려면 +'+need+'%가 필요해요.';}
function ariaLv(a){var p=a*400;return p<=25?2:p<=60?1:0;} // HUD의 부작용 위험 판정과 같은 기준
function rivPc(){return Math.round((K.TRIAL_RIVAL-1)*100);}
function showTrial(rep){var d=st.drug,dv=derive(st);
  function row(n,v,lv,lab){return '<div class="tr-row"><span>'+n+'</span><b class="'+['v-b','v-w','v-g'][lv]+'">'+v+' · '+(lab||['부족','보통','좋음'])[lv]+'</b></div>';}
  var up=Math.log10(d.uptake*10+1)/3*100,th=dv.theta*100,cl=dv.clear/.1*100,L=function(p){return p>=40?2:p>=15?1:0;};
  $('#trBox').innerHTML='<h2 style="margin-top:0">임상 시험 '+rep.num+'차 결과 <span class="'+(rep.pass?'tr-pass':'tr-fail')+'">'+(rep.pass?'통과':'미통과')+'</span></h2>'+
   row('뇌 장벽 통과율',d.uptake.toFixed(2)+'%',L(up))+row('표적에 붙는 정도',(dv.theta*100).toFixed(0)+'%',L(th))+row('찌꺼기 제거 속도',(dv.clear*100).toFixed(2)+'%/주',L(cl))+row('부작용 위험(월)',(dv.aria*100).toFixed(1)+'%',ariaLv(dv.aria),['높음','보통','낮음'])+
   '<div class="rule">'+(rep.pass?'<b>'+(rep.first?'시작할 때보다':'지난 시험보다')+' 나아졌어요</b> (종합 점수 '+pc(rep.gain)+'). 신뢰도 +8, 연구점수 +'+rep.reward+'. 경쟁사 속도 '+rivPc()+'% 증가.':'<b>이유</b> '+(rep.first?'시작할 때 약보다 '+Math.round(rep.need*100)+'% 이상 좋아져야 해요.':rep.gain<=0?'지난 시험보다 나아진 게 없어요.':pc(rep.gain)+' 좋아졌지만 통과하려면 +'+Math.round(rep.need*100)+'%가 필요해요.')+(rep.key==='ok'?'':' 가장 약한 곳: '+rep.ko+'.'))+'<br><b>다음 설계</b> '+rep.tip+'</div>'+
   '<p class="dim">다음 시험은 '+K.TRIAL_CD+'주 뒤에 할 수 있고, 비용은 연구점수 '+trialCost(st)+'점이에요. '+(rep.pass?'약을 더 좋게 만들면 다음 시험도 통과할 수 있어요.':'약을 바꾸고 다시 도전하세요.')+'</p><div style="text-align:right"><button class="btn" id="trX">닫기</button></div>';
  trEl.classList.add('show');$('#trX').onclick=closeTr;}
function doTrial(){var r=runTrial(st);if(!r.ok)refuse(r.msg);else{sfx(r.rep.pass?'pass':'fail');showTrial(r.rep);if(!r.rep.pass)JX.vig();if(r.rep.pass)burst($('#trOv .card'));}}
document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#bTrial')&&!blocked()){
  var m=trialBlock(st);if(m){refuse(m);return;}
  var fc=trialForecast(st);if(fc.pass){doTrial();return;}
  dlg('지금 시험하면 통과하기 어려워요',(fc.first?'시작할 때와 비교해 ':'지난 시험과 비교해 ')+(fc.gain<=0?'나아진 게 없어요. 통과하려면 +'+Math.round(fc.need*100)+'%가 필요해요.':'지금 개선 폭은 '+pc(fc.gain)+'예요. 통과하려면 +'+Math.round(fc.need*100)+'%가 필요해요.')+(fc.rep.key==='ok'?'':'\n가장 약한 곳: '+fc.rep.ko+'.')+'\n미통과여도 연구점수 '+eul(K.TRIAL_CONSOL)+' 받지만 다음 시험까지 '+eul(K.TRIAL_CD+'주')+' 기다려야 해요.',[['그만두기',null,1],['그래도 시험하기',doTrial]]);}});
// ---------- 이벤트 ----------
var evT=0;
function showEvent(){
  var ev=EVENTS.filter(function(e){return e.id===st.event.id;})[0];resumeAfter=!st.paused;st.paused=true;evOpen=true;evT=performance.now();sfx('alert');
  $('#evHd').textContent='속보 · '+ev.title;
  $('#evBox').innerHTML='<p style="font-size:16px;margin-top:0">'+ev.text+'</p>'+(ev.real?'<div class="rule"><b>실제 배경</b> '+ev.real+' <span class="dim">(이 게임의 수치·결과는 가상)</span></div>':'')+
   ev.ch.map(function(c,i){return '<button class="ch" data-i="'+i+'">'+c.l+'<small>'+c.d+'</small></button>';}).join('');
  
  $('#event').classList.add('show');
  $$('#evBox [data-i]').forEach(function(b){b.onclick=function(){
    if(performance.now()-evT<400)return; // 사건 카드가 막 떴을 때 커서 아래 선택지가 눌리지 않게 해요
    var i=+b.dataset.i,best=st.event.best;resolveEvent(st,i);var lg=st.log[st.log.length-1];
    $('#evBox').innerHTML='<h2 class="'+(lg.good?'good':'bad')+'">'+(lg.good?'좋은 선택이었어요':'아쉬운 선택이었어요')+'</h2><p>'+clean(st.news[0])+'</p>'+
      (lg.good?'':'<div class="rule"><b>이번 상황의 정답</b> '+lg.best+'<br>'+lg.why+'</div>')+'<div style="text-align:right"><button class="btn" id="evOk">계속</button></div>';
    $('#evOk').onclick=function(){$('#event').classList.remove('show');evOpen=false;st.paused=!resumeAfter;if(resumeAfter)st.paused=false;};
    sfx(lg.good?'good':'bad');};});
}

// ---------- 컨트롤 ----------
$('#dose').oninput=function(){if(blocked()){this.value=st?st.dose:5;return;}st.dose=+this.value;};
function toggle(){if(blocked()||evOpen)return;st.paused=!st.paused;}
function setSpeed(n){if(blocked()||evOpen)return;st.speed=n;st.paused=false;}
$('#bPause').onclick=toggle;
$$('[data-sp]').forEach(function(b){b.onclick=function(){setSpeed(+b.dataset.sp);};});
$('#x4').onclick=function(){if(!blocked())useEarly(st);};
// ---------- 메뉴(잠시 멈춤), 처음 화면, 다시 하기 ----------
function menuOpen(){return $('#menu').classList.contains('show');}
function openMenu(){if(!st||st.over||evOpen||st.event||$$('.ov.show').length)return;menuWas=!st.paused;st.paused=true;renderMenu();$('#menu').classList.add('show');var f=$('#menuBox .ch');if(f)f.focus();}
function closeMenu(keep){if(!menuOpen())return;$('#menu').classList.remove('show');if(st&&!keep)st.paused=!menuWas;menuWas=false;}
function renderMenu(){var M=[['go','이어 하기',''],['again','처음부터 다시','같은 설정으로 새로 시작해요'],['home','처음 화면으로','난이도와 회사를 다시 골라요'],['snd',muted?'소리 끔':'소리 켬',muted?'누르면 소리가 켜져요':'누르면 소리가 꺼져요'],['help','도움말','사용법 안내를 다시 봐요'],['about','출처와 안내','']];
  $('#menuBox').innerHTML='<h2 style="margin:0">잠시 멈춤</h2>'+M.map(function(m){return '<button class="ch" data-m="'+m[0]+'">'+m[1]+(m[2]?'<small>'+m[2]+'</small>':'')+'</button>';}).join('');
  $$('#menuBox [data-m]').forEach(function(b){b.onclick=function(){menuDo(b.dataset.m);};});}
function menuDo(k){
  if(k==='go')closeMenu();
  else if(k==='again')dlg('처음부터 다시 할까요?','지금 판은 끝나요. 같은 회사, 난이도, 시나리오로 새로 시작해요.',[['취소',null,1],['처음부터 다시',again]]);
  else if(k==='home')dlg('처음 화면으로 갈까요?','지금 판은 끝나요. 난이도와 회사를 다시 골라요.',[['취소',null,1],['처음 화면으로',goHome]]);
  else if(k==='snd'){muted=!muted;try{localStorage.setItem('neuroinc.mute',muted?'1':'0');}catch(e){}renderMenu();var s=$('#menuBox [data-m=snd]');if(s)s.focus();}
  else if(k==='help'){closeMenu(true);coach(0);}
  else if(k==='about')dlg('출처와 안내','글꼴은 Noto Sans KR이고 SIL Open Font License 1.1로 쓸 수 있어요. Google Fonts에서 불러와요.\n효과음은 Kenney(kenney.nl)의 Interface Sounds와 Music Jingles예요. Creative Commons Zero로 공개되어 누구나 쓸 수 있어요.\n게임의 틀은 Plague Inc.(Ndemic Creations)를 참고했어요. 그 회사와는 관련이 없어요.\n수치는 교육용으로 단순화한 값이에요. 실제 치료 판단에 쓰면 안 돼요.\n사건 카드는 실제 사례에서 영감을 받은 가상 이야기예요.',[['닫기']]);}
$('#bMenu').onclick=openMenu;
// 판이 바뀔 때 모든 화면 상태를 처음 값으로 되돌려요. 영구 설정(소리 끔, 한 번 본 안내 기록)과 디버그 소리 기록은 그대로 둬요
function resetUi(){
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  st=null;gs=null;acc=0;prev={};selId=null;tab='A';resumeAfter=false;evOpen=false;bubKey='';seenOwned=0;seenAria=0;prevPipe=[];lastOwned=0;tipCur=null;selAdv=null;menuWas=false;
  diff='normal';scn='std';selCo=Object.keys(COMPANIES)[0];syncStart();
  $$('.ov').forEach(function(e){e.classList.remove('show');});dlgB=[];dropTa();
  clearTimeout(noteT);var nt=$('#note');nt.style.display='none';nt.textContent='';clearTimeout(bannerT);var bn=$('#banner');bn.style.display='none';bn.textContent='';
  $('#coach').style.display='none';$('#coach').innerHTML='';var t=$('#tip');t.style.display='none';t.innerHTML='';
  $$('.hl').forEach(function(e){e.classList.remove('hl');});$$('.spk').forEach(function(e){e.parentNode.removeChild(e);});
  $('#danger').classList.remove('on');$('#game').classList.remove('shake');$$('.tflash,.pop,.jxpop').forEach(function(e){e.classList.remove('tflash','pop','jxpop');});
  ['#hudTop','#mats','#stats','#raw','#goal','#pipe','#trial','#news','#date','#endBox','#evBox','#menuBox','#labBox','#quizBox','#trBox','#pickBox','#tree','#hintT'].forEach(function(s){$(s).innerHTML='';});
  ['#pipe','#trial','#bPause'].forEach(function(s){delete $(s).dataset.h;delete $(s).dataset.k;});delete $('#hint').dataset.off;$('#hint').style.display='none';
  $('#bPause').classList.remove('pulse');$('#bPause').innerHTML='';$('#rp').textContent='0';$('#x4').style.display='none';
  $('#desc').innerHTML=DESC0;$('#evoGo').disabled=true;$('#evoGo').textContent='개발하기';$('#evoRp').textContent='';$$('#cats .rbtn').forEach(function(b){b.classList.remove('on');});
  buildMap();}
function again(){var c=st.company,d=st.diff,s=st.scn,p=st.profile;resetUi();diff=d;scn=s;selCo=c;syncStart();start(c,p);} // 환자군도 같게
function goHome(){resetUi();$('#start').classList.add('show');}

// ---------- 미션 모드 (파트 2에서 4). 엔진은 MISSION, 화면은 #mOv #mBrief #mChap #mEnd #mMenu 가 따로 맡아요. 알츠하이머 판(st, gs)과 상태를 나누지 않고 mr 하나로만 써요 ----------
var MI=MISSION,mr=null,mvals={},mph='edit',mshown=null,mBusy=false,MBK='neuroinc.mbest';
['mOv','mBrief','mChap','mEnd','mMenu'].forEach(function(id){var e=document.createElement('div');e.id=id;e.className='ov';
  e.innerHTML=id==='mOv'?'<div id="mBg" aria-hidden="true"></div><div id="mTop"><button class="rbtn sm bk" id="mBack" title="뒤로 가기" aria-label="뒤로 가기"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="nm">NEURO <i>INC.</i></div><span id="mNo"></span><div id="mDots"></div><button class="btn gh mhb" id="mBtnHelp">조작 방법</button><span id="mScore"></span><button class="rbtn sm" id="mBtnMenu" title="메뉴" aria-label="메뉴"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button></div><div class="mpn" id="mLeft"></div><div class="mpn" id="mMid"></div><div class="mpn" id="mRight"></div>'
    :id==='mEnd'?'<div class="mc" id="mEndBox"></div>':'<div class="card"><div class="in" id="'+id+'Box"></div></div>';
  $('#stage').insertBefore(e,$('#event'));});
function mBest(){try{var b=JSON.parse(localStorage.getItem(MBK)||'{}');return b&&typeof b==='object'?b:{};}catch(e){return {};}}
function mBestSet(id,score,grade){var b=mBest(),old=b[id],imp=!old||score>old.score;if(imp){b[id]={score:score,grade:grade};try{localStorage.setItem(MBK,JSON.stringify(b));}catch(e){}}return {prev:old||null,improved:imp};}
function mShown(id){return $('#'+id).classList.contains('show');}
function mBlocked(){return !mr||['dlg','mBrief','mChap','mEnd','mMenu'].some(mShown);}
function mView(){return MI.view(MI.cur(mr),mr.ev,MI.cx(mr));}
// ---------- 파트 2 쉬운 버전 도우미: 누르는 버튼(act), 카드 놓기(place), 5칸 슬라이더(rng). 값은 모두 mvals 에 두고 판정은 엔진이 해요 ----------
var EZ={act:null,tm:[],sel:null};
function ezClear(){EZ.tm.forEach(clearTimeout);EZ.tm=[];}
function ezT(f,ms){EZ.tm.push(setTimeout(f,ms));}
var EZACT={ // 누르면 값을 따로 정하는 버튼(미션 번호.키). 나머지 버튼은 누른 횟수를 세요
 '3.run':function(){mvals.run=(+mvals.run||0)+1;mvals.rs=mvals.ord;},
 '4.ff':function(){if((+mvals.ff||0)>=2){note('24개월까지 다 봤어요.');return false;}if(+mvals.ff===1)mvals.cl=+mvals.cool>0?1:0;mvals.ff=(+mvals.ff||0)+1;},
 '4.cool':function(){mvals.cool=1;},
 '4.again':function(){delete mvals.ff;delete mvals.cool;delete mvals.cl;},
 '5.go':function(){mvals.go=(+mvals.go||0)+1;mvals.t0=performance.now();delete mvals.eq;delete mvals.bt;delete mvals.q;},
 '5.eq':function(){mvals.eq=(+mvals.eq||0)+1;mvals.bt=Math.round((performance.now()-(mvals.t0||0))/100)/10;},
 '6.press':function(){mvals.press=Math.min(4,(+mvals.press||0)+1);},
 '6.rel':function(){mvals.press=0;},
 '8.run':function(){mvals.run=(+mvals.run||0)+1;mvals.rs=[mvals.t,mvals.p,mvals.c,mvals.s].join('|');}};
function mAct(k){if(!mr||mBusy||mph!=='edit'||mBlocked())return null;var q=mView(),f=EZACT[q.id+'.'+k];if(f){if(f()===false)return null;}else mvals[k]=(+mvals[k]||0)+1;sfx('start');EZ.act=k;mMid();EZ.act=null;return mvals[k];}
function ezPv(i){var pv=String(mvals[i.key]==null?'':mvals[i.key]).split(',');return pv.length===i.slots.length?pv:i.slots.map(function(){return '_';});}
function ezSel(){$$('#mMid [data-pc]').forEach(function(b){b.classList.toggle('sel',b.dataset.pc.split(':')[1]===EZ.sel);});$$('#mMid .ezs').forEach(function(b){b.classList.toggle('tg',!!EZ.sel);});}
function ezInput(i,k,v){
  if(i.type==='act'){var dn=+mvals[i.key]>0;return '<button class="btn '+(i.pri?'':'gh ')+'ezb'+(dn?' on':'')+(i.big?' big':'')+(i.dim&&i.dim(mvals)?' dm':'')+'" data-a="'+k+'"'+(i.dis&&i.dis(mvals)?' disabled':'')+'>'+gh(dn&&i.l2?i.l2:i.label)+'</button>';}
  if(i.type==='place'){var pv=ezPv(i);return '<div class="mi ezpl" data-pl="'+k+'"><div class="lb">'+gh(i.label)+'</div><div class="cards">'+i.cards.map(function(c){var u=!i.reuse&&pv.indexOf(c[0])>=0;return '<button class="ezc'+(EZ.sel===c[0]?' sel':'')+(u?' used':'')+'" data-pc="'+k+':'+gh(c[0])+'"'+(u?' disabled':'')+'>'+gh(c[1])+'</button>';}).join('')+'</div><div class="dim ezhint">카드를 누른 다음 칸을 눌러요</div><div class="slots">'+i.slots.map(function(s,x){var c=pv[x]!=='_'?i.cards.filter(function(y){return y[0]===pv[x];})[0]:null;return '<button class="ezs'+(c?' on':'')+'" data-ps="'+k+':'+x+'"><span>'+gh(s)+'</span>'+(c?'<b>'+gh(c[1])+'</b>':'')+'</button>';}).join('')+'</div></div>';}
  return '<div class="mi sl ezrg"><label for="mi_'+k+'">'+gh(i.label)+' <b id="ezo_'+k+'">'+gh(v!=null&&i.ticks?i.ticks[v-1]:'')+'</b></label><input type="range" id="mi_'+k+'" data-r="'+k+'" min="'+i.min+'" max="'+i.max+'" step="1" value="'+gh(v==null?i.min:v)+'"><div class="ezk">'+i.ticks.map(function(t,x){return '<span>'+(x+1)+'칸</span>';}).join('')+'</div></div>';}
function ezWire(lock){var q=mView();
  $$('#mMid [data-a]').forEach(function(b){if(lock||b.disabled){b.disabled=true;return;}b.onclick=function(){mAct(b.dataset.a);};});
  $$('#mMid [data-r]').forEach(function(e){if(lock){e.disabled=true;return;}e.oninput=function(){var k=e.dataset.r,inp=q.inputs.filter(function(x){return x.key===k;})[0],o=$('#ezo_'+k);mvals[k]=e.value;if(o&&inp.ticks)o.textContent=inp.ticks[e.value-1];mLive();ezUp();};});
  $$('#mMid [data-pc]').forEach(function(b){if(lock){b.disabled=true;return;}b.onclick=function(){var c=b.dataset.pc.split(':')[1];EZ.sel=EZ.sel===c?null:c;ezSel();};});
  $$('#mMid [data-ps]').forEach(function(b){if(lock){b.disabled=true;return;}b.onclick=function(){var a=b.dataset.ps.split(':'),k=a[0],x=+a[1],inp=q.inputs.filter(function(y){return y.key===k;})[0],pv=ezPv(inp);
    if(EZ.sel){var c=EZ.sel;pv=pv.map(function(z,j){return !inp.reuse&&z===c?'_':z;});pv[x]=c;EZ.sel=null;}else if(pv[x]!=='_')pv[x]='_';else return;
    mvals[k]=pv.join(',');sfx('start');mMid();};});
  ezSel();}

function mClear(){aeOff();labOff();ezClear();EZ.sel=null;
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  mr=null;mvals={};mph='edit';mshown=null;mBusy=false;
  ['mOv','mBrief','mChap','mEnd','mMenu','dlg'].forEach(function(id){$('#'+id).classList.remove('show');});dlgB=[];dropTa();
  ['#mDots','#mLeft','#mMid','#mRight','#mEndBox','#mBriefBox','#mChapBox','#mMenuBox'].forEach(function(s){$(s).innerHTML='';});$('#mNo').textContent='';$('#mScore').textContent='';
  clearTimeout(noteT);var nt=$('#note');nt.style.display='none';nt.textContent='';$$('.spk').forEach(function(e){e.parentNode.removeChild(e);});}
function mBegin(id,quiet){var p=MI.partById(id);if(!p)return null;if(st)resetUi();mClear();$('#start').classList.remove('show');mr=MI.newRun(p);if(p.lab||RTH[p.id])labStart();else mEnter();$('#mOv').classList.add('show');if(!quiet)mBrief();return mr;}
function mBrief(){var p=mr.part,n=p.quests.length;
  $('#mBriefBox').innerHTML='<div class="logo" style="font-size:26px">의뢰 브리핑</div><h2>'+gh(p.name)+'</h2><p>'+gh(p.brief)+'</p>'+(p.flow?'<div class="rule"><b>핵심 흐름</b> '+gh(p.flow)+'</div>':'')+(p.easyRules?'<div class="rule"><b>쉬운 버전 규칙</b><br>'+p.easyRules.map(gh).join('<br>')+'</div>':'')+
   (p.lab?'<div class="rule"><b>장소 5곳, 100점 만점이에요.</b> 점수는 장소마다 5점, 20점, 25점, 25점, 25점이에요. 틀린 답을 낼 때마다 그 장소의 점수가 5점씩 깎이고, 통과해야 다음 장소가 열려요. <b>60점 이상이면 프로젝트 성공</b>이에요.</div><div class="rule">장소를 통과하면 연구 포인트를 받고, 포인트가 모이면 다음 장소가 열려요. 화면 왼쪽 아래 조이스틱이나 방향키로 걷고, 장소 앞에서 열기 버튼이나 E 키로 미션을 열어요. 화면을 누르면 그곳까지 걸어가요.</div>':'<div class="rule"><b>미션 '+n+'개, 100점 만점이에요.</b> 통과한 미션 수로 계산해요. 미션은 '+(p.card?'문제 카드를 보고 한 줄 암산으로 풀어요. 틀려도 점수는 깎이지 않아요.':(p.easy?'보고, 누르고, 맞히는 순서로 풀어요. 틀려도 점수는 깎이지 않아요.':'개발, 품질 검증, 한 번 수정 순서로 풀어요.'))+' <b>60점 이상이면 승인</b>이에요.'+(p.events?' 마지막 미션에서는 이벤트가 하나 생겨요.':'')+'</div>'+(ROOM?'<div class="rule">맵 '+mr.part.chapters.length+'개를 차례로 걸어 다녀요. 맵마다 미션 장소가 2곳씩 있어요. 화면 왼쪽 아래 조이스틱이나 방향키로 걷고, 장소 앞에서 열기 버튼이나 E 키로 미션을 열어요. 화면을 누르면 그곳까지 걸어가요. 미션은 순서대로 하나씩 열려요. 맵의 장소를 모두 끝내면 오른쪽 문이 열려서 다음 맵으로 갈 수 있어요.</div>':''))+
   '<div class="bt"><button class="btn gh" id="mBriefBack">처음 화면으로</button><button class="btn" id="mBriefGo">시작하기</button></div>';
  $('#mBrief').classList.add('show');$('#mBriefBack').onclick=mHome;$('#mBriefGo').onclick=function(){sfx('done');$('#mBrief').classList.remove('show');};$('#mBriefGo').focus();}
function mHome(){mClear();$('#start').classList.add('show');syncStart();}
function mAgain(){var id=mr.part.id;mBegin(id,true);}
function mEnter(){if(ROOM)ROOM.ent=mr.idx;ezClear();EZ.sel=null;mvals={};mph='edit';mshown=null;mBusy=false;mPaint();['#mLeft','#mMid','#mRight'].forEach(function(s){$(s).scrollTop=0;});}
function mPaint(){mTop();mLeft();mMid();mRight();}
function mTop(){var n=mr.part.quests.length,d='',i;
  $('#mNo').textContent='미션 '+(mr.idx+1)+'/'+n;
  for(i=0;i<n;i++){var p=mr.pts[i],c=(i<mr.idx||(i===mr.idx&&mr.settled))&&p!==undefined?(p>0?'p':'f'):(i===mr.idx?'c':'');d+='<i class="'+c+'"></i>';}
  $('#mDots').innerHTML=d;$('#mScore').textContent='지금 점수 '+MI.scoreOf(mr)+'점';}
function mLeft(){if(mr.part.card){mLeftCard(mView());return;}var q=mView(),ch=MI.chapterAt(mr.part,mr.idx);
  $('#mLeft').innerHTML=(ch?'<div class="kick">챕터 '+ch.n+'. '+gh(ch.name)+'</div>':'')+
   (mr.ev?'<div class="evb"><b>이벤트: '+gh(mr.ev.ko)+'</b><br>'+gh(mr.ev.line)+'</div>':'')+
   (q.hint?'<div class="hc"><b>힌트 카드</b><p>'+gh(q.hint)+'</p></div>':'')+'<h2>'+gh(q.title)+'</h2><div class="goal">'+gh(q.goal)+'</div>'+
   '<h4>'+(mr.part.easy?'플레이 순서':'요구 조건')+'</h4><ul>'+q.req.map(function(r){return '<li>'+gh(r)+'</li>';}).join('')+'</ul>'+
   (q.facts?'<h4>계산에 쓰는 값</h4><div class="facts">'+q.facts.map(gh).join('<br>')+'</div>':'')+
   (mr.items.length?'<h4>보유 아이템</h4><div>'+mr.items.map(function(x){return '<span class="mon">'+gh(x)+'</span>';}).join('')+'</div>':'')+
   (q.system?'<h4>이 미션에 쓰는 시스템</h4><div class="sys"><div class="sn">'+gh(q.system.name)+'</div>'+q.system.evos.map(function(e){return '<div class="ev"><b>'+gh(e.name)+'</b>'+e.mons.map(function(m){return '<span class="mon">'+gh(m)+'</span>';}).join('')+'</div>';}).join('')+(q.system.links?q.system.links.map(function(l){return '<div class="ev dim">'+gh(l)+'</div>';}).join(''):'')+'</div>':'');}
function ezUp(){if(!mr||!mr.part.easy||mph!=='edit')return;var q=mView(),nd=q.need?q.need(mvals):null,r=$('#mMid .rem'),mk=$('#mMk');
  if(nd){if(!r&&mk){r=document.createElement('div');r.className='rem';mk.parentNode.insertBefore(r,mk);}if(r)r.textContent='남은 단계: '+nd.m;}else if(r)r.parentNode.removeChild(r);ezHl();ezFit();}
function gFit(){var m=$('#mMid');if(!m||!mr||mr.part.easy)return;m.classList.remove('g1','g2');if(m.scrollHeight<=m.clientHeight+1)return;m.classList.add('g1');if(m.scrollHeight<=m.clientHeight+1)return;m.classList.add('g2');} // 그림을 크게 그리고, 넘치면 한 단계씩 줄여요
function ezFit(){var m=$('#mMid');if(!m||!mr||!mr.part.easy)return;m.classList.remove('tight','tight2','tight2s','tight3');if(m.scrollHeight<=m.clientHeight+1)return;m.classList.add('tight');if(m.scrollHeight<=m.clientHeight+1)return;m.classList.add('tight2');if(m.scrollHeight<=m.clientHeight+1)return;m.classList.add('tight2s');if(m.scrollHeight<=m.clientHeight+1)return;m.classList.add('tight3');} // 한 화면에 안 들어가면 그림과 간격을 줄이고, 그래도 넘치면 질문을 두 칸으로 나눠요
function ezHl(){if(!mr.part.easy||mph!=='edit')return;var q=mView(),nd=q.need?q.need(mvals):null,k=q.hl?q.hl(mvals):(nd?nd.k:null),mk=$('#mMk'),e;
  $$('#mMid .nx').forEach(function(x){x.classList.remove('nx');});
  if(mk)mk.classList.toggle('dm',!!nd);
  if(!k){if(mk&&!nd)mk.classList.add('nx');return;}
  e=$('#mMid [data-a="'+k+'"]');if(e){e.classList.add('nx');return;}
  e=$('#mMid [data-pl="'+k+'"]')||$('#mMid [data-r="'+k+'"]')||$('#mMid [data-k="'+k+'"]');if(e){e=e.closest('.mi')||e;e.classList.add('nx');}}
function mLeftCard(q){var ch=MI.chapterAt(mr.part,mr.idx),bx=function(t,a){return '<div class="cbox"><b>'+t+'</b>'+a.map(function(f){return '<p>'+gh(f)+'</p>';}).join('')+'</div>';};
  $('#mLeft').innerHTML=(ch?'<div class="kick">챕터 '+ch.n+'. '+gh(ch.name)+'</div>':'')+'<h2>'+gh(q.title)+'</h2>'+bx('목표',[q.goal])+bx('주어진 값과 공식',q.facts)+bx('풀이 순서',q.req.map(function(r,i){return (i+1)+'. '+r;}));}
function mGraph(g,ov){
  var W=420,H=215,x0=54,x1=404,y0=26,y1=160,X=function(t){return x0+t/g.xmax*(x1-x0);},Y=function(v){return y1-v/g.ymax*(y1-y0);},o='',i,v;
  for(v=0;v<=g.ymax+1e-9;v+=g.ystep)o+='<line x1="'+x0+'" x2="'+x1+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#2b3d55"/><text x="'+(x0-6)+'" y="'+(Y(v)+4)+'" font-size="11" fill="#8da2ba" text-anchor="end">'+(Math.round(v*100)/100)+'</text>';
  for(i=0;i<=g.xmax+1e-9;i+=g.xstep)o+='<text x="'+X(i)+'" y="'+(y1+16)+'" font-size="11" fill="#8da2ba" text-anchor="middle">'+i+'</text>';
  o+='<text x="4" y="12" font-size="12" fill="#9fb4cf">'+gh(g.yl)+'</text><text x="'+x1+'" y="'+(y1+34)+'" font-size="12" fill="#9fb4cf" text-anchor="end">'+gh(g.xl)+'</text>';
  g.series.forEach(function(s){o+='<path d="'+s.pts.map(function(p,k){return (k?'L':'M')+X(p[0])+' '+Y(p[1]);}).join('')+'" fill="none" stroke="'+s.color+'" stroke-width="3"/>';
    s.pts.forEach(function(p,pi){o+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="4.5" fill="'+s.color+'"/>'+(g.lab&&!(s.nolab&&s.nolab.indexOf(pi)>=0)?'<text x="'+X(p[0])+'" y="'+(Y(p[1])+(s.lo==null?-9:s.lo))+'" font-size="12" fill="#eef4fb" text-anchor="middle">'+p[1]+'</text>':'');});});
  (g.marks||[]).forEach(function(m){o+='<line x1="'+X(m.x)+'" x2="'+X(m.x)+'" y1="'+y0+'" y2="'+y1+'" stroke="#eef4fb" stroke-width="2" stroke-dasharray="5 4"/><text x="'+X(m.x)+'" y="'+(y0-6)+'" font-size="11" fill="#eef4fb" text-anchor="middle">'+gh(m.label)+'</text>';});
  return '<div class="gp"><svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+gh(g.yl)+' 그래프">'+o+(ov||'')+'</svg><div class="lgd">'+g.series.map(function(s){return '<span><i style="background:'+s.color+'"></i>'+gh(s.name)+'</span>';}).join('')+'</div></div>';}
// ---------- 미션 그림 (코드로 그린 SVG). 미션 글에 이미 나온 장치와 낱말만 쓰고, 입력값에 따라 CSS 전환으로 움직여요. 값 계산은 엔진의 MISSION.live 가 해요 ----------
// ART[파트.번호] = { s: 그림 SVG 안쪽, vb: 그림 높이, g: 그래프 위에 덧그리는 것, ro: 한 줄 읽을거리 유무, u: 입력이 바뀔 때 부르는 함수(m, ev) }
var ART=(function(){
var B='#34496a',D='#8da2ba',W='#eef4fb',G='#3fe08a',R='#e0242b',L='#3da5ff',A='#ffb454',S='#0a1220',P='#182740',
  cl=function(v,a,b){return Math.max(a,Math.min(b,v));},
  O=function(id,p,v){var e=document.getElementById('a_'+id);if(e)e.style[p]=v;},
  X=function(id,s){var e=document.getElementById('a_'+id);if(e)e.textContent=s;},
  sc=function(id,f){O(id,'transform','scaleY('+cl(f,0,1)+')');},
  rot=function(id,d){O(id,'transform','rotate('+d+'deg)');},
  tx=function(x,y,s,c,a,f,id){return '<text '+(id?'id="a_'+id+'" ':'')+'x="'+x+'" y="'+y+'" font-size="'+(f||11)+'" fill="'+(c||D)+'" text-anchor="'+(a||'middle')+'">'+gh(s)+'</text>';},
  ln=function(x1,y1,x2,y2,c,w,id,x){return '<line '+(id?'id="a_'+id+'" class="tr" ':'')+'x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+(w||3)+'" stroke-linecap="round"'+(x||'')+'/>';},
  bar=function(id,x,y,w,h,c,rx,op){return '<rect id="a_'+id+'" class="tr" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||0)+'" fill="'+c+'"'+(op?' fill-opacity="'+op+'"':'')+' style="transform-origin:0 '+(y+h)+'px;transform:scaleY(0)"/>';},
  beaker=function(cx,top,bot,w,lq,id,c){var l=cx-w/2,r=cx+w/2,d='M'+l+' '+top+' V'+(bot-10)+' Q'+l+' '+bot+' '+(l+10)+' '+bot+' H'+(r-10)+' Q'+r+' '+bot+' '+r+' '+(bot-10)+' V'+top;
    return '<path id="a_'+id+'" class="tr" d="M'+l+' '+lq+' H'+r+' V'+(bot-10)+' Q'+r+' '+bot+' '+(r-10)+' '+bot+' H'+(l+10)+' Q'+l+' '+bot+' '+l+' '+(bot-10)+' Z" fill="'+(c||L)+'" fill-opacity=".3"/><path d="'+d+'" fill="none" stroke="'+B+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';},
  thermo=function(id,x,top,bot){return '<rect x="'+(x-7)+'" y="'+top+'" width="14" height="'+(bot-top)+'" rx="7" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+bar(id,x-3,top+4,6,bot-top-8,R,3)+'<circle cx="'+x+'" cy="'+(bot+6)+'" r="9" fill="'+R+'"/>';},
  eqc=function(l,r,d){O(l,'fill',d==='rev'?G:(d==='same'?A:(d==='fwd'?D:W)));O(r,'fill',d==='fwd'?G:(d==='same'?A:(d==='rev'?D:W)));},
  NT={w:'물',d:'묽은 설탕물',c:'진한 설탕물',a:'아세톤',e:'에탄올',h:'물'},
  T={};

// 파트 2 그림은 글에 이미 나온 장치만 그리고, 입력한 값을 그대로 따라 움직여요. 정답이나 통과 여부, 점수는 그리지 않아요
var AT=function(id,k,v){var e=document.getElementById('a_'+id);if(e)e.setAttribute(k,v);},P2=MI.p2,
  gauss=function(mu,x0,x1){var d='',x;for(x=x0;x<=x1;x+=4)d+=(x===x0?'M':'L')+x+' '+(108-78*Math.exp(-Math.pow(x-mu,2)/1800)).toFixed(1);return d;};
T['p2.1']={g:'<rect id="a_ivb" class="tr" x="54" y="26" width="0" height="134" fill="'+A+'" fill-opacity=".16" style="opacity:0"/><g id="a_est" class="tr" style="opacity:0">'+ln(141.5,93,229,160,A,3,null,' stroke-dasharray="7 5"')+'<circle cx="229" cy="160" r="5" fill="none" stroke="'+A+'" stroke-width="2.5"/>'+tx(236,148,'어림한 20분 농도 0 M',A,'start',12)+'</g>',
  u:function(m,ev,ph){O('est','opacity',ph==='edit'||ph==='fail1'?0:1);var s=String(m.iv||'').split(':'),a=+s[0],b=+s[1],on=m.iv&&b>a;O('ivb','opacity',on?1:0);if(on){AT('ivb','x',54+a/40*350);AT('ivb','width',(b-a)/40*350);}}};

T['p2.2']={ro:1,vb:128,s:'<path d="M16 92 A46 46 0 0 1 108 92" fill="none" stroke="'+B+'" stroke-width="3" stroke-linecap="round"/>'+tx(14,110,'20℃')+tx(110,110,'60℃')+tx(62,126,'온도 다이얼',W)
  +ln(62,92,62,56,A,4,'nd',' style="transform-origin:62px 92px"')+'<circle cx="62" cy="92" r="5" fill="'+W+'"/>'
  +'<path d="M132 28 V104 Q132 112 140 112 H160 Q168 112 168 104 V28" fill="none" stroke="'+B+'" stroke-width="3" stroke-linecap="round"/>'+bar('rm',134,30,32,80,L,0,.45)+tx(150,20,'10분 뒤',D)+tx(150,126,'남은 농도',W)
  +'<line x1="196" y1="108" x2="426" y2="108" stroke="'+B+'" stroke-width="3"/><path id="a_tl" d="" fill="'+A+'" fill-opacity=".55"/><path id="a_hp" class="tr" d="" fill="none" stroke="'+L+'" stroke-width="3" stroke-linejoin="round"/>'
  +ln(350,22,350,108,R,2.5,null,' stroke-dasharray="5 4"')+tx(350,16,'활성화 에너지',R,'middle',11)+tx(196,124,'입자의 에너지',D,'start',11)+tx(426,124,'',A,'end',11,'hc'),
  u:function(m){var T=m.T==null?20:m.T,f=P2.hot(T)/100,z=[1.751,1.405,.994,.468,-.358][Math.round((T-20)/10)],mu=350-30*z,i,tl='M350 108';
    for(i=350;i<=426;i+=4)tl+=' L'+i+' '+(108-78*Math.exp(-Math.pow(i-mu,2)/1800)).toFixed(1);
    AT('hp','d',gauss(mu,196,426));AT('tl','d',tl+' L426 108 Z');O('hp','opacity',m.T==null?.4:1);O('nd','opacity',m.T==null?.4:1);rot('nd',(T-40)/20*90);sc('rm',m.T==null?1:P2.remain(T));X('hc',m.T==null?'':'넘는 입자 '+Math.round(f*100)+' / 100');}};

T['p2.3']={vb:140,s:[['(가) 산소 발생기 의뢰',44,'a'],['(나) 약국 소독약 의뢰',106,'b']].map(function(r){return tx(8,r[1]-22,r[0],W,'start',11.5)+'<rect x="60" y="'+(r[1]-12)+'" width="100" height="24" rx="12" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(54,r[1]+4,'정촉매',D,'end',10)+tx(166,r[1]+4,'부촉매',D,'start',10)
    +'<circle id="a_k'+r[2]+'" class="tr" cx="110" cy="'+r[1]+'" r="11" fill="'+D+'"/>'+tx(8,r[1]+30,'',A,'start',10.5,'r'+r[2]);}).join('')
  +'<path id="a_h0" class="tr" d="M250 96 H274 C300 96 298 70 320 70 C342 70 340 112 366 112 H392" fill="none" stroke="'+L+'" stroke-width="3"/>'
  +'<path id="a_h1" class="tr" d="M250 96 H274 C300 96 300 28 322 28 C344 28 340 112 366 112 H392" fill="none" stroke="'+D+'" stroke-width="3"/>'
  +'<path id="a_h2" class="tr" d="M250 96 H266 C290 96 300 6 322 6 C344 6 342 112 366 112 H392" fill="none" stroke="'+A+'" stroke-width="3"/>'
  +ln(406,96,406,112,W,2)+tx(412,108,'ΔH',W,'start',10)+tx(250,88,'반응물',D,'start',10)+tx(392,128,'생성물',D,'end',10)+tx(322,136,'에너지 경로',D,'middle',10)
  +tx(334,66,'정촉매',L,'start',9.5)+tx(334,24,'없음',D,'start',9.5)+tx(334,10,'부촉매',A,'start',9.5),
  u:function(m,ev,ph,sm){var sel=[m.a,m.b].filter(Boolean),on=ph!=='edit'||!!(sm&&sm.a===m.a&&sm.b===m.b);
    ['pos','none','neg'].forEach(function(k,i){O('h'+i,'opacity',!sel.length||sel.indexOf(k)>=0?1:.3);});
    ['a','b'].forEach(function(k){var v=m[k],g=v&&on?P2.p3Info(v):null;O('k'+k,'transform','translateX('+(v==='pos'?-38:(v==='neg'?38:0))+'px)');O('k'+k,'fill',v==='pos'?L:(v==='neg'?A:D));
      X('r'+k,g?'산소 거품 '+g.gas+'배, 1년 뒤 '+Math.round(g.left*100)/100+' M':'');});}};

T['p2.4']={vb:128,s:'<path d="M30 24 V104 Q30 112 38 112 H62 Q70 112 70 104 V24" fill="none" stroke="'+B+'" stroke-width="3" stroke-linecap="round"/>'+bar('bt',32,26,36,84,L,0,.5)+tx(50,16,'소독약',D)+tx(50,126,'',W,'middle',11,'tc')+tx(84,50,'',A,'start',11,'ta')
  +'<g id="a_cv" class="tr" style="opacity:0"><line x1="130" y1="108" x2="420" y2="108" stroke="'+B+'" stroke-width="3"/><line x1="130" y1="22" x2="130" y2="108" stroke="'+B+'" stroke-width="3"/><line x1="130" y1="86.5" x2="420" y2="86.5" stroke="'+D+'" stroke-width="1.5" stroke-dasharray="4 4"/>'
  +tx(124,30,'1.2 M',D,'end',10)+tx(124,90,'0.30 M',D,'end',10)+tx(130,124,'0',D,'start',10)+tx(420,124,'36개월',D,'end',10)+'<path id="a_cp" d="" fill="none" stroke="'+L+'" stroke-width="3"/>'+ln(130,20,130,108,A,2.5,'mk4',' stroke-dasharray="5 4"')+tx(130,14,'',A,'middle',11,'sh')+'</g>',
  u:function(m,ev,ph){var c=m.c,a=m.a,heat=!!ev,hl=(a==='neg'?12:6)/(heat?2:1),d='',t,y,sh;
    sc('bt',c==null?0:c/1.2);X('tc',c==null?'':c+' M');X('ta',a==='neg'?'부촉매 넣음':(a==='none'?'첨가제 없음':''));
    O('cv','opacity',ph==='edit'||ph==='fail1'||c==null||!a?0:1);if(c==null||!a)return;
    for(t=0;t<=36;t++){y=108-c*Math.pow(.5,t/hl)/1.2*86;d+=(t?'L':'M')+(130+t/36*290).toFixed(1)+' '+y.toFixed(1);}
    AT('cp','d',d);sh=Math.min(36,P2.shelf(c,a,heat));AT('mk4','x1',130+sh/36*290);AT('mk4','x2',130+sh/36*290);AT('sh','x',130+sh/36*290);X('sh',Math.round(sh*10)/10+'개월');}};

T['p2.5']={ro:1,vb:34,g:ln(54,26,54,160,G,3,'mk',' stroke-dasharray="5 4" style="opacity:0"'),
  s:tx(190,24,'N₂ + 3H₂',W,'end',18,'el')+tx(217,24,'⇌',W,'middle',18)+tx(244,24,'2NH₃',W,'start',18,'er'),
  u:function(m,ev,ph,sm){var xm=sm&&sm.n2?16:10;O('mk','opacity',m.t==null?0:1);if(m.t!=null)O('mk','transform','translateX('+(m.t/xm*350)+'px)');O('mk','stroke',m.dec?'#3fe08a':'#8da2ba');eqc('el','er',m.d);}};

T['p2.6']={vb:134,s:'<rect x="36" y="14" width="76" height="106" rx="8" fill="none" stroke="'+B+'" stroke-width="3"/>'+bar('gs',39,18,70,99,L,0,.25)
  +'<g id="a_ps" class="tr"><rect x="40" y="18" width="68" height="10" rx="3" fill="'+D+'"/>'+ln(74,2,74,18,D,5)+'</g>'+tx(74,131,'',W,'middle',11,'pg')
  +ln(112,66,150,66,B,3)+'<rect id="a_cb" class="tr" x="150" y="34" width="84" height="62" rx="8" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(192,70,'',W,'middle',13,'cs')+tx(192,112,'냉각 분리기',W,'middle',12)
  +tx(340,34,'암모니아 합성',D,'middle',10.5)+tx(340,54,'N₂ + 3H₂ ⇌ 2NH₃',W,'middle',13)+tx(340,86,'분자 수가 같은 반응',D,'middle',10.5)
  +tx(318,106,'H₂ + I₂',W,'end',14,'e2l')+tx(336,106,'⇌',W,'middle',14)+tx(354,106,'2HI',W,'start',14,'e2r'),
  u:function(m){var f=m.p==null?0:(m.p-50)/250;sc('gs',m.p==null?1:(99-60*f)/99);O('ps','transform','translateY('+(60*f)+'px)');X('pg',m.p==null?'':m.p+'기압');
    O('cb','fill',m.s==='on'?'#1e4f7a':P);X('cs',m.s==='on'?'켬':(m.s==='off'?'끔':''));eqc('e2l','e2r',m.h);}};

T['p2.7']={ro:1,vb:140,s:'<line x1="40" y1="104" x2="420" y2="104" stroke="'+B+'" stroke-width="3"/><line x1="40" y1="10" x2="40" y2="104" stroke="'+B+'" stroke-width="3"/>'
  +[0,1,2,3,4].map(function(i){return tx(40+i*95,118,['0.1','1','10','100','1000'][i],D,'middle',10.5);}).join('')+tx(420,134,'도달 시간 (시간, 로그 눈금)',D,'end',10.5)
  +tx(34,108,'0%',D,'end',10)+tx(34,63,'40%',D,'end',10)+tx(34,18,'80%',D,'end',10)+tx(44,12,'NH₃ 비율',D,'start',10.5)
  +'<g id="a_cv" class="tr" style="opacity:0"><line id="a_hz" x1="40" y1="60" x2="420" y2="60" stroke="'+D+'" stroke-width="1.5" stroke-dasharray="4 4"/><path id="a_cp" d="" fill="none" stroke="'+L+'" stroke-width="3"/><line id="a_vt" x1="200" y1="10" x2="200" y2="104" stroke="'+A+'" stroke-width="2" stroke-dasharray="5 4"/></g>',
  u:function(m){var T=m.T,c=m.c,R,tt,i,lt,d='',x;O('cv','opacity',T==null?0:1);if(T==null)return;R=P2.ratio(T);AT('hz','y1',104-R*112.5);AT('hz','y2',104-R*112.5);
    O('cp','opacity',c?1:0);O('vt','opacity',c?1:0);if(!c)return;tt=P2.time(T,c);
    for(i=0;i<=80;i++){lt=-1+i*.05;d+=(i?'L':'M')+(40+(lt+1)/4*380).toFixed(1)+' '+(104-R*(1-Math.exp(-3*Math.pow(10,lt)/tt))*112.5).toFixed(1);}
    AT('cp','d',d);x=40+(Math.log(tt)/Math.LN10+1)/4*380;AT('vt','x1',x);AT('vt','x2',x);}};

T['p2.8']={vb:100,s:'<path d="M17 62 A28 28 0 0 1 73 62" fill="none" stroke="'+B+'" stroke-width="3" stroke-linecap="round"/>'+ln(45,62,45,40,A,4,'gn',' style="transform-origin:45px 62px"')+'<circle cx="45" cy="62" r="5" fill="'+W+'"/>'+tx(45,86,'압력',W,'middle',11)
  +thermo('mc',130,10,60)+tx(130,90,'온도',W,'middle',11)
  +'<circle id="a_cat" class="tr" cx="215" cy="42" r="20" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(215,86,'철 촉매',W,'middle',11)
  +'<rect id="a_sep" class="tr" x="270" y="22" width="60" height="40" rx="8" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(300,86,'냉각 분리',W,'middle',11)
  +bar('fn',356,10,16,60,L,2,.9)+bar('fh',380,10,16,60,A,2,.9)+tx(364,82,'N₂',D,'middle',10)+tx(388,82,'H₂',D,'middle',10)+tx(376,96,'원료',W,'middle',11),
  u:function(m){var i=P2.PS.indexOf(m.p),h=m.f?Number(m.f.split(':')[1]):0;rot('gn',i<0?-70:(i-2.5)/2.5*65);O('gn','opacity',i<0?.4:1);sc('mc',m.T==null?0:(P2.TS.indexOf(m.T)+1)/9);O('cat','fill',m.c==='yes'?A:P);O('sep','fill',m.s==='on'?'#1e4f7a':P);sc('fn',m.f?.25:0);sc('fh',h/4);}};

// 파트 4 그림은 글에 이미 나온 장치만 그리고, 입력한 값을 그대로 따라 움직여요. 정답이나 통과 여부는 그리지 않아요
var KC={c1:[.6,300],c2:[.2,320],c3:[.6,320],c4:[.6,340],c5:[.2,340]},ng=function(x){return typeof x!=='number'||isNaN(x);};
T['p4.1']={s:'<rect x="30" y="30" width="110" height="90" rx="14" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(85,70,'CO 저장 탱크',W,'middle',13)+tx(85,92,'2.0 mol, 24.6 L',D,'middle',12)+tx(85,108,'27℃',D,'middle',12)
  +ln(140,75,180,75,B,4)+'<path d="M200 120 A60 60 0 0 1 320 120" fill="none" stroke="'+B+'" stroke-width="3" stroke-linecap="round"/>'+tx(196,138,'0',D)+tx(324,138,'4 atm',D)
  +ln(260,120,260,70,A,4,'nd',' style="transform-origin:260px 120px;opacity:.4"')+'<circle cx="260" cy="120" r="5" fill="'+W+'"/>'
  +[['low','낮음'],['ok','범위 안'],['high','높음']].map(function(r,i){return '<circle id="a_l'+r[0]+'" class="tr" cx="356" cy="'+(34+i*34)+'" r="9" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(372,38+i*34,r[1],D,'start',12);}).join(''),
  u:function(m){O('nd','opacity',ng(m.p)?.4:1);rot('nd',ng(m.p)?-90:cl(m.p/4,0,1)*180-90);['low','ok','high'].forEach(function(k){O('l'+k,'fill',m.s===k?A:P);});}};

T['p4.2']={s:[['CO',60],['N₂',142]].map(function(r){return '<rect x="'+(r[1]-24)+'" y="20" width="48" height="56" rx="10" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(r[1],54,r[0],W,'middle',14);}).join('')+ln(60,80,60,96,B,3)+ln(142,80,142,96,B,3)
  +'<rect x="16" y="96" width="170" height="44" rx="12" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(101,123,'혼합 탱크',D,'middle',12)
  +'<line x1="236" x2="420" y1="124" y2="124" stroke="'+B+'" stroke-width="3"/>'+[['xb','내 몰분율',260],['pa','내 CO 분압',320],['pb','내 N₂ 분압',380]].map(function(r){return bar(r[0],r[2]-18,24,36,100,r[0]==='xb'?G:L,4,.85)+tx(r[2],140,r[1],D,'middle',10);}).join(''),
  u:function(m){sc('xb',ng(m.x)?0:m.x);sc('pa',ng(m.a)?0:m.a/3);sc('pb',ng(m.b)?0:m.b/3);}};

T['p4.3']={s:tx(217,22,'2CO(g) + O₂(g) → 2CO₂(g)',W,'middle',16)+'<line x1="40" x2="400" y1="130" y2="130" stroke="'+B+'" stroke-width="3"/>'+[['a','(가) O₂',70],['b','(나) CO₂',160],['c','(다) CO',250],['d','(라) 공급 밸브',345]].map(function(r){return bar(r[0],r[2]-22,40,44,90,r[0]==='b'?G:(r[0]==='a'?L:(r[0]==='d'?B:A)),4,.85)+tx(r[2],146,r[1],D,'middle',11);}).join(''),
  u:function(m){sc('a',ng(m.a)?0:m.a/4);sc('b',ng(m.b)?0:m.b/4);sc('c',ng(m.c)?0:m.c/4);sc('d',ng(m.d)?0:m.d/4);}};

T['p4.4']={s:[['C + O₂',22],['CO + 1/2 O₂',50],['CO₂',122]].map(function(r,i){return '<line x1="30" x2="'+(i===1?200:170)+'" y1="'+r[1]+'" y2="'+r[1]+'" stroke="'+B+'" stroke-width="3"/>'+tx(i===1?210:180,r[1]+4,r[0],W,'start',13);}).join('')
  +ln(60,22,60,50,D,3)+tx(54,40,'-111 kJ',D,'end',11)+ln(100,50,100,122,D,3,'p2',' style="opacity:.5"')+tx(94,90,'?',A,'end',13,'qv')+ln(140,22,140,122,D,3,'p1',' style="opacity:.5"')+tx(134,70,'-394 kJ',D,'end',11)
  +tx(350,50,'경로 가',L,'start',12)+tx(350,70,'C에서 CO₂로 곧바로',D,'start',11)+tx(350,100,'경로 나',A,'start',12)+tx(350,120,'C에서 CO를 거쳐',D,'start',11),
  u:function(m){X('qv',ng(m.b)?'?':'-'+m.b+' kJ');O('p1','opacity',m.d==='dir'?1:.5);O('p2','opacity',m.d==='via'?1:.5);}};

T['p4.5']={vb:164,s:'<path d="M14 110 H40 C70 110 80 20 120 20 C160 20 175 150 205 150 H225" fill="none" stroke="'+D+'" stroke-width="3" stroke-linecap="round"/>'
  +'<path id="a_lo" class="tr" d="M14 110 H40 C70 110 84 56 120 56 C156 56 175 150 205 150 H225" fill="none" stroke="'+A+'" stroke-width="3" stroke-linecap="round"/>'+tx(120,14,'활성화 에너지 200 kJ',D,'middle',11)+tx(120,50,'120 kJ',A,'middle',11)
  +tx(225,162,'반응 경로',D,'end',11)
  +bar('dh',240,40,34,80,G,4,.8)+tx(257,138,'반응 엔탈피',D,'middle',10)+bar('ec',300,40,34,80,L,4,.8)+tx(317,138,'유효 충돌',D,'middle',10)+tx(380,70,'촉매',A,'middle',12),
  u:function(m){O('lo','opacity',m.a==='same'?.25:1);sc('dh',{less:.5,same:.8,more:1}[m.c]||0);sc('ec',{up:1,same:.6,down:.3}[m.d]||0);}};

T['p4.6']={s:[1,2,2].map(function(r,i){var cx=[40,100,160][i],h=r*30;return '<rect x="'+(cx-18)+'" y="'+(110-h)+'" width="36" height="'+h+'" rx="3" fill="'+L+'"/>'+tx(cx,104-h,String(r),W)+tx(cx,128,'실험 '+(i+1),D,'middle',10);}).join('')+ln(14,110,186,110,B,3)
  +[['CO의 차수 m',20,'m'],['O₂의 차수 n',84,'n']].map(function(r){var o=tx(215,r[1],r[0],W,'start',12),i;for(i=0;i<5;i++)o+='<circle id="a_'+r[2]+i+'" class="tr" cx="'+(225+i*34)+'" cy="'+(r[1]+22)+'" r="10" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(225+i*34,r[1]+48,String(i),D,'middle',10);return o;}).join(''),
  u:function(m){['m','n'].forEach(function(k){var i;for(i=0;i<5;i++)O(k+i,'fill',!ng(m[k])&&Math.abs(m[k]-i)<1e-9?G:P);});}};

T['p4.7']={s:'<rect x="30" y="20" width="90" height="100" rx="12" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+bar('cf',33,23,84,94,L,8,.55)+tx(75,138,'CO 농도',D,'middle',11)
  +thermo('tm',190,20,112)+'<line x1="170" x2="212" y1="52" y2="52" stroke="'+R+'" stroke-width="2" stroke-dasharray="4 3"/>'+tx(220,56,'안전 330 K',R,'start',11)+tx(190,138,'온도',D,'middle',11)
  +[['xa','내 농도 배',330],['xb','내 온도 배',390]].map(function(r){return bar(r[0],r[2]-16,24,32,100,r[0]==='xa'?G:A,4,.85)+tx(r[2],140,r[1],D,'middle',10);}).join(''),
  u:function(m){var k=KC[m.k];sc('cf',k?k[0]/.6:0);sc('tm',k?cl((k[1]-290)/60,0,1):0);sc('xa',ng(m.a)?0:m.a/4);sc('xb',ng(m.b)?0:m.b/4);}};

T['p4.8']={s:'<rect x="40" y="20" width="110" height="100" rx="14" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+bar('rc',44,24,102,92,A,10,.45)+bar('fd',44,24,102,92,G,10,.35)+tx(95,138,'반응기',D,'middle',15)
  +thermo('tm',220,20,112)+'<line x1="200" x2="242" y1="52" y2="52" stroke="'+R+'" stroke-width="2" stroke-dasharray="4 3"/>'+tx(250,56,'안전 330 K',R,'start',14)+tx(220,138,'온도',D,'middle',15)
  +tx(350,50,'촉매 가',L,'start',16)+'<circle id="a_cg" class="tr" cx="332" cy="46" r="7" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(350,84,'촉매 나',A,'start',16)+'<circle id="a_cn" class="tr" cx="332" cy="80" r="7" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>',
  u:function(m){O('rc','fill',m.c==='a'?L:A);sc('rc',m.c?1:0);sc('fd',ng(m.x)?0:m.x);sc('tm',ng(m.t)?0:cl((m.t-290)/60,0,1));O('cg','fill',m.c==='a'?L:P);O('cn','fill',m.c==='b'?A:P);}};
// 파트 2 쉬운 버전 그림(p2e.1에서 p2e.8). 입력과 버튼으로 바뀐 값(mvals)을 그대로 따라 움직여요. 움직임은 CSS 전환과 짧은 시간 틀로만 하고, 통과 여부는 그리지 않아요
var EZs=function(cx,cy,r){var d='',i,a,q;for(i=0;i<10;i++){a=-Math.PI/2+i*Math.PI/5;q=i%2?r*.45:r;d+=(i?'L':'M')+(cx+q*Math.cos(a)).toFixed(1)+' '+(cy+q*Math.sin(a)).toFixed(1);}return d+'Z';},
  ezv=function(p,n,x,yb,w,h,g){var o='',i;for(i=0;i<n;i++)o+='<rect id="a_'+p+i+'" class="tr" x="'+x+'" y="'+(yb-(i+1)*h-i*g)+'" width="'+w+'" height="'+h+'" rx="2" fill="'+P+'" stroke="'+B+'" stroke-width="1.5"/>';return o;},
  ezh=function(p,n,x,y,w,h,g){var o='',i;for(i=0;i<n;i++)o+='<rect id="a_'+p+i+'" class="tr" x="'+(x+i*(w+g))+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+P+'" stroke="'+B+'" stroke-width="1.5"/>';return o;},
  ezf=function(p,n,k,col,step){var i;for(i=0;i<n;i++){O(p+i,'transitionDelay',(step?i*step:0)+'s');O(p+i,'fill',i<k?col:P);}},
  ezBall=function(id,x,y,c,r){return '<circle id="a_'+id+'" class="tr" cx="'+x+'" cy="'+y+'" r="'+(r||6)+'" fill="'+c+'"/>';},
  ezRe=function(id,cls){var e=document.getElementById('a_'+id);if(!e)return;e.classList.remove(cls);void e.getBoundingClientRect();e.classList.add(cls);},
  EZB=MI.p2e,
  ezp=function(id,k,v){var e=document.getElementById('a_'+id);if(e)e.style.setProperty(k,v);};
// 1. 거품 경주
T['p2e.1']={vb:176,s:[0,1,2].map(function(b){var k='abc'[b],x=12+b*142;return '<rect x="'+(x+22)+'" y="44" width="20" height="20" fill="'+P+'" stroke="'+B+'" stroke-width="3"/><rect x="'+(x+4)+'" y="62" width="56" height="70" rx="10" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'
    +bar('lq'+k,x+7,65,50,64,L,6,.5)+[0,1,2].map(function(j){return '<circle id="a_bb'+k+j+'" class="ezbub" cx="'+(x+18+j*13)+'" cy="'+(122-j*3)+'" r="3.5" fill="'+W+'" style="display:none"/>';}).join('')
    +ezv('g'+k,10,x+72,132,16,6,1.2)+'<g id="a_hg'+k+'" class="tr" style="opacity:0">'+[0,1,2,3].map(function(w){return bar('hb'+k+w,x+98+w*10,60,8,72,A,1,.9);}).join('')+ln(x+96,133,x+138,133,B,2)+'</g>'
    +tx(x+32,152,MI.p2e.BN[k],W,'middle',14);}).join('')+tx(217,18,'',A,'middle',16,'clk')+tx(217,38,'병 옆 눈금: 10초 동안 생긴 거품',W,'middle',12.5,'lg1')+tx(217,172,'',A,'middle',12.5,'lg2'),
  u:function(m){var go=+m.go>0,more=+m.more>0,fin=more?3:0,ez=EZ.act,show=function(w,del,hist){['a','b','c'].forEach(function(k){var bu=EZB.BUB[k],n=go?bu[w]:0,i;ezf('g'+k,10,n,L,del?.22:0);O('hg'+k,'opacity',go&&hist?1:0);
        for(i=0;i<4;i++){O('hb'+k+i,'transitionDelay','0s');sc('hb'+k+i,go&&hist&&i<=w?bu[i]/10:0);}
        sc('lq'+k,go?[.9,.8,.62,.48][w]:1);
        for(i=0;i<3;i++){O('bb'+k+i,'display',go&&i<Math.ceil(n/3)?'':'none');ezp('bb'+k+i,'--d',(3.4-n*.28)+'s');}});X('lg2',hist?'주황 막대: 10초마다 생긴 거품':'');};
    if(ez==='more'){show(0,0,true);X('clk','10초');[1,2,3].forEach(function(w){ezT(function(){show(w,0,true);X('clk',(w+1)*10+'초');},w*750);});return;}
    if(ez==='go'){show(0,1,false);var s;for(s=0;s<=10;s++)(function(s){ezT(function(){X('clk',s+'초');},s*220);})(s);return;}
    show(fin,0,more);X('clk',go?(more?'40초':'10초'):'시작을 눌러요');}};
// 2. 따뜻한 방 실험
T['p2e.2']={vb:196,s:thermo('tm',26,34,126)+tx(26,166,'온도',W,'middle',12)+'cnwh'.split('').map(function(k,i){return '<rect class="tr" id="a_cr'+k+'" x="'+(66+i*88)+'" y="4" width="82" height="26" rx="13" fill="'+P+'" stroke="'+B+'" stroke-width="2"/>'+tx(107+i*88,22,'',W,'middle',12,'ch'+k);}).join('')
    +'<path d="M176 160 C204 160 206 78 232 78 C258 78 262 160 290 160" fill="'+A+'" fill-opacity=".22" stroke="'+D+'" stroke-width="3"/>'+tx(232,70,'언덕',D,'middle',11)+ln(60,160,176,160,B,3)
    +'<rect x="300" y="100" width="124" height="60" rx="8" fill="none" stroke="'+G+'" stroke-width="2" stroke-dasharray="5 4"/>'+tx(362,94,'언덕 너머 (목표 6개)',G,'middle',11)
    +[0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){var lx=70+(i%6)*17,ly=i<6?150:132,rx=308+(i%6)*19,ry=i<6?150:132;return '<g id="a_bo'+i+'" style="transition:transform 1.1s linear;transition-delay:'+(i*.09)+'s" data-dx="'+(rx-lx)+'"><circle id="a_bi'+i+'" cx="'+lx+'" cy="'+ly+'" r="6.5" fill="'+D+'"/></g>';}).join('')
    +tx(217,188,'',W,'middle',15,'cnt'),
  u:function(m){var t=m.t,tr=String(m.tried||''),n=t?EZB.CNT[t]:0,cn=document.getElementById('a_cnt'),same=cn&&cn.getAttribute('data-t')===String(t||''),i;
    sc('tm',t?('cnwh'.indexOf(t)+1)/4:0);
    'cnwh'.split('').forEach(function(k){X('ch'+k,EZB.TN[k]+' '+(tr.indexOf(k)>=0?EZB.CNT[k]+'개':'?'));O('cr'+k,'fill',k===t?'#1e4f7a':P);});
    for(i=0;i<12;i++){var go=i<n,g=document.getElementById('a_bo'+i),c=document.getElementById('a_bi'+i);if(!g)continue;c.style.fill=t&&go?A:D;
      if(!same||!t){g.style.transition='none';g.style.transform='translateX(0px)';}
      c.classList.remove('ezjg','ezbn');
      if(!t){c.classList.add('ezjg');continue;}
      if(go){if(!same){void g.getBoundingClientRect();g.style.transition='';g.style.transform='translateX('+g.getAttribute('data-dx')+'px)';c.style.animationDelay=(i*.09)+'s';ezRe('bi'+i,'ezbn');}else g.style.transform='translateX('+g.getAttribute('data-dx')+'px)';}
      else c.classList.add('ezjg');}
    if(cn)cn.setAttribute('data-t',t||'');
    X('cnt',t?'넘은 공 '+n+'개 / 목표 6개'+(n>6?' (목표보다 많아요)':''):'온도 버튼을 골라 봐요');O('cnt','fill',t==='w'?G:(t&&n>=6?A:W));}};
// 3. 빠르게 도우미, 느리게 도우미
T['p2e.3']={vb:176,s:[0,1].map(function(k){var x=8+k*214,h='M'+x+' 96 H'+(x+40)+' C'+(x+70)+' 96 '+(x+70)+' 46 '+(x+100)+' 46 C'+(x+130)+' 46 '+(x+130)+' 96 '+(x+160)+' 96 H'+(x+198);
    return '<path d="'+h+'" fill="none" stroke="'+D+'" stroke-width="2" stroke-dasharray="5 4"/><g id="a_hl'+k+'" class="tr" style="transform-origin:0 96px"><path d="'+h+'" fill="'+A+'" fill-opacity=".3" stroke="'+A+'" stroke-width="3"/></g>'
      +tx(x+99,114,['(가) 산소 발생기','(나) 약국 소독약'][k],W,'middle',13)+tx(x+99,10,'',L,'middle',12,'hn'+k)+tx(x+22,142,'거품',D,'end',11)+ezh('gs'+k,10,x+28,131,15,14,2)+tx(x+99,166,'',A,'middle',12,'gt'+k);}).join(''),
  u:function(m){var o=String(m.ord||'').split(','),run=+m.run>0&&m.rs===m.ord,SC={pos:.4,none:1,neg:1.6},GA={pos:8,none:4,neg:2},NM={pos:'빠르게 도우미',none:'도우미 없음',neg:'느리게 도우미'},TX={pos:'거품이 많이 나요',none:'거품이 보통이에요',neg:'거품이 조금 나요'};
    [0,1].forEach(function(k){var v=o[k],ok=SC[v]!=null;O('hl'+k,'transform','scaleY('+(ok?SC[v]:1)+')');O('hl'+k,'opacity',ok?1:.4);X('hn'+k,ok?NM[v]:'카드를 놓아 봐요');
      ezf('gs'+k,10,run&&ok?GA[v]:0,run&&ok&&GA[v]>=6?G:L,EZ.act==='run'?.18:0);X('gt'+k,run&&ok?TX[v]:'');});}};
// 4. 절반 타이머 유통기한
T['p2e.4']={vb:176,s:ezv('c',8,34,148,48,11,2)+ln(26,122,96,122,A,2.5,null,' stroke-dasharray="5 4"')+tx(90,120,'출하 기준',A,'start',11)+tx(90,134,'2칸',A,'start',11)+tx(58,164,'소독약',D,'middle',11)
    +'<rect x="150" y="44" width="124" height="74" rx="10" fill="'+P+'" stroke="'+B+'" stroke-width="3"/><path d="M150 54 a10 10 0 0 1 10 -10 H264 a10 10 0 0 1 10 10 V62 H150Z" fill="'+R+'"/>'+tx(212,58,'달력',W,'middle',12)+tx(212,102,'0개월',W,'middle',24,'mo')
    +'<circle cx="338" cy="80" r="32" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+ln(338,80,338,54,A,3,'hd',' style="transform-origin:338px 80px"')+'<circle cx="338" cy="80" r="4" fill="'+W+'"/>'+tx(338,128,'타이머',D,'middle',11)+tx(338,144,'',A,'middle',11,'hl')
    +tx(212,150,'',W,'middle',15,'rd')+'<g id="a_hot" class="tr" style="opacity:0"><rect x="120" y="8" width="212" height="26" rx="13" fill="'+R+'"/>'+tx(226,26,'',W,'middle',13,'ht')+'</g>',
  u:function(m){var amt=Number(m.amt)||0,hp=m.hp,ff=+m.ff||0,cool=(ff>=2?+m.cl:+m.cool)>0,tEnd=ff>=2?24:(ff>=1?12:0),tStart=EZ.act==='ff'?(ff>=2?12:0):tEnd,
      set=function(t){var v=amt?EZB.at(amt,hp,cool,t):0,i;for(i=0;i<8;i++){O('c'+i,'fillOpacity',Math.max(0,Math.min(1,v-i)));O('c'+i,'fill',L);}X('mo',Math.round(t)+'개월');rot('hd',t/24*360);},
      hot=ff>=1&&!cool;
    X('hl',hp==='neg'?(hot?'폭염 6개월마다 절반':'12개월마다 절반'):(hp==='none'?(hot?'폭염 3개월마다 절반':'6개월마다 절반'):''));
    O('hot','opacity',ff>=1?1:0);O('hot','fill',cool?G:R);X('ht',cool?'시원한 창고로 다시 맞췄어요':'여름 폭염! 타이머가 2배 빨라졌어요');
    document.querySelectorAll('#a_hot rect').forEach(function(r){r.style.fill=cool?G:R;});O('ht','fill',cool?'#05301a':W);
    if(EZ.act==='ff'&&amt&&hp){var t;X('rd','');for(t=tStart;t<=tEnd;t++)(function(t){ezT(function(){set(t);if(t===tEnd)X('rd','남은 양 '+EZB.fmt(EZB.at(amt,hp,cool,t)));},(t-tStart)*95);})(t);return;}
    set(tEnd);X('rd',ff>0&&amt&&hp?'남은 양 '+EZB.fmt(EZB.at(amt,hp,cool,tEnd)):'');}};
// 5. 왔다 갔다 균형 찾기
T['p2e.5']={vb:200,s:'<rect x="14" y="44" width="170" height="104" rx="12" fill="'+P+'" stroke="'+B+'" stroke-width="3"/><rect x="250" y="44" width="170" height="104" rx="12" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(99,38,'원료 방 (N₂, H₂)',W,'middle',13)+tx(335,38,'제품 방 (NH₃)',W,'middle',13)
    +[0,1,2,3,4,5,6,7].map(function(i){return ezBall('lb'+i,36+(i%4)*30,(i<4?62:84),i%4===0?L:W,7);}).join('')+[0,1,2,3,4,5].map(function(i){return ezBall('rb'+i,276+(i%3)*40,(i<3?64:88),'#b57cff',8);}).join('')
    +tx(99,140,'',W,'middle',30,'nr')+tx(335,140,'',W,'middle',30,'np')
    +[0,1,2,3].map(function(j){return '<circle id="a_xf'+j+'" class="ezx" cx="184" cy="'+(64+j*16)+'" r="5" fill="'+A+'" style="--w:66px;animation-delay:'+(j*.3)+'s;display:none"/>';}).join('')+[0,1].map(function(j){return '<circle id="a_xr'+j+'" class="ezx" cx="250" cy="'+(72+j*24)+'" r="5" fill="#b57cff" style="--w:-66px;animation-delay:'+(.15+j*.4)+'s;display:none"/>';}).join('')
    +tx(217,166,'',W,'middle',12,'rf')+tx(217,184,'',W,'middle',12,'rr')+tx(14,18,'레시피: 파란 공 N₂ 1개에 흰 공 H₂ 3개',A,'start',12.5)+tx(420,18,'',D,'end',12,'tk')+tx(217,114,'',G,'middle',22,'bl'),
  u:function(m){var q=EZB.EQ,go=+m.go>0,eq=+m.eq>0,t0=m.t0,cn=+m.n||0,ch=+m.h||0,rn=cn||1,rh=ch||3,ef=Math.min(rn,rh/3)*4/(rn+rh),tot=6*(rn+rh),i,
      sh=function(k){var np=Math.round(q.p[k]*ef),nr=tot-2*np,f=Math.round(q.f[k]*ef),r=Math.round(q.r[k]*ef);O('nr','fontSize','30px');X('nr',nr+'개');X('np',np+'개');X('rf','원료 방에서 제품 방으로 '+f+'개/초');X('rr','제품 방에서 원료 방으로 '+r+'개/초');
        for(i=0;i<8;i++)O('lb'+i,'opacity',i<Math.ceil(nr/3)?1:.12);for(i=0;i<6;i++)O('rb'+i,'opacity',i<np?1:.12);
        for(i=0;i<4;i++)O('xf'+i,'display',i<Math.ceil(f/2)?'':'none');for(i=0;i<2;i++)O('xr'+i,'display',i<Math.ceil(r/2)?'':'none');};
    for(i=0;i<8;i++)O('lb'+i,'fill',i<cn?L:W);
    O('bl','opacity',eq?1:0);X('bl',eq?'균형!':'');
    if(!go){for(i=0;i<8;i++)O('lb'+i,'opacity',i<cn+ch?1:0);for(i=0;i<6;i++)O('rb'+i,'opacity',0);for(i=0;i<4;i++)O('xf'+i,'display','none');for(i=0;i<2;i++)O('xr'+i,'display','none');
      O('nr','fontSize','14px');X('nr',cn&&ch?'N₂ '+cn+'개, H₂ '+ch+'개':'공을 골라 봐요');X('np','');X('rf','반응기를 켜 봐요');X('rr','');X('tk','');return;}
    var loop=function(){var el=t0?(performance.now()-t0)/1000:99,k=Math.min(q.p.length-1,Math.floor(el/q.tick));sh(k);X('tk',k<q.p.length-1&&t0?'경과 '+(Math.round(el*10)/10).toFixed(1)+'초':'');if(k<q.p.length-1)ezT(loop,200);};loop();}};
// 6. 꾹 누르면 어디로?
T['p2e.6']={vb:196,s:'<rect x="70" y="60" width="190" height="80" rx="8" fill="'+P+'" stroke="'+B+'" stroke-width="3"/><line x1="165" y1="64" x2="165" y2="136" stroke="'+D+'" stroke-width="1.5" stroke-dasharray="4 4"/>'
    +'<g id="a_ps" class="tr"><rect x="62" y="64" width="14" height="72" rx="3" fill="'+D+'"/>'+ln(24,100,62,100,D,6)+'<rect x="12" y="84" width="14" height="32" rx="4" fill="'+D+'"/></g>'
    +ezBall('lb0',128,84,L,7)+ezBall('lb1',150,84,W,7)+ezBall('lb2',128,110,W,7)+ezBall('lb3',150,110,W,7)+ezBall('pb0',204,84,'#b57cff',8)+ezBall('pb1',204,112,'#b57cff',8)+ezBall('pb2',232,84,'#b57cff',8)+ezBall('pb3',232,112,'#b57cff',8)
    +tx(130,54,'왼쪽',D,'middle',12)+tx(215,54,'오른쪽',D,'middle',12)+tx(112,160,'N₂ + 3H₂ 공 4개',W,'middle',11.5)+tx(222,160,'2NH₃ 공 2개',W,'middle',11.5)+tx(165,22,'',G,'middle',13,'gw')+tx(165,182,'',D,'middle',11.5,'pn')
    +tx(344,22,'제품 게이지',W,'middle',12)+ezv('pg',10,328,176,32,11,2)+ln(318,85,380,85,A,2.5,null,' stroke-dasharray="5 4"')+tx(386,89,'목표',A,'start',12),
  u:function(m){var p=Math.min(4,+m.press||0),g=EZB.PUSH[p];O('ps','transform','translateX('+(p*10)+'px)');ezf('pg',10,g,g>=EZB.GOALP?G:L,0);
    O('pb2','opacity',p>=1?1:0);O('pb3','opacity',p>=2?1:0);O('lb3','opacity',p>=2?.15:1);O('lb2','opacity',p>=3?.15:1);
    X('gw',p>=1?'늘어나는 쪽은 오른쪽이에요':'');X('pn',p>=1?'피스톤을 '+p+'번 눌렀어요':'피스톤을 꾹 눌러 봐요');}};
// 7. 빠르게? 많이? 온도 고르기
T['p2e.7']={vb:176,s:thermo('mc',36,20,128)+tx(36,166,'',W,'middle',12,'tn')+[['속도 게이지',32,'sp'],['생산량 게이지',92,'yd']].map(function(r){return tx(130,r[1]-6,r[0],W,'start',13)+'<rect x="'+(130+4*29-3)+'" y="'+(r[1]-1)+'" width="'+(6*29+3)+'" height="28" rx="6" fill="none" stroke="'+G+'" stroke-width="2" stroke-dasharray="4 3"/>'+ezh(r[2],10,130,r[1]+2,26,22,3);}).join('')+tx(130+4*29+90,150,'점선 안이 초록 칸이에요',G,'middle',11)+tx(275,170,'',G,'middle',14,'ok'),
  u:function(m){var T0=+m.T||1,has=true,i=T0-1,s=has?EZB.SP[i]:0,y=has?EZB.YD[i]:0;sc('mc',has?T0/5:0);X('tn',has?EZB.TL[i]:'슬라이더를 움직여 봐요');ezf('sp',10,s,s>=EZB.GREEN?G:R,0);ezf('yd',10,y,y>=EZB.GREEN?G:R,0);
    X('ok',has&&s>=EZB.GREEN&&y>=EZB.GREEN?'두 게이지가 모두 초록이에요':'');}};
// 8. 비료 공장 본 가동
T['p2e.8']={vb:262,s:'<path d="M17 62 A28 28 0 0 1 73 62" fill="none" stroke="'+B+'" stroke-width="3" stroke-linecap="round"/>'+ln(45,62,45,40,A,4,'gn',' style="transform-origin:45px 62px"')+'<circle cx="45" cy="62" r="5" fill="'+W+'"/>'+tx(45,86,'압력',W,'middle',11)
    +thermo('mc',130,10,60)+tx(130,90,'온도',W,'middle',11)+'<circle id="a_cat" class="tr" cx="215" cy="42" r="20" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(215,47,'',W,'middle',14,'ci')+tx(215,86,'도우미',W,'middle',11)
    +'<rect id="a_sep" class="tr" x="290" y="22" width="60" height="40" rx="8" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(320,47,'',W,'middle',14,'si')+tx(320,86,'빼내기',W,'middle',11)
    +[0,1,2].map(function(i){var cx=90+i*127;return '<path id="a_st'+i+'" class="tr" d="'+EZs(cx,136,26)+'" fill="'+P+'" stroke="'+B+'" stroke-width="3" stroke-linejoin="round"/>'+tx(cx,182,['생산량 별','속도 별','비용 별'][i],W,'middle',12);}).join('')+tx(217,206,'',G,'middle',14,'rs')+[0,1,2].map(function(i){return tx(217,226+i*17,'',A,'middle',12,'rl'+i);}).join(''),
  u:function(m){var sig=[m.t,m.p,m.c,m.s].join('|'),sh=+m.run>0&&m.rs===sig&&m.t&&m.p&&m.c&&m.s,S=sh?EZB.stars(m):null,R=[],ang={n:-45,h:0,x:45}[m.p];
    rot('gn',ang==null?-70:ang);O('gn','opacity',m.p?1:.4);sc('mc',{low:.3,mid:.6,high:1}[m.t]||0);O('cat','fill',m.c==='fe'?A:P);X('ci',m.c==='fe'?'철':(m.c==='no'?'없음':''));O('sep','fill',m.s==='on'?'#2a8fd6':P);X('si',m.s==='on'?'켬':(m.s==='off'?'끔':''));
    ['prod','speed','cost'].forEach(function(k,i){O('st'+i,'transitionDelay',(EZ.act==='run'?i*.35:0)+'s');O('st'+i,'fill',S&&S[k]?A:P);O('st'+i,'stroke',S&&S[k]?A:B);});
    if(sh){if(!S.prod)R.push('생산량 별: '+(m.t==='high'?'뜨거우면 암모니아가 덜 생겨요':'압력을 높이고 빼내기를 켜면 더 만들어져요'));if(!S.speed)R.push('속도 별: 온도를 올리고 철 촉매를 넣으면 더 빨라져요');if(!S.cost)R.push('비용 별: 압력이 너무 높으면 비용이 많이 들어요');}
    [0,1,2].forEach(function(i){X('rl'+i,R[i]||'');});
    X('rs',sh?(R.length?'빠진 별을 보고 다이얼을 다시 맞춰요':'별 3개! 계약 성공이에요'):(+m.run>0?'다이얼을 바꿨어요. 다시 가동해요':''));}};
// 파트 4 쉬운 버전 그림(p4e.1에서 p4e.8). 2, 3, 5, 6번은 어려운 버전 그림을 이어 쓰고 반응식 글자와 라벨만 계획서대로 바꿔요
T['p4e.1']={vb:158,s:'<rect x="24" y="30" width="120" height="90" rx="14" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(84,60,'CO 저장 탱크',W,'middle',13)+tx(84,84,'2.0 mol',W,'middle',15,'tn')+tx(84,104,'24.6 L, 27 ℃',D,'middle',12)
  +ln(144,75,184,75,B,4)+'<path d="M200 120 A60 60 0 0 1 320 120" fill="none" stroke="'+B+'" stroke-width="3" stroke-linecap="round"/><path d="M237 64.6 A60 60 0 0 1 302.4 77.6" fill="none" stroke="'+G+'" stroke-width="7" stroke-linecap="round"/>'
  +tx(196,138,'0',D)+tx(324,138,'4 atm',D)+tx(260,152,'공급 가능 범위는 1.5 atm 이상 3.0 atm 이하',G,'middle',11)
  +ln(260,120,260,70,A,4,'nd',' style="transform-origin:260px 120px;opacity:.4"')+'<circle cx="260" cy="120" r="5" fill="'+W+'"/>'+tx(260,46,'',A,'middle',14,'pv'),
  u:function(m){var p=!ng(m.pc)?m.pc:(!ng(m.pb)?m.pb:m.pa),w=!ng(m.pc)?'4.0 mol':(!ng(m.pb)?'1.0 mol':'2.0 mol');O('nd','opacity',ng(p)?.4:1);rot('nd',ng(p)?-90:cl(p/4,0,1)*180-90);X('tn',ng(p)?'2.0 mol':w);X('pv',ng(p)?'':p+' atm');}};
T['p4e.2']={vb:162,s:[['CO','3.0 mol',60],['N₂','3.0 mol',142]].map(function(r){return '<rect x="'+(r[2]-26)+'" y="20" width="52" height="56" rx="10" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(r[2],45,r[0],W,'middle',14)+tx(r[2],64,r[1],D,'middle',11);}).join('')+ln(60,80,60,96,B,3)+ln(142,80,142,96,B,3)
  +'<rect x="16" y="96" width="170" height="44" rx="12" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(101,115,'혼합 탱크',W,'middle',12)+tx(101,131,'6.0 mol, 3.0 atm',D,'middle',11)
  +'<line x1="236" x2="420" y1="124" y2="124" stroke="'+B+'" stroke-width="3"/>'+[['xb','내','몰분율',262],['pa','CO','부분 압력',330],['pb','N₂','부분 압력',398]].map(function(r){return bar(r[0],r[3]-18,24,36,100,r[0]==='xb'?G:L,4,.85)+tx(r[3],138,r[1],D,'middle',10.5)+tx(r[3],151,r[2],D,'middle',10.5);}).join(''),
  u:function(m){sc('xb',ng(m.x)?0:m.x);sc('pa',ng(m.a)?0:m.a/3);sc('pb',ng(m.b)?0:m.b/3);}};
T['p4e.3']=Object.assign({},T['p4.3'],{s:T['p4.3'].s.replace('2CO(g) + O₂(g) → 2CO₂(g)','2CO(g) + O₂(g) → 2CO₂(g)')+tx(217,92,'',D,'middle',12.5,'ph'),u:function(m){T['p4.3'].u(m);X('ph',ng(m.a)&&ng(m.b)&&ng(m.c)&&ng(m.d)?'값을 넣으면 막대가 채워져요':'');}});
T['p4e.4']={vb:174,s:[['C(s) + O₂(g)',22],['CO(g) + ½O₂(g)',54],['CO₂(g)',122]].map(function(r,i){return '<line x1="30" x2="'+(i===1?200:170)+'" y1="'+r[1]+'" y2="'+r[1]+'" stroke="'+B+'" stroke-width="3"/>'+tx(i===1?210:180,r[1]+4,r[0],W,'start',13);}).join('')
  +ln(60,22,60,54,D,3)+tx(54,42,'-111 kJ',D,'end',11)+ln(100,54,100,122,D,3,'p2',' style="opacity:.5"')+tx(94,92,'-283 kJ',A,'end',12)+ln(140,22,140,122,D,3,'p1',' style="opacity:.5"')+tx(146,96,'-394 kJ',D,'start',11)
  +tx(24,148,'경로 가: C(s)에서 CO₂(g)로 곧바로',L,'start',12)+tx(24,166,'경로 나: C(s)에서 CO(g)를 거쳐 CO₂(g)로',A,'start',12),
  u:function(m){O('p1','opacity',m.d==='dir'?1:.5);O('p2','opacity',m.d==='via'?1:.5);}};
T['p4e.5']={vb:192,s:'<line x1="40" y1="84" x2="236" y2="84" stroke="'+B+'" stroke-width="1.5" stroke-dasharray="4 4"/><line x1="205" y1="169" x2="236" y2="169" stroke="'+B+'" stroke-width="1.5" stroke-dasharray="4 4"/>'
  +'<path d="M14 84 H40 C70 84 80 24 120 24 C160 24 175 169 205 169 H225" fill="none" stroke="'+D+'" stroke-width="3" stroke-linecap="round"/>'
  +'<path id="a_lo" class="tr" d="M14 84 H40 C70 84 84 48 120 48 C156 48 175 169 205 169 H225" fill="none" stroke="'+A+'" stroke-width="3" stroke-linecap="round"/>'
  +tx(244,16,'회색 선: 촉매 없음, Ea 200 kJ',D,'start',11.5)+tx(244,34,'주황 선: 촉매, Ea 120 kJ',A,'start',11.5)+tx(14,102,'반응물',D,'start',10.5)+tx(225,186,'생성물',D,'end',10.5)
  +ln(236,86,236,167,G,3)+tx(244,130,'ΔH = -283 kJ',G,'start',11.5)
  +'<g id="a_bx" class="tr" style="opacity:0">'+bar('dh',340,50,30,80,G,4,.8)+tx(355,150,'반응 엔탈피',D,'middle',10)+bar('ec',390,50,30,80,L,4,.8)+tx(405,150,'유효 충돌',D,'middle',10)+'</g>',
  u:function(m){O('lo','opacity',m.a==='same'?.25:1);O('bx','opacity',m.c||m.d?1:0);sc('dh',{less:.5,same:.8,more:1}[m.c]||0);sc('ec',{up:1,same:.6,down:.3}[m.d]||0);}};
T['p4e.6']={vb:156,s:tx(14,12,'처음 속도(상대값), 촉매 나, 가상의 실험 자료',D,'start',11.5)+[[1,'실험 1','CO 20 mM, O₂ 40 mM'],[2,'실험 2','CO 40 mM, O₂ 40 mM'],[2,'실험 3','CO 40 mM, O₂ 80 mM']].map(function(r,i){var cx=[80,217,354][i],h=r[0]*40;return '<rect x="'+(cx-24)+'" y="'+(108-h)+'" width="48" height="'+h+'" rx="3" fill="'+L+'"/>'+tx(cx,102-h,String(r[0]),W,'middle',14)+tx(cx,126,r[1],W,'middle',12)+tx(cx,141,r[2],D,'middle',10.5);}).join('')+ln(30,108,420,108,B,3),u:function(){}};
T['p4e.7']={vb:156,s:'<rect x="30" y="20" width="90" height="100" rx="12" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+bar('cf',33,23,84,94,L,8,.55)+tx(75,138,'처음 CO 농도',D,'middle',11)+tx(75,152,'',W,'middle',12,'cl')
  +'<circle id="a_ck" class="tr" cx="190" cy="70" r="30" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(190,76,'',W,'middle',20,'cn')+tx(190,138,'촉매',D,'middle',11)
  +[['xa','내 농도 배수',300],['xb','내 촉매 배수',380]].map(function(r){return bar(r[0],r[2]-16,24,32,100,r[0]==='xa'?G:A,4,.85)+tx(r[2],140,r[1],D,'middle',10);}).join('')+tx(217,12,'',D,'middle',11.5,'bs'),
  u:function(m){var k=MI.p4e.C7.filter(function(x){return x[0]===m.k;})[0],b=k||['base','',1,20];sc('cf',b[3]/80);X('cl',(k?'':'기준 ')+b[3]+' mM');X('cn',b[2]===1?'가':'나');O('ck','fill',b[2]===1?L:A);X('bs',k?'':'기준 조건: 촉매 가, 20 mM(속도 1배)');sc('xa',ng(m.a)?0:cl(m.a/8,0,1));sc('xb',ng(m.b)?0:cl(m.b/8,0,1));}};
T['p4e.8']={s:'<rect x="40" y="20" width="110" height="100" rx="14" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+bar('rc',44,24,102,92,A,10,.45)+bar('fd',44,24,102,92,G,10,.35)+tx(95,138,'반응기',D,'middle',11)
  +tx(250,50,'촉매 가: 반감기 20초',L,'start',12)+'<circle id="a_cg" class="tr" cx="232" cy="46" r="7" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(250,84,'촉매 나: 반감기 10초',A,'start',12)+'<circle id="a_cn" class="tr" cx="232" cy="80" r="7" fill="'+P+'" stroke="'+B+'" stroke-width="3"/>'+tx(250,120,'300 K 고정, 가상의 실험 자료',D,'start',11)+tx(95,64,'',D,'middle',11.5,'ph')+tx(95,82,'',D,'middle',11.5,'ph2'),
  u:function(m){X('ph',m.c||!ng(m.x)?'':'촉매와 처음 농도를');X('ph2',m.c||!ng(m.x)?'':'고르면 채워져요');O('rc','fill',m.c==='a'?L:A);sc('rc',m.c?1:0);sc('fd',ng(m.x)?0:m.x/80);O('cg','fill',m.c==='a'?L:P);O('cn','fill',m.c==='b'?A:P);}};

return T;
})();
function mArtBox(A){return (A&&A.s?'<div class="art"><svg viewBox="0 0 434 '+(A.vb||150)+'" width="100%" aria-hidden="true">'+A.s+'</svg></div>':'')+(A&&A.ro?'<div class="lv" id="mLv"></div>':'');}
function mLive(){var q=mView(),A=ART[mr.part.id+'.'+q.id];if(!A)return;var r=MI.live(mr.part.id,q.id,mvals,mr.ev),lv=$('#mLv');if(!r)return;if(lv)lv.textContent=mph==='edit'&&(q.liveAny||!MI.inputError(q,mvals))?r.line:'';if(A.u)A.u(r.m,mr.ev,mph,mr.sim);}
function mInput(i){var h=i.sec&&(!i.when||i.when(mvals))?'<div class="sech">'+gh(i.sec)+'</div>':'';return h+mInput0(i);}
function mInput0(i){
  var v=mvals[i.key],k=gh(i.key);
  if(i.when&&!i.when(mvals))return '';
  if(i.type==='act'||i.type==='place'||i.type==='rng')return ezInput(i,k,v);
  if(i.type==='slide'){var dv=mvals[i.key+'_d'];return '<div class="mi sl"><label for="mi_'+k+'">'+gh(i.label)+'</label><div class="slr"><input type="range" id="mi_'+k+'" data-d="'+k+'" min="'+i.min+'" max="'+i.max+'" step="'+i.step+'" value="'+gh(dv==null?i.min:dv)+'"><output id="mo_'+k+'">'+gh(dv==null?'-':dv)+'</output><span class="u">'+gh(i.unit)+'</span><button class="btn gh sm" data-decl="'+k+'">'+gh(i.decl)+'</button></div><div class="dcl" id="ms_'+k+'">'+(v!=null?'선언한 시각 '+gh(v)+gh(i.unit):'아직 선언 전이에요')+'</div></div>';}
  if(i.type==='num')return '<div class="mi"><label for="mi_'+k+'">'+gh(i.label)+'</label><div class="nr"><input type="text" inputmode="decimal" autocomplete="off" id="mi_'+k+'" data-k="'+k+'" value="'+gh(v==null?'':v)+'" placeholder="'+(i.ex?'예: '+gh(i.ex)+(i.unit?' '+gh(i.unit):''):'쉼표 없이 숫자')+'"><span class="u">'+gh(i.unit)+'</span></div></div>';
  var lk=(i.lockOnSim&&mr.sim)||(i.lk&&i.lk(mvals));return '<div class="mi'+(i.rr?' tg':'')+'"><div class="lb">'+gh(i.label)+'</div><div class="opts">'+i.options.map(function(o){if(lk)return '<button class="pill lk'+(String(v)===String(o[0])?' on':'')+'" disabled aria-disabled="true" data-k="'+k+'" data-v="'+gh(o[0])+'">'+gh(o[1])+'</button>';if(o[2])return '<button class="pill lk" disabled aria-disabled="true" data-k="'+k+'" data-v="'+gh(o[0])+'">'+gh(o[1])+'<small>'+gh(o[2])+'</small></button>';return '<button class="pill'+(v!=null&&String(v)===String(o[0])?' on':'')+'" data-k="'+k+'" data-v="'+gh(o[0])+'">'+gh(o[1])+'</button>';}).join('')+'</div></div>';}
function mMid(){ezClear();var q=mView(),lock=mph!=='edit',A=ART[mr.part.id+'.'+q.id];
  $('#mMid').className=mr.part.card?'mpn cmp ezm p4m':mr.part.easy?'mpn cmp cmp2 ezm'+(mr.part.id==='p2e'?' ezw':''):q.lines?'mpn cmp':(mr.part.id==='p4'||mr.part.id==='p2'?'mpn cmp cmp2'+(mr.part.id==='p2'&&(q.id===8||q.id===1||q.id===5)?' cmp3':''):'mpn');$('#mMid').innerHTML='<h3>'+(mr.part.easy?'실험대':'개발')+'</h3>'+(q.rules?'<h4>규칙</h4><div class="facts">'+q.rules.map(gh).join('<br>')+'</div>':'')+(function(){var gr=q.gf?q.gf(mvals,MI.cx(mr)):q.graph;return gr?mGraph(gr,A&&A.g):(q.gf?'<div class="gp ph">'+gh(q.gph)+'</div>':'');})()+mArtBox(A)+q.inputs.map(mInput).join('')+
   (lock?'':((q.trial||q.simBtn)?'<div class="bts">':'')+(q.trial?'<button class="btn gh trb" id="mTr"'+(MI.TRIALS-mr.trialN<=0?' disabled':'')+'>'+mTrBtn()+'</button>':'')+(q.simBtn?'<button class="btn gh trb" id="mSim">'+gh(q.simBtn.label)+'</button>':'')+(mr.part.easy&&q.need&&q.need(mvals)?'<div class="rem">남은 단계: '+gh(q.need(mvals).m)+'</div>':'')+'<button class="btn mkb" id="mMk">'+(mr.part.easy?(mr.tries?'다시 확인하기':'확인하기'):(mr.tries?'고친 시제품 만들기':'시제품 만들기'))+'</button>'+((q.trial||q.simBtn)?'</div>':''));
  $$('#mMid [data-k]').forEach(function(e){
    if(lock){e.disabled=true;return;}
    var inp=q.inputs.filter(function(x){return x.key===e.dataset.k;})[0];
    if(e.tagName==='BUTTON'){if(e.disabled)return;e.onclick=function(){var o=inp.options.filter(function(x){return String(x[0])===e.dataset.v;})[0];mvals[inp.key]=o[0];if(inp.rec&&String(mvals[inp.rec]||'').indexOf(o[0])<0)mvals[inp.rec]=(mvals[inp.rec]||'')+o[0];if(inp.rr){mMid();return;}$$('#mMid [data-k="'+inp.key+'"]').forEach(function(b){b.classList.toggle('on',b===e);});mLive();if(mr.part.easy)ezUp();};}
    else{e.oninput=function(){mvals[inp.key]=e.value;mLive();if(mr.part.easy)ezUp();};e.onkeydown=function(ev){if(ev.key==='Enter')mMake();};}});
  $$('#mMid [data-d]').forEach(function(e){if(lock){e.disabled=true;return;}e.oninput=function(){var k=e.dataset.d;mvals[k+'_d']=e.value;delete mvals[k];slUp(k);mLive();};});
  $$('#mMid [data-decl]').forEach(function(b){if(lock){b.disabled=true;return;}b.onclick=function(){mDeclare(b.dataset.decl);};});
  var mk=$('#mMk');if(mk)mk.onclick=mMake;var tb=$('#mTr');if(tb)tb.onclick=mTrial;var sb=$('#mSim');if(sb)sb.onclick=mSim;
  if(mr.part.easy){ezWire(lock);ezHl();ezFit();}else{gFit();requestAnimationFrame(gFit);}
  if(A){var sv=$('#mMid .art svg'),ar=$('#mMid .art'),nt=mr.part.easy&&(!EZ.act||EZ.act==='cool'||EZ.act==='again')&&ar;if(nt)ar.classList.add('nt');if(sv)sv.getBoundingClientRect();mLive();if(nt){if(sv)sv.getBoundingClientRect();ar.classList.remove('nt');}}}
function slUp(k){var d=mvals[k+'_d'],o=$('#mo_'+k),s=$('#ms_'+k),q=mView(),u=(q.inputs.filter(function(x){return x.key===k;})[0]||{}).unit||'';if(o)o.textContent=d==null?'-':d;if(s)s.textContent=mvals[k]!=null?'선언한 시각 '+mvals[k]+u:'아직 선언 전이에요';}
// 슬라이더 값 확정: 옮기기만 한 값(키_d)은 표시선만 움직이고, 선언 버튼을 눌러야 제출 값(키)이 돼요
function mDeclare(k,v){if(!mr||mBusy||mph!=='edit'||mBlocked())return null;var q=mView(),inp=q.inputs.filter(function(x){return x.key===k&&x.type==='slide';})[0];if(!inp)return null;
  if(v!=null){mvals[k+'_d']=String(v);var r=$('#mi_'+k);if(r)r.value=v;}
  if(mvals[k+'_d']==null){note(inp.need);return null;}mvals[k]=mvals[k+'_d'];sfx('good');slUp(k);mLive();return mvals[k];}
// 시뮬레이션 버튼(동시 가동, N₂ 추가): 고른 값의 결과만 보여 주고 판정에는 안 써요
function mSim(){if(!mr||mBusy||mph!=='edit'||mBlocked())return null;var r=MI.simRun(mr,mvals);if(r.invalid){note(r.msg);return r;}sfx('start');if(mView().gf)mMid();else mLive();return r;}
function whyBox(rows){var f=(rows||[]).filter(function(x){return !x.ok;});if(!f.length)return '';var h=f.filter(function(x){return x.hint;})[0];return '<div class="why"><b>틀린 이유</b> '+(h?gh(h.hint):gh(f[0].label)+'이 기준에 맞지 않아요.')+(f.length>1?' <span>(틀린 항목 '+f.length+'개)</span>':'')+'</div>';}
function mRight(){var r=mshown,E=mr.part.easy,last=mr.idx+1>=mr.part.quests.length,o='<h3>'+(E?'결과 확인':'품질 검증')+'</h3>';
  if(!r)o+='<p class="dim">'+(E?'차근차근 해 보고 확인하기 버튼을 눌러요. 틀려도 점수는 깎이지 않고, 몇 번이든 다시 할 수 있어요.':(mr.tries?'한 번 더 고치는 중이에요. 다시 만들면 마지막 검증이에요.':'시제품을 만들면 기준마다 통과와 미달을 알려 줘요. 통과하면 점수가 올라가고, 미달이면 한 번 더 고칠 수 있어요.'))+'</p><div class="mEmpty">'+(E?'확인하면 여기에 결과가 나와요.':'시제품을 만들면 여기에 결과가 나와요.')+'</div>'+mTrCards();
  else{var hn=false;
    o+=whyBox(r.rows)+r.rows.map(function(x){var h=!x.ok&&x.hint&&(!E||!hn);if(h)hn=true; // 쉬운 버전은 틀린 이유를 한 줄만 보여 줘요
      return '<div class="qr '+(x.ok?'ok':'no')+'"><span class="tag">'+(x.ok?(E?'좋아요':'통과'):(E?'아쉬워요':'미달'))+'</span><div><div>'+gh(x.label)+'</div>'+(h?'<div class="hn">'+gh(x.hint)+'</div>':'')+'</div></div>';}).join('');
    if(r.pass)o+='<div class="res ok">통과했어요. 점수가 올라가요.</div>'+(r.star?'<div class="res ok"><b>보너스 별 1개</b>를 받았어요.</div>':'')+(r.after?'<div class="ex"><b>해설</b><br>'+gh(r.after).replace(/\n/g,'<br>')+'</div>':'')+'<button class="btn nxb" id="mNx">'+(last?'결과 보기':'다음 미션')+'</button>';
    else if(r.retry)o+=E?'<div class="res">아쉬워요. 점수는 그대로예요. 힌트를 보고 다시 해 봐요.</div><button class="btn nxb" id="mRt">다시 해 보기</button>':'<div class="res">미달이에요. 힌트를 보고 한 번 더 고칠 수 있어요.</div><button class="btn nxb" id="mRt">한 번 더 고치기</button>';
    else o+='<div class="res no">이번에도 미달이라 <b>0점</b>이에요.</div><div class="ex"><b>해설</b><br>'+gh(r.explain)+'</div><button class="btn nxb" id="mNx">'+(last?'결과 보기':'다음 미션')+'</button>';}
  $('#mRight').innerHTML=o;
  var nx=$('#mNx'),rt=$('#mRt');if(nx)nx.onclick=mNext;
  if(rt)rt.onclick=function(){if(mr.part.id==='p2e'&&MI.cur(mr).id===5){delete mvals.t0;delete mvals.eq;delete mvals.bt;delete mvals.q;mvals.go=0;}mph='edit';mshown=null;mMid();mRight();var f=$('#mMid [data-k]');if(f)f.focus();};}
function mTrBtn(){return '시험 가동 (남은 '+(MI.TRIALS-mr.trialN)+'회)';}
function mTrCards(){var q=MI.cur(mr);if(!q.trial)return '';
  return '<h4>시험 가동 기록</h4>'+(mr.trialLog.length?mr.trialLog.map(function(e,i){return '<div class="trc"><b>시험 '+(i+1)+'</b><div>'+gh(e.head)+'</div><div class="tn">'+gh(e.body)+'</div></div>';}).join(''):'<p class="dim">시험 가동은 제출 횟수에 들지 않아요. 조건을 바꿔 가며 '+MI.TRIALS+'번까지 비교해 봐요.</p>');}
function mTrial(){
  if(!mr||mBusy||mph!=='edit'||mBlocked())return null;
  var r=MI.trialRun(mr,mvals);if(r.invalid){note(r.msg);return r;}
  sfx('start');mRight();var b=$('#mTr');if(b){b.textContent=mTrBtn();if(r.left<=0)b.disabled=true;}return r;}
function mApply(r){
  if(r.invalid){note(r.msg);mRight();return r;}
  if(r.event){sfx('bad');mph='edit';mshown=null;mPaint();dlg('이벤트: '+r.event.ko,r.event.line,[['다시 설계하기']]);return r;} // 보통 조건 설계를 통과하면 이벤트가 닥쳐요
  var s0=JX.sc();mshown=r;mph=r.pass?'passed':(r.retry?'fail1':'fail2');sfx(r.pass?'good':(r.retry?'bad':'fail'));
  mTop();mMid();mRight();if(r.pass){burst($('#mScore'));var nb=$('#mNx');if(nb&&nb.scrollIntoView)nb.scrollIntoView({block:'nearest'});JX.pass('#mRight .qr','#mRight .res.ok',s0);}else JX.miss('#mRight .qr.no');return r;}
function mMake(){
  if(!mr||mBusy||mph!=='edit'||mBlocked())return;
  var nd0=mr.part.easy&&mView().need?mView().need(mvals):null;if(nd0){note('남은 단계: '+nd0.m);return;}var bad=MI.inputError(mView(),mvals);if(bad){note(bad);return;}if(mView().needTrial&&!mr.trialLog.length){note('시험 가동을 한 번 이상 돌려 본 뒤에 만들 수 있어요.');return;}
  sfx('start');mBusy=true;var mk=$('#mMk');if(mk)mk.disabled=true;
  $('#mRight').innerHTML='<h3>'+(mr.part.easy?'결과 확인':'품질 검증')+'</h3><p class="dim">'+(mr.part.easy?'확인하는 중이에요.':'시제품을 검증하는 중이에요.')+'</p>';
  var run=mr;setTimeout(function(){mBusy=false;if(mr!==run)return;mApply(MI.submit(mr,mvals));},calm()?0:600);}
function mNext(){
  if(!mr||!mr.settled||mBlocked())return null;
  var last=mr.idx+1>=mr.part.quests.length;
  if(mph==='passed'&&!last)sfx('pass');
  var n=MI.next(mr);if(!n)return null;
  if(n.over)mShowEnd();else if(n.reward)mChapter(n.reward);else if(ROOM)rmBack(mr.idx-1);else mEnter();
  return n;}
function mChapter(ch){var nx=MI.chapterAt(mr.part,mr.idx);
  $('#mChapBox').innerHTML='<div class="logo" style="font-size:26px">챕터 '+ch.n+' 완료</div><h2>'+gh(ch.name)+'</h2>'+
   '<div class="rw"><b>보상: '+gh(ch.reward.item)+'</b><br>'+gh(ch.reward.line)+'</div>'+
   '<p class="dim">보유 아이템: '+mr.items.map(gh).join(', ')+'</p>'+(nx?'<p>다음은 챕터 '+nx.n+'. '+gh(nx.name)+'이에요.</p>':'')+
   '<div class="bt" style="display:flex;justify-content:flex-end"><button class="btn" id="mChapGo">다음 챕터로</button></div>';
  sfx('done');$('#mChap').classList.add('show');$('#mChapGo').onclick=function(){$('#mChap').classList.remove('show');if(ROOM)rmBack(mr.idx-1);else mEnter();};$('#mChapGo').focus();}
function mResultText(){var o=mr.over,p=mr.part,L=['NEURO INC. 모의 심사','파트: '+p.name,'합계 '+o.score+'점, 등급 '+o.grade+', '+o.title];
  p.quests.forEach(function(q,i){L.push((i+1)+'. '+q.title+': '+(mr.pts[i]>0?'통과':'미달'));});L.push('https://neuro-inc-game.vercel.app/');return L.join('\n');}
function mCopy(btn){var tx=mResultText(),old=btn.textContent;
  function fb(){dlg('결과 복사','아래 글을 모두 골라 복사해 주세요.',[['닫기']]);var ta=document.createElement('textarea');ta.id='dlgTa';ta.className='cp';ta.readOnly=true;ta.value=tx;$('#dlgB').parentNode.insertBefore(ta,$('#dlgBtns'));ta.focus();ta.select();ta.setSelectionRange(0,ta.value.length);}
  try{navigator.clipboard.writeText(tx).then(function(){btn.textContent='복사했어요';setTimeout(function(){btn.textContent=old;},2000);},fb);}catch(e){fb();}}
function mShowEnd(){
  var o=mr.over,p=mr.part,bs=mBestSet(p.id,o.score,o.grade),pb=bs.prev;
  var rows=p.quests.map(function(q,i){var ok=mr.pts[i]>0;return '<div class="qrow '+(ok?'ok':'no')+'"><span class="n">'+(i+1)+'</span><span class="t">'+gh(q.title)+'</span><span class="tag">'+(ok?'통과':'미달')+'</span><span class="p">'+(p.lab?(ok?MI.lab.left(mr.lab,i):0)+'점':'')+'</span></div>';}).join('');
  var best=bs.improved?(pb?'새 최고 기록이에요(지난 최고 '+pb.score+'점, '+pb.grade+')':'첫 기록이에요'):'최고 기록 '+pb.score+'점, '+pb.grade;
  $('#mEndBox').innerHTML='<div class="top"><div class="gr'+(o.approved?'':' l')+'" id="mGrade">'+o.grade+'</div><div><div class="ttl">'+o.title+'</div><div class="why">'+(p.lab?'<b style="color:var(--'+(o.success?'green':'red')+')">'+(o.success?'프로젝트 성공':'프로젝트 실패')+'</b> (60점 이상이면 성공) ':'')+gh(o.line)+'</div><div class="sub">'+gh(p.name)+'</div>'+
   '<div class="prow"><span class="pill m on">합계 '+o.score+'점</span>'+(p.lab?'<span class="pill m">연구 포인트 '+MI.lab.rp(mr.lab)+'</span>':'')+'<span class="pill m">'+best+'</span>'+(mr.stars?'<span class="pill m">보너스 별 '+mr.stars+'개</span>':'')+'</div></div></div>'+
   '<div class="rule">'+(p.lab?MI.lab.DISCLAIMER:MI.DISCLAIMER)+'</div><h3>미션별 결과</h3><div class="tbl">'+rows+'</div>'+
   '<details'+(p.lab?' open':'')+'><summary>등급 기준</summary><div class="gt">'+(p.lab?MI.lab.GRADES:MI.GRADES).map(function(g){return '<b>'+g.g+'</b> '+g.range+', '+(p.lab?g.res:(g.ok?'승인':'불승인'));}).join('<br>')+'</div></details>'+
   '<div class="ft"><div class="note">모든 수치는 교육용으로 단순화한 값이에요.</div><button class="btn gh" id="mCopy">결과 복사</button><button class="btn gh" id="mHome">처음 화면으로</button><button class="btn big" id="mAgain">같은 의뢰 다시</button></div>';
  $('#mCopy').onclick=function(){mCopy(this);};$('#mHome').onclick=mHome;$('#mAgain').onclick=mAgain;
  $('#mEnd').classList.add('show');sfx(o.approved?'win':'lose');if(o.approved)burst($('#mGrade'));JX.slam($('#mGrade'));JX.count($('#mEndBox .pill.m.on'),0,o.score,700);}
function mHelpBody(){if(mr.part.lab)return '조이스틱이나 방향키로 걸어요. 장소 앞에서 열기 버튼이나 E 키를 누르거나 장소를 눌러서 미션을 열어요. 맵은 3개이고, 앞 장소를 끝내면 문이 열려서 다음 맵으로 갈 수 있어요. 창 안에서는 왼쪽 설명을 읽고, 가운데 장치를 보고, 오른쪽에 값을 적은 뒤 아래 버튼을 눌러요.\n틀린 답을 낼 때마다 그 장소의 점수가 5점씩 깎여요. 통과해야 연구 포인트를 받고 다음 장소가 열려요. 60점 이상이면 프로젝트 성공이에요.';if(mr.part.easy)return '맵에서는 조이스틱이나 방향키로 걸어요. 장소 앞에서 열기 버튼이나 E 키를 누르거나 장소를 눌러서 미션을 열어요. 맵마다 장소가 2곳이고, 둘 다 끝내면 오른쪽 문이 열려서 다음 맵으로 가요.\n왼쪽에서 힌트 카드와 할 일을 읽어요. 가운데에서 버튼을 누르고, 카드를 눌러서 칸에 놓고, 답을 골라 확인하기를 눌러요.\n틀려도 점수는 깎이지 않고 몇 번이든 다시 할 수 있어요. 왜 틀렸는지는 한 줄로 알려 줘요. 60점 이상이면 승인이에요.';return (ROOM?'맵에서는 조이스틱이나 방향키로 걸어요. 장소 앞에서 열기 버튼이나 E 키를 누르거나 장소를 눌러서 미션을 열어요. 맵마다 장소가 2곳이고, 둘 다 끝내면 오른쪽 문이 열려서 다음 맵으로 가요. 미션 화면에서 왼쪽 위 뒤로 가기 버튼을 누르면 맵으로 돌아와요.\n':'')+'왼쪽에서 미션 이름, 목표, 요구 조건, 계산에 쓰는 값을 읽어요. 가운데에서 값을 정하거나 골라서 시제품 만들기를 눌러요. 숫자 칸에서 Enter를 눌러도 돼요.\n오른쪽에서 기준마다 통과와 미달을 알려 줘요. 통과하면 미션 점수를 받아요. 미달이면 힌트를 보고 한 번 더 고칠 수 있고, 또 미달이면 0점과 해설이 나와요.\n모든 미션을 마치면 등급이 나와요. 60점 이상이면 승인이에요.';}
function mHelpNow(){if(!mr||mr.part.lab||(typeof ROOM!=='undefined'&&ROOM&&ROOM.ent!==mr.idx&&!$('#mMid').innerHTML))return '';var q=mr.part.quests[mr.idx];if(!q||!q.inputs)return '';var n=q.inputs.filter(function(i){return i.type==='num';}).length,c=q.inputs.length-n,t=[];if(n)t.push('숫자 칸 '+n+'개에 값을 적어요(쉼표 없이 숫자만)');if(c)t.push('고르는 문항 '+c+'개는 버튼을 눌러 골라요');if(q.trial)t.push('시험 가동 버튼으로 조건을 3번까지 비교해요');if(q.simBtn)t.push('미리 보기 버튼으로 결과를 먼저 볼 수 있어요');return t.length?'지금 미션 '+(mr.idx+1)+': '+t.join(', ')+'. 다 채우면 아래 '+(mr.part.easy?'확인하기':'시제품 만들기')+' 버튼을 눌러요.\n\n':'';}
function mGuide(){if(!mr||mr.part.lab||mBlocked()||(typeof LB!=='undefined'&&LB.win!==mr.idx))return;if(!mr.guided)mr.guided={};if(mr.guided[mr.idx])return;mr.guided[mr.idx]=1;var q=mr.part.quests[mr.idx];if(!q)return;var steps=(q.req||[]).map(function(s,i){return (i+1)+'. '+s;}).join('\n');dlg('미션 '+(mr.idx+1)+' 조작 방법: '+q.title,mHelpNow()+(steps?(mr.part.card?'풀이 순서\n':mr.part.easy?'플레이 순서\n':'할 일\n')+steps+'\n\n':'')+(mr.part.easy?'틀리면 왜 틀렸는지 한 줄로 알려 주고, 몇 번이든 다시 할 수 있어요.':'틀리면 틀린 이유와 힌트가 나오고, 한 번 더 고칠 수 있어요.')+' 다시 보려면 위쪽 조작 방법 버튼을 눌러요.',[['시작해요',function(){var f=$('#mMid [data-k]');if(f)f.focus();}]]);}
function labGuide(i){if(!mr||!mr.part.lab||mBlocked()||LB.win!==i)return;if(!mr.guided)mr.guided={};if(mr.guided['l'+i])return;mr.guided['l'+i]=1;var q=LQ(i);if(!q)return;dlg('장소 '+(i+1)+' 조작 방법: '+MI.lab.PLACES[i],'왼쪽에서 할 일과 계산식을 읽고, 가운데 장치를 보고, 오른쪽에서 값을 적거나 골라요. 다 하면 아래 버튼을 눌러요.\n\n할 일\n'+(q.req||[]).map(function(s,k){return (k+1)+'. '+s;}).join('\n')+'\n\n틀리면 틀린 이유와 풀이 힌트가 나와요. 틀릴 때마다 이 장소 점수가 5점 깎이지만 통과할 때까지 다시 할 수 있어요.',[['시작해요',function(){var f=$('#lWin [data-k]');if(f)f.focus();}]]);}
function mHelpShow(){dlg('조작 방법',mHelpNow()+mHelpBody(),[['알겠어요']]);}
function mMenuOpen(){if(!mr||mr.over||mBlocked())return;mMenuPaint();$('#mMenu').classList.add('show');var f=$('#mMenuBox .ch');if(f)f.focus();}
function mMenuClose(){$('#mMenu').classList.remove('show');}
function mMenuPaint(){var M=[['go','이어 하기',''],['again','같은 의뢰 다시','이 파트를 첫 미션부터 새로 시작해요'],['home','처음 화면으로','파트 고르기부터 다시 해요'],['snd',muted?'소리 끔':'소리 켬',muted?'누르면 소리가 켜져요':'누르면 소리가 꺼져요'],['help','도움말','사용법 안내를 다시 봐요'],['about','출처와 안내','']];
  $('#mMenuBox').innerHTML='<h2 style="margin:0">메뉴</h2>'+M.map(function(m){return '<button class="ch" data-m="'+m[0]+'">'+m[1]+(m[2]?'<small>'+m[2]+'</small>':'')+'</button>';}).join('');
  $$('#mMenuBox [data-m]').forEach(function(b){b.onclick=function(){mMenuDo(b.dataset.m);};});}
function mMenuDo(k){
  if(k==='go')mMenuClose();
  else if(k==='again')dlg('같은 의뢰를 다시 할까요?','지금까지의 진행은 사라져요. 같은 파트를 첫 미션부터 새로 시작해요.',[['취소',null,1],['같은 의뢰 다시',function(){mMenuClose();mAgain();}]]);
  else if(k==='home')dlg('처음 화면으로 갈까요?','지금까지의 진행은 사라져요.',[['취소',null,1],['처음 화면으로',mHome]]);
  else if(k==='snd'){muted=!muted;try{localStorage.setItem('neuroinc.mute',muted?'1':'0');}catch(e){}mMenuPaint();var s=$('#mMenuBox [data-m=snd]');if(s)s.focus();}
  else if(k==='help')mHelpShow();
  else if(k==='about')dlg('출처와 안내','글꼴은 Noto Sans KR이고 SIL Open Font License 1.1로 쓸 수 있어요. Google Fonts에서 불러와요.\n효과음은 Kenney(kenney.nl)의 Interface Sounds와 Music Jingles예요. Creative Commons Zero로 공개되어 누구나 쓸 수 있어요.\n수치는 교육용으로 단순화한 값이에요. 실제 공정이나 치료 판단에 쓰면 안 돼요.',[['닫기']]);}
$('#mBtnMenu').onclick=mMenuOpen;$('#mBtnHelp').onclick=function(){if(mr&&!mBlocked())mHelpShow();};$('#mBack').onclick=function(){if(AE.on){mHome();return;}if(mr&&labOn()&&LB.win>=0){labClose();return;}mMenuDo('home');};
// ---------- 파트 3 연구실 (연구실을 걸어 다니며 장소 5곳의 미션을 열어요). 판정과 점수는 MI.lab 이 하고, 여기는 화면과 움직임만 맡아요 ----------
var ROOM=null,RTH={p2:'fac',p2e:'fac',p4:'gas',p4e:'gas'},LM={k:0,maps:[],S:[]};
var LB={pos:{x:250,y:690},tg:null,open:-1,keys:{},raf:0,last:0,win:-1,res:null,doc:false,near:-1,face:1,busy:false,pk:'',nd:0};
var LSPD=380,LNEAR=150,LGO=['의뢰 수락','계산 확인','제조 시작','결과 확인','최종 승인'];
var LC={B:'#35b8c8',D:'#8da2ba',W:'#eef4fb',G:'#3fe08a',L:'#3da5ff',A:'#ffb454',P:'#182740'};
function LQ(i){return MI.lab.quests[i];}
function lcl(v,a,b){return Math.max(a,Math.min(b,v));}
function lS(id,p,v){var e=document.getElementById(id);if(e)e.style[p]=v;}
// 연구원 그림: art/hero.png (발 바닥 y=18, 발 중심 x=0, 오른쪽을 봐요)
// walk sheets per direction: side (s), toward camera (f), away (b); cell width/anchor in px of a 320-high sheet, floor units per frame
var HSG={g:{s:{img:'gwalk_s',t:0,bt:320,n:8,cw:196.2,ax:97.7,step:22,idle:0},f:{img:'gwalk_f',t:0,bt:320,n:8,cw:157.7,ax:77.2,step:15,idle:0},b:{img:'gwalk_b',t:0,bt:320,n:8,cw:120.4,ax:59.8,step:15,idle:0},df:{img:'gwalk_df',t:0,bt:320,n:8,cw:168.2,ax:81.3,step:19,idle:0},db:{img:'gwalk_db',t:0,bt:320,n:8,cw:182.7,ax:96.6,step:19,idle:0}},b:{s:{img:'bwalk_s',t:0,bt:320,n:8,cw:166.2,ax:80.5,step:22,idle:0},f:{img:'bwalk_f',t:0,bt:320,n:8,cw:169.6,ax:83.4,step:15,idle:0},b:{img:'bwalk_b',t:0,bt:320,n:8,cw:163.4,ax:80.7,step:15,idle:0},df:{img:'bwalk_df',t:0,bt:320,n:8,cw:166.5,ax:80.9,step:19,idle:0},db:{img:'bwalk_db',t:0,bt:320,n:8,cw:161.1,ax:81.8,step:19,idle:0}}},GEN=(function(){try{return localStorage.getItem('ni_gen')==='b'?'b':'g';}catch(e){return 'g';}})(),HF={x:null,y:null,d:0,dir:'f'};function HSS(){return HSG[GEN];}['g','b'].forEach(function(g){Object.keys(HSG[g]).forEach(function(d){(new Image()).src='art/'+HSG[g][d].img+'.png';});});function genSync(){$$('#gens .pill').forEach(function(x){x.classList.toggle('on',x.dataset.g===GEN);x.onclick=function(){GEN=x.dataset.g;try{localStorage.setItem('ni_gen',GEN);}catch(e){}genSync();};});}genSync();
function heroSvg(S,f){var H=168,ch=S.bt-S.t,k=H/ch;return '<svg class="lhf" data-d="'+S.img+'" x="'+(-S.ax*k)+'" y="'+(18-H)+'" width="'+(S.cw*k)+'" height="'+H+'" viewBox="'+(f*S.cw)+' '+S.t+' '+S.cw+' '+ch+'" overflow="hidden"><image href="art/'+S.img+'.png" width="'+(S.n*S.cw)+'" height="320"/></svg>';}
function labChar(){HF.x=null;return heroSvg(HSS()[HF.dir],HSS()[HF.dir].idle);}
function hk(y){return 1;} // same size everywhere on the floor
function heroFrame(mv){var a=$('#lAv'),m=a&&/translate\(([-\d.]+)[ ,]+([-\d.]+)/.exec(a.getAttribute('transform')||'');if(!m)return;var x=+m[1],y=+m[2];
  if(mv&&HF.x!==null){var dx=x-HF.x,dy=y-HF.y;HF.d+=Math.hypot(dx,dy)/hk(y);if(Math.abs(dx)+Math.abs(dy)>.5){var an=Math.abs(Math.atan2(dy,Math.abs(dx)))*180/Math.PI,nd=an<22.5?'s':an>67.5?(dy>0?'f':'b'):(dy>0?'df':'db');if(nd!==HF.dir){HF.cn=(HF.cn||0)+1;if(HF.cn>2){HF.dir=nd;HF.cn=0;}}else HF.cn=0;}}else if(!mv)HF.d=0;HF.x=x;HF.y=y; // frames follow distance walked so feet do not slide
  var S=HSS()[HF.dir],f=mv?(Math.floor(HF.d/S.step)+1)%S.n:S.idle;
  $$('#lAv .lhf').forEach(function(e){if(e.getAttribute('data-d')!==S.img){e.outerHTML=heroSvg(S,f);return;}e.setAttribute('viewBox',(f*S.cw)+' '+S.t+' '+S.cw+' '+(S.bt-S.t));});}

// ---------- 파트 2, 4 방: 연구실과 같은 걷는 방이에요. 장소 8곳이 미션 8개이고 순서대로 하나씩만 열려요. 판정과 점수는 그대로 MI 가 해요 ----------
function labOn(){return !!(mr&&(mr.part.lab||ROOM));}
function labSt(){return LM.S;}
function labCan(i){return ROOM?i===mr.idx:MI.lab.can(mr.lab,i);}
function labDone(i){return ROOM?i<mr.idx:mr.lab.done[i];}
function labLockTxt(i){return ROOM?'앞 미션을 먼저 끝내요':'연구 포인트 '+MI.lab.NEED[i]+'이 필요해요';}
function labCls(i){if(ROOM)return i<mr.idx?(mr.pts[i]>0?'done':'fail'):(i===mr.idx?'cur':'lock');var s=mr.lab;return s.done[i]?'done':(MI.lab.can(s,i)?'cur':'lock');}
// ---------- 여러 지도: 방 하나에 장소를 다 넣으면 좁아서, 지도 몇 장으로 나눠요. 지도마다 그림 한 장, 장소 1~2곳, 양옆에 문이 있어요 ----------
var LDY=560,LDX=[55,1345];
// 장비 칸 [x,y,w,h]: 배경 그림에 그려진 장비 위치예요. 서는 자리는 칸 가운데 아래쪽이에요
var EQB={lab:[[60,215,345,140],[920,195,95,160],[190,170,780,150],[225,65,290,290],[855,90,330,165]],
 fac:[[265,130,490,230],[755,140,130,220],[455,60,340,300],[1095,80,210,280],[885,105,250,150],[380,30,380,360],[140,80,230,300],[720,60,230,320]],
 gas:[[460,70,220,250],[1160,80,180,135],[735,60,225,260],[135,75,300,225],[975,105,225,145],[600,20,180,390],[100,270,350,110],[820,270,470,110]]},AEB=[960,50,300,250];
EQB.gas4e=EQB.gas.slice();EQB.gas4e[5]=[600,56,180,354]; // 파트 4 쉬운 버전: 6번 장소 틀을 아래로 내려 지도 제목과 안 겹치게 해요
function eqStand(b){return {x:Math.round(b[0]+b[2]/2),y:lcl(b[1]+b[3]+70,450,740)};}
function eqW(t,px){var c=eqW.c||(eqW.c=document.createElement('canvas').getContext('2d')),w;c.font='800 '+px+'px '+getComputedStyle(document.body).fontFamily;w=c.measureText(t).width;return (w>0?w:t.length*px)*1.05;}
// 이름표 크기와 자리: 장비 위(위쪽이 좁으면 아래)에 두고, 같은 쪽에서 겹치면 서로 밀어내요
function eqLay(a){a.forEach(function(o){var b=o.b;o.w=Math.ceil(Math.max(eqW(o.title,17)+(o.num!=null?44:26)+(o.pad||0),o.hint?eqW(o.hint,13)+26:0));o.cx=b[0]+b[2]/2;o.up=b[1]>=118;o.yt=o.up?b[1]-46:b[1]+b[3]+12;});
  a.slice().sort(function(p,q){return p.cx-q.cx;}).forEach(function(o,k,t){var p=t[k-1],d;if(p&&p.up===o.up&&(d=p.cx+p.w/2+10-(o.cx-o.w/2))>0){p.cx-=d/2;o.cx+=d/2;}});
  a.forEach(function(o){o.cx=lcl(o.cx,o.w/2+8,1392-o.w/2);});return a;}
// 장소 하나: 장비 테두리, 서는 자리 표시, 이름표, 상태 배지. o={i,b,title,num,hint,w,cx,up,yt,fl}
function eqHtml(o){var b=o.b,s=eqStand(b),tx=Math.round(o.cx-o.w/2),y=o.yt,bd='<g class="%" transform="translate('+(b[0]+b[2]-6)+' '+(b[1]+6)+') scale(.85)">';
  return '<g class="lst'+(o.cls||'')+'"'+(o.up?' data-u="1"':'')+(o.i!=null?' data-s="'+o.i+'"':'')+(o.id?' id="'+o.id+'"':'')+' tabindex="0" role="button" aria-label="'+gh(o.title)+'">'
   +'<ellipse class="mk" cx="'+s.x+'" cy="'+(s.y+17)+'" rx="46" ry="14"/><ellipse class="mk2" cx="'+s.x+'" cy="'+(s.y+17)+'" rx="32" ry="9"/>'
   +'<rect class="hl" x="'+b[0]+'" y="'+b[1]+'" width="'+b[2]+'" height="'+b[3]+'" rx="16"/>'
   +'<rect class="tbg tbg1" x="'+tx+'" y="'+y+'" width="'+o.w+'" height="34" rx="17"/>'
   +(o.hint?'<rect class="tbg tbg2" x="'+tx+'" y="'+(o.up?y-20:y)+'" width="'+o.w+'" height="54" rx="17"/><text class="nd" x="'+Math.round(o.cx)+'" y="'+(o.up?y+23:y+43)+'">'+gh(o.hint)+'</text>':'')
   +'<g class="tt">'+(o.num!=null?'<circle class="nb" cx="'+(tx+19)+'" cy="'+(y+17)+'" r="13"/><text class="nt" x="'+(tx+19)+'" y="'+(y+22)+'">'+o.num+'</text>':'')+'<text class="sl" x="'+(tx+(o.num!=null?38:14))+'" y="'+(y+23)+'">'+gh(o.title)+'</text></g>'
   +bd.replace('%','lk')+'<rect x="-13" y="-6" width="26" height="22" rx="5" fill="#8da2ba"/><path d="M-8 -6 V-12 a8 8 0 0 1 16 0 V-6" fill="none" stroke="#8da2ba" stroke-width="4"/></g>'
   +(o.fl?bd.replace('%','fl')+'<circle r="15" fill="#e0242b"/><path d="M-6 -6L6 6M6 -6L-6 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>':'')
   +bd.replace('%','dn')+'<circle r="15" fill="#3fe08a"/><path d="M-7 0 l5 6 l10 -12" fill="none" stroke="#05301a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></g>';}
function lmOf(i){for(var k=0;k<LM.maps.length;k++)if(LM.maps[k].st.indexOf(i)>=0)return k;return -1;}
function lmHas(i){return LM.maps[LM.k].st.indexOf(i)>=0;}
function lmDone(k){return LM.maps[k].st.every(function(i){return labDone(i);});}
function lmInit(){var t=ROOM?ROOM.th:'lab',f;
  LM.maps=ROOM?mr.part.chapters.map(function(c,k){var s=[],i;for(i=c.from;i<=c.to;i++)s.push(i);return {name:c.name,img:t+(k+1),st:s};})
   :[['접수·계산 구역',[0,1]],['용액 제조실',[2]],['품질 검사실',[3,4]]].map(function(a,k){return {name:a[0],img:t+(k+1),st:a[1]};});
  LM.S=[];LM.maps.forEach(function(m){m.st.forEach(function(i){LM.S[i]=eqStand(EQB[ROOM&&ROOM.eq||t][i]);});});
  f=lmOf(ROOM?mr.idx:mr.lab.done.indexOf(false));LM.k=Math.max(0,f);}
function lmDoor(d){var x=LDX[d>0?1:0],a=d>0?'M-8 -92 l16 16 l-16 16':'M8 -92 l-16 16 l16 16';
  return '<g class="dr" id="lDoor'+(d>0?'R':'L')+'" data-d="'+d+'" transform="translate('+x+' '+LDY+')" tabindex="0" role="button" aria-label="'+(d>0?'다음 장소로 가는 문':'앞 장소로 가는 문')+'">'
   +'<ellipse class="dg" cx="0" cy="8" rx="46" ry="14"/><rect class="dp" x="-32" y="-150" width="64" height="158" rx="16"/>'
   +'<path class="ar" d="'+a+'" fill="none" stroke="#cfeeff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
   +'<g class="lk" transform="translate(0 -84)"><rect x="-13" y="-6" width="26" height="22" rx="5" fill="#8da2ba"/><path d="M-8 -6 V-12 a8 8 0 0 1 16 0 V-6" fill="none" stroke="#8da2ba" stroke-width="4"/></g>'
   +'<text class="nd" x="48" y="44" text-anchor="end">'+(ROOM?'앞 미션을 먼저 끝내요':'앞 장소를 먼저 끝내요')+'</text></g>';}
// 지도 이름표, 점 표시, 문 잠금을 지금 상태에 맞춰 다시 그려요
function doorNeed(){if(ROOM)return '';var m=LM.maps[LM.k+1],i=m?m.st[0]:-1;return i>=0&&MI.lab.NEED[i]?' · 연구 포인트 '+MI.lab.NEED[i]+' 필요':'';}
function lmPaint(){var d=$('#lMapLb'),r=$('#lDoorR'),l=$('#lDoorL'),n=LM.maps.length,m=LM.maps[LM.k],w=Math.max(150,m.name.length*17+44),o,k;if(!d)return;
  o='<rect x="'+(700-w/2)+'" y="12" width="'+w+'" height="34" rx="17" fill="#08101e" fill-opacity=".84" stroke="#35e0e8" stroke-opacity=".5" stroke-width="2"/><text x="700" y="35" text-anchor="middle" font-size="17" font-weight="800" fill="#eef4fb">'+gh(m.name)+'</text>';
  for(k=0;k<n;k++)o+='<circle cx="'+(700+(k-(n-1)/2)*20)+'" cy="62" r="'+(k===LM.k?6:4.5)+'" fill="'+(k===LM.k?'#ffb454':(lmDone(k)?'#3fe08a':'none'))+'" stroke="'+(k===LM.k?'#fff':'#8da2ba')+'" stroke-width="2"/>';
  d.innerHTML=o;l.setAttribute('display',LM.k>0?'inline':'none');r.setAttribute('display',LM.k<n-1?'inline':'none');r.setAttribute('class','dr'+(lmDone(LM.k)?'':' lock'));var dn=r.querySelector('.nd');if(dn)dn.textContent=(ROOM?'앞 미션을 먼저 끝내요':'앞 장소를 먼저 끝내요')+doorNeed();}
function lmSet(k){var m=LM.maps[k];LM.k=k;$('#lMapImg').setAttribute('href','art/'+m.img+'.jpg');$('#mBg').style.backgroundImage='url(art/'+m.img+'.jpg)';
  $$('#lRoom .lst').forEach(function(g){g.setAttribute('display',m.st.indexOf(+g.dataset.s)>=0?'inline':'none');});lmPaint();}
// 지도를 바꿔요. d>0 오른쪽 문으로 들어가면 새 지도 왼쪽 문에서, d<0 이면 오른쪽 문에서 나타나요. d=0 은 제자리(디버그, 장소 열기)
function lmGo(k,d){var f=$('#lFd');if(!LM.maps[k]||k===LM.k)return k+1;lmSet(k);LB.tg=null;LB.open=-1;if(d)LB.pos={x:d>0?150:1250,y:LDY+20};
  if(f&&!calm()){f.classList.remove('go');void f.offsetWidth;f.classList.add('go');}
  labPaintRoom();labAv(false);labNear();return k+1;}
function lmDoorGo(d){if(d>0&&!lmDone(LM.k)){LB.tg=null;LB.pos.x=1296;sfx('bad');note(ROOM?'앞 미션을 먼저 끝내요.':'앞 장소를 먼저 끝내요'+doorNeed()+'.');return null;}
  if(d<0&&LM.k<1)return null;sfx('start');return lmGo(LM.k+d,d);}
function rmShow(i){var mk=lmOf(i);if(mk>=0&&mk!==LM.k)lmGo(mk,0);LB.win=i;LB.keys={};LB.tg=null;LB.open=-1;$('#mOv').classList.remove('lr');if(ROOM.ent!==mr.idx){mEnter();setTimeout(mGuide,250);}ezFit();labAv(false);labNear();var f=$('#mMid [data-k]');if(f)f.focus();return i+1;}
function rmBack(i){var s=labSt()[i],mk=lmOf(i);if(mk>=0&&mk!==LM.k)lmGo(mk,0);LB.win=-1;LB.keys={};LB.tg=null;LB.open=-1;if(s)LB.pos={x:s.x,y:s.y};$('#mOv').classList.add('lr');labPaintRoom();labTop();labAv(false);labNear();var c=$('#lRoom .lst.cur');if(c)c.focus();}
function rmEnsure(){if(ROOM&&LB.win<0)rmShow(mr.idx);}
function labRoomHtml(){
  var o='<svg viewBox="0 0 1400 796" width="1400" height="796" id="lSvg" role="group" aria-label="'+(ROOM?'공장':'연구실')+'"><defs><linearGradient id="lDg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#35e0e8" stop-opacity=".06"/><stop offset="1" stop-color="#35e0e8" stop-opacity=".6"/></linearGradient></defs>'
   +'<g id="lBg" pointer-events="none" aria-hidden="true"><image id="lMapImg" href="art/'+LM.maps[LM.k].img+'.jpg" x="0" y="0" width="1400" height="796" preserveAspectRatio="xMidYMid slice"/></g>';
  LM.maps.forEach(function(m){o+=eqLay(m.st.map(function(i){return {i:i,b:EQB[ROOM?ROOM.eq:'lab'][i],pad:ROOM&&mr.part.id==='p4e'?18:0,num:i+1,fl:!!ROOM,title:ROOM?mr.part.quests[i].title:MI.lab.PLACES[i],hint:ROOM?(i?'앞 미션을 먼저 끝내요':''):(MI.lab.NEED[i]?'연구 포인트 '+MI.lab.NEED[i]+' 필요':'')};})).map(eqHtml).join('');});
  return o+lmDoor(-1)+lmDoor(1)+'<g id="lMapLb" pointer-events="none"></g><g id="lDust"></g><g id="lAv"><g id="lPad" pointer-events="none"><ellipse cx="0" cy="17" rx="50" ry="16" fill="#35e0e8" opacity=".14"/><ellipse cx="0" cy="17" rx="46" ry="14" fill="#061222" stroke="#35e0e8" stroke-width="3"/><ellipse cx="0" cy="17" rx="32" ry="9" fill="none" stroke="#35e0e8" stroke-width="2" stroke-dasharray="6 5" opacity=".7"/></g><ellipse cx="0" cy="18" rx="19" ry="6" fill="#000" opacity=".4"/><g id="lAvS"><g id="lAvB"><g id="lAvF"><g class="lch">'+labChar()+'</g></g></g></g></g></svg><div id="lFd"></div>';}
function labStart(){
  var ov=$('#mOv'),th=RTH[mr.part.id];ROOM=th?{th:th,eq:mr.part.id==='p4e'?'gas4e':th,ent:-1}:null;ov.classList.add('lr');
  if(!ROOM)mr.lab=MI.lab.newState();
  lmInit();
  if(!$('#lRoom'))ov.insertAdjacentHTML('beforeend','<div id="lRoom"></div><div id="lWin"></div>');
  $('#lRoom').innerHTML=labRoomHtml()+(ROOM?'':'<div id="lRP"></div>')+'<div class="joy" aria-label="조이스틱"><div class="jk"></div></div><button class="btn" id="lPrompt"></button>';
  LB.pos={x:160,y:640};LB.tg=null;LB.open=-1;LB.keys={};LB.win=-1;LB.res=null;LB.doc=false;LB.near=-1;LB.face=1;LB.busy=false;LB.pk='';LB.last=performance.now();
  $$('#lRoom .lst').forEach(function(g){var i=+g.dataset.s;g.onclick=function(e){e.stopPropagation();labGoTo(i);};g.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();labGoTo(i);}};});
  $('#lSvg').onclick=function(e){var r=this.getBoundingClientRect();labWalk((e.clientX-r.left)/r.width*1400,(e.clientY-r.top)/r.height*796,-1);};
  $('#lPrompt').onclick=function(){if(LB.near>=0)labOpen(LB.near);};
  $$('#lRoom .dr').forEach(function(g){var d=+g.dataset.d;g.onclick=function(e){e.stopPropagation();labWalk(LDX[d>0?1:0],LDY,-1);};g.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();labWalk(LDX[d>0?1:0],LDY,-1);}};});
  (function(){var av=$('#lAv'),f=$('#lRoom .lst');if(av&&f&&f.parentNode===av.parentNode)f.parentNode.insertBefore(av,f);})(); // 장소 이름표가 연구원 그림에 가려지지 않게, 연구원을 장소 아래 층에 둬요
lmSet(LM.k);JX.walk(null);labPaintRoom();labTop();labAv(false);
  cancelAnimationFrame(LB.raf);LB.raf=requestAnimationFrame(labLoop);LB.pick=false;}
function labOff(){ROOM=null;cancelAnimationFrame(LB.raf);LB.raf=0;LB.win=-1;LB.res=null;LB.tg=null;LB.keys={};var o=$('#mOv');if(o)o.classList.remove('lr');
  ['#lRoom','#lWin'].forEach(function(s){var e=$(s);if(e){e.innerHTML='';e.classList.remove('show');}});}
function labTop(){if(ROOM){mTop();return;}var s=mr.lab,d='',i;mr.pts=s.done.map(function(x){return x?1:0;});
  $('#mNo').textContent='장소 '+s.done.filter(Boolean).length+'/5 완료';
  for(i=0;i<5;i++)d+='<i class="'+(s.done[i]?'p':(MI.lab.can(s,i)?'c':''))+'"></i>';
  $('#mDots').innerHTML=d;$('#mScore').textContent='지금 점수 '+MI.lab.score(s)+'점';var rp=$('#lRP');if(rp)rp.textContent='연구 포인트 '+MI.lab.rp(s);}
function labPaintRoom(){$$('#lRoom .lst').forEach(function(g){var i=+g.dataset.s,nc='lst '+labCls(i);if((g.getAttribute('class')||'').indexOf('lock')>=0&&nc.indexOf('lock')<0)JX.unlock(g);g.setAttribute('class',nc);});LB.pk='';if(LM.maps.length)lmPaint();}
function labAv(mv){var a=$('#lAv');if(!a)return;a.setAttribute('transform','translate('+LB.pos.x+' '+LB.pos.y+')');$('#lAvF').setAttribute('transform','scale('+(LB.face*hk(LB.pos.y))+' '+hk(LB.pos.y)+')');a.classList.toggle('mv',!!mv);heroFrame(mv);JX.walk(!!mv,LB.pos.x,LB.pos.y,LB.face);}
function labPlace(x,y){LB.pos.x=lcl(x,50,1350);LB.pos.y=lcl(y,430,750);}
function labWalk(x,y,open){if(!labOn()||mBlocked()||LB.win>=0||LB.pick)return null;LB.tg={x:lcl(x,50,1350),y:lcl(y,430,750)};LB.open=open;return LB.tg;}
function labGoTo(i){if(!labOn()||mBlocked()||LB.win>=0||LB.pick)return null;var S=labSt();
  if(lmOf(i)<0)return null;if(!lmHas(i))lmGo(lmOf(i),0);
  if(Math.hypot(S[i].x-LB.pos.x,S[i].y-LB.pos.y)<LNEAR){LB.tg=null;LB.open=-1;return labOpen(i);}
  return labWalk(S[i].x,S[i].y,i);}
function labLoop(t){LB.raf=requestAnimationFrame(labLoop);var dt=Math.min(.05,Math.max(0,(t-LB.last)/1000));LB.last=t;labStep(dt);}
function labStep(dt){
  if(!labOn())return;
  var can=LB.win<0&&!mBlocked()&&!LB.pick,k=LB.keys,dx=0,dy=0,mv=false;
  if(can){dx=(k.ArrowRight||k.d?1:0)-(k.ArrowLeft||k.a?1:0);dy=(k.ArrowDown||k.s?1:0)-(k.ArrowUp||k.w?1:0);}
  var step=LSPD*dt;
  if(dx||dy){LB.tg=null;LB.open=-1;var l=Math.hypot(dx,dy);labPlace(LB.pos.x+dx/l*step,LB.pos.y+dy/l*step);if(dx)LB.face=dx>0?1:-1;mv=true;}
  else if(LB.tg&&can){var vx=LB.tg.x-LB.pos.x,vy=LB.tg.y-LB.pos.y,d=Math.hypot(vx,vy);
    if(d<=step+1){labPlace(LB.tg.x,LB.tg.y);var o=LB.open;LB.tg=null;LB.open=-1;if(o>=0)labOpen(o);}
    else{labPlace(LB.pos.x+vx/d*step,LB.pos.y+vy/d*step);if(Math.abs(vx)>1)LB.face=vx>0?1:-1;mv=true;}}
  if(can&&LB.pos.y>430&&LB.pos.y<700){if(LB.pos.x>=1310&&LM.k<LM.maps.length-1)lmDoorGo(1);else if(LB.pos.x<=90&&LM.k>0)lmDoorGo(-1);}
  labAv(mv);labNear();}
function labNear(){
  var S=labSt(),b=-1,bd=LNEAR,i,j,d,nd=0,m=LM.maps[LM.k].st,p=$('#lPrompt');if(!p)return;
  for(j=0;j<m.length;j++){i=m[j];d=Math.hypot(S[i].x-LB.pos.x,S[i].y-LB.pos.y);if(d<bd){bd=d;b=i;}}
  LB.near=b;
  if(b<0&&Math.abs(LB.pos.y-LDY)<130){if(LB.pos.x>1205&&LM.k<LM.maps.length-1)nd=1;else if(LB.pos.x<195&&LM.k>0)nd=-1;}
  LB.nd=nd;
  var hide=LB.win>=0||LB.pick||mBlocked()||(b<0?!nd:labDone(b)),can=hide?false:(nd?(nd<0||lmDone(LM.k)):labCan(b)),key=hide?'x':(nd?'d'+nd+can:b+':'+can);
  if(key===LB.pk)return;LB.pk=key;
  if(hide){p.style.display='none';return;}
  p.style.display='block';p.style.left=(nd?lcl(LDX[nd>0?1:0],130,1270):S[b].x)+'px';p.style.top=(nd?LDY-210:S[b].y+36)+'px';p.textContent=nd?(can?(nd>0?'E 키로 다음 장소로':'E 키로 앞 장소로'):(ROOM?'앞 미션을 먼저 끝내요':'앞 장소를 먼저 끝내요'+doorNeed())):(can?'E 키로 열기':labLockTxt(b));p.classList.toggle('lk',!can);}
function labOpen(i){
  if(!labOn()||mBlocked()||LB.win>=0||LB.pick)return null;
  if(lmOf(i)<0)return null;if(!lmHas(i))lmGo(lmOf(i),0);
  if(ROOM){if(i<mr.idx){note('이미 끝난 미션이에요.');return null;}if(i>mr.idx){sfx('bad');note('앞 미션을 먼저 끝내요.');return null;}sfx('start');return rmShow(i);}
  var s=mr.lab;
  if(s.done[i]){note('이미 끝난 장소예요.');return null;}
  if(!MI.lab.can(s,i)){sfx('bad');note('연구 포인트 '+MI.lab.NEED[i]+'이 필요해요. 앞 장소를 먼저 끝내요.');return null;}
  LB.win=i;LB.res=null;LB.keys={};LB.tg=null;LB.open=-1;LB.busy=false;mvals=i===2?{V:'500'}:{};sfx('start');
  labWin();$('#lWin').classList.add('show');labNear();setTimeout(function(){labGuide(i);},250);
  var f=$('#lWin [data-k]')||$('#lwGo');if(f&&!f.disabled)f.focus();return i+1;}
function labClose(){
  if(LB.win<0)return;
  if(ROOM){rmBack(-1);return;}
  LB.win=-1;LB.res=null;LB.busy=false;var w=$('#lWin');w.classList.remove('show');w.innerHTML='';LB.pk='';LB.keys={};labNear();}
function labWin(){
  var i=LB.win,q=LQ(i),res=LB.res,w=$('#lWin');
  w.innerHTML='<div class="lwh"><span class="kick" style="margin:0">장소 '+(i+1)+'/5</span><b>'+gh(MI.lab.PLACES[i])+'</b><span class="lwp">이 장소 '+MI.lab.left(mr.lab,i)+'점'+(mr.lab.miss[i]?' (점수 '+(MI.lab.PTS[i]-MI.lab.left(mr.lab,i))+'점 깎였어요)':'')+(MI.lab.RP[i]?', 보상 연구 포인트 '+MI.lab.RP[i]:'')+'</span><button class="rbtn sm" id="lwX" title="닫기 (Esc)" aria-label="닫기"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
   +'<div class="lwb'+(res?' res':'')+'"><div class="lwc" id="lwL">'+labLeft(q,i)+'</div>'+(res?'':'<div class="lwc" id="lwM">'+labMid(q,i)+'</div>')+'<div class="lwc" id="lwR">'+(res?labRes(res,i):labIn(q,i))+'</div></div>'
   +(res?'':'<div class="lwf"><button class="btn" id="lwGo"'+(i===0&&!LB.doc?' disabled':'')+'>'+LGO[i]+'</button></div>');
  $('#lwX').onclick=labClose;
  var go=$('#lwGo'),dc=$('#lwDoc'),ms=$('#lwMeas'),nx=$('#lwNx'),rt=$('#lwRt');
  if(go)go.onclick=labGo;
  if(dc)dc.onclick=function(){LB.doc=true;labWin();var g=$('#lwGo');if(g)g.focus();};
  if(ms)ms.onclick=labMeasure;var ld=$('#lwLd');if(ld)ld.onclick=labLoad;
  if(nx)nx.onclick=function(){labClose();if(mr.lab.over){mr.over=mr.lab.over;mShowEnd();}else{sfx('done');var nx=mr.lab.done.indexOf(false);if(nx<0)return;note('다음 장소로 가요: '+MI.lab.PLACES[nx]);labGoTo(nx);}};
  if(rt)rt.onclick=function(){if(res.redo>=0){labClose();note(MI.lab.PLACES[res.redo]+'부터 다시 해요.');}else{LB.res=null;labWin();var f=$('#lWin [data-k]');if(f)f.focus();}};
  $$('#lWin [data-k]').forEach(function(e){var inp=q.inputs.filter(function(x){return x.key===e.dataset.k;})[0];
    if(e.tagName==='BUTTON'){e.onclick=function(){var o=inp.options.filter(function(x){return String(x[0])===e.dataset.v;})[0];mvals[inp.key]=o[0];$$('#lWin [data-k="'+inp.key+'"]').forEach(function(b){b.classList.toggle('on',b===e);});labUpd();};}
    else{e.oninput=function(){mvals[inp.key]=e.value;labUpd();};e.onkeydown=function(ev){if(ev.key==='Enter')labGo();};}});
  $$('#lWin .stp button').forEach(function(b){b.onclick=function(){var v=parseFloat(mvals.V);if(isNaN(v))v=500;v=lcl(Math.round(v+(+b.dataset.d)),100,3000);mvals.V=String(v);var e=$('#mi_V');if(e)e.value=v;labUpd();};});
  labUpd();}
// 장소마다 '필요한 재료' 카드(아이콘과 이름). 정답이 되는 값은 담지 않아요
var LMAT=[[['doc','연구 의뢰서']],[['jar','NaCl'],['jar','설탕'],['jar','포도당'],['calc','농도 계산기']],[['jar','NaCl 용질'],['drop','물(용매)'],['beaker','비커'],['dev','용액 제조 장치'],['dial','농도 조절 다이얼']],[['mem','반투막 실험 장치'],['drop','물 분자'],['dot','용질 입자'],['meter','삼투 농도 측정기']],[['flask','최종 용액'],['dev','품질 검사 장치']]];
function labMatIcon(k){var B=LC.B,D=LC.D,W=LC.W,L=LC.L,A=LC.A,G=LC.G,P=LC.P;
  return {doc:'<rect x="9" y="4" width="22" height="32" rx="3" fill="'+W+'"/><path d="M13 12h14M13 19h14M13 26h9" stroke="'+B+'" stroke-width="2.5" stroke-linecap="round"/>',
  jar:'<rect x="9" y="12" width="22" height="24" rx="5" fill="'+P+'" stroke="'+D+'" stroke-width="2.5"/><rect x="12" y="5" width="16" height="7" rx="2" fill="'+D+'"/>',
  calc:'<rect x="7" y="4" width="26" height="32" rx="4" fill="'+P+'" stroke="'+D+'" stroke-width="2.5"/><rect x="11" y="8" width="18" height="8" rx="2" fill="'+G+'" opacity=".6"/><path d="M12 23h4M18 23h4M24 23h4M12 30h4M18 30h4M24 30h4" stroke="'+D+'" stroke-width="3" stroke-linecap="round"/>',
  drop:'<path d="M20 5 C20 5 8 20 8 27 a12 12 0 0 0 24 0 C32 20 20 5 20 5Z" fill="'+L+'" fill-opacity=".75" stroke="'+B+'" stroke-width="2.5"/>',
  beaker:'<path d="M9 6 V32 Q9 36 13 36 H27 Q31 36 31 32 V6" fill="none" stroke="'+D+'" stroke-width="3" stroke-linecap="round"/><path d="M10 20 H30 V32 Q30 35 27 35 H13 Q10 35 10 32Z" fill="'+L+'" fill-opacity=".55"/>',
  dev:'<rect x="5" y="9" width="30" height="24" rx="5" fill="'+P+'" stroke="'+D+'" stroke-width="2.5"/><circle cx="14" cy="21" r="5" fill="none" stroke="'+A+'" stroke-width="2.5"/><path d="M23 17h8M23 24h8" stroke="'+D+'" stroke-width="3" stroke-linecap="round"/>',
  dial:'<circle cx="20" cy="21" r="14" fill="'+P+'" stroke="'+D+'" stroke-width="2.5"/><path d="M20 21 L28 12" stroke="'+A+'" stroke-width="3.5" stroke-linecap="round"/><circle cx="20" cy="21" r="3" fill="'+D+'"/>',
  mem:'<rect x="5" y="8" width="30" height="26" rx="4" fill="'+L+'" fill-opacity=".2" stroke="'+D+'" stroke-width="2.5"/><path d="M20 6V36" stroke="'+A+'" stroke-width="3" stroke-dasharray="4 3"/>',
  dot:'<circle cx="14" cy="15" r="6" fill="'+W+'"/><circle cx="26" cy="27" r="6" fill="'+W+'"/>',
  meter:'<rect x="5" y="9" width="30" height="24" rx="5" fill="'+P+'" stroke="'+D+'" stroke-width="2.5"/><path d="M12 27 A9 9 0 0 1 28 27" fill="none" stroke="'+D+'" stroke-width="3"/><path d="M20 27 L25 19" stroke="'+A+'" stroke-width="3" stroke-linecap="round"/>',
  flask:'<path d="M16 4 H24 V16 L33 32 Q35 36 30 36 H10 Q5 36 7 32 L16 16Z" fill="'+L+'" fill-opacity=".45" stroke="'+B+'" stroke-width="2.5" stroke-linejoin="round"/>'}[k]||'';}
function labMat(i){return '<div class="lmat"><h4>필요한 재료</h4><div class="lmr">'+LMAT[i].map(function(m){return '<span class="lmi"><svg viewBox="0 0 40 40" width="28" height="28" aria-hidden="true">'+labMatIcon(m[0])+'</svg>'+gh(m[1])+'</span>';}).join('')+'</div></div>';}
function labLeft(q,i){return labMat(i)+'<h2>'+gh(q.title)+'</h2><div class="goal">'+gh(q.goal)+'</div><h4>요구 조건</h4><ul>'+q.req.map(function(r){return '<li>'+gh(r)+'</li>';}).join('')+'</ul><h4>'+(i===0||i===4?'안내':'계산에 쓰는 값')+'</h4><div class="facts">'+q.facts.map(gh).join('<br>')+(i===3&&mr.lab.data.calc?'<br>'+gh('앞서 계산한 NaCl의 몰 농도는 약 '+(Math.round(MI.lab.molar(mr.lab.data.calc.g,mr.lab.data.calc.V)*1000)/1000)+' M이에요.'):'')+'</div>';}
function labMolTxt(){var c=mr.lab.data.calc,M=Math.round(MI.lab.molar(c.g,c.V)*1000)/1000;return gh(c.g+' g ÷ 58.5 g/mol = '+Math.round(c.g/58.5*1000)/1000+' mol이고, 용액 '+Math.round(c.V)/1000+' L 안에 들어 있어요. 그래서 몰 농도는 약 '+M+' M이에요.');}
function labDp(){var g=parseFloat(mvals.g),V=parseFloat(mvals.V);if(isNaN(g)||g<0||isNaN(V)||V<=0)return '';var r=MI.lab.live({g:g,V:V,how:mvals.how||'fill'});return r.pct==null?'':'지금 눈금 부피 '+Math.round(V)+' mL에서 농도 '+(Math.round(r.pct*1000)/1000)+'%';}
function labIn(q,i){
  if(i===0||i===4)return '<h3>입력</h3><p class="dim">이 장소에는 적을 값이 없어요. 아래 버튼으로 진행해요.</p>';
  return '<h3>입력</h3>'+q.inputs.map(function(x){var h=mInput(x);if(i===2&&x.key==='V')h=h.replace('</div></div>','</div><div class="stp">'+[-100,-10,10,100].map(function(d){return '<button class="pill" data-d="'+d+'" aria-label="'+(d>0?'올리기 ':'내리기 ')+Math.abs(d)+' mL">'+(d>0?'+':'')+d+'</button>';}).join('')+'</div><div class="dpr" id="lwDp">'+labDp()+'</div></div>');return h;}).join('');}
function labFlask(tf,extra){return '<clipPath id="l_cp"><path d="M-10 0 V50 L-62 150 Q-70 176 -44 178 H44 Q70 176 62 150 L10 50 V0"/></clipPath><g transform="'+tf+'"><g clip-path="url(#l_cp)"><rect id="l_lq" class="tr" x="-80" y="0" width="160" height="178" fill="'+LC.L+'" fill-opacity=".5" style="transform-origin:0 178px;transform:scaleY(0)"/></g>'
  +'<path d="M-10 0 V50 L-62 150 Q-70 176 -44 178 H44 Q70 176 62 150 L10 50 V0" fill="none" stroke="'+LC.B+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>'
  +'<g id="l_mk" class="tr" style="transform:translateY(178px)"><line x1="-76" x2="76" y1="0" y2="0" stroke="'+LC.A+'" stroke-width="3" stroke-dasharray="6 4"/><text x="-80" y="-5" font-size="12" fill="'+LC.A+'">눈금선</text></g>'+(extra||'')+'</g>';}
function labMid(q,i){
  var B=LC.B,D=LC.D,W=LC.W,P=LC.P,o='<h3>장치</h3>';
  if(i===0)return o+'<div class="ldoc">'+(LB.doc?'<div class="paper">'+q.doc.map(function(t,k){return k?'<p>'+gh(t)+'</p>':'<h5>'+gh(t)+'</h5>';}).join('')+'</div>':'<div class="paper shut">의뢰서가 봉투에 들어 있어요.</div><button class="btn gh" id="lwDoc">의뢰서 열기</button>')+'</div>';
  if(i===1)return o+'<div class="art"><svg viewBox="0 0 400 260" aria-hidden="true">'+[['NaCl','nacl',16],['설탕','sugar',98],['포도당','glucose',180]].map(function(r){return '<rect id="l_j'+r[1]+'" class="tr" x="20" y="'+r[2]+'" width="130" height="64" rx="14" fill="'+P+'" stroke="'+B+'" stroke-width="3"/><text x="85" y="'+(r[2]+39)+'" font-size="17" font-weight="800" fill="'+W+'" text-anchor="middle">'+gh(r[0])+'</text>';}).join('')+labFlask('translate(290 40) scale(.85)')+'<text x="290" y="228" font-size="13" fill="'+D+'" text-anchor="middle">부피 플라스크</text></svg></div>'+labCalc();
  if(i===2)return o+'<div class="art"><svg viewBox="0 0 400 260" aria-hidden="true">'+labFlask('translate(140 24)')+'<text x="200" y="14" font-size="14" font-weight="800" fill="'+W+'" text-anchor="middle">용액 제조 장치</text><path d="M14 120 V204 Q14 212 22 212 H54 Q62 212 62 204 V120" fill="none" stroke="'+D+'" stroke-width="3.5" stroke-linecap="round"/><path d="M16 160 H60 V204 Q60 210 54 210 H22 Q16 210 16 204Z" fill="'+LC.L+'" fill-opacity=".5"/><text x="38" y="230" font-size="13" fill="'+D+'" text-anchor="middle">비커</text><rect x="262" y="226" width="110" height="10" rx="4" fill="'+B+'"/><ellipse id="l_sl" class="tr" cx="317" cy="222" rx="40" ry="12" fill="'+W+'" fill-opacity=".9" style="transform-origin:317px 234px;transform:scale(0)"/><text x="317" y="254" font-size="13" fill="'+D+'" text-anchor="middle">NaCl</text></svg></div><div class="lv" id="lwLv"></div>';
  if(i===3)return o+'<div class="art"><svg viewBox="0 0 400 290" aria-hidden="true"><rect id="l_tk" x="40" y="50" width="140" height="170" rx="14" fill="'+LC.L+'" fill-opacity=".3" stroke="'+B+'" stroke-width="3"/><rect x="220" y="50" width="140" height="170" rx="14" fill="'+LC.L+'" fill-opacity=".12" stroke="'+B+'" stroke-width="3"/>'
    +'<line x1="200" x2="200" y1="40" y2="230" stroke="'+LC.A+'" stroke-width="4" stroke-dasharray="7 5"/><text x="200" y="28" font-size="14" font-weight="800" fill="'+LC.A+'" text-anchor="middle">반투막</text><text x="110" y="246" font-size="13" fill="'+D+'" text-anchor="middle">만든 NaCl 용액</text><text x="290" y="246" font-size="13" fill="'+D+'" text-anchor="middle">순수한 물</text>'
    +'<g id="l_pt">'+[[70,90],[120,140],[90,190],[150,100],[140,200]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="7" fill="'+W+'"/>';}).join('')+'</g>'
    +[[0,100,'a'],[.5,150,'b'],[1,190,'a'],[1.4,125,'b'],[.8,170,'a']].map(function(p){return '<circle class="lmw'+(p[2]==='a'?'2':'1')+'" cx="200" cy="'+p[1]+'" r="4.5" fill="'+LC.L+'" style="animation-delay:-'+p[0]+'s"/>';}).join('')+'<circle cx="120" cy="272" r="5" fill="'+LC.L+'"/><text x="130" y="277" font-size="13" fill="'+D+'">물 분자</text><circle cx="230" cy="272" r="7" fill="'+W+'"/><text x="242" y="277" font-size="13" fill="'+D+'">용질 입자</text></svg></div>'
    +'<div class="lmeas"><button class="btn gh" id="lwLd"'+(mr.lab.loaded?' disabled':'')+'>용액 넣기</button><button class="btn gh" id="lwMeas"'+(mr.lab.loaded?'':' disabled')+'>측정</button><span id="lwMv">'+(mr.lab.measured?labMeasTxt():(mr.lab.loaded?'용액을 넣었어요. 측정 버튼을 눌러요':'먼저 용액 넣기 버튼을 눌러요'))+'</span></div><p class="dim" style="font-size:13px;margin:8px 0 0">교육용 단순화 모델이며 실제 의료용 용액의 안전성을 판정하는 것은 아니에요</p>';
  var rs=q.check({a:'yes'},null,mr.lab);
  return o+'<div class="art"><svg viewBox="0 0 400 190" aria-hidden="true">'+labFlask('translate(80 8) scale(.8)')+'<text x="80" y="170" font-size="13" fill="'+D+'" text-anchor="middle">최종 용액</text><rect x="236" y="40" width="140" height="110" rx="14" fill="'+P+'" stroke="'+B+'" stroke-width="3"/><rect x="252" y="54" width="108" height="34" rx="6" fill="'+LC.G+'" fill-opacity=".25"/><circle cx="268" cy="118" r="9" fill="none" stroke="'+LC.A+'" stroke-width="3"/><path d="M292 112h56M292 126h40" stroke="'+D+'" stroke-width="4" stroke-linecap="round"/><text x="306" y="170" font-size="13" fill="'+D+'" text-anchor="middle">품질 검사 장치</text></svg></div><div class="ltb"><div class="lrow hd"><span>검사 항목</span><span>목표</span><span>결과</span></div>'+rs.map(function(x){return '<div class="lrow"><span class="n">'+gh(x.label)+'</span><span>'+gh(x.t)+'</span><span>'+gh(x.i)+'</span></div>';}).join('')+'</div>';}
function labCalc(){var B=LC.B,D=LC.D,W=LC.W,P=LC.P,G=LC.G,bx=function(x,w){return '<rect x="'+x+'" y="62" width="'+w+'" height="30" rx="6" fill="#0b1626" stroke="'+LC.A+'" stroke-width="2.5" stroke-dasharray="5 3"/>';};
  return '<div class="art"><svg viewBox="0 0 400 166" aria-hidden="true"><rect x="10" y="6" width="380" height="156" rx="16" fill="'+P+'" stroke="'+B+'" stroke-width="3"/><rect x="26" y="16" width="348" height="12" rx="4" fill="'+G+'" opacity=".25"/><text x="200" y="48" font-size="15" font-weight="800" fill="'+W+'" text-anchor="middle">농도 계산기</text>'
   +'<text x="30" y="84" font-size="15" fill="'+D+'">농도(%) =</text>'+bx(118,70)+'<text x="200" y="83" font-size="18" font-weight="800" fill="'+D+'" text-anchor="middle">÷</text>'+bx(212,70)+'<text id="l_cg" x="153" y="82" font-size="15" font-weight="800" fill="'+W+'" text-anchor="middle"></text><text id="l_cv" x="247" y="82" font-size="15" font-weight="800" fill="'+W+'" text-anchor="middle"></text><text x="290" y="84" font-size="15" fill="'+D+'">· 100</text><text x="153" y="108" font-size="11" fill="'+D+'" text-anchor="middle">용질의 질량(g)</text><text x="247" y="108" font-size="11" fill="'+D+'" text-anchor="middle">용액의 부피(mL)</text><rect x="26" y="122" width="348" height="34" rx="8" fill="#0b1626" stroke="'+B+'" stroke-width="2"/><text x="40" y="145" font-size="15" fill="'+D+'">계산 결과</text><text id="l_cr" x="360" y="145" font-size="17" font-weight="800" fill="'+LC.A+'" text-anchor="end">질량과 부피를 적으면 나와요</text></svg></div>';}
function labMeasTxt(){var m=mr.lab.data.made,M=MI.lab.molar(m.g,m.vol);return 'NaCl '+(Math.round(M*1000)/1000)+' M, 이온 2개로 나뉘어요<br>'+(Math.round(M*1000)/1000)+' × 2 = '+(Math.round(M*2000)/1000)+' Osm/L, 약 '+MI.lab.osm(m.g,m.vol)+' mOsm/L';}
function labVis(){var on=!!(mr&&mr.lab.loaded);lS('l_pt','opacity',on?1:0);lS('l_tk','opacity',on?1:.35);}
function labLoad(){var r=MI.lab.load(mr.lab);if(!r){note('먼저 용액을 만들어요.');return null;}sfx('good');var b=$('#lwLd'),m=$('#lwMeas'),e=$('#lwMv');if(b)b.disabled=true;if(m)m.disabled=false;if(e)e.textContent='용액을 넣었어요. 측정 버튼을 눌러요';labVis();return r;}
function labMeasure(){if(!mr.lab.loaded){note(mr.lab.data.made?'먼저 용액 넣기 버튼을 눌러요.':'먼저 용액을 만들어요.');return null;}var r=MI.lab.measure(mr.lab);if(!r){note('먼저 용액을 만들어요.');return null;}sfx('good');var e=$('#lwMv');if(e)e.innerHTML=labMeasTxt();return r;}
function labUpd(){
  var i=LB.win;
  if(i===1){var cg=$('#l_cg'),cv=$('#l_cv');if(cg)cg.textContent=(mvals.g==null?'':String(mvals.g)).slice(0,7);if(cv)cv.textContent=(mvals.V==null?'':String(mvals.V)).slice(0,7);var cr=$('#l_cr'),gg=MI.parseNum?MI.parseNum(mvals.g):parseFloat(mvals.g),vv=MI.parseNum?MI.parseNum(mvals.V):parseFloat(mvals.V);if(cr){var ok=mvals.g!=null&&mvals.g!==''&&mvals.V!=null&&mvals.V!==''&&isFinite(gg)&&isFinite(vv)&&vv>0;cr.textContent=ok?'농도 '+(Math.round(gg/vv*100*10000)/10000)+'%':'질량과 부피를 적으면 나와요';cr.setAttribute('font-size',ok?'17':'13');}['nacl','sugar','glucose'].forEach(function(k){lS('l_j'+k,'stroke',mvals.m===k?LC.A:LC.B);});var V=parseFloat(mvals.V);lS('l_lq','transform','scaleY('+lcl(isNaN(V)?0:V/2000,0,1)+')');lS('l_mk','transform','translateY('+178*(1-lcl(isNaN(V)?0:V/2000,0,1))+'px)');}
  if(i===2){var g=parseFloat(mvals.g),W=parseFloat(mvals.V);g=isNaN(g)||g<0?0:g;W=isNaN(W)||W<0?0:W;var vol=MI.lab.vol(g,W,mvals.how||'fill');
    lS('l_lq','transform','scaleY('+lcl(vol/3000,0,1)+')');lS('l_mk','transform','translateY('+178*(1-lcl(W/3000,0,1))+'px)');lS('l_sl','transform','scale('+lcl(g/20,0,1.4)+')');
    var lv=$('#lwLv');if(lv)lv.textContent=MI.lab.live(mvals).line;var dp=$('#lwDp');if(dp)dp.textContent=labDp();}
  if(i===3)labVis();
  if(i===4){lS('l_lq','transform','scaleY(.6)');lS('l_mk','transform','translateY('+178*.4+'px)');}}
function labRes(r,i){
  var o='<h3>'+(r.pass?'통과했어요':'결과를 확인해요')+'</h3>'+whyBox(r.rows)+'<div class="lrt"><div class="lrow hd"><span>항목</span><span>목표</span><span>입력</span><span>결과</span></div>'
   +r.rows.map(function(x){return '<div class="lrow '+(x.ok?'ok':'no')+'"><span class="n">'+gh(x.label)+'</span><span>'+gh(x.t)+'</span><span>'+gh(x.i)+'</span><span class="r">'+gh(x.r)+'</span></div>'+(!x.ok&&x.hint?'<div class="lhn">'+gh(x.hint)+'</div>':'');}).join('')+'</div>';
  if(r.pass){var m=mr.lab.data.made,M=m?MI.lab.molar(m.g,m.vol):0;
    return o+'<div class="res ok"><b>통과</b> '+r.pts+'점'+(r.rp?'과 연구 포인트 '+eul(r.rp):'을')+' 받았어요.</div>'+(i===1?'<div class="ex"><b>확인</b><br>'+labMolTxt()+'</div>':'')+(i===3?'<div class="ex"><b>확인</b><br>NaCl은 물에서 이온 2개로 나뉘어요. '+(Math.round(M*1000)/1000)+' × 2 = '+(Math.round(M*2000)/1000)+' Osm/L, 곧 '+Math.round(M*2000)+' mOsm/L예요.</div>':'')+'<button class="btn nxb" id="lwNx">'+(mr.lab.over?'결과 보기':'다음 장소로')+'</button>';}
  return o+'<div class="ex"><b>풀이 힌트</b><br>'+gh(r.how)+'</div><div class="res no">'+(r.pen?'틀려서 '+r.pen+'점이 깎였어요.':'이미 0점이라 더 깎이지 않아요.')+' 이 장소에서 받을 수 있는 점수는 '+r.left+'점이에요. 통과할 때까지 다시 해도 돼요.'+(r.redo>=0?' '+gh(MI.lab.PLACES[r.redo])+'부터 다시 해야 해요.':'')+'</div><button class="btn nxb" id="lwRt">다시 계산하기</button>';}
function labGo(){
  if(LB.win<0||LB.busy||mBlocked())return;
  var i=LB.win,v=(i===0||i===4)?{a:'yes'}:mvals,bad=(i===0||i===4)?'':MI.inputError(LQ(i),mvals);
  if(i===0&&!LB.doc){note('먼저 의뢰서를 열어 읽어요.');return;}
  if(bad){note(bad);return;}
  if(i===3&&!mr.lab.measured){note(mr.lab.loaded?'먼저 측정 버튼을 눌러요.':'먼저 용액 넣기 버튼을 눌러요.');return;}
  LB.busy=true;sfx('start');var go=$('#lwGo');if(go)go.disabled=true;var run=mr;
  setTimeout(function(){LB.busy=false;if(mr!==run||LB.win!==i)return;labApply(MI.lab.submit(mr.lab,i,v),i);},calm()?0:450);}
function labApply(r,i){
  var go=$('#lwGo'),s0=JX.sc();
  if(r.invalid){note(r.msg);if(go)go.disabled=false;return r;}
  LB.res=r;sfx(r.pass?'good':'bad');labTop();labPaintRoom();labWin();if(r.pass){burst($('#mScore'));JX.pass('#lWin .lrow:not(.hd)','#lWin .res.ok',s0);}else{JX.miss('#lWin .lrow.no');if(r.pen)JX.fly('-'+r.pen,$('#lWin .lwp'),'r');}
  var f=$('#lwNx')||$('#lwRt');if(f)f.focus();return r;}
function labEnd(){labClose();var s=mr.lab;s.over=MI.lab.finish(s);mr.over=s.over;labTop();mShowEnd();}
function labDbgSub(i,v){var k=i-1;if(!mr||!mr.part.lab||k<0||k>4)return null;
  if(LB.win!==k){labClose();if(labOpen(k)==null)return {invalid:true,msg:'열 수 없어요.',pass:false,rows:[]};}
  for(var x in v)mvals[x]=v[x];
  return labApply(MI.lab.submit(mr.lab,k,(k===0||k===4)?{a:'yes'}:mvals),k);}
function labDbgFirst(){return mr&&mr.part.lab?mr.lab.done.indexOf(false)+1:0;}
var LABDBG={get pos(){return {x:Math.round(LB.pos.x),y:Math.round(LB.pos.y)};},get near(){return LB.near+1;},get win(){return LB.win+1;},get res(){return LB.res;},get state(){return mr&&mr.lab||null;},
  get stations(){return labSt().map(function(s){return {x:s.x,y:s.y};});},
  step:function(ms){var t;for(t=ms||0;t>0;t-=50)labStep(Math.min(50,t)/1000);return this.pos;},
  key:function(k,down){LB.keys[k.length===1?k.toLowerCase():k]=!!down;return LB.keys;},
  char:function(i){return i;},walk:function(i){return labGoTo(i-1);},open:function(i){return labOpen(i-1);},close:function(){labClose();return LB.win+1;},
  load:function(){return labLoad();},measure:function(){return labMeasure();},
  submit:function(i,v){if(mr&&!mr.part.lab&&ROOM){if(typeof i==='object')v=i;return window.__dbg.mission.submit(v||{});}if(typeof i==='object'){v=i;i=LB.win>=0?LB.win+1:labDbgFirst();}return labDbgSub(i,v||{});},
  solve:function(i){if(mr&&!mr.part.lab&&ROOM){if(i&&LB.win!==i-1){if(LB.win>=0)labClose();labOpen(i-1);}return window.__dbg.mission.solve();}i=i||labDbgFirst();if(!i||!mr)return null;var k=i-1;if(LB.win!==k){labClose();if(labOpen(k)==null)return null;}if(k===3&&!mr.lab.measured){labLoad();labMeasure();}return labDbgSub(i,LQ(k).ans);},
  finish:function(){if(!mr||!mr.part.lab)return null;labEnd();return mr.over;}};
addEventListener('keydown',function(e){
  if(!labOn()||e.ctrlKey||e.metaKey||e.altKey||LB.win>=0||LB.pick||mBlocked())return;
  var k=e.key.length===1?e.key.toLowerCase():e.key;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].indexOf(k)>=0){LB.keys[k]=true;e.preventDefault();}
  else if(k==='e'&&LB.near>=0)labOpen(LB.near);else if(k==='e'&&LB.nd)lmDoorGo(LB.nd);});
addEventListener('keyup',function(e){var k=e.key.length===1?e.key.toLowerCase():e.key;delete LB.keys[k];});
addEventListener('blur',function(){LB.keys={};});
// Esc: 위에 있는 닫을 수 있는 창부터 닫아요. 사건 카드와 끝 화면은 닫지 않아요. [창 id, 닫는 함수]
var CLOSERS=[['small',function(){$('#small').classList.remove('show');}],['dlg',function(){dlgClose(-1);}],['gateOv',closeGate],['quizOv',closeQuiz],['pick',function(){$('#pick').classList.remove('show');}],['trOv',closeTr],['labOv',closeLab],['evoOv',closeEvo],['menu',function(){closeMenu();}],['mMenu',mMenuClose],['mBrief',function(){$('#mBrief').classList.remove('show');}],['lWin',labClose],['coach',function(){coach(-1);}],['tip',function(){if(tipCur){tipDone(tipCur);tipCur=null;}tipHide();}]];
function escClose(){if(!$('#dlg').classList.contains('show')&&($('#event').classList.contains('show')||$('#end').classList.contains('show')))return;
  for(var i=0;i<CLOSERS.length;i++){var e=document.getElementById(CLOSERS[i][0]);if(e&&(e.classList.contains('show')||e.style.display==='block')){CLOSERS[i][1]();return;}}}
addEventListener('keydown',function(e){if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){escClose();return;}
  if(!st||$$('.ov.show').length||smallOpen())return;
  if(e.code==='Space'){var a=document.activeElement; // 입력 칸, 글 상자, 요약 줄, 약 성능 줄에서만 스페이스를 그 요소에 맡겨요. 버튼에 포커스가 있어도 멈춤과 계속만 해요
    if(a&&a.matches&&a.matches('input,textarea,summary,.st'))return;e.preventDefault();spaceDown=true;if(!e.repeat)toggle();}
  else if(e.key==='1'||e.key==='2')setSpeed(+e.key);});
addEventListener('keyup',function(e){if(e.code==='Space'&&spaceDown){spaceDown=false;e.preventDefault();}}); // 포커스된 버튼이 스페이스를 떼는 순간 눌리지 않게 해요

// ---------- HUD ----------
function build(){
  $('#gBg').innerHTML='<image href="art/alz1.jpg" x="0" y="0" width="1400" height="796" preserveAspectRatio="xMidYMid slice"/>'; // 실험실 그림을 어둡게 깔아요
  $('#hudTop').innerHTML='<div class="gz"><div class="l">인지 기능 <b id="vCog"></b></div><div class="bar"><i id="bCog" style="background:var(--blue)"></i></div></div>'+
   '<div class="gz"><div class="l">신뢰도 <b id="vTr"></b></div><div class="bar"><i id="bTr" style="background:var(--green)"></i></div></div>'+
   '<div class="gz" title="뇌 전체 아밀로이드 평균. 20 미만이 목표"><div class="l">아밀로이드 <b id="vAmy"></b></div><div class="bar"><i id="bAmy" style="background:var(--amber)"></i></div></div>'+
   '<div class="gz" title="100%가 되면 경쟁사가 먼저 허가를 받아요"><div class="l">경쟁사 승인까지 <b id="vRv"></b></div><div class="bar"><i id="bRv" style="background:var(--red)"></i></div></div>';
  $('#mats').innerHTML='<div class="matH">실험실 원료<br><small>화합물 합성에 써요<br>(한정 재고)</small></div>'+['C','H','O','N'].map(function(a){return '<div class="mat" title="'+ATOMTIP+'" id="m'+a+'"><b>'+a+'</b><i>'+ATOM[a]+'</i><span></span></div>';}).join('')+'<button class="btn" id="bLab" style="padding:6px 12px;font-size:13px">실험실 열기</button>';
  
  var rows=[['up','뇌 장벽 통과율','약이 뇌 혈관벽을 넘어 뇌에 들어가는 비율. 높을수록 좋아요.'],['th','표적에 붙는 정도','뇌 속 약 중 병의 원인(아밀로이드)에 실제로 붙는 비율.'],['cl','찌꺼기 제거 속도','아밀로이드를 주당 얼마나 지우나.'],['ts','타우 번짐 속도','1.00이 기본. 낮을수록 타우가 천천히 번져요.'],['ar','부작용 위험 (월)','뇌 부종·출혈 부작용이 생길 위험(월 기준). 높으면 신뢰도가 깎여요.']];
  $('#stats').innerHTML=rows.map(function(r){return '<div class="st" role="button" tabindex="0" aria-expanded="false" id="s_'+r[0]+'"><div class="l"><span>'+r[1]+'</span><b></b></div><div class="bar"><i></i></div><small>'+r[2]+'</small></div>';}).join('');
  $$('#stats .st').forEach(function(e){function tg(){e.setAttribute('aria-expanded',e.classList.toggle('open'));}e.onclick=tg;e.onkeydown=function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();tg();}};});
  seenOwned=st.owned.length;seenAria=st.ariaCount;$('#rp').textContent=String(Math.floor(st.rp));
  paint();
}
function setS(k,txt,pct,val,goodUp){var e=$('#s_'+k),lv=goodUp?(pct>=40?2:pct>=15?1:0):(pct<=25?2:pct<=60?1:0);var bb=e.querySelector('b');bb.className=['v-b','v-w','v-g'][lv];bb.textContent=txt+' · '+(goodUp?['부족','보통','좋음']:['높음','보통','낮음'])[lv];e.querySelector('i').style.width=Math.max(2,Math.min(100,pct))+'%';JX.bar(e.querySelector('i'),Math.max(2,Math.min(100,pct)));var p=prev[k];prev[k]=val;if(p!==undefined&&Math.abs(p-val)>1e-9){var up=val>p;e.classList.remove('fu','fd');void e.offsetWidth;e.classList.add(up===goodUp?'fu':'fd');}}
function shake(){if(calm())return;var g=$('#game');g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake');setTimeout(function(){g.classList.remove('shake');},300);}
function paint(){
  if(!$("#vCog"))return;
  if(st.owned.length>seenOwned){var si=-1;prevPipe.forEach(function(id,i){if(id&&!(st.pipeline[i]&&st.pipeline[i].nodeId===id))si=i;});sfx('done');burst($$('#pipe .slot')[si]||$('#bEvo'));var jxEl=$$('#pipe .slot')[si]||$('#bEvo');if($('#evoOv').classList.contains('show')){renderTree();jxEl=$('#tree .nd[data-id="'+st.owned[st.owned.length-1]+'"]')||jxEl;}JX.ring(jxEl);}
  seenOwned=st.owned.length;
  if(st.ariaCount>seenAria){sfx('aria');shake();JX.vig();var tv=$('#vTr');tv.classList.remove('tflash');void tv.offsetWidth;tv.classList.add('tflash');}
  seenAria=st.ariaCount;
  var d=st.drug,dv=derive(st),am=amyAvg(st);
  var rv=String(Math.floor(st.rp));if($('#rp').textContent!==rv){var rd=+rv-(+$('#rp').textContent||0);$('#rp').textContent=rv;JX.rp(rd);}
  $('#date').innerHTML='<b>'+Math.floor(st.week)+'주</b> / '+K.TOTAL_WEEKS+'주';
  $('#vCog').textContent=Math.max(0,st.cognition).toFixed(0)+'%';$('#bCog').style.width=Math.max(0,st.cognition)+'%';
  $('#vTr').textContent=Math.max(0,st.trust).toFixed(0);$('#bTr').style.width=Math.max(0,Math.min(100,st.trust))+'%';
  $('#vAmy').textContent=am.toFixed(0)+' (목표 20 미만)';$('#bAmy').style.width=am+'%';
  $('#vRv').textContent=st.rival.toFixed(0)+'%'+(st.rivalWon?' 승인됨':'');$('#bRv').style.width=st.rival+'%';
  [['bCog',Math.max(0,st.cognition)],['bTr',Math.max(0,Math.min(100,st.trust))],['bAmy',am],['bRv',st.rival]].forEach(function(x){JX.bar($('#'+x[0]),x[1],x[0]==='bAmy'||x[0]==='bRv');});
  ['C','H','O','N'].forEach(function(a){$('#m'+a+' span').textContent=st.atoms[a];});
  setS('up',d.uptake.toFixed(d.uptake<1?2:1)+'%',Math.log10(d.uptake*10+1)/3*100,d.uptake,true);
  setS('th',(dv.theta*100).toFixed(0)+'%',dv.theta*100,dv.theta,true);
  setS('cl',(dv.clear*100).toFixed(2)+'%/주',dv.clear/.1*100,dv.clear,true);
  setS('ts',(dv.tauSpread/K.SPREAD_RATE).toFixed(2)+'배',dv.tauSpread/K.SPREAD_RATE*50,dv.tauSpread,false);
  setS('ar',(dv.aria*100).toFixed(1)+'%',dv.aria*100*4,dv.aria,false);
  var tr=trialReport(st),fc=trialForecast(st),th2='<b>시험 보고서</b> '+tr.ko+'<br><span class="dim">'+tr.tip+'</span><br><span class="'+(fc.pass?'good':'warn')+'">'+trialLine(fc)+'</span>';if($('#trial').dataset.h!==th2){$('#trial').dataset.h=th2;$('#trial').innerHTML=th2;}
  var tb=$('#bTrial');if(tb){var cd=Math.ceil((st.trialNext||0)-st.week);tb.innerHTML=cd>0?'시험<br>'+cd+'주':'임상<br>시험 '+trialCost(st);}
  $('#doseV').textContent=st.dose.toFixed(1);$('#dose').value=st.dose;
  $('#raw').innerHTML='분자량 '+(d.MW>1e4?(d.MW/1000).toFixed(0)+' kDa':d.MW.toFixed(0)+' Da')+(d.type==='ab'?' (항체)':' (소분자)')+' · Kd '+d.Kd.toFixed(2)+' · BBB점수 '+d.bbbScore.toFixed(2)+(d.type==='ab'?'':' · logP '+d.logP.toFixed(1)+' · HBD '+d.HBD+' · TPSA '+d.TPSA.toFixed(0));
  st.regions.forEach(function(r){var e=regEl[r.id],hot=r.tau>K.TAU_THRESHOLD;e.c.setAttribute('fill-opacity',(r.tau/100*.85).toFixed(2));
    e.c.setAttribute('stroke-opacity',hot?(.35+.55*Math.abs(Math.sin(st.week*.25))).toFixed(2):0);e.t.textContent=r.tau.toFixed(0);JX.tau(r.id,hot);
    var n=Math.round(r.amy/100*7);if(n!==e.n){e.n=n;e.amy.innerHTML='';var s=e.sz;for(var i=0;i<n;i++){var a=i*2.399+r.xy[0],rad=s*(.35+.65*((i*37%10)/10));el('circle',{cx:r.xy[0]+Math.cos(a)*rad*.9,cy:r.xy[1]+Math.sin(a)*rad*.6,r:s<15?1.6:2.3,fill:'#ffb454','pointer-events':'none'},e.amy);}}});
  var key=st.bubbles.map(function(b){return b.id;}).join(',');
  if(key!==bubKey){bubKey=key;bubG.innerHTML='';st.bubbles.forEach(function(b){var g=el('g',{class:'bub'},bubG);el('circle',{cx:b.x,cy:b.y,r:26,fill:'#000','fill-opacity':0},g);el('circle',{cx:b.x,cy:b.y,r:13,fill:b.rv?'#3da5ff':'#3fe08a',stroke:b.rv?'#c4e4ff':'#b9ffd5','stroke-width':2},g);var t=el('text',{x:b.x,y:b.y+3.5,'text-anchor':'middle','font-size':8.5,'font-weight':900,fill:'#05301a','pointer-events':'none'},g);t.textContent=b.rv?'경쟁사':'논문';if(b.rv)t.setAttribute('font-size',7);g.onclick=function(){var rt=JX.pitch();JX.bub(b);collectBubble(st,b.id);sfx('bubble',rt);};});}
  var ph='';st.pipeline.forEach(function(p,i){ph+=p?'<div class="slot run" data-i="'+i+'">'+ico(p.nodeId,16)+' <b>'+EASY[p.nodeId][0]+'</b><div class="pb"><i></i></div><div class="sr"><span>'+CONDK[p.cond]+(p.mult<1?' <span class="w">수율 저하</span>':'')+'</span><button class="sc" data-c="'+i+'" aria-label="'+EASY[p.nodeId][0]+' 합성 취소">취소</button></div></div>':'<div class="slot empty">'+(i===0?'개발 버튼으로 시작':'빈 칸 '+(i+1))+'</div>';});
  if($('#pipe').dataset.h!==ph){$('#pipe').dataset.h=ph;$('#pipe').innerHTML=ph;}
  st.pipeline.forEach(function(p,i){if(p){var pe=$('#pipe [data-i="'+i+'"] .pb i');if(pe)pe.style.width=(p.progress*100).toFixed(0)+'%';}});
  prevPipe=st.pipeline.map(function(p){return p&&p.nodeId;});
  var nx0=nextRec(),sm=st.regions.filter(function(r){return r.id==='sm';})[0],hot=sm.tau>=25||st.cognition<60||st.trust<40||st.rival>=80;
  $('#danger').classList.toggle('on',hot&&!st.over);
  var g=$('#goal'),run=st.pipeline.filter(Boolean)[0],gt='';
  if(!st.owned.length&&!run&&nx0){var cc=nodeCost(st,nx0[0]).rp;gt='<b>지금 할 일</b> 왼쪽 아래 <b>개발</b> 버튼을 눌러 「'+EASY[nx0[0]][0]+'」부터 만드세요. 필요한 연구점수는 '+cc+'점이에요'+(st.rp>=cc?'.':' (지금 '+Math.floor(st.rp)+'점, 조금 모아야 해요).');}
  else if(run&&!nx0){gt='<b>지금 할 일</b> 합성이 끝나길 기다리세요.';}
  else if(nx0){var c2=nodeCost(st,nx0[0]).rp;gt=st.rp>=c2?'<b>지금 할 일</b> 연구점수가 '+Math.floor(st.rp)+'점이에요. 「'+EASY[nx0[0]][0]+'」부터 개발하세요 (필요 '+c2+'점).':'<b>지금 할 일</b> 연구점수를 모으는 중이에요. 「'+EASY[nx0[0]][0]+'」까지 '+Math.ceil(c2-st.rp)+'점 남았어요.';}
  else gt='<b>지금 할 일</b> 투여량을 조절하며 사건에 대비하세요.';
  if(run)gt+=' <span class="dim">합성 중: '+EASY[run.nodeId][0]+' (약 '+Math.ceil(run.total*(1-run.progress)/(st.speed*K.WEEKS_PER_SEC))+'초)</span>';
  gt+='<br><span class="dim">'+PROFILES[st.profile].ko+(st.waves&&st.waves.length?' +'+st.waves.length:'')+' · </span>'+(sm.tau>=25?'<span class="w">감각운동 타우 '+sm.tau.toFixed(0)+'/50</span>':'감각운동 타우 '+sm.tau.toFixed(0)+'/50')+'<span class="dim"> · 경쟁사 '+st.rival.toFixed(0)+'%</span>';
  g.innerHTML=gt;
  var nx=nx0,h=$('#hint');
  if(nx&&!h.dataset.off){$('#hintT').innerHTML='<b>추천</b> '+ico(nx[0],16)+' '+EASY[nx[0]][0]+'<br><span class="dim">'+nx[1]+'</span>';h.style.display='block';}else h.style.display='none';
  $('#bEvo').classList.toggle('pulse',!!nx);
  $('#news').textContent=clean(st.week===0?(st.paused?'오른쪽 아래 재생 버튼이나 스페이스바로 시작해요.':'시작! 타우가 번지기 전에 약을 개발하세요.'):(st.news[0]||''));var pk=st.paused?'play':'pause',bp=$('#bPause');if(bp.dataset.k!==pk){bp.dataset.k=pk;bp.innerHTML=gl(pk,20);bp.setAttribute('aria-label',st.paused?'계속하기':'멈추기');}
  bp.classList.toggle('pulse',st.paused&&st.week===0&&!tipBusy());
  $('#x4').style.display=st.combos.indexOf('X4')>=0&&!st.earlyUsed?'block':'none';
}
$('#pipe').onclick=function(e){var b=e.target.closest('.sc');if(!b||blocked())return;var i=+b.dataset.c;dlg('합성을 취소할까요?','합성을 취소하면 투입한 자원의 50%만 돌려받아요.',[['계속 만들기',null,1],['합성 취소하기',function(){cancel(st,i);renderTree();}]]);};

// ---------- 결과 화면 ----------
var BK='neuroinc.best',SK='neuroinc.seen';
function seenGet(){var x=null;try{x=JSON.parse(localStorage.getItem(SK)||'null');}catch(e){}x=x&&typeof x==='object'?x:{};x.played=x.played||{};x.won=x.won||{};return x;}
function seenMark(win){var x=seenGet();x.played[st.company]=1;if(win)x.won[st.diff]=1;try{localStorage.setItem(SK,JSON.stringify(x));}catch(e){}return x;}
// 다음 판 권유: 안 해 본 회사, 아직 못 이긴 난이도, 못 한 도전 하나 순서
function nextRun(sn,ach){var cs=Object.keys(COMPANIES).filter(function(k){return !sn.played[k];});
  if(cs.length)return '아직 안 해 본 회사 「'+COCO[cs[0]][1]+'」에 도전해 보세요. '+COCO[cs[0]][2];
  var ds=['normal','hard','easy'].filter(function(k){return !sn.won[k];});
  if(ds.length)return '아직 이기지 못한 난이도 「'+DIFF[ds[0]].ko+'」에 도전해 보세요.';
  var a=ach.filter(function(x){return !x.ok;})[0];return a?'도전 과제 「'+a.ko+'」에 도전해 보세요.':'';}
function monthsOf(l){return Math.max(1,Math.round(l.week/4.33));}
function decName(l){return l.kind==='chem'?(EASY[l.title.split(' ')[0]]||[l.title])[0]+' 합성':clean(l.title);}
function decList(){var b=st.log.filter(function(l){return !l.good;}),g=st.log.filter(function(l){return l.good;});return {bad:b,all:b.concat(g)};}
function resultText(){var o=st.over,d=decList(),n=Math.max(0,st.log.length-d.bad.length),L=['NEURO INC. 결과',
  o.win?'등급 '+o.grade+', 승리 ('+o.why+')':'패배, '+o.why,
  '환자군 '+PROFILES[st.profile].ko+', 난이도 '+DIFF[st.diff].ko+', 회사 '+COMPANIES[st.company].name+', 시나리오 '+SCN[st.scn].ko,
  '인지 '+Math.max(0,o.cognition).toFixed(0)+'%, 신뢰도 '+Math.max(0,o.trust).toFixed(0)+', 아밀로이드 '+o.amy.toFixed(0)+', 경쟁사 진행 '+Math.min(100,st.rival).toFixed(0)+'%',
  (st.trials?'임상 시험 '+st.trials+'번 중 '+(st.trialPassed||0)+'번 통과':'임상 시험 안 함')+', 좋은 선택 '+n+'개, 아쉬운 선택 '+d.bad.length+'개'];
  if(d.bad.length)L.push('아쉬웠던 선택: '+d.bad.slice(0,5).map(function(l){return decName(l)+'('+clean(l.pick)+')';}).join(', '));
  L.push('https://neuro-inc-game.vercel.app/');return L.join('\n');}
function copyResult(btn){var tx=resultText(),old=btn.textContent;
  function fb(){dlg('결과 복사','아래 글을 모두 골라 복사해 주세요.',[['닫기']]);var ta=document.createElement('textarea');ta.id='dlgTa';ta.className='cp';ta.readOnly=true;ta.value=tx;$('#dlgB').parentNode.insertBefore(ta,$('#dlgBtns'));ta.focus();ta.select();ta.setSelectionRange(0,ta.value.length);}
  try{navigator.clipboard.writeText(tx).then(function(){btn.textContent='복사했어요';setTimeout(function(){btn.textContent=old;},2000);},fb);}catch(e){fb();}}
function rivalPill(o){var c,t;if(st.rivalWon){c=' rd';t='경쟁사가 먼저 승인';}else if(o.win){c=' bl';t='경쟁사보다 먼저 승인';}else{c='';t='경쟁사 진행 '+Math.min(100,Math.round(st.rival))+'%';}return '<span class="pill m'+c+'">'+t+'</span>';}
function gradeText(){var g=K.GRADE,x5=COMBOS.filter(function(c){return c.id==='X5';})[0].name;
  return '승리하려면 156주를 채우고 인지 기능 '+g.WIN_COG+'% 이상, 아밀로이드 '+g.WIN_AMY+' 미만이어야 해요. S는 인지 기능 '+g.S_COG+'% 이상, 신뢰도 '+g.S_TRUST+' 이상에 「'+x5+'」 조합까지 만든 경우예요. A는 인지 기능 '+g.A_COG+'% 이상이에요. 그 밖의 승리는 B예요. 경쟁사가 먼저 승인받으면 최고 B예요.';}
function showEnd(){
  var o=st.over,best=null;if(o.shown)return;o.shown=1;try{best=JSON.parse(localStorage.getItem(BK)||'null');}catch(e){}
  var rank={S:4,A:3,B:2},sc=o.win?rank[o.grade]*1000+Math.round(o.cognition):0,nb=best&&best.sc>=sc?best:{sc:sc,grade:o.win?o.grade:'-',cog:Math.round(o.cognition)};
  if(sc>0&&(!best||sc>best.sc))try{localStorage.setItem(BK,JSON.stringify(nb));}catch(e){}
  var sn=seenMark(o.win),ach=achievements(st),done=ach.filter(function(x){return x.ok;}),left=ach.filter(function(x){return !x.ok;}),nr=nextRun(sn,ach),d=decList();
  var cards=d.all.map(function(l){var g=l.good;return '<div class="card dc '+(g?'g':'b')+'"><div class="rbtn sm">'+(g?'맞음':'아쉬움')+'</div><div><b>'+Math.max(1,Math.round(l.week))+'주 · '+decName(l)+', '+clean(l.pick)+'</b><div>'+(g?'상황에 맞는 선택이었어요.':(l.best?'정답은 '+clean(l.best)+'. ':'')+clean(l.why))+'</div></div></div>';}).join('');
  var nk=o.win?advUnlock():null,second=o.win?(nk?'<div class="card adv"><b class="warn">'+ADVISORS[nk].ko+'</b>이 합류했어요. 다음 판 시작할 때 선임할 수 있어요 ('+ADVISORS[nk].d+').</div>':''):'<div class="card"><b class="warn">다음엔?</b> '+(st.profile==='advanced'?'이 환자들은 타우가 이미 퍼져 있어요. 항타우 약을 일찍 준비하세요.':st.profile==='apoe4'?'이 환자들은 부작용에 약해요. 유전자 검사와 낮은 투여량이 핵심이에요.':'이 환자들은 반응이 좋아요. 찌꺼기를 강하게 지우되 MRI는 꼭 두세요.')+'</div>';
  var cog=Math.max(0,o.cognition).toFixed(0)+'%';
  $('#endBox').innerHTML='<div class="top"><div class="gr'+(o.win?'':' l')+'" id="endGrade">'+(o.win?o.grade:gl('x',92))+'</div><div><div class="ttl">'+(o.win?'156주 완주, 승리':'패배')+'</div><div class="why"><b>시스템 관문 '+GATE.passed(st)+'/'+GATE.total+' 통과</b></div>'+(o.win?'':'<div class="why">'+o.why+'</div>')+
   '<div class="sub">'+PROFILES[st.profile].ko+' · '+DIFF[st.diff].ko+' · '+COMPANIES[st.company].name+' · '+SCN[st.scn].ko+'</div>'+
   '<div class="prow"><span class="pill m on">인지 '+cog+'</span><span class="pill m">신뢰도 '+Math.max(0,o.trust).toFixed(0)+'</span><span class="pill m">아밀로이드 '+o.amy.toFixed(0)+'</span>'+rivalPill(o)+'</div></div></div>'+second+
   
   '<div class="prow"><span class="dim" style="font-size:14px">달성한 도전</span>'+(done.length?done.map(function(a){return '<span class="pill s on">'+a.ko+'</span>';}).join(''):'<span class="dim" style="font-size:14px">아직 없어요</span>')+'</div>'+
   (left.length?'<details><summary>남은 도전 '+left.length+'개</summary><div style="margin-top:6px">'+left.map(function(a){return a.ko;}).join(' · ')+'</div></details>':'')+'<details><summary>등급 기준</summary><div style="margin-top:6px">'+gradeText()+'</div></details>'+(nr?'<div class="rule"><b>다음 판은?</b> '+nr+'</div>':'')+
   '<h3>결정 기록 · 정답과 비교</h3><div class="list">'+(cards||'<div class="rule">이번 판에는 결정 기록이 없어요.</div>')+'</div>'+
   '<div class="ft"><div class="note">모든 수치는 교육용 단순화값이에요. 사건 카드는 실제 사례에서 영감을 받은 가상 이야기예요.<br>'+(nb.grade==='-'?'최고 기록 아직 없음':'최고 기록 '+nb.grade+' (인지 '+nb.cog+'%)')+'</div><button class="btn gh" id="endCopy">결과 복사</button><button class="btn gh" id="endHome">처음 화면으로</button><button class="btn big" id="endAgain">같은 조건으로 다시</button></div>';
  $('#endCopy').onclick=function(){copyResult(this);};$('#endHome').onclick=goHome;$('#endAgain').onclick=again;
  if($('#coach').style.display==='block')coach(-1);tipHide();
  $('#end').classList.add('show');sfx(o.win?'win':'lose');if(o.win)burst($('#endGrade'));JX.slam($('#endGrade'));$$('#endBox .top .prow .pill').forEach(function(p){var m=p.textContent.match(/\d+/);if(m)JX.count(p,0,+m[0],700);});
}
// ---------- 한 번만 보이는 안내 (실험실, 임상 시험). 튜토리얼이나 창이 열려 있으면 숨고, 게임은 멈추지 않아요 ----------
var TIPS={tipLab:{h:'실험실',t:'#bLab',b:'실험실은 연구점수로 주문한 원료를 화합물로 만들어요. 그 화합물을 작용기로 약에 붙이면 약의 성능이 달라져요.',
   ok:function(){return st.week>4&&st.owned.length>=1&&st.rp>=orderCost(st);}},
 tipTrial:{h:'임상 시험',t:'#bTrial',b:'임상 시험은 지난 시험보다 눈에 띄게 나아졌을 때 통과하고, '+K.TRIAL_CD+'주에 한 번만 할 수 있어요. 통과하면 신뢰도와 연구점수를 받지만 경쟁사 속도도 '+rivPc()+'% 늘어요.',
   ok:function(){return st.owned.length>=1&&st.week>=(st.trialNext||0)&&st.rp>=trialCost(st)&&trialForecast(st).pass;}}},tipCur=null;
function tipSeen(k){try{return localStorage.getItem('neuroinc.'+k)==='1';}catch(e){return false;}}
function tipDone(k){try{localStorage.setItem('neuroinc.'+k,'1');}catch(e){}}
function tipBusy(){return $$('.ov.show').length>0||$('#coach').style.display==='block';}
function tipHide(){var t=$('#tip');t.style.display='none';$$('#bLab.hl,#bTrial.hl').forEach(function(e){e.classList.remove('hl');});}
function tipCheck(){
  if(!st||st.over)return;var t=$('#tip');
  if(tipCur){if(tipBusy())tipHide();else if(t.style.display!=='block'){t.style.display='block';$(TIPS[tipCur].t).classList.add('hl');}return;}
  if(tipBusy())return;
  Object.keys(TIPS).some(function(k){if(tipSeen(k)||!TIPS[k].ok())return false;tipCur=k;
    t.innerHTML='<b>'+TIPS[k].h+'</b><p>'+TIPS[k].b+'</p><div class="nav"><button class="btn" id="tipOk">알겠어요</button></div>';
    $('#tipOk').onclick=function(){tipDone(k);tipCur=null;tipHide();};
    t.style.display='block';$(TIPS[k].t).classList.add('hl');return true;});
}
var lastOwned=0;
function frame(t){
  if(st&&!st.over){var dt=Math.min(.25,(t-last)/1000);if(halted())acc=0;else acc+=dt;
    while(acc>=.1&&!halted()){acc-=.1;if(!st.paused&&!st.event){step(st,.1*st.speed*K.WEEKS_PER_SEC);
      if(st.lastCombo){var c=st.lastCombo;st.lastCombo=null;
        if(c.warn){sfx('alert');dlg('소분자로 바뀌었어요','뇌 장벽은 쉬워지지만 질병을 늦추는 힘(제거 속도)이 절반으로 줄었어요. 도네페질 같은 소분자 약이 증상은 완화해도 병의 진행은 못 막는 것과 같은 구도예요.',[['알겠어요']]);}
        var b=$('#banner');b.textContent='조합 보너스 해금 · '+c.name;b.style.display='block';clearTimeout(bannerT);bannerT=setTimeout(function(){b.style.display='none';},3000);}
      }}
    if(st.event&&!evOpen)showEvent();
    paint();tipCheck();if($('#evoOv').classList.contains('show')&&Math.floor(t/500)!==lastOwned){lastOwned=Math.floor(t/500);renderTree();}
    if(st.over)showEnd();
  }
  last=t;requestAnimationFrame(frame);
}
requestAnimationFrame(function(t){last=t;frame(t);});
window.__dbg={get st(){return st;},simulate:simulate,get sfxLog(){return SFXLOG.slice();},get ac(){return AC;},get sfxVia(){return SFXVIA.slice();},sbuf:SBUF,
  render:function(n){return new Promise(function(ok,no){var OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new OC(1,88200,44100),p=play(c,n,0);c.startRendering().then(function(buf){var x=buf.getChannelData(0),pk=0,a=0,b,i,sq=0;for(i=0;i<x.length;i++)if(Math.abs(x[i])>pk)pk=Math.abs(x[i]);
    if(!pk)return ok({path:p,lead:0,dur:0,peak:-99,rms:-99});while(Math.abs(x[a])<pk*.01)a++;b=x.length-1;while(Math.abs(x[b])<pk*.01)b--;for(i=a;i<=b;i++)sq+=x[i]*x[i];
    ok({path:p,lead:Math.round(a/441*10),dur:+((b+1)/44100).toFixed(3),peak:+(20*Math.log10(pk)).toFixed(1),rms:+(10*Math.log10(sq/(b-a+1))).toFixed(1)});},no);});},
  advance:function(w){var end=st.week+w,dt=.1*K.WEEKS_PER_SEC;while(st.week<end&&!st.event&&!st.over)step(st,Math.min(dt,end-st.week));return st.week;},
  paint:function(){if(st.event&&!evOpen)showEvent();paint();tipCheck();if(st.over)showEnd();},
  // 시스템 관문 디버그: gateOpen(노드 id) 창만 열기, gateNode(노드 id) 실제 개발하기 흐름, gateSubmit({키:값}) 입력하고 제출, gateRetry, gateClose, gate 현재 상태
  gateOpen:function(id){return openGate(id,null);},gateNode:function(id){onNode(id);return !!gs;},
  gateSubmit:function(v){if(!gs)return null;if(gs.phase==='fail1')gateRetry();for(var k in v)gs.vals[k]=v[k];return gateMake();},
  gateRetry:function(){gateRetry();return gs?gs.phase:null;},gateClose:function(){closeGate();},
  get gate(){return gs?{id:gs.id,phase:gs.phase,tries:gs.g.tries,shown:gs.shown}:null;}};
// ---------- 알츠하이머 입구 지도: 시작 화면과 게임 사이에 걷는 방이 하나 있어요. 모니터에 닿으면 원래대로 start(회사)로 들어가요 ----------
var AE={on:false,go:false,pos:{x:160,y:640},tg:null,open:false,keys:{},face:1,raf:0,last:0,co:null,pk:''},AEX=eqStand(AEB).x,AEY=eqStand(AEB).y;
function aeNear(){return Math.hypot(AEX-AE.pos.x,AEY-AE.pos.y)<LNEAR;}
function aeOff(){AE.on=false;AE.go=false;cancelAnimationFrame(AE.raf);AE.raf=0;AE.keys={};AE.tg=null;$('#mOv').classList.remove('ae');}
function aeAv(mv){var a=$('#lAv');if(!a)return;a.setAttribute('transform','translate('+AE.pos.x+' '+AE.pos.y+')');$('#lAvF').setAttribute('transform','scale('+(AE.face*hk(AE.pos.y))+' '+hk(AE.pos.y)+')');a.classList.toggle('mv',!!mv);heroFrame(mv);JX.walk(!!mv,AE.pos.x,AE.pos.y,AE.face);
  var n=aeNear(),p=$('#lPrompt');if(p)p.style.display=n?'block':'none';}
function aeWalk(x,y,open){if(!AE.on||AE.go)return;AE.tg={x:lcl(x,50,1350),y:lcl(y,430,750)};AE.open=open;}
function aeGo(now){if(!AE.on||AE.go)return;AE.go=true;AE.tg=null;sfx('start');var f=$('#lFd'),co=AE.co;
  function run(){aeOff();mClear();start(co);}
  if(now||calm()||!f){run();return;}f.style.transition='opacity .25s ease-in';f.style.opacity='1';setTimeout(run,260);}
function aeLoop(t){if(!AE.on)return;AE.raf=requestAnimationFrame(aeLoop);var dt=Math.min(.05,Math.max(0,(t-AE.last)/1000));AE.last=t;aeStep(dt);}
function aeStep(dt){if(!AE.on||AE.go)return;var k=AE.keys,dx=(k.ArrowRight||k.d?1:0)-(k.ArrowLeft||k.a?1:0),dy=(k.ArrowDown||k.s?1:0)-(k.ArrowUp||k.w?1:0),step=LSPD*dt,mv=false,p=AE.pos,g=AE.tg;
  if(dx||dy){AE.tg=null;AE.open=false;var l=Math.hypot(dx,dy);p.x=lcl(p.x+dx/l*step,50,1350);p.y=lcl(p.y+dy/l*step,430,750);if(dx)AE.face=dx>0?1:-1;mv=true;}
  else if(g){var vx=g.x-p.x,vy=g.y-p.y,d=Math.hypot(vx,vy);
    if(d<=step+1){p.x=g.x;p.y=g.y;AE.tg=null;var o=AE.open;AE.open=false;aeAv(false);if(o)aeGo();return;}
    p.x+=vx/d*step;p.y+=vy/d*step;if(Math.abs(vx)>1)AE.face=vx>0?1:-1;mv=true;}
  aeAv(mv);}
function aeOpen(co){
  var ov=$('#mOv');mClear();$('#start').classList.remove('show');AE.co=co;AE.on=true;AE.go=false;AE.tg=null;AE.open=false;AE.keys={};AE.face=1;AE.pos={x:160,y:640};
  ov.classList.add('lr','ae','show');
  if(!$('#lRoom'))ov.insertAdjacentHTML('beforeend','<div id="lRoom"></div><div id="lWin"></div>');
  $('#lRoom').innerHTML='<svg viewBox="0 0 1400 796" width="1400" height="796" id="lSvg" role="group" aria-label="연구 본부"><g id="lBg" pointer-events="none" aria-hidden="true"><image href="art/alz1.jpg" x="0" y="0" width="1400" height="796" preserveAspectRatio="xMidYMid slice"/></g>'
   +eqHtml(eqLay([{b:AEB,title:'뇌 분석 모니터',id:'aeSt',cls:' cur'}])[0])
   +'<g id="lMapLb" pointer-events="none"><rect x="625" y="12" width="150" height="34" rx="17" fill="#08101e" fill-opacity=".84" stroke="#35e0e8" stroke-opacity=".5" stroke-width="2"/><text x="700" y="35" text-anchor="middle" font-size="17" font-weight="800" fill="#eef4fb">연구 본부</text><circle cx="700" cy="62" r="6" fill="#ffb454" stroke="#fff" stroke-width="2"/></g>'
   +'<g id="lDust"></g><g id="lAv"><g id="lPad" pointer-events="none"><ellipse cx="0" cy="17" rx="50" ry="16" fill="#35e0e8" opacity=".14"/><ellipse cx="0" cy="17" rx="46" ry="14" fill="#061222" stroke="#35e0e8" stroke-width="3"/><ellipse cx="0" cy="17" rx="32" ry="9" fill="none" stroke="#35e0e8" stroke-width="2" stroke-dasharray="6 5" opacity=".7"/></g><ellipse cx="0" cy="18" rx="19" ry="6" fill="#000" opacity=".4"/><g id="lAvS"><g id="lAvB"><g id="lAvF"><g class="lch">'+labChar()+'</g></g></g></g></g></svg><div id="lFd"></div>'
   +'<div class="joy" aria-label="조이스틱"><div class="jk"></div></div><button class="btn" id="lPrompt">E 키로 열기</button>';
  var pr=$('#lPrompt');pr.style.left=AEX+'px';pr.style.top=(AEY+36)+'px';pr.onclick=function(){if(aeNear())aeGo();};
  $('#aeSt').onclick=function(e){e.stopPropagation();if(aeNear())aeGo();else aeWalk(AEX,AEY,true);};
  $('#aeSt').onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();if(aeNear())aeGo();else aeWalk(AEX,AEY,true);}};
  $('#lSvg').onclick=function(e){var r=this.getBoundingClientRect();aeWalk((e.clientX-r.left)/r.width*1400,(e.clientY-r.top)/r.height*796,false);};
  $('#mNo').textContent='연구 본부';$('#mDots').innerHTML='';$('#mScore').textContent='';
  JX.walk(null);aeAv(false);
  var f=$('#lFd');if(f&&!calm()){f.classList.remove('go');void f.offsetWidth;f.classList.add('go');}
  AE.last=performance.now();cancelAnimationFrame(AE.raf);AE.raf=requestAnimationFrame(aeLoop);}
addEventListener('keydown',function(e){
  if(!AE.on||AE.go||e.ctrlKey||e.metaKey||e.altKey||$('#dlg').classList.contains('show'))return;
  var k=e.key.length===1?e.key.toLowerCase():e.key;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].indexOf(k)>=0){AE.keys[k]=true;e.preventDefault();}
  else if(k==='e'&&aeNear())aeGo();});
addEventListener('keyup',function(e){var k=e.key.length===1?e.key.toLowerCase():e.key;delete AE.keys[k];});
addEventListener('blur',function(){AE.keys={};});
window.__dbg.alzEntry=function(){return AE.on;};window.__dbg.alzGo=function(){if(!AE.on)return false;aeGo(true);return true;};
// 미션 모드 디버그: start(파트 id) 브리핑 없이 시작, brief(파트 id) 브리핑까지, jump(n) n번 미션으로, submit({키:값}) 값 제출, solve() 정답 제출, event(id) 이벤트 지정(중간 미션은 'none'도 돼요), lines(['l1','l3']) 본 가동 의뢰 라인 지정, items(['철 촉매']) 보유 아이템 지정, next() 다음으로, chapterGo() 챕터 카드 닫기, end(점수 배열) 끝 화면, run 현재 진행
window.__dbg.mission={start:function(id){return mBegin(id,true);},brief:function(id){return mBegin(id,false);},
  jump:function(n){if(!mr||mr.part.lab)return null;$('#mEnd').classList.remove('show');MI.jumpTo(mr,n-1);mEnter();if(ROOM){rmShow(mr.idx);var f=labSt()[mr.idx];LB.pos={x:f.x,y:f.y};labPaintRoom();labTop();}return mr.idx+1;},
  room:function(){return !!(mr&&LB.win<0&&$('#mOv').classList.contains('lr'));},
  map:function(){return labOn()?LM.k+1:0;},goMap:function(n){if(!labOn()||LB.win>=0||n<1||n>LM.maps.length)return null;return lmGo(n-1,0);},
  trial:function(v){if(!mr)return null;rmEnsure();for(var k in v)mvals[k]=v[k];return mTrial();},submit:function(v){if(!mr)return null;if(mr.part.lab)return LABDBG.submit(v);rmEnsure();if(mph==='fail1'){mph='edit';mshown=null;}for(var k in v)mvals[k]=v[k];return mApply(MI.submit(mr,mvals));},
  solve:function(){if(mr&&mr.part.lab)return LABDBG.solve();return mr?this.submit(mView().ans):null;},
  event:function(id){if(!mr)return null;var e=MI.setEvent(mr,id);if(e)mEnter();return e?e.id:null;},
  lines:function(ks){if(!mr)return null;var l=MI.setLines(mr,ks);if(l)mEnter();return l;},
  items:function(a){if(!mr)return null;mr.items=(a||[]).slice();mEnter();return mr.items;},
  act:function(k,v){if(!mr)return null;rmEnsure();for(var x in v||{})mvals[x]=v[x];return mAct(k);},
  sim:function(v){if(!mr)return null;rmEnsure();for(var k in v)mvals[k]=v[k];return mSim();},declare:function(k,v){return mDeclare(k,v);},
  next:function(){mNext();return mr?mr.idx+1:null;},chapterGo:function(){var b=$('#mChapGo');if(b)b.click();return mr?mr.idx+1:null;},
  end:function(pts){if(!mr)mBegin('p2',true);mr.pts=pts.slice();mr.settled=true;mr.over=MI.finish(mr);mShowEnd();return mr.over;},
  lab:LABDBG,get run(){return mr;},get phase(){return mph;}};
window.__dbg.juice={names:['bubble','bubbleChain','pitch','barDrop','barRise','rp','ring','gate','tau','vignette','rowsPass','rowsMiss','scoreUp','labMiss','squash','dust','unlock','slam','count'],
  // fire(이름, 인자): 효과 하나를 바로 보여줘요. 게임 상태는 바꾸지 않고 화면 반응만 내요. 인자는 bubble {x,y,rv}, bar* 막대 id, rp 숫자, ring/tau/unlock/slam/count 대상 id나 칸 번호예요
  fire:function(n,a){var e,x;switch(n){
    case 'bubble':JX.bub({x:a&&a.x||205,y:a&&a.y||128,rv:!!(a&&a.rv)});return !calm();
    case 'bubbleChain':[0,1,2,3,4,5,6].forEach(function(k){setTimeout(function(){var r=JX.pitch();JX.bub({x:130+k*30,y:150-(k%2)*30,rv:k%3===0});sfx('bubble',r);},k*150);});return 'wait 1.2s, then read pitchLog';
    case 'pitch':return JX.pitch();
    case 'barDrop':e=$('#'+(a||'bCog'));x=e&&parseFloat(e.style.width)||50;return JX.fxDrop(e,Math.min(100,x+25),x);
    case 'barRise':e=$('#'+(a||'bCog'));x=e&&parseFloat(e.style.width)||50;return JX.fxRise(e,x);
    case 'rp':JX.rp(a||12);return true;
    case 'ring':JX.ring(typeof a==='string'?$(a):$('#bEvo'));return true;
    case 'gate':return JX.gate($('#gRight .res.ok'),a||GATE.reward(gs?nodeCost(st,gs.id).rp:20));
    case 'tau':return JX.tauFx(a||'sm');
    case 'vignette':return JX.vig();
    case 'rowsPass':return JX.pass($('#lWin .lrow')?'#lWin .lrow:not(.hd)':'#mRight .qr',$('#lWin .lrow')?'#lWin .res.ok':'#mRight .res.ok');
    case 'rowsMiss':return JX.miss($('#lWin .lrow')?'#lWin .lrow.no':'#mRight .qr.no');
    case 'scoreUp':x=JX.sc();return JX.score(Math.max(0,x-(a||5)));
    case 'labMiss':return JX.fly('-'+(a||5),$('#lWin .lwp'),'r');
    case 'squash':return JX.squash();
    case 'dust':return JX.dust(LB.pos.x,LB.pos.y,LB.face);
    case 'unlock':return JX.unlock($$('#lRoom .lst')[(a||1)-1]);
    case 'slam':return JX.slam($(a||(mShown('mEnd')?'#mGrade':'#endGrade')));
    case 'count':e=$(a||(mShown('mEnd')?'#mEndBox .pill.m.on':'#endBox .top .prow .pill'));x=e&&e.textContent.match(/\d+/);return !!x&&(JX.count(e,0,+x[0],700),true);}
    return 'unknown: '+this.names.join(', ');},
  get pitchLog(){return JX.pl();}};
function fit(){var v=window.visualViewport,w=v?v.width:innerWidth,h=v?v.height:innerHeight,s=Math.min(w/1440,h/900);$('#stage').style.transform='translate('+((w-1440*s)/2)+'px,'+((h-900*s)/2)+'px) scale('+s+')';
  if(s<.6&&!smallShown&&!PORT.matches){smallShown=true;$('#small').classList.add('show');$('#smallBtn').focus();}} // 배율이 0.6보다 작으면 한 번만, 세로 안내가 떠 있을 때는 안 띄워요
$('#smallBtn').onclick=function(){$('#small').classList.remove('show');};
$('#gBack').onclick=function(){menuDo('home');};addEventListener('resize',fit);addEventListener('orientationchange',function(){setTimeout(fit,250);});if(window.visualViewport)visualViewport.addEventListener('resize',fit);fit();
// on-screen joystick: drives the same key state the keyboard uses
(function(){var on=null;function ks(){return (typeof AE!=='undefined'&&AE.on)?AE.keys:LB.keys;}
 function set(dx,dy){var k=ks();if(!k)return;k.ArrowRight=dx>.35;k.ArrowLeft=dx<-.35;k.ArrowDown=dy>.35;k.ArrowUp=dy<-.35;}
 function mv(e){if(!on)return;var r=on.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=r.width/2,dx=(e.clientX-cx)/R,dy=(e.clientY-cy)/R,l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}on.firstChild.style.transform='translate('+(dx*R*.55)+'px,'+(dy*R*.55)+'px)';set(dx,dy);e.preventDefault();}
 function up(){if(!on)return;on.firstChild.style.transform='';on.classList.remove('on');on=null;set(0,0);}
 addEventListener('pointerdown',function(e){var j=e.target.closest&&e.target.closest('.joy');if(!j)return;on=j;j.classList.add('on');try{j.setPointerCapture(e.pointerId);}catch(x){}e.stopPropagation();e.preventDefault();mv(e);},true);
 addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up);})();
})();

