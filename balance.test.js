// node balance.test.js [_engine.js]: 엔진만 읽어 렌더링 없이 밸런싱 검증
const fs = require('fs'), path = require('path');
const code = fs.readFileSync(process.argv[2] || path.join(__dirname, '_engine.js'), 'utf8');
const E = new Function(code + '; return {runTrial,trialEval,trialReport,K,LAB,labCraft,labAttach,labOrder,orderCost,NODE,computeDrug,simulate,newState,buy,step,canBuy,condMult,COMPANIES,PROFILES,EVENTS,resolveEvent,SCN,phaseOf,achievements,nodeCost,ADVISORS,applyAdvisor,collectBubble,trialForecast,trialBlock,GATE,cancel,MISSION};')();
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!cond) fails++; };
const seeds = [1, 2, 3, 4, 5, 6];
const run = S => seeds.map(s => E.simulate(S, s));
const wins = rs => rs.filter(o => o.win).length;
const mean = (rs, k) => rs.reduce((a, o) => a + o[k], 0) / rs.length;

// 수식 3값
const D = E.computeDrug; E.COMPANIES.__t = { base: 'ab', mods: { add: {}, mul: {} } };
const ab = D('__t', [], []), ab6 = D('__t', ['A1', 'A3', 'C1', 'C3', 'A6'], []);
ok('lecanemab bbbScore ≈ -6.7', Math.abs(ab.bbbScore + 6.7) < .1, ab.bbbScore.toFixed(2));
ok('+shuttle bbbScore ≈ -2.2, uptake ≈ 9.1%', Math.abs(ab6.bbbScore + 2.2) < .1 && Math.abs(ab6.uptake - 9.1) < .4);
E.COMPANIES.__s = { base: 'sm', mods: { add: {}, mul: {} } };
const sm = D('__s', [], []);
ok('donepezil bbbScore ≈ +8.0', Math.abs(sm.bbbScore - 8) < .1);

const P = {
  early: ['C1', 'B2', 'B3', 'C4', 'A1', 'A3', 'C3', 'A6', 'C5', 'C6'],
  apoe4: ['C1', 'C2', 'C4', 'A1', 'A3', 'C3', 'A6', 'B1', 'B3', 'C5', 'C6'],
  adv: ['C1', 'A1', 'A3', 'C3', 'A6', 'B1', 'B3', 'C4', 'B7', 'C6'],
};
// 1) 업그레이드 없이는 어느 코호트든 진다
for (const pr of ['early', 'apoe4', 'advanced'])
  ok('무투자 패배 · ' + pr, wins(run({ order: [], profile: pr, dose: () => 5 })) === 0);
// 2) 같은 전략이 코호트에 따라 성패가 갈린다 (비선형)
ok('진행기 코호트: 초기용 경로는 전멸', wins(run({ order: P.early, profile: 'advanced', dose: () => 5 })) === 0);
ok('진행기 코호트: 항타우 경로(B7)는 이긴다', wins(run({ order: P.adv, profile: 'advanced', dose: () => 5 })) >= 5);
ok('초기 코호트: 초기용 경로 승리', wins(run({ order: P.early, profile: 'early', dose: () => 5 })) >= 5);
// 3) 같은 투여량이 코호트에 따라 정답이 바뀐다
const lowE = wins(run({ order: P.early, profile: 'early', dose: () => 3 })), lowA = wins(run({ order: P.apoe4, profile: 'apoe4', dose: () => 3 }));
ok('낮은 용량: 초기 코호트는 충분, APOE4 코호트는 부족', lowE >= 5 && lowA <= 2, `early ${lowE}/6 · apoe4 ${lowA}/6`);
// 4) 합성 조건: 같은 노드도 약물 종류·장비 상태로 정답이 바뀐다
const n = E.NODE.B4;                       // 흡열(ΔH>0)
const stAb = E.newState('antibody_house', 1, 'normal', 'early');
ok('항체+흡열: 냉각이 가열보다 빠름(단백질 변성)', E.condMult(stAb, n, 'cool') > E.condMult(stAb, n, 'heat'));
const stSm = E.newState('small_lab', 1, 'normal', 'early');
ok('소분자+흡열: 가열이 냉각보다 빠름(르샤틀리에)', E.condMult(stSm, E.NODE.A3, 'heat') > E.condMult(stSm, E.NODE.A3, 'cool'));
const stBusy = E.newState('small_lab', 1, 'normal', 'early'); stBusy.pipeline = [{ cond: 'heat' }, { cond: 'heat' }, null];
ok('가열기 포화: 정답이 촉매로 바뀜', E.condMult(stBusy, E.NODE.A3, 'catalyst') > E.condMult(stBusy, E.NODE.A3, 'heat'));
const rw = run({ order: P.adv, profile: 'advanced', cond: 'wrong', dose: () => 5 });
ok('틀린 합성 조건만 쓰면 이길 확률이 떨어짐', wins(rw) < wins(run({ order: P.adv, profile: 'advanced', dose: () => 5 })), `${wins(rw)}/6`);
// 5) 이벤트 정답 vs 오답
const evB = run({ order: P.adv, profile: 'apoe4', dose: () => 5 }), evW = run({ order: P.adv, profile: 'apoe4', dose: () => 5, event: 'wrong' });
ok('이벤트 오답은 신뢰도를 깎음', mean(evB, 'trust') > mean(evW, 'trust') + 3, `${mean(evB, 'trust').toFixed(0)} vs ${mean(evW, 'trust').toFixed(0)}`);
// 6) 경쟁사: 어려움에서는 대개 먼저 승인, 쉬움에서는 못 함
const rate = d => seeds.map(s => E.newState('antibody_house', s, d, 'early').rivalRate * E.K.TOTAL_WEEKS);
ok('경쟁사: 어려움은 156주 안에 승인 / 쉬움은 못 함', rate('hard').every(x => x >= 100) && rate('easy').every(x => x < 100) && rate('normal').every(x => x >= 100 && x < 160));
// 7) 합성 실험실
{const s=E.newState('small_lab',1,'normal','early');s.atoms={C:9,H:9,O:9,N:9};
 ok('원료 부족하면 합성 실패', (()=>{const z=E.newState('small_lab',1,'normal','early');z.atoms={C:0,H:0,O:0,N:0};return E.labCraft(z,'ethanol')==='재료 부족';})());
 ok('에탄올 합성: 원료 소모 + 재고 +1', E.labCraft(s,'ethanol')===true&&s.lab.ethanol===1&&s.atoms.C===7&&s.atoms.H===3);
 const kd0=s.drug.Kd;E.labCraft(s,'ammonia');E.labAttach(s,'ammonia');
 ok('작용기를 붙이면 약의 Kd가 바뀜', s.drug.Kd<kd0&&s.groups.length===1);
 s.rp=99;s.lab.acetic=0;
 ok('촉매는 아세트산이 있어야 가능', typeof E.buy(s,'A3','catalyst')==='string');
 const sa=E.newState('antibody_house',1,'normal','early'),ss=E.newState('small_lab',1,'normal','early');
 [sa,ss].forEach(x=>{x.rp=99;x.lab.ethanol=1;x.owned=['A1'];});
 E.buy(sa,'A3','cool',true);E.buy(ss,'A3','heat',true);
 ok('에탄올 용매: 항체는 느려지고 소분자는 빨라짐', sa.pipeline[0].mult<1&&ss.pipeline[0].mult>1,sa.pipeline[0].mult.toFixed(2)+' / '+ss.pipeline[0].mult.toFixed(2));}
{const z=E.newState('small_lab',1,'normal','early');z.rp=100;const c0=E.orderCost(z);E.labOrder(z,'C');ok('시약 주문은 RP를 쓰고 갈수록 비싸짐',z.rp<100&&E.orderCost(z)>c0&&z.atoms.C===9);ok('CHON은 자동으로 쌓이지 않음',(()=>{const s=E.newState('small_lab',1,'normal','early'),a=JSON.stringify(s.atoms);for(let i=0;i<300;i++)E.step(s,.1);return a===JSON.stringify(s.atoms);})());}
{const a=E.newState('small_lab',1,'normal','early','std'),f=E.newState('small_lab',1,'normal','early','fast'),t=E.newState('small_lab',1,'normal','early','tight');
 ok('패스트 트랙은 비용 할인과 부작용 증가',E.nodeCost(f,'A1').rp<E.nodeCost(a,'A1').rp&&f.ariaPerm>a.ariaPerm);
 ok('자금난은 연구점수 수급 감소, 경쟁사 지연',t.rpPerm<a.rpPerm&&t.rivalRate<a.rivalRate);
 const s=E.newState('small_lab',1,'normal','early');const p0=s.ph;s.regions.forEach((r,i)=>{if(i<3)r.tau=30;});E.step(s,.1);
 ok('타우 확산 단계가 오르면 뉴스가 나옴',s.ph>p0&&s.news.length>0,'단계 '+s.ph);
 const w=E.newState('small_lab',1,'normal','early');w.over={win:true};w.groups=['a','b','c'];w.rp=120;
 ok('업적: 부작용 없이 완주 등',E.achievements(w).slice(0,4).every(x=>x.ok));
 const v=E.newState('small_lab',3,'normal','early');v.week=27;E.step(v,.1);
 ok('26주에 새 환자군이 합류',v.waves.length===1&&v.news[0].includes('합류'),v.news[0]);}
{
 const a=E.newState('antibody_house',2,'normal','early');let sec=0;const need=E.nodeCost?0:0;
 while(a.rp<8&&sec<30){E.step(a,.1);sec+=.1;}
 ok('첫 구매(8점)를 5초 안에 할 수 있음(1배속)',sec<=5,sec.toFixed(1)+'초');
 const b=E.newState('small_lab',2,'normal','early');b.atoms={C:9,H:20,O:9,N:3};const r0=b.rp;E.labCraft(b,'ethanol');const r1=b.rp;E.labCraft(b,'ethanol');
 ok('처음 합성하면 도감 보너스, 두 번째는 없음',r1-r0===E.K.DISC_RP&&b.rp===r1);
 {const mk=(ans)=>{const s=E.newState('small_lab',2,'normal','early');s.atoms={C:9,H:20,O:9,N:3};const a=s.rp;E.labCraft(s,'ethanol',ans);const b1=s.rp;E.labCraft(s,'ethanol',ans);return [b1-a,s.rp-b1];};
  const ok1=mk(true),ng=mk(false);ok('이름 맞히면 보너스 6, 두 번째는 0',ok1[0]===6&&ok1[1]===0,ok1.join());ok('이름 틀리면 보너스 2, 두 번째는 0',ng[0]===2&&ng[1]===0&&E.K.DISC_RP_MISS===2,ng.join());}
 const c=E.newState('small_lab',2,'normal','early');const kd0=c.drug.Kd;
 const dE=E.computeDrug('small_lab',[],[],['ethanol']),dA=E.computeDrug('small_lab',[],[],['acetic']),dEA=E.computeDrug('small_lab',[],[],['ethanol','acetic']);
 ok('수산기+카복실기 조합이 각각의 곱보다 붙는 힘이 더 강함(에스터 결합)',dEA.Kd<dE.Kd*dA.Kd/ E.computeDrug('small_lab',[],[],[]).Kd-1e-9,dEA.Kd.toFixed(3)+' vs '+(dE.Kd*dA.Kd/c.drug.Kd).toFixed(3));
 const tr=E.trialReport(c);ok('시험 보고서가 병목과 다음 행동을 알려 줌',!!tr.ko&&!!tr.tip,tr.ko);
}
{
 const s=E.newState('antibody_house',4,'normal','early');s.rp=200;s.owned=['C1'];s.drug=E.computeDrug('antibody_house',s.owned,[],[]); // MRI 노드는 병목(뇌 장벽 통과율)을 풀지 않는다
 const r1=E.runTrial(s);ok('개선 없이 첫 시험을 하면 미통과 + 이유',r1.ok&&!r1.rep.pass&&!!r1.rep.tip,r1.rep.ko);
 const r2=E.runTrial(s);ok('시험 직후엔 쿨다운',!r2.ok);
 s.week=s.trialNext+1;s.owned=['B3'];s.drug=E.computeDrug('antibody_house',s.owned,[],[]);
 const sc=E.trialEval(s).score;const r3=E.runTrial(s);ok('약을 개선하고 다시 시험하면 통과(점수 '+sc.toFixed(2)+')',r3.ok&&(r3.rep.pass===true),'gain '+r3.rep.gain.toFixed(2)+' pass '+r3.rep.pass);
 const p=E.newState('antibody_house',4,'normal','early');p.rp=0;p.owned=['C1'];const pr=E.runTrial(p);ok('연구점수가 모자라면 시험 불가',!pr.ok&&pr.msg.includes('연구점수'),pr.msg);
 {const g=E.newState('antibody_house',4,'normal','early');g.rp=200;const rp0=g.rp,r=E.runTrial(g);
  ok('B6 개발한 것이 없으면 시험 불가 + 이유, 상태는 그대로',!r.ok&&r.msg.includes('개발')&&g.rp===rp0&&!g.trials&&!g.trialNext,r.msg);
  g.groups=['ethanol'];ok('B6 작용기만 붙여도 시험 가능',E.runTrial(g).ok===true);
  const h=E.newState('antibody_house',4,'normal','early');h.rp=200;h.owned=['C1'];ok('B6 노드를 하나 개발하면 시험 가능',E.runTrial(h).ok===true);}
}
{const a=E.newState(Object.keys(E.COMPANIES)[0],3,'normal','early'),b=E.newState(Object.keys(E.COMPANIES)[0],3,'normal','early');ok('자문위원 선임: 부작용 15% 감소',E.applyAdvisor(b,'safety')&&Math.abs(b.ariaPerm/a.ariaPerm-.85)<1e-9);ok('자문위원은 한 명만',!E.applyAdvisor(b,'fund'));}
{const s=E.newState(Object.keys(E.COMPANIES)[0],4,'normal','early');s.rp=999;s.owned=['C1'];s.drug=E.computeDrug(s.company,s.owned,s.combos,s.groups);E.runTrial(s);s.week=s.trialNext;s.owned=['B3'];s.drug=E.computeDrug(s.company,s.owned,s.combos,s.groups);const r=E.runTrial(s);ok('실패 뒤 통과하면 재설계 업적',r.rep.pass?!!s.redesign:true,'pass='+r.rep.pass);const ev=E.EVENTS.filter(e=>e.id==='congress')[0];ok('통과 뒤 학회 사건 조건',ev.ok(s)===!!r.rep.pass);}
{const s=E.newState(Object.keys(E.COMPANIES)[0],5,'normal','early');s.rival=40;s.bubbles=[{id:99,x:0,y:0,ttl:9,rv:true}];const rp=s.rp;E.collectBubble(s,99);ok('경쟁사 거품은 경쟁사 진행을 줄임',s.rival===37&&s.rp===rp);const s2=E.newState(Object.keys(E.COMPANIES)[0],5,'normal','early');s2.rp=999;s2.owned=['B3'];s2.drug=E.computeDrug(s2.company,s2.owned,s2.combos,s2.groups);const r0=s2.rivalRate;const r=E.runTrial(s2);ok('시험 통과 시 경쟁사 가속',!r.rep.pass||Math.abs(s2.rivalRate/r0-E.K.TRIAL_RIVAL)<1e-9,'pass='+r.rep.pass);}

// ===== 검수 1 반영 (R1~R7) =====
{ // R1: 경쟁사 거품
 const seen=new Map(),s=E.newState('antibody_house',3,'normal','early');
 while(!s.over){if(s.event){E.resolveEvent(s,s.event.best);continue;}E.step(s,.1);s.bubbles.forEach(b=>{if(!seen.has(b.id)){seen.set(b.id,{rv:b.rv,rival:s.rival,week:s.week,ttl:b.ttl});}});if(s.week>=155)break;}
 const all=[...seen.values()],rvs=all.filter(b=>b.rv);
 ok('R1 보통 난이도, 아무것도 안 사고 156주: 경쟁사 거품이 1개 이상',rvs.length>=1,rvs.length+'개');
 ok('R1 경쟁사 20% 전에는 거품이 안 생김',rvs.every(b=>b.rival>=20));
 ok('R1 연구점수 거품은 0개(K.BUBBLES 꺼짐)',all.length===rvs.length&&E.K.BUBBLES===false);
 ok('R1 경쟁사 거품 수명은 6주',E.K.RIVAL_BUB_TTL===6&&rvs.every(b=>b.ttl===6));
 const t=E.newState('antibody_house',3,'normal','early');t.rival=30;t.bubbleT=0;t.rand=()=>0; // 확률 0이면 항상 경쟁사 거품
 E.step(t,.1);ok('R1 거품이 생길 때 뉴스 한 줄',t.bubbles.length===1&&t.bubbles[0].rv&&t.news.some(x=>x.includes('경쟁사 소식')&&x.includes('파란 거품')&&x.includes('3%')),t.news.filter(x=>x.includes('경쟁사 소식'))[0]);
 const id=t.bubbles[0].id;let w=0;t.rand=()=>.99; // 이후 새 거품이 안 생기게
 while(w<5.8){E.step(t,.1);w+=.1;}ok('R1 수명 안에는 남아 있음',t.bubbles.some(b=>b.id===id));
 while(w<6.5){E.step(t,.1);w+=.1;}ok('R1 수명이 지나면 사라짐',!t.bubbles.some(b=>b.id===id));
 const u=E.newState('antibody_house',3,'normal','early');u.rival=10;u.bubbleT=0;u.rand=()=>0;E.step(u,.1);ok('R1 경쟁사 20% 미만이면 안 생김',u.bubbles.length===0);
 const v=E.newState('antibody_house',3,'normal','early');v.rival=100;v.rivalWon=true;v.bubbleT=0;v.rand=()=>0;E.step(v,.1);ok('R1 이미 승인 뒤에는 안 생김',v.bubbles.length===0);
}
{ // R2: 연속 실패는 실제 연속일 때만
 const s=E.newState('antibody_house',4,'normal','early');s.rp=999;s.owned=['C1'];s.drug=E.computeDrug(s.company,s.owned,s.combos,s.groups);
 const ev=E.EVENTS.filter(e=>e.id==='trial_press')[0];
 ok('R2 처음에는 failStreak 0',s.failStreak===0);
 E.runTrial(s);ok('R2 한 번 실패하면 사건 조건 아님',s.failStreak===1&&!ev.ok(s));
 s.week=s.trialNext;s.owned=['C1','C2'];s.drug=E.computeDrug(s.company,s.owned,s.combos,s.groups);E.runTrial(s);ok('R2 연달아 두 번 실패하면 사건 조건',s.failStreak===2&&ev.ok(s),'streak '+s.failStreak);
 s.week=s.trialNext;s.owned=['B3'];s.drug=E.computeDrug(s.company,s.owned,s.combos,s.groups);const r=E.runTrial(s);
 ok('R2 통과하면 failStreak 0, 사건 조건 아님',r.rep.pass&&s.failStreak===0&&!ev.ok(s),'pass '+r.rep.pass);
 s.week=s.trialNext;E.runTrial(s);
 ok('R2 통과 뒤 실패 한 번이면 아님(누적 실패 '+s.trialFails+')',s.failStreak===1&&s.trialFails>=3&&!ev.ok(s));
}
{ // R3: 점수가 높아도 나아진 게 없으면 통과가 아님
 const g=E.newState('antibody_house',4,'normal','early');g.drug.uptake=90;g.drug.Kd=.0001;g.drug.retention=1;g.drug.clear=1.4;g.dose=5;const hi=E.trialEval(g).score;g.lastScore=hi;
 ok('R3 점수 '+hi.toFixed(2)+' 이고 지난 점수와 같으면(gain 0) 미통과',hi>=.6&&E.trialForecast(g).gain===0&&!E.trialForecast(g).pass);
 g.lastScore=hi*.9;ok('R3 점수가 높고 조금이라도 나아졌으면 통과',E.trialForecast(g).pass);
 g.lastScore=hi*1.1;ok('R3 점수가 높아도 지난 점수보다 낮으면 미통과',!E.trialForecast(g).pass);
}
{ // R4: 예상과 실제 결과가 같음
 let n=0,bad=0,pas=0;
 for(const co of Object.keys(E.COMPANIES))for(const pr of ['early','apoe4','advanced'])for(const owned of [[],['C1'],['B3'],['A1','A3'],['B2','B3'],['A1','A3','C1','C3'],['B2','B3','C1'],['A1','A3','C1','C3','A6']])for(const last of [null,.05,.3,.7]){
  const s=E.newState(co,5,'normal',pr);s.rp=999;s.owned=owned.slice();s.groups=owned.length?[]:['ethanol'];s.drug=E.computeDrug(co,s.owned,s.combos,s.groups);if(last!==null){s.lastScore=last;s.trials=1;}
  const f=E.trialForecast(s),r=E.runTrial(s);n++;if(!r.ok||r.rep.pass!==f.pass||r.rep.gain!==f.gain||r.rep.first!==f.first)bad++;if(f.pass)pas++;}
 ok('R4 여러 상태에서 예상과 실제 판정이 같음',bad===0&&pas>0&&pas<n,n+'건 중 통과 '+pas+', 불일치 '+bad);
 const z=E.newState('antibody_house',5,'normal','early');z.rp=99;z.owned=['C1'];const f0=E.trialForecast(z);E.runTrial(z);
 ok('R4 첫 시험 전에는 first=true, 한 번 하면 false',f0.first===true&&E.trialForecast(z).first===false&&f0.need===E.K.TRIAL_NEED);
}
{ // R5
 const s=E.newState('antibody_house',4,'normal','early');s.ariaPerm=50;const r=E.trialReport(s);
 ok('R5 부작용 쪽 조언은 MRI가 아니라 투여량과 천천히 늘려 투여',r.key==='ar'&&r.tip.includes('천천히 늘려 투여')&&!r.tip.includes('MRI'),r.tip);
}
{ // R6: 쿨다운 끝나기 1주 전은 거절
 const s=E.newState('antibody_house',4,'normal','early');s.rp=999;s.owned=['C1'];E.runTrial(s);
 s.week=s.trialNext-1;const a=E.runTrial(s);ok('R6 쿨다운 끝나기 1주 전 재시험은 거절',!a.ok&&a.msg.includes('1주'),a.msg);
 s.week=s.trialNext;ok('R6 쿨다운이 끝나면 가능',E.runTrial(s).ok===true);
}
{ // R7: 같은 환자군으로 다시
 const a=E.newState('antibody_house',77,'normal'),b=E.newState('antibody_house',9,'normal',a.profile);
 ok('R7 지난 판의 환자군을 주면 같은 환자군',b.profile===a.profile&&['early','apoe4','advanced'].every(p=>E.newState('antibody_house',1,'hard',p).profile===p));
}

/* 임상 시험 튜닝 기록 (B4). 각 칸: 안함/영리하게/무조건 승률 %, 영리하게 통과율. 3 코호트 x 40 시드.
   튜닝 전 (TRIAL_NEED .25, 보상 2배, 가속 1.04, 쿨다운 10주):
     easy   100 / 99 / 98   통과 43%
     normal  98 / 93 / 86   통과 43%   <- 영리하게가 안 함보다 5.8%p 낮아 B2 실패
     hard    70 / 67 / 63   통과 42%
   시험한 것 (normal 영리하게 승률): NEED .3~.7 은 변화 없음 또는 악화, 보상 1~3배와 가속 1.0~1.04 는 변화 없음.
   (시험이 추가 사건(학회, 언론 압박)을 끌어들여 무작위 사건 순서를 바꾸는 효과가 커서 이 둘은 영향이 없었다.)
   쿨다운만 효과가 있었다: 10~22주는 normal 이 -5pp 근처에 머물렀고, 28주부터 모든 시드 묶음(1, 101, 201, 301 시작)에서 통과.
   튜닝 후 (쿨다운 28주, 나머지 그대로; K.TRIAL_REWARD=2, K.TRIAL_RIVAL 은 상수로만 분리(처음 1.04, 출시 전 측정에서 시험하는 플레이어의 A 이상 확률이 약 14%p 내려가 1.02 로 낮춤)):
     easy   100 / 100 / 100  통과 58%
     normal  98 / 95 / 95   통과 58%
     hard    70 / 82 / 83   통과 59%
   기존 테스트의 "s.week+=11" 은 쿨다운 10주를 가정해서 "s.week=s.trialNext+1" 로 바꿨다. */
// ===== B1~B3: 임상 시험 정책 측정 (안 함 / 영리하게 / 무조건) =====
{
 const t0=Date.now(),SEEDS=Array.from({length:40},(_,i)=>i+1),POL=['none','smart','spam'],M={};
 const combos=[['early',P.early],['apoe4',P.apoe4],['advanced',P.adv]];
 console.log('\n난이도  정책   승률  통과율  시험수입비율(순)  번금액비율(보상+위로금)');
 for(const d of ['easy','normal','hard'])for(const pol of POL){
  const rs=[];for(const [pr,order] of combos)for(const s of SEEDS)rs.push(E.simulate({order,profile:pr,diff:d,trial:pol,dose:()=>5},s));
  const n=rs.length,sum=k=>rs.reduce((a,o)=>a+(o[k]||0),0),tn=sum('trials');
  const m=M[d+pol]={win:wins(rs)/n,pass:tn?sum('trialPass')/tn:0,share:sum('trialNet')/(sum('income')+sum('trialNet')),earn:sum('trialEarn')/(sum('income')+sum('trialEarn')),trials:tn/n};
  console.log(d.padEnd(7)+pol.padEnd(6)+(m.win*100).toFixed(0).padStart(4)+'%'+(pol==='none'?'     -':(m.pass*100).toFixed(0).padStart(5)+'%')+(pol==='none'?'       -':(m.share*100).toFixed(1).padStart(8)+'%')+(pol==='none'?'              -':(m.earn*100).toFixed(1).padStart(14)+'%')+'   (시험 '+m.trials.toFixed(1)+'회/판)');
 }
 for(const d of ['easy','normal','hard']){const a=M[d+'none'],b=M[d+'smart'],c=M[d+'spam'];
  ok('B2 '+d+': 영리한 시험 승률이 안 함보다 5%p 넘게 낮지 않음',b.win>=a.win-.05,(b.win*100).toFixed(0)+' vs '+(a.win*100).toFixed(0));
  ok('B2 '+d+': 영리한 시험 통과율 30~80%',b.pass>=.3&&b.pass<=.8,(b.pass*100).toFixed(0)+'%');
  ok('B3 '+d+': 무조건 시험 승률이 영리한 쪽보다 2%p 넘게 높지 않음',c.win<=b.win+.02,(c.win*100).toFixed(0)+' vs '+(b.win*100).toFixed(0));
  ok('B3 '+d+': 시험 수입 비율 35% 이하(영리/무조건)',b.share<=.35&&c.share<=.35,(b.share*100).toFixed(1)+'% / '+(c.share*100).toFixed(1)+'%');
  ok('B3 '+d+': 시험으로 번 금액(보상과 위로금, 시험 비용은 안 뺌) 비율 35% 이하(영리/무조건)',b.earn<=.35&&c.earn<=.35,(b.earn*100).toFixed(1)+'% / '+(c.earn*100).toFixed(1)+'%');}
 console.log('측정 시간 '+((Date.now()-t0)/1000).toFixed(1)+'초');
}
// P6 (검수 2)
{const ev=E.EVENTS.filter(e=>e.id==='aria_case')[0];
 const mk=(mri,prof)=>{const z=E.newState('antibody_house',1,'normal',prof||'early');z.drug.flags.mri=mri?1:0;z.dose=6;z.trust=50;return z;};
 const a=mk(true),b=mk(false),c=mk(true,'apoe4');
 ok('S1 정답 조건: MRI가 있으면 둘째, 없거나 APOE4 미선별이면 첫째',ev.best(a)===1&&ev.best(b)===0&&ev.best(c)===0,[ev.best(a),ev.best(b),ev.best(c)].join());
 const d0=a.dose;a.event={id:'aria_case',best:1};E.resolveEvent(a,1);
 ok('S1 둘째 선택은 투여량을 바꾸지 않고 신뢰도 +2(정답이라 연구점수 +10)',a.dose===d0&&a.trust===52,a.dose+' / '+a.trust);
 const f=mk(true);f.event={id:'aria_case',best:1};E.resolveEvent(f,0);
 ok('S1 첫째 선택은 투여량이 절반',f.dose===3,f.dose+'');
 ok('S1 정답 해설(첫째/둘째)이 새 문장',ev.why(b,0)==='APOE4 고위험 환자이거나 정기 MRI 감시가 없으면, 일단 투약을 멈추고 MRI로 확인한 뒤 다시 시작하는 것이 안전해요.'&&ev.why(a,1)==='정기 MRI 감시가 있고 증상이 없는 가벼운 부작용이면, 투약을 이어 가며 MRI로 지켜보는 것이 표준이에요. 실제 약은 용량을 줄이지 않고, 증상이 있거나 심하면 잠시 멈췄다가 다시 시작해요.');
 const g=mk(false);g.event={id:'aria_case',best:0};E.resolveEvent(g,2);
 ok('S1 아쉬운 선택의 기록에 새 해설이 담김',g.log[0].good===false&&g.log[0].why===ev.why(g,0)&&g.log[0].best==='투약을 잠시 멈추고 MRI로 확인');}
{const z=E.newState('antibody_house',1,'normal','early');z.trust=99;z.event={id:'funding',best:1};E.resolveEvent(z,1);
 ok('S4 사건 뒤 신뢰도는 100을 넘지 않음',z.trust<=100,z.trust+'');}
{let allInt=true;for(const co of Object.keys(E.COMPANIES))for(const sc of Object.keys(E.SCN)){const z=E.newState(co,1,'normal','early',sc);for(const id of Object.keys(E.NODE)){z.owned=['A1','B2'];if(!Number.isInteger(E.nodeCost(z,id).rp))allInt=false;}}
 ok('S2 모든 회사와 시나리오에서 개발 비용이 정수',allInt);}
{const z=E.newState('antibody_house',1,'normal','early');z.rp=99;z.lab.ethanol=1;
 const sentence='에탄올 용매는 항체(단백질)를 변성시켜 합성이 느려져요.';
 const r=E.buy(z,'B1','cool',true),lg=z.log[z.log.length-1];
 ok('S3 항체 약: 온도를 맞게 고르고 에탄올 용매를 써도 좋은 온도 선택으로 기록, 용매 문장이 뉴스',r===true&&lg.good===true&&z.news[0]===sentence&&z.pipeline[0].mult<1&&/^온도 선택은 알맞아 연구점수 \+\d+$/.test(z.news[1])&&z.news.every(t=>t.indexOf('수율이 좋아')<0),z.news.join(' | '));
 const w=E.newState('antibody_house',1,'normal','early');w.rp=99;w.lab.ethanol=1;E.buy(w,'B1','heat',true);
 ok('S3 온도가 틀리면 여전히 틀린 선택으로 기록',w.log[w.log.length-1].good===false);}
// P7 시스템 관문 (개발 트리 항목 10개, 퀘스트 판정 그대로)
{const G=E.GATE,M=G.map,ids=Object.keys(M);
 const title=['주사 용매 만들기','원액 농도 맞추기','합성 촉매 고르기','반응 속도 올리기','분해 속도 재기','유통기한 정하기','공정 산소 만들기','산소 용기 고르기','저온 운반 액체','뇌 전달 펌프'];
 const want={A7:1,B1:2,B2:3,B3:4,B4:5,C6:6,B5:7,A2:8,C7:9,A3:10};
 ok('G1 관문 10개가 지정한 개발 항목에 하나씩 붙음',ids.length===10&&ids.every(k=>M[k]===want[k]&&E.NODE[k])&&new Set(ids.map(k=>M[k])).size===10);
 ok('G1 관문 제목이 순서대로 맞음',ids.every(k=>G.questFor(k).title===title[M[k]-1]));
 ok('G1 시스템 카드: 진화형 2~4개, 각 진화형에 케미몬 있음',G.quests.every(q=>q.system.name&&q.system.evos.length>=2&&q.system.evos.length<=4&&q.system.evos.every(e=>e.mons.length>0)));
 ok('G2 10개 모두 정답 예가 통과',ids.every(k=>{const q=G.questFor(k),g=G.open(q),r=G.submit(g,q.ans);return r.pass&&!r.retry&&g.pass&&g.settled;}));
 const bad={A7:{g:5},B1:{v:100},B2:{a:'neg',b:'pos'},B3:{t:20,c:'no'},B4:{r:0.5},C6:{m:6},B5:{m:64},A2:{v:5},C7:{m:0.5},A3:{c:290}};
 ok('G2 대표 오답 10개 모두 미달',ids.every(k=>{const q=G.questFor(k),r=G.evalQuest(q,bad[k]);return !r.invalid&&!r.pass&&r.rows.some(x=>!x.ok&&x.hint);}));
 {const q=G.questFor('A7'),g=G.open(q);const r1=G.submit(g,{g:5}),r2=G.submit(g,{g:5}),r3=G.submit(g,q.ans);
  ok('G3 첫 미달은 한 번 더, 두 번째 미달은 해설과 함께 끝, 끝난 뒤엔 못 냄',r1.retry&&!r1.explain&&!r2.retry&&r2.explain===q.explain&&g.settled&&!g.pass&&r3.invalid);
  const g2=G.open(q);G.submit(g2,{g:5});const r4=G.submit(g2,q.ans);ok('G3 한 번 미달 뒤 고쳐서 통과해도 통과',r4.pass&&g2.pass);
  ok('G3 형식이 틀린 입력은 시도로 안 셈',(()=>{const g3=G.open(q),r=G.submit(g3,{g:'abc'});return r.invalid&&g3.tries===0;})());}
 const mk=()=>{const z=E.newState('antibody_house',1,'normal','early');z.rp=200;return z;};
 {const z=mk(),q=G.questFor('B1');ok('G4 처음엔 관문이 뜨고, 기록하면 다시 안 뜸',G.pending(z,'B1')===q&&G.pending(z,'A1')===null);
  const g=G.open(q);G.submit(g,q.ans);ok('G4 통과 기록',G.settle(z,'B1',g)==='pass'&&G.pending(z,'B1')===null&&G.result(z,'B1')==='pass'&&G.passed(z)===1);
  ok('G4 한 번 기록한 뒤 다시 기록해도 안 바뀜',G.settle(z,'B1',G.open(q))==='pass');}
 {const z=mk(),y=mk(),c=E.nodeCost(z,'B1').rp,q=G.questFor('B1'),g=G.open(q);G.submit(g,q.ans);G.settle(z,'B1',g);
  E.buy(z,'B1','cool');E.buy(y,'B1','cool'); // y 는 관문 없이 같은 개발(알맞은 조건 보너스는 둘 다 같음)
  ok('G5 통과하면 개발 시작 때 비용의 절반(내림)을 돌려받음',z.rp-y.rp===Math.floor(c/2)&&z.gates.B1.rp===Math.floor(c/2),c+' / '+(z.rp-y.rp));
  for(const x of [z,y]){E.cancel(x,x.pipeline.findIndex(p=>p&&p.nodeId==='B1'));E.buy(x,'B1','cool');}
  ok('G5 보상은 한 번만(취소하고 다시 개발해도 또 안 줌)',z.rp-y.rp===Math.floor(c/2));}
 ok('G5 보상 내림 계산',G.reward(10)===5&&G.reward(15)===7&&G.reward(0)===0);
 {const z=mk(),y=mk();z.owned=['A6'];y.owned=['A6'];const g=G.open(G.questFor('A7'));G.submit(g,{g:5});G.submit(g,{g:5});G.settle(z,'A7',g);
  E.buy(z,'A7','heat');E.buy(y,'A7','heat');ok('G6 두 번 미달이면 보상 없이 개발은 진행',G.result(z,'A7')==='fail'&&z.rp===y.rp&&z.gates.A7.rp===undefined&&z.pipeline.some(p=>p&&p.nodeId==='A7'));}
 {const z=mk(),g=G.open(G.questFor('C6'));z.owned=['C1','C3'];G.settle(z,'C6',g);const rp0=z.rp,c=E.nodeCost(z,'C6').rp;
  ok('G6 안 풀고 닫으면 미가동(skip), 보상 없이 즉시 개발',G.result(z,'C6')==='skip'&&E.buy(z,'C6')===true&&z.rp===rp0-c&&z.owned.indexOf('C6')>=0&&G.passed(z)===0);}
 {const a=E.simulate({order:P.early,profile:'early',dose:()=>5},3),b=E.simulate({order:P.early,profile:'early',dose:()=>5},3);
  const z=E.newState('antibody_house',3,'normal','early');
  ok('G7 시뮬레이션은 관문과 상관없음(같은 결과, 기록 없음)',JSON.stringify(a)===JSON.stringify(b)&&z.gates===undefined);}
}
// ---------- 미션 모드 파트 2~4 (M1 정답과 대표 오답, M2 경계값, M3 이벤트별 통과 조합, M4 점수와 등급, M5 챕터와 보상) ----------
{const MI=E.MISSION,P=id=>MI.partById(id),Q=(id,n)=>P(id).quests[n-1];
 const pass=(id,n,v,ev)=>MI.evalQ(Q(id,n),v,ev||null),ok1=(id,n,v,ev)=>{const r=pass(id,n,v,ev);return !r.invalid&&r.pass;},no1=(id,n,v,ev)=>{const r=pass(id,n,v,ev);return !r.invalid&&!r.pass&&r.rows.some(x=>!x.ok&&x.hint);};
 ok('M0 파트 3개: 미션 8, 4, 8개, 챕터와 이벤트는 파트 2, 4에만',MI.parts.map(p=>p.id+p.quests.length).join()==='p28,p34,p48'&&!P('p3').chapters&&!P('p3').events&&P('p2').chapters.length===2&&P('p4').chapters.length===3);
 ok('M0 모든 미션에 이름, 목표, 요구 조건, 해설(정답으로 시작)이 있고 시스템 카드는 진화형 2~4개(최종 미션은 카드 없음)',MI.parts.every(p=>p.quests.every(q=>q.title&&q.goal&&q.req.length&&(typeof q.explain==='function'?q.explain(null):q.explain).indexOf('정답')===0&&(q.final?!q.system:(q.system.name&&q.system.evos.length>=2&&q.system.evos.length<=4)))));
 // 파트 2
 ok('M1 파트2-1 정답 통과(0.04, 0.02), 경계 0.039/0.041, 0.019/0.021 통과 바깥 미달',ok1('p2',1,{a:0.04,b:0.02})&&ok1('p2',1,{a:'0.039',b:'0.019'})&&ok1('p2',1,{a:'0.041',b:'0.021'})&&no1('p2',1,{a:'0.0389',b:'0.02'})&&no1('p2',1,{a:'0.0411',b:'0.02'})&&no1('p2',1,{a:'0.04',b:'0.04'})&&no1('p2',1,{a:'0.04',b:'0.0189'}));
 ok('M1 파트2-1 그래프 값 직접 검산: (1.0-0.6)/10=0.04, 0.04/2=0.02',Math.abs((1.0-0.6)/10-0.04)<1e-12&&Math.abs(0.04/2-0.02)<1e-12&&JSON.stringify(Q('p2',1).graph.series[0].pts)==='[[0,1],[10,0.6],[20,0.36]]');
 ok('M1 파트2-2 온도별 시간 80,40,20,10,5,2.5분: 40, 50, 60만 통과, 20, 30, 70 미달',[20,30,40,50,60,70].map(t=>ok1('p2',2,{t})).join()==='false,false,true,true,true,false'&&[80,40,20,10,5,2.5].every((m,i)=>Math.abs(80/Math.pow(2,i)-m)<1e-12));
 ok('M1 파트2-2 70도는 시간은 맞아도 안전선 때문에 미달',(()=>{const r=pass('p2',2,{t:70});return r.rows[0].ok&&!r.rows[1].ok;})());
 ok('M1 파트2-3 가 정촉매, 나 부촉매만 통과',ok1('p2',3,{a:'pos',b:'neg'})&&no1('p2',3,{a:'neg',b:'neg'})&&no1('p2',3,{a:'pos',b:'pos'})&&no1('p2',3,{a:'neg',b:'pos'}));
 {const sh={};for(const a of ['none','neg'])for(const t of [20,30])sh[a+t]=ok1('p2',4,{a,t});
  ok('M1 파트2-4 유통기한 = 반감기 3번: 없음 20도 12, 없음 30도 6, 부촉매 20도 24, 부촉매 30도 12개월',MI.shelfOf('none',20)===12&&MI.shelfOf('none',30)===6&&MI.shelfOf('neg',20)===24&&MI.shelfOf('neg',30)===12&&1.2/8===0.15);
  ok('M1 파트2-4 목표 18개월 이상이면 통과 조합은 부촉매 + 20도 하나뿐',sh.neg20&&!sh.none20&&!sh.neg30&&!sh.none30);}
 ok('M1 파트2-5 6분 정답, 5.5와 6.5 통과, 5.4와 6.6 미달, N2를 더 넣으면 정반응만 통과',ok1('p2',5,{t:6,d:'fwd'})&&ok1('p2',5,{t:'5.5',d:'fwd'})&&ok1('p2',5,{t:'6.5',d:'fwd'})&&no1('p2',5,{t:'5.4',d:'fwd'})&&no1('p2',5,{t:'6.6',d:'fwd'})&&no1('p2',5,{t:6,d:'rev'})&&no1('p2',5,{t:6,d:'same'}));
 ok('M1 파트2-5 그래프: 정반응과 역반응 속도가 6분에 처음 같아지고 그 뒤로 같음',(()=>{const g=Q('p2',5).graph.series,f=g[0].pts,r=g[1].pts;const at=t=>[f,r].map(s=>s.filter(p=>p[0]===t)[0][1]);let first=null;for(let t=0;t<=10;t+=2){const a=at(t);if(Math.abs(a[0]-a[1])<0.01&&first===null)first=t;}return first===6&&at(8)[0]===at(8)[1]&&at(10)[0]===at(10)[1]&&f[0][1]>r[0][1]&&f.every((p,i)=>i===0||p[1]<=f[i-1][1])&&r.every((p,i)=>i===0||p[1]>=r[i-1][1]);})());
 ok('M1 파트2-6 정반응, 이동 없음만 통과(계수 합 4 대 2, 2 대 2)',ok1('p2',6,{a:'fwd',b:'same'})&&no1('p2',6,{a:'rev',b:'same'})&&no1('p2',6,{a:'same',b:'same'})&&no1('p2',6,{a:'fwd',b:'fwd'})&&no1('p2',6,{a:'fwd',b:'rev'})&&1+3===4&&2===2&&1+1===2);
 {const rate=(y,t,c)=>y/(t/(c?2:1)),T={300:[60,10],450:[25,1],600:[8,0.5]};
  ok('M1 파트2-7 시간당 생산 300/450/600도 6, 25, 16, 철 촉매 12, 50, 32',[300,450,600].map(t=>rate(...T[t],0)).join()==='6,25,16'&&[300,450,600].map(t=>rate(...T[t],1)).join()==='12,50,32');
  const all=[];for(const t of [300,450,600])for(const c of ['yes','no'])all.push([t,c,ok1('p2',7,{t,c,k:'no'})]);
  ok('M1 파트2-7 450도와 철 촉매만 통과, 철 촉매가 수율을 바꾼다고(예) 하면 미달',all.filter(x=>x[2]).length===1&&all.find(x=>x[2])[0]===450&&all.find(x=>x[2])[1]==='yes'&&no1('p2',7,{t:450,c:'yes',k:'yes'})&&no1('p2',7,{t:450,c:'no',k:'no'})&&no1('p2',7,{t:600,c:'yes',k:'no'}));}
 // 파트 2 최종 미션: 이벤트
 {const f=Q('p2',8),EV=P('p2').events,base=ev=>MI.view(f,ev);
  const combos=ev=>{const ins=base(ev).inputs,out=[];const rec=(i,v)=>{if(i===ins.length){out.push(Object.assign({},v));return;}for(const o of ins[i].options){v[ins[i].key]=o[0];rec(i+1,v);}};rec(0,{});return out;};
  ok('M3 파트2-8 이벤트 4개(전기, 냉각기, 철 촉매, 긴급)',EV.map(e=>e.id).join()==='power,cooler,iron,urgent');
  const sc=(p,t,c,s,ev)=>{const y=[25,35,45][p-1]+(s==='on'?10:0),tm={300:10,450:1,600:0.5}[t]/(c==='yes'?2:1),co=[0,5,15][p-1]*(ev==='power'?1.5:1);return y/tm-co;};
  ok('M3 파트2-8 점수 직접 검산(1단 450도 철 촉매 냉각 켬 = 35/0.5-0 = 70, 3단 300도 철 촉매 냉각 켬 = 55/5-15 = -4)',sc(1,450,'yes','on')===70&&sc(3,300,'yes','on')===-4&&MI.plantScore({p:1,t:450,c:'yes',s:'on'},null)===70&&MI.plantScore({p:3,t:300,c:'yes',s:'on'},null)===-4);
  for(const e of [null].concat(EV)){const id=e?e.id:'없음',goal=e&&e.id==='urgent'?70:60,cs=combos(e),pj=cs.filter(v=>ok1('p2',8,v,e));
   const ref=cs.filter(v=>sc(+v.p,+v.t,v.c,v.s,e&&e.id)>=goal-1e-9);
   ok('M3 파트2-8 이벤트 '+id+': 통과 조합이 있고(개수 '+pj.length+'), 직접 계산과 같음',pj.length>0&&pj.length===ref.length,pj.length+'/'+cs.length);
   ok('M3 파트2-8 이벤트 '+id+': 정답 예가 통과하고 해설이 정답으로 시작',ok1('p2',8,base(e).ans,e)&&MI.view(f,e).explain.indexOf('정답')===0);}
  ok('M3 파트2-8 냉각기 고장이면 냉각 분리기는 끔만, 철 촉매 품절이면 철 촉매는 안 씀만 고를 수 있음',base(EV[1]).inputs[3].options.length===1&&base(EV[1]).inputs[3].options[0][0]==='off'&&base(EV[2]).inputs[2].options.length===1&&base(EV[2]).inputs[2].options[0][0]==='no'&&MI.evalQ(f,{p:1,t:600,c:'yes',s:'on'},EV[1]).invalid&&MI.evalQ(f,{p:1,t:600,c:'yes',s:'off'},EV[2]).invalid);
  ok('M3 파트2-8 긴급 주문은 목표 70(70은 통과, 65는 미달), 전기 요금은 압력 비용 1.5배(2단 5가 7.5, 3단 15가 22.5)',ok1('p2',8,{p:1,t:450,c:'yes',s:'on'},EV[3])&&no1('p2',8,{p:2,t:450,c:'yes',s:'off'},EV[3])&&MI.plantScore({p:2,t:450,c:'yes',s:'off'},null)===65&&MI.plantScore({p:2,t:450,c:'yes',s:'off'},EV[0])===62.5&&MI.plantScore({p:3,t:450,c:'yes',s:'off'},EV[0])===90-22.5);
  ok('M3 파트2-8 대표 오답 미달(300도 철 촉매 없음, 600도 철 촉매 없음 1단 냉각 끔 = 50)',no1('p2',8,{p:1,t:300,c:'no',s:'off'})&&no1('p2',8,{p:1,t:600,c:'no',s:'off'})&&sc(1,600,'no','off')===50);
  console.log('INFO 파트2-8: 수율이 온도와 상관없이 압력과 냉각만으로 정해져요. 파트2-7(발열이라 온도가 높을수록 수율이 떨어짐)과 달라서 600도와 철 촉매가 늘 가장 유리해요.');}
 // 파트 3
 ok('M1 파트3-1 85.5 g 정답, 84와 87 통과, 83.9와 87.1 미달',ok1('p3',1,{g:85.5})&&ok1('p3',1,{g:84})&&ok1('p3',1,{g:87})&&no1('p3',1,{g:'83.9'})&&no1('p3',1,{g:'87.1'})&&no1('p3',1,{g:171})&&Math.abs(0.5*0.5*342-85.5)<1e-9);
 ok('M1 파트3-2 끓는점 A 100.26, B 100.52 정답, 경계 통과와 바깥 미달, 올라간 온도만 적으면 미달',ok1('p3',2,{a:100.26,b:100.52})&&ok1('p3',2,{a:'100.25',b:'100.51'})&&ok1('p3',2,{a:'100.27',b:'100.53'})&&no1('p3',2,{a:'100.24',b:'100.52'})&&no1('p3',2,{a:'100.28',b:'100.52'})&&no1('p3',2,{a:'100.26',b:'100.5'})&&no1('p3',2,{a:'100.26',b:'100.54'})&&no1('p3',2,{a:'0.26',b:'0.52'})&&Math.abs(0.52*0.5-0.26)<1e-12&&Math.abs(0.52*1.0-0.52)<1e-12);
 ok('M1 파트3-3 물 > 묽은 > 진한, 높다만 통과, 순서가 틀리거나 같은 걸 두 번 고르면 미달',ok1('p3',3,{o1:'w',o2:'d',o3:'c',k:'hi'})&&no1('p3',3,{o1:'w',o2:'c',o3:'d',k:'hi'})&&no1('p3',3,{o1:'c',o2:'d',o3:'w',k:'hi'})&&no1('p3',3,{o1:'w',o2:'w',o3:'c',k:'hi'})&&no1('p3',3,{o1:'w',o2:'d',o3:'c',k:'lo'}));
 ok('M1 파트3-4 왼쪽에서 오른쪽으로, 오른쪽만 통과',ok1('p3',4,{d:'lr',s:'r'})&&no1('p3',4,{d:'rl',s:'l'})&&no1('p3',4,{d:'lr',s:'l'})&&no1('p3',4,{d:'no',s:'r'}));
 // 파트 4
 ok('M1 파트4-1 171 g 정답(0.5 mol, 100.26도), 162와 180 통과, 161.9와 180.1 미달, 넘치면 시럽이 타요 힌트',ok1('p4',1,{g:171})&&ok1('p4',1,{g:162})&&ok1('p4',1,{g:180})&&no1('p4',1,{g:'161.9'})&&no1('p4',1,{g:'180.1'})&&pass('p4',1,{g:200}).rows[0].hint==='시럽이 타요. 설탕을 줄여요.'&&0.5*342===171&&Math.abs(0.52*0.5-0.26)<1e-12);
 ok('M1 파트4-2 아세톤, 에탄올, 물만 통과',ok1('p4',2,{o1:'a',o2:'e',o3:'h'})&&[['e','a','h'],['h','e','a'],['a','h','e'],['e','h','a'],['h','a','e'],['a','a','h']].every(o=>no1('p4',2,{o1:o[0],o2:o[1],o3:o[2]})));
 {const fz=g=>-1.86*2*g/58.5;
  ok('M1 파트4-3 소금 59에서 130 g 통과, 58.9와 130.1 미달(58.19 g이 한계라 59 g부터)',ok1('p4',3,{g:60})&&ok1('p4',3,{g:59})&&ok1('p4',3,{g:130})&&no1('p4',3,{g:'58.9'})&&no1('p4',3,{g:'130.1'})&&fz(59)<-3.7&&fz(58)>-3.7&&fz(130)<-3.7&&Math.abs(58.5*3.7/3.72-58.19)<0.01);}
 ok('M1 파트4-4 NO2 2차, CO 0차, 아니오만 통과(실험 1과 2: 4배 = 2배의 제곱, 실험 1과 3: 1배)',ok1('p4',4,{a:2,b:0,c:'no'})&&no1('p4',4,{a:1,b:0,c:'no'})&&no1('p4',4,{a:2,b:1,c:'no'})&&no1('p4',4,{a:2,b:0,c:'yes'})&&no1('p4',4,{a:1,b:1,c:'yes'})&&Math.pow(2,2)===4&&Math.pow(2,0)===1);
 ok('M1 파트4-5 백금 촉매 모듈과 그대로만 통과',ok1('p4',5,{a:'cat',b:'same'})&&no1('p4',5,{a:'heat',b:'same'})&&no1('p4',5,{a:'both',b:'same'})&&no1('p4',5,{a:'cat',b:'more'})&&no1('p4',5,{a:'cat',b:'less'}));
 ok('M1 파트4-6 1.5 M 정답(60초 · 0.5 / 1.5 = 20초), 1.45와 1.55 통과, 1.44와 1.56 미달',ok1('p4',6,{c:1.5})&&ok1('p4',6,{c:'1.45'})&&ok1('p4',6,{c:'1.55'})&&no1('p4',6,{c:'1.44'})&&no1('p4',6,{c:'1.56'})&&no1('p4',6,{c:0.5})&&60*0.5/1.5===20);
 ok('M1 파트4-7 아르곤 4, 이산화탄소 1 atm 통과(4/5 · 5, 1/5 · 5), 경계 3.9, 4.1, 0.9, 1.1 통과, 바깥 미달',ok1('p4',7,{a:4,b:1})&&ok1('p4',7,{a:'3.9',b:'0.9'})&&ok1('p4',7,{a:'4.1',b:'1.1'})&&no1('p4',7,{a:'3.89',b:'1'})&&no1('p4',7,{a:'4.11',b:'1'})&&no1('p4',7,{a:'4',b:'0.89'})&&no1('p4',7,{a:'4',b:'1.11'})&&no1('p4',7,{a:0.8,b:0.2})&&4/5*5===4&&1/5*5===1);
 // 파트 4 최종 미션: 이벤트
 {const f=Q('p4',8),EV=P('p4').events;
  const combos=ev=>{const ins=MI.view(f,ev).inputs,out=[],gs=[0,40,58.9,59,60,64.4,65.5,65.6,70,100,116.9,117,120,130,130.1,200];const rec=(i,v)=>{if(i===ins.length){out.push(Object.assign({},v));return;}const inp=ins[i];if(inp.type==='num')for(const g of gs){v[inp.key]=g;rec(i+1,v);}else for(const o of inp.options){v[inp.key]=o[0];rec(i+1,v);}};rec(0,{});return out;};
  ok('M3 파트4-8 이벤트 4개(한파, 촉매 피독, 실린더 교체, 원료 순도 저하)',EV.map(e=>e.id).join()==='cold,poison,cyl,purity');
  for(const e of [null].concat(EV)){const id=e?e.id:'없음',cs=combos(e),pj=cs.filter(v=>ok1('p4',8,v,e));
   const lo=id==='cold'?117:59,pur=id==='purity'?0.9:1;
   const ref=cs.filter(v=>v.g*pur>=lo-1e-9&&v.g<=130&&v.p==='yes'&&(id!=='poison'||v.h==='on')&&(id==='cyl'?Math.abs(v.x-0.75)<1e-9:(v.x>=0.75&&v.x<=0.85)));
   ok('M3 파트4-8 이벤트 '+id+': 통과 조합이 있고(개수 '+pj.length+'), 직접 계산과 같음',pj.length>0&&pj.length===ref.length,pj.length+'/'+cs.length);
   ok('M3 파트4-8 이벤트 '+id+': 정답 예가 통과, 해설이 정답으로 시작',ok1('p4',8,MI.view(f,e).ans,e)&&MI.view(f,e).explain.indexOf('정답')===0);}
  ok('M3 파트4-8 한파: 117 g 통과, 116 g 미달, 130 g 통과, 131 g 미달(117 g은 -7.44도, 116 g은 -7.38도)',ok1('p4',8,{g:117,p:'yes',x:0.8},EV[0])&&no1('p4',8,{g:116,p:'yes',x:0.8},EV[0])&&ok1('p4',8,{g:130,p:'yes',x:0.8},EV[0])&&no1('p4',8,{g:131,p:'yes',x:0.8},EV[0])&&-1.86*2*117/58.5<-7.4&&-1.86*2*116/58.5>-7.4&&Math.abs(7.4*58.5/3.72-116.37)<0.01);
  ok('M3 파트4-8 촉매 피독: 백금만으로는 미달, 예열도 켜야 통과',no1('p4',8,{g:60,p:'yes',h:'off',x:0.8},EV[1])&&ok1('p4',8,{g:60,p:'yes',h:'on',x:0.8},EV[1])&&no1('p4',8,{g:60,p:'no',h:'on',x:0.8},EV[1])&&MI.evalQ(f,{g:60,p:'yes',x:0.8},EV[1]).invalid);
  ok('M3 파트4-8 실린더 교체: 몰분율 0.75만 통과(3/4), 0.8은 미달, 이벤트 없으면 0.75 선택지가 없음',ok1('p4',8,{g:60,p:'yes',x:0.75},EV[2])&&no1('p4',8,{g:60,p:'yes',x:0.8},EV[2])&&3/4===0.75&&MI.evalQ(f,{g:60,p:'yes',x:0.75},null).invalid);
  ok('M3 파트4-8 순도 저하: 넣는 소금 65.5 g은 미달, 65.6 g 통과(59/0.9 = 65.56), 130 g 통과, 60 g은 미달(이벤트 없으면 통과)',no1('p4',8,{g:65.5,p:'yes',x:0.8},EV[3])&&ok1('p4',8,{g:65.6,p:'yes',x:0.8},EV[3])&&ok1('p4',8,{g:130,p:'yes',x:0.8},EV[3])&&no1('p4',8,{g:60,p:'yes',x:0.8},EV[3])&&ok1('p4',8,{g:60,p:'yes',x:0.8},null));
  ok('M3 파트4-8 대표 오답 미달(소금 0 백금 없음 몰분율 0.9, 백금 없음, 몰분율 0.9, 몰분율 0.7)',no1('p4',8,{g:0,p:'no',x:0.9},null)&&no1('p4',8,{g:60,p:'no',x:0.8},null)&&no1('p4',8,{g:60,p:'yes',x:0.9},null)&&no1('p4',8,{g:60,p:'yes',x:0.7},null));}
 // 흐름: 시도, 점수, 등급
 {const r=MI.newRun(P('p3'));const q=r.part.quests[0];
  const r1=MI.submit(r,{g:10}),r2=MI.submit(r,{g:10}),r3=MI.submit(r,{g:85.5});
  ok('M4 첫 미달은 한 번 더, 두 번째 미달은 0점과 해설로 끝, 끝난 뒤엔 못 냄, 형식이 틀리면 시도로 안 셈',r1.retry&&!r1.explain&&!r2.retry&&r2.pts===0&&r2.explain===q.explain&&r.settled&&r3.invalid&&(()=>{const x=MI.newRun(P('p3')),y=MI.submit(x,{g:'abc'});return y.invalid&&x.tries===0;})());
  const t=MI.newRun(P('p3'));MI.submit(t,{g:10});const t2=MI.submit(t,{g:85.5});ok('M4 한 번 미달 뒤 고쳐서 통과해도 통과',t2.pass&&t2.pts===1&&MI.scoreOf(t)===25);}
 ok('M4 합계는 통과 수 × 100 ÷ 미션 수를 한 번만 반올림: 8개 중 7개 88, 4개 중 3개 75',(()=>{const a=MI.newRun(P('p2'));for(let k=0;k<7;k++)a.pts[k]=1;const b=MI.newRun(P('p3'));for(let k=0;k<3;k++)b.pts[k]=1;return MI.scoreOf(a)===88&&MI.scoreOf(b)===75&&MI.gradeOf(88).g==='A';})());
 {const sc=(id,n)=>{const r=MI.newRun(P(id));r.pts=[];for(let i=0;i<r.part.quests.length;i++)r.pts[i]=i<n?1:0;return MI.finish(r);};
  ok('M4 파트2 통과 개수별 점수와 등급: 8개 100 S, 7개 88 A, 6개 75 B, 5개 63 B, 4개 50 C, 3개 38 D, 2개 25 D, 1개 13 F, 0개 F',[8,7,6,5,4,3,2,1,0].map(n=>sc('p2',n).score+sc('p2',n).grade).join()==='100S,88A,75B,63B,50C,38D,25D,13F,0F');
  ok('M4 파트4도 같고(7개 88 A, 6개 75 B), 파트3은 4개 100 S, 3개 75 B, 2개 50 C, 1개 25 D, 0개 0 F',[8,7,6,5,4,3,2,1,0].map(n=>sc('p4',n).score+sc('p4',n).grade).join()==='100S,88A,75B,63B,50C,38D,25D,13F,0F'&&[4,3,2,1,0].map(n=>sc('p3',n).score+sc('p3',n).grade).join()==='100S,75B,50C,25D,0F');
  ok('M4 등급 경계 S 90, A 80, B 60, C 40, D 20, F 아래, B 이상만 승인',[[100,'S'],[90,'S'],[89,'A'],[80,'A'],[79,'B'],[60,'B'],[59,'C'],[40,'C'],[39,'D'],[20,'D'],[19,'F'],[0,'F']].every(x=>MI.gradeOf(x[0]).g===x[1])&&['S','A','B'].every(g=>MI.GRADES.find(x=>x.g===g).ok)&&['C','D','F'].every(g=>!MI.GRADES.find(x=>x.g===g).ok)&&sc('p2',6).title==='승인'&&sc('p2',4).title==='불승인');}
 // 챕터와 보상
 {const run=pt=>{const r=MI.newRun(pt);const out=[];for(let i=0;i<r.part.quests.length;i++){r.settled=true;r.pts[r.idx]=1;const n=MI.next(r);out.push(n.over?'끝':(n.reward?n.reward.reward.item:'-'));}return {out,items:r.items};};
  const a=run(P('p2')),b=run(P('p3')),c=run(P('p4'));
  ok('M5 파트2: 챕터 1을 끝내면(미션 4 뒤) 철 촉매, 챕터 2는 보상 없이 끝',a.out.join()==='-,-,-,철 촉매,-,-,-,끝'&&a.items.join()==='철 촉매');
  ok('M5 파트4: 미션 3 뒤 증류 순서표, 미션 6 뒤 백금 촉매 모듈, 본 가동은 끝',c.out.join()==='-,-,증류 순서표,-,-,백금 촉매 모듈,-,끝'&&c.items.join()==='증류 순서표,백금 촉매 모듈');
  ok('M5 파트3은 챕터도 보상도 없음',b.out.join()==='-,-,-,끝'&&b.items.length===0);
  ok('M5 챕터 이름이 지시서와 같음',P('p2').chapters.map(x=>x.name).join()==='반응 속도 연구동 (과산화 수소),화학 평형 플랜트 (암모니아)'&&P('p4').chapters.map(x=>x.name).join()==='용액 공정동,반응 속도 연구동,기체 분석 및 본 가동');
  ok('M5 챕터가 미션 전체를 빈틈없이 덮음',MI.parts.filter(p=>p.chapters).every(p=>p.chapters[0].from===0&&p.chapters[p.chapters.length-1].to===p.quests.length-1&&p.chapters.every((c,i)=>i===0||c.from===p.chapters[i-1].to+1)));
  const r=MI.newRun(P('p2'),()=>0.6);MI.jumpTo(r,7);ok('M5 이벤트는 최종 미션에서만 하나 고르고(난수 0.6이면 3번째), 다른 미션에서는 없음',r.ev&&r.ev.id==='iron'&&(MI.jumpTo(r,2),r.ev===null)&&MI.setEvent(r,'power')===null&&(MI.jumpTo(r,7),MI.setEvent(r,'cooler').id==='cooler'&&r.ev.id==='cooler'));
  const ids=new Set();for(let k=0;k<4;k++){const q=MI.newRun(P('p4'),()=>(k+0.5)/4);MI.jumpTo(q,7);ids.add(q.ev.id);}ok('M5 난수에 따라 이벤트 4개가 모두 나올 수 있음',ids.size===4);}
}

// 미리보기(live): 20개 미션 모두 있고, 판정(check)이 이미 보여 주는 수치와 같고, 통과나 미달을 말하지 않음
{const MI=E.MISSION,PP=id=>MI.partById(id);
 const all=[];MI.parts.forEach(p=>p.quests.forEach(q=>all.push([p.id,q.id])));
 const NONE=['p2.3','p2.6','p3.3','p3.4','p4.2','p4.5'];
 ok('L1 미리보기가 20개 미션마다 있고, 아무것도 안 정했을 때도 오류 없이 빈 글',all.length===20&&all.every(a=>{const r=MI.live(a[0],a[1],{},null);return r&&r.m&&r.line===''&&r.nums.length===0;}));
 const cases=[['p2',1,{a:0.04,b:0.02}],['p2',1,{a:'0.1'}],['p2',2,{t:50}],['p2',2,{t:30}],['p2',2,{t:70}],['p2',4,{a:'neg',t:20}],['p2',4,{a:'none',t:30}],['p2',5,{t:6,d:'fwd'}],['p2',5,{t:5.55}],['p2',7,{t:450,c:'yes',k:'no'}],['p2',7,{t:300,c:'no',k:'yes'}],['p2',7,{t:600,c:'yes',k:'no'}],
  ['p3',1,{g:85.5}],['p3',1,{g:'10'}],['p3',2,{a:100.26,b:100.52}],['p3',2,{a:99}],['p4',1,{g:171}],['p4',1,{g:'0'}],['p4',3,{g:60}],['p4',3,{g:130}],['p4',4,{a:2,b:0}],['p4',4,{a:1.5}],['p4',6,{c:1.5}],['p4',6,{c:0.5}],['p4',6,{c:'3'}],['p4',7,{a:4,b:1}],['p4',7,{a:3.333}]];
 for(const pr of [1,2,3]) for(const t of [300,450,600]) for(const c of ['yes','no']) for(const s of ['on','off']) for(const ev of [null].concat(PP('p2').events)){cases.push(['p2',8,{p:pr,t,c,s},ev]);}
 for(const ev of [null].concat(PP('p4').events)) for(const g of [0,40,60,65.6,117,130]) for(const x of [0.7,0.8]) for(const h of ['on','off']) cases.push(['p4',8,{g,p:'yes',h,x},ev]);
 let bad=[];
 for(const c of cases){const pid=c[0],qid=c[1],ev=c[3]||null,r=MI.live(pid,qid,c[2],ev),e=MI.evalQ(PP(pid).quests[qid-1],c[2],ev);
  if(e.invalid)continue;
  if(r.nums.length===0||!r.nums.every(n=>r.line.indexOf(n)>=0&&e.rows.some(x=>x.label.indexOf(n)>=0)))bad.push(pid+qid+JSON.stringify(c[2])+' '+r.nums+' | '+e.rows.map(x=>x.label).join(' / '));}
 ok('L2 한 줄 글의 수치(분해 시간, 유통기한, 시간당 생산, 점수, 농도, 끓는점, 어는점, 시간, 부분압력 등)가 check 의 글에 나온 수치와 같음 ('+cases.length+'개 값)',bad.length===0,bad.slice(0,3).join(' | '));
 ok('L3 선택만 하는 미션 6개는 어떤 값이어도 읽을 글이 없음',NONE.every(k=>{const a=k.slice(0,2),n=Number(k.slice(3)),ins=PP(a).quests[n-1].inputs,v={};ins.forEach(i=>{v[i.key]=i.options[0][0];});return MI.live(a,n,v,null).line==='';}));
 ok('L4 도우미 값: 분해 시간 80, 40, 20, 10, 5, 2.5, 시간당 생산 50, 설탕물 0.5 M, 시럽 100.26, 어는점 -3.72, 시간 20초',[20,30,40,50,60,70].map(MI.decayTime).join()==='80,40,20,10,5,2.5'&&MI.prodRate(450,'yes')===50&&MI.prodRate(300,'no')===6&&Math.abs(MI.sugarConc(85.5)-0.5)<1e-9&&Math.abs(MI.syrupBp(171)-100.26)<1e-9&&Math.abs(MI.saltFp(58.5)+3.72)<1e-9&&Math.abs(MI.clotTime(1.5)-20)<1e-9);
 const words=/통과|미달|정답|맞았|틀렸|오답|합격|승인/;
 const some=[];for(const a of all){const q=PP(a[0]).quests[a[1]-1],ev=q.final?(PP(a[0]).events||[])[0]:null,vw=MI.view(q,ev),v={};vw.inputs.forEach(i=>{v[i.key]=i.type==='choice'?i.options[0][0]:(i.min+i.max)/4;});some.push(MI.live(a[0],a[1],v,ev).line);}
 ok('L5 읽을 글에 통과나 미달, 정답, 승인 같은 말이 없고 화살표나 가운뎃줄 글자가 없음',some.every(t=>!words.test(t)&&!/[—–→←×−]/.test(t)),some.join(' | ').slice(0,200));
 ok('L6 파트 2 이름이 반응 속도와 화학 평형이고 아이디는 p2, 옛 이름은 어디에도 없음',PP('p2').name==='반응 속도와 화학 평형'&&['_engine.js','_ui.js','_head.html','balance.test.js'].every(f=>f==='balance.test.js'||fs.readFileSync(path.join(__dirname,f),'utf8').indexOf('빠르게 많이 만들기')<0));
 const ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8');
 ok('L7 그림(ART)이 20개 미션마다 있음',all.every(a=>ui.indexOf("T['"+a[0]+'.'+a[1]+"']=")>=0));
}

console.log(fails ? '\n' + fails + ' FAILED' : '\nALL PASS'); process.exit(fails ? 1 : 0);
