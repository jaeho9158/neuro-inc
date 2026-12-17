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
 {const plan={A7:['등장 수액 설계기',['삼투압','삼투 현상 실험','소금제설사','식염수 삼투기']],B1:['농도 다이얼',['끓는점 오름 시럽','설탕물 농도차에 따른 증기 압력 내림']],B2:['촉매 종류에 따른 반응 속도 비교',['정촉매와 반응속도 실험','부촉매와 반응속도 실험']],B3:['활성화 에너지 조절 반응 가속기',['에너지언덕','촉매와 유효충돌','볼츠만 부스터']],B4:['분해 속도계',['오산화 이질소 분해 반응의 반감기','평균 속도 측정기']],C6:['유통기한 타이머',['오산화 이질소 분해 반응의 반감기','볼츠만 부스터','남은 양 타이머']],B5:['열-산소 순환 반응로',['열수 생성자','산소 생성 슬라임']],A2:['산소 생산·저장 시스템',['산소 생성 슬라임','압축 마스터','빵빵몬','기체 압력 계산기']],C7:['증기압력 기반 끓는점 설정기',['물과 설탕물의 증기 압력 비교','끊는점 계산기','소금제설사']],A3:['삼투 방출 펌프',['삼투 현상 실험','삼투압','압축 마스터']]};
  ok('G8 시스템 카드 이름과 진화형 목록이 계획서 4장과 같음(진화형 순서까지)',Object.keys(plan).every(k=>{const s=G.questFor(k).system;return s.name===plan[k][0]&&s.evos.map(e=>e.name).join('|')===plan[k][1].join('|');}));
  const evm=k=>G.questFor(k).system.evos.map(e=>e.name+':'+e.mons.join(',')).join('|');
  ok('G8 새 진화형 네 개: 식염수 삼투기(삼투 현상, 염화나트륨, 반투막), 평균 속도 측정기(평균 반응 속도, 초기 농도, 반응속도), 남은 양 타이머(반감기, 초기 농도, 온도), 기체 압력 계산기(기체 상수, 양(mol), 압력)',/식염수 삼투기:삼투 현상,염화나트륨,반투막/.test(evm('A7'))&&/평균 속도 측정기:평균 반응 속도,초기 농도,반응속도/.test(evm('B4'))&&/남은 양 타이머:반감기,초기 농도,온도/.test(evm('C6'))&&/기체 압력 계산기:기체 상수,양\(mol\),압력/.test(evm('A2')));
  ok('G8 삼투 방출 펌프 카드: 삼투 현상 실험(U자관, 반투막, 설탕(설탕물)), 삼투압(몰랄 농도, 판트호프 법칙, 반투막), 압축 마스터(압력, 부피, 이상 기체 방정식)이고(계획서 E-019 + E-004 + E-013), 연결 줄에 압축 마스터가 있고, 산소 생산·저장 시스템도 압축 마스터를 씀',evm('A3')==='삼투 현상 실험:U자관,반투막,설탕(설탕물)|삼투압:몰랄 농도,판트호프 법칙,반투막|압축 마스터:압력,부피,이상 기체 방정식'&&/압축 마스터/.test(evm('A2'))&&G.questFor('A3').system.links[0].indexOf('삼투 현상 실험, 결과가 원인이 된다, 압축 마스터')===0);
  ok('G8 분해 속도계에는 정촉매 실험이 없음, 옛 시스템 이름은 어디에도 없음',!evm('B4').includes('정촉매')&&!G.quests.some(q=>/^(촉매 스위치|에너지 언덕 가속기|산소 생산 라인|끓는점 설정기|산소 생산·저장)$/.test(q.system.name)));
  const qz=G.questFor('C7'),q5=G.questFor('B4'),all=JSON.stringify(G.quests.map(q=>[q.goal,q.facts,q.inputs.map(i=>i.label),q.explain]));
  ok('G8 저온 운반 액체는 설탕(포도당 없음), 분해 속도 문제는 약 성분(과산화 수소 없음), 계산·정답은 그대로(설탕 1.0 mol/kg, 0.05 M/분)',/설탕/.test(qz.goal)&&!/포도당/.test(JSON.stringify([qz.goal,qz.facts,qz.inputs,qz.explain]))&&/약 성분/.test(q5.goal)&&!/과산화/.test(JSON.stringify([q5.goal,q5.facts,q5.explain]))&&qz.ans.m===1.0&&q5.ans.r===0.05&&all.indexOf('S-0')<0);}
 ok('G2 관문 req 에 통과 범위(숫자에서 숫자)가 없음(A7 은 임상 목표라 예외)',ids.every(k=>k==='A7'||!G.questFor(k).req.some(r=>/[0-9] *에서 *[0-9]/.test(r)))&&/[0-9]에서 [0-9]/.test(G.questFor('A7').req.join()));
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
  const pass=(id,n,v,ev,cx)=>MI.evalQ(Q(id,n),v,ev||null,cx),ok1=(id,n,v,ev,cx)=>{const r=pass(id,n,v,ev,cx);return !r.invalid&&r.pass;},no1=(id,n,v,ev,cx)=>{const r=pass(id,n,v,ev,cx);return !r.invalid&&!r.pass&&r.rows.some(x=>!x.ok&&x.hint);};
  const NOFE={items:[]},FE={items:['철 촉매']},NOPT={items:[]};
 ok('M0 파트 3개: 미션 8, 8, 8개, 파트 2와 4는 챕터 4개(보상 없음)와 이벤트(파트 2는 최종 미션용 3개, 파트 4는 없음), 파트 3은 연구소(lab)',MI.parts.map(p=>p.id+p.quests.length).join()==='p28,p35,p48'&&P('p3').lab===true&&!P('p3').chapters&&!P('p3').events&&P('p2').chapters.length===4&&P('p4').chapters.length===4&&P('p2').events.length===3&&!P('p4').events);
 ok('M0 파트 2와 4의 모든 미션에 이름, 목표, 요구 조건, 해설(정답으로 시작)이 있고 시스템 카드는 없음',MI.parts.filter(p=>!p.lab).every(p=>p.quests.every(q=>q.title&&q.goal&&q.req.length&&(typeof q.explain==='function'?q.explain(null):q.explain).indexOf('정답')===0&&!q.system)));
 // 파트 2 (CHEMICAL FACTORY): 시스템 4개, 미션 8개
 const P2=MI.p2,near=(a,b,t)=>Math.abs(a-b)<(t||1e-9),VW=(n,ev)=>MI.view(Q('p2',n),ev||null,undefined),EVS=P2.EV,HEAT=P2.EV_HEAT;
 const EVMAP={4:[null,HEAT],8:[null].concat(EVS)};
 ok('A1 파트2 정답 8개가 통과(미션 4는 폭염에서도, 미션 8은 이벤트 3개와 없음에서도), 해설은 정답으로 시작',(()=>{for(let n=1;n<=8;n++)for(const ev of (EVMAP[n]||[null])){const w=VW(n,ev);if(!ok1('p2',n,w.ans,ev)||w.explain.indexOf('정답')!==0)return false;}return true;})());
 ok('A1 파트2 시스템 4개 챕터(미션 2개씩), 보상 없음, 시스템 카드 없음, 이벤트는 전기, 냉각기, 철 촉매 셋뿐(긴급 주문 없음)',P('p2').chapters.length===4&&P('p2').chapters.every((c,i)=>c.from===i*2&&c.to===i*2+1&&!c.reward)&&P('p2').quests.every(q=>!q.system&&!q.lines)&&EVS.map(e=>e.id).join()==='power,cooler,iron'&&P('p2').quests.every(q=>!q.evs||q.evs.length===1&&q.evs[0].id==='heat')&&P('p2').quests.filter(q=>q.evs).map(q=>q.id).join()==='4'&&P('p2').short==='반응 속도와 화학 평형');
 // 미션 1
 ok('P1 미션1 정답 0.05, 0.025, 느려져요. 경계 0.049/0.051, 0.024/0.026 통과, 바깥과 오답 미달, 빈 입력은 오류',ok1('p2',1,{iv:'0:10',a:0.05,b:0.025,e:'big',d:'slow',c:0})&&ok1('p2',1,{iv:'0:10',a:'0.049',b:'0.024',e:'big',d:'slow',c:0})&&ok1('p2',1,{iv:'0:10',a:'0.051',b:'0.026',e:'big',d:'slow',c:0})&&no1('p2',1,{iv:'0:10',a:'0.0489',b:'0.025',e:'big',d:'slow',c:0})&&no1('p2',1,{iv:'0:10',a:'0.0511',b:'0.025',e:'big',d:'slow',c:0})&&no1('p2',1,{iv:'0:10',a:'0.05',b:'0.0239',e:'big',d:'slow',c:0})&&no1('p2',1,{iv:'0:10',a:'0.05',b:'0.0261',e:'big',d:'slow',c:0})&&no1('p2',1,{iv:'0:10',a:'0.5',b:'0.25',e:'big',d:'slow',c:0})&&no1('p2',1,{iv:'0:10',a:'0.05',b:'0.05',e:'big',d:'slow',c:0})&&no1('p2',1,{iv:'0:10',a:'0.05',b:'0.025',e:'big',d:'same',c:0})&&no1('p2',1,{iv:'0:10',a:'0.05',b:'0.025',e:'big',d:'fast',c:0})&&MI.evalQ(Q('p2',1),{a:0.05,b:0.025},null).invalid);
 ok('P1 미션1 그래프에서 직접 계산: (1.0-0.5)/10=0.05, 0.05/2=0.025, 다음 10분은 0.25만 줄어 속도가 절반',(()=>{const g=Q('p2',1).graph.series[0].pts;return JSON.stringify(g)==='[[0,1],[10,0.5],[20,0.25],[30,0.125],[40,0.0625]]'&&near((g[0][1]-g[1][1])/10,0.05)&&near((g[0][1]-g[1][1])/10/2,0.025)&&near((g[1][1]-g[2][1])/10,0.025);})());
 ok('P1 미션1 어림 비교 글: 통과했을 때만 나오고(미달이면 안 나옴), 어림 20분 농도 0 M와 실제 0.25 M가 같이 나옴, 해설에도 있음',(()=>{const r=MI.newRun(P('p2')),m=MI.submit(r,{iv:'0:10',a:1,b:1,e:'big',d:'fast',c:0}),t=MI.newRun(P('p2')),g=MI.submit(t,{iv:'0:10',a:0.05,b:0.025,e:'big',d:'slow',c:0});return !m.after&&g.pass&&g.after.indexOf('0 M')>=0&&g.after.indexOf('0.25 M')>=0&&near(0.5-0.05*10,0)&&Q('p2',1).explain.indexOf('0.025 M/분')>=0;})());
 // 미션 2
 ok('P2 미션2 온도별 남은 농도 1, 0.25 기준: 20℃ 0.84, 30℃ 0.71, 40℃ 0.5, 50℃ 0.25, 60℃ 0.0625 (반감기 40, 20, 10, 5, 2.5분)',[20,30,40,50,60].map(T=>P2.remain(T)).map(x=>Math.round(x*1e4)/1e4).join()==='0.8409,0.7071,0.5,0.25,0.0625'&&P2.lowest()===50&&[20,30,40,50,60].map(T=>P2.hot(T)).join()==='4,8,16,32,64');
 ok('P2 미션2 50℃와 입자 분포 답(활성화 에너지 그대로, 넘는 입자 늘어요)만 통과, 40℃는 농도 미달, 60℃는 가장 낮은 온도가 아니라 미달, 개념 오답 미달',ok1('p2',2,{t:50,q:'b'})&&[20,30,40].every(t=>no1('p2',2,{t,q:'b'}))&&no1('p2',2,{t:60,q:'b'})&&no1('p2',2,{t:50,q:'a'})&&no1('p2',2,{t:50,q:'c'})&&pass('p2',2,{t:60,q:'b'}).rows[0].ok&&!pass('p2',2,{t:60,q:'b'}).rows[1].ok&&!pass('p2',2,{t:40,q:'b'}).rows[0].ok);
 // 미션 3
 ok('P3 미션3 가 정촉매, 나 부촉매, 촉매는 그대로 남아요만 통과, 나머지 대표 오답은 미달',ok1('p2',3,{a:'pos',b:'neg',c:'stay'})&&no1('p2',3,{a:'neg',b:'pos',c:'stay'})&&no1('p2',3,{a:'none',b:'neg',c:'stay'})&&no1('p2',3,{a:'pos',b:'none',c:'stay'})&&no1('p2',3,{a:'pos',b:'pos',c:'stay'})&&no1('p2',3,{a:'pos',b:'neg',c:'gone'})&&no1('p2',3,{a:'pos',b:'neg',c:'half'}));
 ok('P3 미션3 반감기 3, 6, 12개월과 한 해 뒤 농도 0.0625, 0.25, 0.5 M, 거품 2, 1, 0.5배가 미션 4의 반감기(6, 12개월)와 같음',(()=>{const a=P2.p3Info('pos'),b=P2.p3Info('none'),c=P2.p3Info('neg');return near(a.left,0.0625)&&near(b.left,0.25)&&near(c.left,0.5)&&a.gas===2&&b.gas===1&&c.gas===0.5&&near(P2.shelf(0.6,'none',false),6)&&near(P2.shelf(0.6,'neg',false),12);})());
 // 미션 4
 ok('P4 미션4 유통기한 = 반감기 · log2(처음 농도 ÷ 0.30): 부촉매 1.2 M 24, 부촉매 0.9 M 19.0, 부촉매 0.6 M 12, 없음 1.2 M 12, 없음 0.9 M 9.5, 없음 0.6 M 6',near(P2.shelf(1.2,'neg',false),24)&&near(P2.shelf(0.9,'neg',false),12*Math.log2(3),1e-9)&&Math.round(P2.shelf(0.9,'neg',false)*10)/10===19&&near(P2.shelf(0.6,'neg',false),12)&&near(P2.shelf(1.2,'none',false),12)&&Math.round(P2.shelf(0.9,'none',false)*10)/10===9.5&&near(P2.shelf(0.6,'none',false),6)&&near(P2.shelfBest(false),24));
 ok('P4 미션4 통과는 24개월 이상(부촉매 + 1.2 M)과 예상 오차 10% 이내: 22(8.3%)와 26.4(10%)는 통과, 20(16.7%)과 30은 미달, 0.9 M는 예상이 맞아도 미달, 예상 없음은 오류',ok1('p2',4,{c:1.2,a:'neg',e:24})&&ok1('p2',4,{c:1.2,a:'neg',e:'22'})&&ok1('p2',4,{c:1.2,a:'neg',e:'26.4'})&&no1('p2',4,{c:1.2,a:'neg',e:'20'})&&no1('p2',4,{c:1.2,a:'neg',e:'30'})&&no1('p2',4,{c:0.9,a:'neg',e:'19'})&&no1('p2',4,{c:1.2,a:'none',e:'12'})&&no1('p2',4,{c:0.6,a:'neg',e:'12'})&&MI.evalQ(Q('p2',4),{c:1.2,a:'neg'},null).invalid&&pass('p2',4,{c:0.9,a:'neg',e:'19'}).rows[1].ok);
 ok('P4 미션4 폭염(임시 규칙): 어떤 설계도 24개월에 못 미치고(가장 긴 부촉매 + 1.2 M가 12개월), 가장 긴 설계를 고르고 12개월을 10% 이내로 예상하면 통과, 24개월을 쓰거나 다른 설계는 미달',(()=>{let m=0;for(const c of [0.6,0.9,1.2])for(const a of ['none','neg'])m=Math.max(m,P2.shelf(c,a,true));return near(m,12)&&near(P2.shelf(1.2,'neg',true),12)&&near(P2.shelf(1.2,'none',true),6)&&near(P2.shelfBest(true),12)&&ok1('p2',4,{c:1.2,a:'neg',e:12},HEAT)&&ok1('p2',4,{c:1.2,a:'neg',e:'11'},HEAT)&&ok1('p2',4,{c:1.2,a:'neg',e:'13.2'},HEAT)&&no1('p2',4,{c:1.2,a:'neg',e:'10.5'},HEAT)&&no1('p2',4,{c:1.2,a:'neg',e:'24'},HEAT)&&no1('p2',4,{c:1.2,a:'none',e:'6'},HEAT)&&no1('p2',4,{c:0.9,a:'neg',e:'9.5'},HEAT)&&pass('p2',4,{c:1.2,a:'neg',e:12},HEAT).rows[0].label.indexOf('24개월 목표에는 못 미쳐요')>=0&&VW(4,HEAT).after.indexOf('12개월')>=0&&!ok1('p2',4,{c:1.2,a:'neg',e:24},HEAT);})());
 // 미션 5
 ok('P5 미션5 정답 1:3, 6분, 정반응 쪽, 두 방향으로 같은 속도로 계속돼요. 5.5와 6.5 통과, 5.4와 6.6 미달, 오답 미달',ok1('p2',5,{f:'1:3',t:6,d:'fwd',k:'go'})&&ok1('p2',5,{f:'1:3',t:'5.5',d:'fwd',k:'go'})&&ok1('p2',5,{f:'1:3',t:'6.5',d:'fwd',k:'go'})&&no1('p2',5,{f:'1:3',t:'5.4',d:'fwd',k:'go'})&&no1('p2',5,{f:'1:3',t:'6.6',d:'fwd',k:'go'})&&['1:1','1:2','1:4','2:3'].every(f=>no1('p2',5,{f,t:6,d:'fwd',k:'go'}))&&no1('p2',5,{f:'1:3',t:6,d:'rev',k:'go'})&&no1('p2',5,{f:'1:3',t:6,d:'same',k:'go'})&&no1('p2',5,{f:'1:3',t:6,d:'fwd',k:'stop'})&&no1('p2',5,{f:'1:3',t:6,d:'fwd',k:'fwd'}));
 ok('P5 미션5 그래프: 정반응과 역반응 속도가 6분에 처음 같아지고 그 뒤로 같음',(()=>{const g=Q('p2',5).graph.series,f=g[0].pts,r=g[1].pts;const at=t=>[f,r].map(s=>s.filter(p=>p[0]===t)[0][1]);let first=null;for(let t=0;t<=10;t+=2){const a=at(t);if(Math.abs(a[0]-a[1])<0.01&&first===null)first=t;}return first===6&&at(8)[0]===at(8)[1]&&at(10)[0]===at(10)[1]&&f.every((p,i)=>i===0||p[1]<=f[i-1][1])&&r.every((p,i)=>i===0||p[1]>=r[i-1][1]);})());
 // 계획서 대조 수정: 미션 1 구간과 비교, 미션 3 동시 가동, 미션 5 밸브, 선언, N₂ 추가, 미션 8 개념 문항
 {const base={a:0.05,b:0.025,c:0,e:'big',d:'slow'},ui2=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8');
  ok('P1b 미션 1 구간 선택: 구간 4개(0~10, 10~20, 20~30, 30~40분)가 있고 안 고르면 오류',Q('p2',1).inputs[0].key==='iv'&&Q('p2',1).inputs[0].options.length===4&&MI.evalQ(Q('p2',1),Object.assign({},base),null).invalid);
  ok('P1b 미션 1 평균 소모 속도와 반응 속도는 고른 구간으로 채점: 10분에서 20분이면 0.025, 0.0125가 맞는 값이고, 구간 행(0분에서 10분이 아님)에서 미달',(()=>{const v=Object.assign({},base,{iv:'10:20',a:0.025,b:0.0125}),r=MI.evalQ(Q('p2',1),v,null);return !r.invalid&&!r.pass&&r.rows[0].ok===false&&r.rows[1].ok&&r.rows[2].ok&&no1('p2',1,Object.assign({},base,{iv:'10:20'}))&&P2.iv('0:10')===0.05&&P2.iv('10:20')===0.025&&P2.iv('20:30')===0.0125&&P2.iv('30:40')===0.00625;})());
  ok('P1b 미션 1 통과는 0분에서 10분 구간 + 0.05 + 0.025: 구간이 맞아도 값이 다른 구간 값이면 미달',ok1('p2',1,Object.assign({},base,{iv:'0:10'}))&&no1('p2',1,Object.assign({},base,{iv:'0:10',a:0.025,b:0.0125}))&&P2.IV.length===4);
  ok('P1b 미션 1 어림값과 실제 값 비교: 커요만 통과(같아요, 작아요는 미달), 안 고르면 오류, 요구 조건에 정답 말이 없음',ok1('p2',1,Object.assign({iv:'0:10'},base))&&no1('p2',1,Object.assign({iv:'0:10'},base,{e:'same'}))&&no1('p2',1,Object.assign({iv:'0:10'},base,{e:'small'}))&&MI.evalQ(Q('p2',1),{iv:'0:10',a:0.05,b:0.025,c:0,d:'slow'},null).invalid&&!/커요|0\.25/.test(VW(1).req.join('|')));
  const run3=()=>{const r=MI.newRun(P('p2'));MI.jumpTo(r,2);return r;};
  ok('P3b 미션 3 동시 가동: 둘 다 안 골랐으면 오류, 고른 스위치대로 산소 거품과 1년 뒤 농도만 돌려주고(정답 표시 아님) 시도로 안 세며, 제출 판정은 그대로',(()=>{const r=run3(),bad=MI.simRun(r,{a:'pos'}),s=MI.simRun(r,{a:'neg',b:'neg',c:'stay'}),t=MI.p2sim3({a:'neg',b:'neg'});return bad.invalid&&s.sim.a==='neg'&&s.sim.b==='neg'&&t.a.gas===0.5&&near(t.a.left,0.5)&&r.tries===0&&!r.settled&&MI.cx(r).sim.a==='neg'&&ok1('p2',3,{a:'pos',b:'neg',c:'stay'});})());
  ok('P3b 동시 가동 버튼은 미션 3과 5에만 있고(다른 미션은 오류), 새 미션으로 가면 결과가 지워짐',MI.simRun(MI.newRun(P('p2')),{a:'pos',b:'neg'}).invalid&&Q('p2',3).simBtn.label==='동시 가동'&&Q('p2',5).simBtn.label==='N₂ 추가'&&(()=>{const r=run3();MI.simRun(r,{a:'pos',b:'neg'});MI.jumpTo(r,3);return r.sim===null;})());
  ok('P3b 화면: 동시 가동 결과는 누른 뒤에만 그림에 나옴(제출 전에도 볼 수 있고 정답 표시는 아님), __dbg.mission 에 sim, declare 훅이 있음',ui2.includes("on=ph!=='edit'||!!(sm&&sm.a===m.a&&sm.b===m.b)")&&ui2.includes("sim:function(v){")&&ui2.includes("declare:function(k,v){")&&ui2.includes("id=\"mSim\""));
  const G5=(f,cx)=>Q('p2',5).gf({f},cx||{});
  ok('P5b 미션 5 원료 밸브를 고르기 전에는 속도 그래프가 없고(null), 고르면 나타남. 1 : 3이면 남는 원료가 없고 다른 비율이면 그래프에 남는 원료가 보임',Q('p2',5).gf({})===null&&G5('1:3').series.length===2&&G5('1:2').series.length===3&&/남는 원료 N₂ [0-9]+%/.test(G5('1:2').series[2].name)&&/남는 원료 H₂ \d+%/.test(G5('1:4').series[2].name)&&P2.leftover('1:3').pct===0&&P2.leftover('2:3').who==='N₂'&&P2.leftover('1:4').who==='H₂');
  ok('P5b 미션 5 평형 시각은 슬라이더(0~10분)로 표시선을 옮기고 평형 선언 버튼으로 확정: 선언 전에는 제출이 오류, 선언한 값이 5.5~6.5면 통과, 범위 밖이면 미달',Q('p2',5).inputs[1].type==='slide'&&Q('p2',5).inputs[1].min===0&&Q('p2',5).inputs[1].max===10&&MI.evalQ(Q('p2',5),{f:'1:3',d:'fwd',k:'go'},null).invalid&&ok1('p2',5,{f:'1:3',t:6,d:'fwd',k:'go'})&&no1('p2',5,{f:'1:3',t:5,d:'fwd',k:'go'})&&no1('p2',5,{f:'1:3',t:7,d:'fwd',k:'go'})&&MI.evalQ(Q('p2',5),{f:'1:3',t:11,d:'fwd',k:'go'},null).invalid&&ui2.includes('data-decl')&&ui2.includes('function mDeclare'));
  ok('P5b 미션 5 N₂ 추가: 밸브와 예측(이동 방향)을 먼저 골라야 하고, 누르면 그래프에 N₂ 추가 뒤(16분까지, 표시선 N₂ 추가)가 생기며 정반응 속도가 잠깐 커졌다 새 평형으로 가고, 판정은 그대로',(()=>{const r=MI.newRun(P('p2'));MI.jumpTo(r,4);const a=MI.simRun(r,{}),b=MI.simRun(r,{f:'1:3'}),c=MI.simRun(r,{f:'1:3',d:'fwd'}),g=G5('1:3',MI.cx(r)),f=g.series[0].pts;return a.invalid&&b.invalid&&!c.invalid&&g.xmax===16&&g.marks[0].label==='N₂ 추가'&&f[f.length-1][0]===16&&f.filter(p=>p[0]>10).some(p=>p[1]>6)&&G5('1:3').xmax===10&&r.tries===0&&ok1('p2',5,{f:'1:3',t:6,d:'fwd',k:'go'});})());
  ok('P5c N₂ 추가 예측 잠금: 역반응 예측으로 N₂ 추가를 누른 뒤 정반응으로 바꿔 내도 이동 방향 행은 미달, 첫 미달 뒤에는 N₂ 추가 결과가 지워져 다시 예측할 수 있고 새로 예측하면 통과',(()=>{const r=MI.newRun(P('p2'));MI.jumpTo(r,4);MI.simRun(r,{f:'1:3',d:'rev'});const w=MI.submit(r,{f:'1:3',t:6,d:'fwd',k:'go'});const dr=w.rows.filter(x=>/N₂를 더 넣으면/.test(x.label))[0];const cleared=r.sim===null&&G5('1:3',MI.cx(r)).xmax===10;MI.simRun(r,{f:'1:3',d:'fwd'});const g=MI.submit(r,{f:'1:3',t:6,d:'fwd',k:'go'});return !w.pass&&w.retry&&dr&&!dr.ok&&cleared&&g.pass&&ui2.includes('lockOnSim');})());
  ok('P1c 미션 1 목표 글은 구간을 말하지 않음(처음 10분 없음), 0분에서 10분은 판정 행에만 있음',!/처음 10분/.test(Q('p2',1).goal)&&/품질 보고서에 넣을 구간/.test(Q('p2',1).goal));
  ok('P8b 미션 8 이벤트마다 개념 문항 하나: 전기 요금은 압력, 냉각기 고장은 냉각 분리, 철 촉매 품절은 촉매가 없을 때. 이벤트가 없으면 없음',EVS.map(e=>VW(8,e).inputs.some(i=>i.key==='g')).join()==='true,true,true'&&!VW(8,null).inputs.some(i=>i.key==='g')&&/압력/.test(P2.P8Q.power.label)&&/냉각/.test(P2.P8Q.cooler.label)&&/촉매/.test(P2.P8Q.iron.label));
  ok('P8b 개념 문항: 정답이 첫 칸이 아니고 일부러 섞여 있으며, 틀리면 최적 조건이어도 미달, 안 고르면 오류, 해설에 이유가 있음, 철 촉매 품절은 속도만 느려지고 비율은 그대로',EVS.every(e=>{const q=P2.P8Q[e.id],w=VW(8,e);return q.options.length===3&&q.options.map(o=>o[0]).join()==='a,b,c'&&ok1('p2',8,w.ans,e)&&['a','b','c'].filter(x=>x!==q.ans).every(x=>no1('p2',8,Object.assign({},w.ans,{g:x}),e))&&MI.evalQ(Q('p2',8),Object.assign({},w.ans,{g:undefined}),e).invalid&&w.explain.indexOf(q.why)>0;})&&P2.P8Q.iron.ans==='b'&&/속도만 느려지고 비율은 그대로/.test(P2.P8Q.iron.options[1][1])&&P2.P8Q.power.ans!=='a'&&P2.P8Q.cooler.ans!=='a');
  ok('P8b 개념 문항 선택지에는 정답 표시가 없고, 기존 온도 문항(e)은 그대로 있음',EVS.every(e=>VW(8,e).inputs.some(i=>i.key==='e'&&i.options.length===3))&&!/정답/.test(JSON.stringify(P2.P8Q)));
  ok('P8c 파트 2 브리핑에 핵심 흐름 한 줄(6단계: 반응 속도 측정, 온도·촉매로 속도 조절, 동적 평형 이해, 평형 이동, 속도와 수율의 균형, 최적 조건 결정), 화살표 기호 없음',P('p2').flow.split(', ').length===6&&/^반응 속도 측정/.test(P('p2').flow)&&/최적 조건 결정$/.test(P('p2').flow)&&!/[→⇒⟶➔]/.test(P('p2').flow)&&ui2.includes('핵심 흐름'));}
 // 미션 6
 const CS=[50,100,150,200,250,300];
 ok('P6 미션6 점수표(냉각 켬) 50기압 141.25, 100기압 220, 150기압 266.25, 200기압 280, 250기압 231.25, 300기압 165, 냉각 끔은 91.25, 135, 151.25, 140, 81.25, 5',CS.map(p=>P2.p6Net(p,'on')).join()==='141.25,220,266.25,280,231.25,165'&&CS.map(p=>P2.p6Net(p,'off')).join()==='91.25,135,151.25,140,81.25,5'&&near(P2.p6Best(),280));
 ok('P6 미션6 12개 조합 중 최댓값은 200기압 + 냉각 켬 하나뿐(2등 266.25), 통과 조합도 그 하나이고 HI 반응은 이동 없음만 통과',(()=>{const all=[];for(const p of CS)for(const s of ['on','off'])all.push([P2.p6Net(p,s),p,s]);all.sort((a,b)=>b[0]-a[0]);const pj=[];for(const p of CS)for(const s of ['on','off'])for(const h of ['fwd','rev','same'])if(ok1('p2',6,{p,s,h}))pj.push(p+s+h);return all[0][1]===200&&all[0][2]==='on'&&all[0][0]-all[1][0]>10&&pj.join()==='200onsame'&&no1('p2',6,{p:200,s:'on',h:'fwd'})&&no1('p2',6,{p:200,s:'on',h:'rev'});})());
 ok('P6 미션6 NH₃ 비율은 압력이 오를수록 커지되 증가폭은 줄어들고(0.10, 0.17, 0.23, 0.28, 0.30, 0.32), 설비 비용 0.0035 · P²은 압력 제곱에 비례, 냉각 켬이 늘 더 큼',CS.map(p=>P2.R425[p]).join()==='0.1,0.17,0.23,0.28,0.3,0.32'&&CS.every((p,i)=>i===0||(P2.R425[p]>P2.R425[CS[i-1]]&&(i<2||P2.R425[p]-P2.R425[CS[i-1]]<=P2.R425[CS[i-1]]-P2.R425[CS[i-2]]+1e-12)))&&near(0.0035*200*200,140)&&CS.every(p=>P2.p6Net(p,'on')>P2.p6Net(p,'off')));
 // 미션 7
 ok('P7 미션7 시간당 생산량(평형 비율% ÷ 도달 시간): 철 촉매 400℃ 35.8, 425℃ 37.3, 450℃ 29.2, 철 촉매 없이는 최대 12.9',(()=>{const r=(T,c)=>Math.round(P2.rate(T,c)*10)/10;let nm=0;for(const T of P2.TS)nm=Math.max(nm,P2.rate(T,'no'));return r(400,'yes')===35.8&&r(425,'yes')===37.3&&r(450,'yes')===29.2&&Math.round(nm*10)/10===12.9&&near(P2.rateBest(),100*0.28/0.75,1e-9);})());
 ok('P7 미션7 통과 조합은 철 촉매 + 400℃와 425℃ 둘뿐(최대의 95% 이상), 450℃나 철 촉매 없음이나 평형 비율을 바꾼다는 답은 미달',(()=>{const pj=[];for(const T of P2.TS)for(const c of ['yes','no'])for(const k of ['yes','no'])if(ok1('p2',7,{t:T,c,k}))pj.push(T+c+k);return pj.join()==='400yesno,425yesno'&&no1('p2',7,{t:450,c:'yes',k:'no'})&&no1('p2',7,{t:425,c:'no',k:'no'})&&no1('p2',7,{t:425,c:'yes',k:'yes'})&&P2.rate(400,'yes')>=P2.rateBest()*P2.BAND&&P2.rate(450,'yes')<P2.rateBest()*P2.BAND;})());
 ok('P7 미션7 표 모양: 온도가 오르면 평형 비율은 줄고(0.80에서 0.055) 도달 시간도 줄며, 철 촉매 없을 때가 늘 더 오래 걸림',P2.TS.every((T,i)=>i===0||(P2.R200[T]<P2.R200[P2.TS[i-1]]&&P2.TFE[T]<P2.TFE[P2.TS[i-1]]&&P2.TNO[T]<P2.TNO[P2.TS[i-1]]))&&P2.TS.every(T=>P2.TNO[T]>P2.TFE[T])&&P2.R200[425]===P2.R425[200]);
 // 미션 8
 const best8=ev=>P2.p8Best(ev),thr=ev=>best8(ev).score*P2.PASS8;
 const EXP={none:[200,425,'yes','on','1:3',280],power:[150,425,'yes','on','1:3',226.875],cooler:[150,425,'yes','off','1:3',151.25],iron:[100,550,'no','on','1:3',52.8189]};
 for(const ev of [null].concat(EVS)){const id=ev?ev.id:'none',x=EXP[id],b=best8(ev),cs=P2.p8Combos(ev),pj=cs.filter(v=>ok1('p2',8,Object.assign({e:'a'},ev?{g:P2.P8Q[ev.id].ans}:{},v),ev)),ref=cs.filter(v=>P2.p8Calc(v,ev).score>=thr(ev)-1e-9);
  ok('P8 미션8 이벤트 '+id+': 최적 '+x.slice(0,5).join(', ')+' 점수 '+x[5]+', 통과(70% 이상, '+Math.round(thr(ev)*10)/10+')는 최적을 포함하고 직접 계산과 같음 ('+pj.length+'/'+cs.length+'개)',b.v.p===x[0]&&b.v.t===x[1]&&b.v.c===x[2]&&b.v.s===x[3]&&b.v.f===x[4]&&near(b.score,x[5],1e-3)&&pj.length===ref.length&&pj.length>1&&pj.length<cs.length/4&&ok1('p2',8,VW(8,ev).ans,ev)&&cs.filter(v=>P2.p8Calc(v,ev).score>b.score-1e-9).length===1);
  ok('P8 미션8 이벤트 '+id+': 온도 개념 오답(속도도 비율도 늘어요, 속도 느려지고 비율 늘어요)이면 최적 조건이어도 미달',no1('p2',8,Object.assign({},VW(8,ev).ans,{e:'b'}),ev)&&no1('p2',8,Object.assign({},VW(8,ev).ans,{e:'c'}),ev));}
 ok('P8 미션8 일치: 425℃, 철 촉매, 1 : 3이면 미션 6의 점수표와 같음(12개 조합 모두), 전기 요금은 비용만 1.5배',CS.every(p=>['on','off'].every(s=>near(P2.p8Calc({p,t:425,c:'yes',s,f:'1:3'},null).score,P2.p6Net(p,s))))&&near(P2.p8Calc({p:150,t:425,c:'yes',s:'on',f:'1:3'},EVS[0]).cost,0.0035*150*150*1.5)&&near(P2.p8Calc({p:150,t:425,c:'yes',s:'on',f:'1:3'},EVS[0]).prod,P2.p8Calc({p:150,t:425,c:'yes',s:'on',f:'1:3'},null).prod));
 ok('P8 미션8 대표 오답 미달(300기압 250℃ 철 촉매 없음, 50기압 600℃, 원료 1 : 1, 냉각 끔 + 200기압)',[{p:300,t:250,c:'no',s:'off',f:'1:1'},{p:50,t:600,c:'yes',s:'off',f:'1:3'},{p:200,t:425,c:'yes',s:'on',f:'1:1'},{p:200,t:425,c:'no',s:'on',f:'1:3'},{p:300,t:600,c:'yes',s:'on',f:'1:4'}].every(v=>no1('p2',8,Object.assign({e:'a'},v)))&&P2.p8Calc({p:200,t:425,c:'yes',s:'on',f:'1:1'},null).score<thr(null)&&P2.p8Calc({p:200,t:425,c:'yes',s:'on',f:'1:4'},null).score<thr(null));
 ok('P8 미션8 이벤트가 입력을 잠금: 냉각기 고장이면 냉각 분리는 끔만, 철 촉매 품절이면 철 촉매는 안 씀만 고를 수 있고 잠긴 값은 입력 오류, 이벤트 안내 글(line)은 이벤트 상자에만 있고 사실 글과 겹치지 않음',VW(8,EVS[1]).inputs[3].options.length===1&&VW(8,EVS[1]).inputs[3].options[0][0]==='off'&&VW(8,EVS[2]).inputs[2].options.length===1&&VW(8,EVS[2]).inputs[2].options[0][0]==='no'&&MI.evalQ(Q('p2',8),{p:150,t:425,c:'yes',s:'on',f:'1:3',e:'a'},EVS[1]).invalid&&MI.evalQ(Q('p2',8),{p:150,t:425,c:'yes',s:'on',f:'1:3',e:'a'},EVS[2]).invalid&&!MI.evalQ(Q('p2',8),{p:150,t:425,c:'yes',s:'off',f:'1:3',e:'a',g:'c'},EVS[1]).invalid&&!MI.evalQ(Q('p2',8),{p:100,t:550,c:'no',s:'on',f:'1:3',e:'a',g:'a'},EVS[2]).invalid&&EVS.every(e=>e.line.length>0&&VW(8,e).facts.length===Q('p2',8).facts.length));
 // 시험 가동(미션 6, 8)
 ok('T1 시험 가동은 3번까지(네 번째는 막힘), 제출 횟수(tries)는 안 오르고, 결과는 두 줄(조건, 수치)이며 점수표와 같음',(()=>{const r=MI.newRun(P('p2'));MI.jumpTo(r,5);const out=[];for(const p of [100,200,300,200]){out.push(MI.trialRun(r,{p,s:'on'}));}const x=out[1];return out.slice(0,3).every(o=>!o.invalid)&&out[3].invalid&&out[2].left===0&&r.tries===0&&r.trialN===3&&r.trialLog.length===3&&MI.TRIALS===3&&x.entry.head.indexOf('200기압')>=0&&x.entry.body.indexOf('순 생산 점수 280')>=0&&out[0].entry.body.indexOf('순 생산 점수 220')>=0&&out[2].entry.body.indexOf('순 생산 점수 165')>=0;})());
 ok('T1 시험 가동은 현재 입력의 필요한 값만 보고(HI 답 없이도 됨), 값이 비면 오류, 시험 없는 미션은 막힘, 미션을 바꾸면 기록이 초기화, 끝난 미션과 제출 뒤에는 막힘',(()=>{const r=MI.newRun(P('p2'));MI.jumpTo(r,5);const bad=MI.trialRun(r,{p:200}),good=MI.trialRun(r,{p:200,s:'off'});MI.jumpTo(r,5);const reset=r.trialN===0&&r.trialLog.length===0;MI.jumpTo(r,0);const none=MI.trialRun(r,{a:1});MI.jumpTo(r,5);MI.trialRun(r,{p:200,s:'on'});MI.submit(r,{p:200,s:'on',h:'same'});const after=MI.trialRun(r,{p:200,s:'on'});return bad.invalid&&!good.invalid&&reset&&none.invalid&&after.invalid;})());
 ok('T1 미션 8 시험 가동 결과에 비율, 도달 시간, 이용률, 생산량, 비용, 점수가 있고 계산과 같으며, 이벤트를 바꾸면 기록이 초기화, 전기 요금이면 비용 1.5배',(()=>{const r=MI.newRun(P('p2'));MI.jumpTo(r,7);r.ev=null;const a=MI.trialRun(r,{p:200,t:425,c:'yes',s:'on',f:'1:3'});MI.setEvent(r,'power');const z=r.trialN===0;const b=MI.trialRun(r,{p:150,t:425,c:'yes',s:'on',f:'1:3'});return !a.invalid&&a.entry.body.indexOf('시간당 생산 점수 280')>=0&&a.entry.body.indexOf('도달 시간 0.75시간')>=0&&a.entry.body.indexOf('원료 이용률 100%')>=0&&z&&b.entry.body.indexOf('설비 비용 118.1')>=0&&b.entry.body.indexOf('226.9')>=0;})());
 // 미션 8은 시험 가동 최고 기록으로 평가
 {const A=P2.p8Ans(null),BAD={p:300,t:250,c:'no',s:'off',f:'1:1'},GOOD={p:200,t:425,c:'yes',s:'on',f:'1:3'},sub=(trials,v)=>{const r=MI.newRun(P('p2'),()=>0.1);MI.jumpTo(r,7);r.ev=null;for(const x of trials)MI.trialRun(r,x);return {r,o:MI.submit(r,v)};};
  ok('T2 미션 8 시험 가동을 한 번도 안 하면 제출은 형식 오류(미달로 안 세고 시도도 안 오름), 한 번 하면 받음',(()=>{const x=sub([],A);return x.o.invalid&&x.r.tries===0&&!x.r.settled&&!sub([GOOD],A).o.invalid;})());
  ok('T2 시험 가동 3번 중 가장 높은 기록으로 평가: 제출한 입력이 나빠도 기록 중 최고가 통과선 이상이면 통과, 기록이 모두 낮으면 입력이 좋아도 미달',sub([BAD,GOOD,BAD],Object.assign({},A,BAD)).o.pass&&!sub([BAD,BAD],A).o.pass);
  ok('T2 나중에 더 나쁜 시험 가동을 해도 최고 기록은 낮아지지 않음, 개념 문항이 틀리면 미달',sub([GOOD,BAD,BAD],A).o.pass&&!sub([GOOD],Object.assign({},A,{e:'b'})).o.pass);
  ok('T2 품질 검증 행에 최고 기록의 조건과 점수가 나오고, 미달일 때는 통과선 숫자(최고 점수 196)가 안 나옴, 통과하면 통과선이 나옴',(()=>{const f=sub([BAD,GOOD],Object.assign({},A,{e:'b'})).o.rows[0].label,g=sub([BAD],A).o.rows[0].label,h=sub([GOOD],A).o.rows[0].label;return f.indexOf('200기압')>=0&&f.indexOf('시간당 생산 점수 280')>=0&&g.indexOf('196')<0&&g.indexOf('280')<0&&h.indexOf('통과선 196')>=0;})());
  ok('T2 이벤트를 바꾸면 시험 가동 기록이 지워져서 다시 해야 제출됨(전기 요금)',(()=>{const r=MI.newRun(P('p2'),()=>0.1);MI.jumpTo(r,7);MI.trialRun(r,GOOD);MI.setEvent(r,'cooler');return MI.submit(r,Object.assign({},A,{s:'off',p:150})).invalid;})());}
  ok('R3 미션1 어림한 20분 농도(c)가 틀리면 미달(0.25 입력, 빈 값은 형식 오류), 0.005 오차는 통과',(()=>{const ev=(c)=>MI.submit(MI.newRun(P('p2')),{iv:'0:10',a:0.05,b:0.025,e:'big',d:'slow',c});const w=ev(0.25),g=ev(0.005),e=ev('');return !w.pass&&w.retry&&g.pass&&e.invalid;})());
  ok('R4 미션8 시험 3번을 다 쓰고 첫 미달이면 다시 시험 3번을 돌릴 수 있고(기록은 유지), 고쳐서 통과함',(()=>{const BAD={p:300,t:250,c:'no',s:'off',f:'1:1'},GOOD={p:200,t:425,c:'yes',s:'on',f:'1:3'},A=P2.p8Ans(null);const r=MI.newRun(P('p2'),()=>0.1);MI.jumpTo(r,7);r.ev=null;for(let k=0;k<3;k++)MI.trialRun(r,BAD);const full=MI.trialRun(r,GOOD).invalid;const o=MI.submit(r,Object.assign({},A,BAD));const again=MI.trialRun(r,GOOD);const keep=r.trialLog.length===4;const o2=MI.submit(r,A);return full&&o.retry&&!again.invalid&&keep&&o2.pass;})());
 // 정답이 미리 보이지 않음: 글, 읽을거리, 그림 코드
 {const txt=(n,ev)=>{const w=VW(n,ev);return [w.title,w.goal].concat(w.req||[],w.facts||[],w.rules||[],(w.inputs||[]).map(i=>i.label)).join(' | ');};
  const ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8'),art=ui.slice(ui.indexOf("T['p2.1']="),ui.indexOf("T['p4.1']=")).split(String.fromCharCode(10)).filter(l=>l.trim().indexOf('//')!==0).join(' ');
  ok('N1 정답이 요구 조건, 사실, 규칙, 입력 글에 없음: 미션1 0.05와 0.025와 느려져요, 미션2 50℃와 5분, 미션6 200기압과 280, 미션7 425와 400, 미션8 425와 280',!/0\.05|0\.025/.test(txt(1))&&!/50\s?℃/.test(txt(2))&&!/(^|[^0-9.])5분/.test(txt(2))&&!/200\s?기압|280/.test(txt(6))&&!/425|400/.test(txt(7))&&[null].concat(EVS).every(e=>!/425|280/.test(txt(8,e)))&&!/정답/.test([1,2,3,4,5,6,7,8].map(n=>txt(n)).join()));
  ok('N1 미션 3은 촉매가 남는다는 답(그대로 남아요)이 사실 글에 없고, 미션 4는 24개월이 정답 글로 안 나옴, 미션 5는 계수비 1 : 3과 6분이 글에 없음',!/남아요|소모되지/.test(VW(3).facts.join()+VW(3).req.join())&&!/유통기한은 24|24개월이에요/.test(txt(4)+txt(4,HEAT))&&!/1\s?:\s?3|6분/.test(VW(5).facts.concat(VW(5).req).join()));
  ok('N1 미리보기 한 줄: 미션 4, 6, 8과 미션 1, 3은 비어 있고, 미션 7은 평형 비율과 도달 시간만(시간당 생산량 없음), 미션 2는 남은 농도만, 어떤 점수나 합격 말도 없음',(()=>{const L=(n,v,ev)=>MI.live('p2',n,v,ev||null).line;const l7=L(7,{t:425,c:'yes'});return L(1,{a:0.05,b:0.025})===''&&L(3,{a:'pos',b:'neg'})===''&&L(4,{c:1.2,a:'neg',e:24})===''&&L(4,{c:1.2,a:'neg',e:12},HEAT)===''&&L(6,{p:200,s:'on',h:'same'})===''&&L(8,{p:200,t:425,c:'yes',s:'on',f:'1:3'})===''&&l7==='평형 비율 28%, 도달 시간 0.75시간'&&L(7,{t:425})==='평형 비율 28%'&&L(7,{})===''&&L(2,{t:50})==='10분 뒤 남은 농도 0.25 M'&&!/생산량|점수/.test(l7);})());
  ok('N1 그림 코드에 정답 숫자나 점수가 없음(280, 37.3, 226, 정답, 통과), 미션 1 어림선과 미션 3 거품과 미션 4 곡선은 제출 뒤에만 보이는 처리(edit 이면 숨김)가 있음',!/280|37\.3|226|정답|통과/.test(art)&&art.indexOf("ph==='edit'||ph==='fail1'?0:1")>=0&&art.indexOf("g&&ph!=='edit'")<0&&art.indexOf("v&&on")>=0&&art.indexOf("on=ph!=='edit'||")>=0&&art.indexOf("ph==='edit'||ph==='fail1'||c==null||!a?0:1")>=0);}
 ok('N1 미션 4 첫 미달 행에는 실제 유통기한과 오차 숫자가 없고(방향만), 맞은 행에만 숫자가 나옴. 폭염도 같음',(()=>{const f=(v,ev)=>pass('p2',4,v,ev).rows.map(r=>r.label+' '+r.hint).join(' ');const a=f({c:1.2,a:'neg',e:'10'}),h=f({c:1.2,a:'none',e:'3'},HEAT),b=f({c:0.9,a:'none',e:'5'});return a.indexOf('유통기한 24')<0&&a.indexOf('오차')<0&&a.indexOf('짧게')>=0&&h.indexOf('12개월')<0&&b.indexOf('9.5')<0&&pass('p2',4,{c:1.2,a:'neg',e:24}).rows[1].label.indexOf('오차 0%')>=0;})());
{const u2=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8');ok('N1 시제품 버튼 묶음(.bts)은 시험 가동이나 시뮬레이션 버튼이 있는 미션에만 만들어서 파트 4의 만들기 버튼 모양이 그대로임',u2.includes("((q.trial||q.simBtn)?'<div class=")&&u2.includes("((q.trial||q.simBtn)?'</div>':'')")&&u2.includes("(q.trial?'<button class=\"btn gh trb\" id=\"mTr\""));}
 // 흐름: 시도, 점수, 등급
 {const r=MI.newRun(P('p2'));const q=r.part.quests[0];
  const r1=MI.submit(r,{iv:'0:10',a:0.5,b:0.5,e:'big',d:'fast',c:0}),r2=MI.submit(r,{iv:'0:10',a:0.5,b:0.5,e:'big',d:'fast',c:0}),r3=MI.submit(r,{iv:'0:10',a:0.05,b:0.025,e:'big',d:'slow',c:0});
  ok('M4 첫 미달은 한 번 더, 두 번째 미달은 0점과 해설로 끝, 끝난 뒤엔 못 냄, 형식이 틀리면 시도로 안 셈',r1.retry&&!r1.explain&&!r2.retry&&r2.pts===0&&!!r2.explain&&r.settled&&r3.invalid&&(()=>{const x=MI.newRun(P('p2')),y=MI.submit(x,{iv:'0:10',a:'abc',b:'0.025',e:'big',d:'slow',c:0});return y.invalid&&x.tries===0;})());
  const t=MI.newRun(P('p2'));MI.submit(t,{iv:'0:10',a:0.5,b:0.5,e:'big',d:'fast',c:0});const t2=MI.submit(t,{iv:'0:10',a:0.05,b:0.025,e:'big',d:'slow',c:0});ok('M4 한 번 미달 뒤 고쳐서 통과해도 통과',t2.pass&&t2.pts===1&&MI.scoreOf(t)===13);}
 ok('M4 합계는 통과 수 × 100 ÷ 미션 수를 한 번만 반올림: 8개 중 7개 88, 6개 75',(()=>{const a=MI.newRun(P('p2'));for(let k=0;k<7;k++)a.pts[k]=1;const b=MI.newRun(P('p4'));for(let k=0;k<6;k++)b.pts[k]=1;return MI.scoreOf(a)===88&&MI.scoreOf(b)===75&&MI.gradeOf(88).g==='A';})());
 {const sc=(id,n)=>{const r=MI.newRun(P(id));r.pts=[];for(let i=0;i<r.part.quests.length;i++)r.pts[i]=i<n?1:0;return MI.finish(r);};
  ok('M4 파트2 통과 개수별 점수와 등급: 8개 100 S, 7개 88 A, 6개 75 B, 5개 63 B, 4개 50 C, 3개 38 D, 2개 25 D, 1개 13 F, 0개 F',[8,7,6,5,4,3,2,1,0].map(n=>sc('p2',n).score+sc('p2',n).grade).join()==='100S,88A,75B,63B,50C,38D,25D,13F,0F');
  ok('M4 파트4도 같음(7개 88 A, 6개 75 B, 파트 3은 별도 점수 규칙)',[8,7,6,5,4,3,2,1,0].map(n=>sc('p4',n).score+sc('p4',n).grade).join()==='100S,88A,75B,63B,50C,38D,25D,13F,0F');
  ok('M4 등급 경계 S 90, A 80, B 60, C 40, D 20, F 아래, B 이상만 승인',[[100,'S'],[90,'S'],[89,'A'],[80,'A'],[79,'B'],[60,'B'],[59,'C'],[40,'C'],[39,'D'],[20,'D'],[19,'F'],[0,'F']].every(x=>MI.gradeOf(x[0]).g===x[1])&&['S','A','B'].every(g=>MI.GRADES.find(x=>x.g===g).ok)&&['C','D','F'].every(g=>!MI.GRADES.find(x=>x.g===g).ok)&&sc('p2',6).title==='승인'&&sc('p2',4).title==='불승인');}
 // 챕터와 보상
 {const run=pt=>{const r=MI.newRun(pt);const out=[];for(let i=0;i<r.part.quests.length;i++){r.settled=true;r.pts[r.idx]=1;const n=MI.next(r);out.push(n.over?'끝':(n.reward?n.reward.reward.item:'-'));}return {out,items:r.items};};
  const a=run(P('p2')),c=run(P('p4'));
  ok('M5 파트2: 챕터 4개를 보상 없이 지나 8개째에 끝남(철 촉매 보상 없음)',a.out.join()==='-,-,-,-,-,-,-,끝'&&a.items.length===0);
  ok('M5 파트4: 보상도 이벤트도 없이 8개를 지나 끝남(챕터는 4개)',c.out.join()==='-,-,-,-,-,-,-,끝'&&c.items.length===0);
  ok('M5 챕터 이름',P('p2').chapters.map(x=>x.name).join()==='반응 속도 분석 시스템 (반응 속도),촉매 연구 시스템 (촉매와 반감기),평형 분석 시스템 (화학 평형),공정 최적화 시스템 (화학 평형과 반응 속도)'&&P('p4').chapters.map(x=>x.name).join()==='물질 분석 시스템 (물질의 세 가지 상태),화학 반응 설계 시스템 (화학 변화의 자발성 및 에너지),촉매 연구 시스템 (반응 속도),반응 최적화 시스템 (반응 속도 및 용액의 성질)');
  ok('M5 챕터가 미션 전체를 빈틈없이 덮음',MI.parts.filter(p=>p.chapters).every(p=>p.chapters[0].from===0&&p.chapters[p.chapters.length-1].to===p.quests.length-1&&p.chapters.every((c,i)=>i===0||c.from===p.chapters[i-1].to+1)));
  const r=MI.newRun(P('p2'),()=>0.6);MI.jumpTo(r,7);ok('M5 이벤트는 최종 미션에서만 하나 고르고(난수 0.6이면 3개 중 2번째), 다른 미션에서는 없음',r.ev&&r.ev.id==='cooler'&&(MI.jumpTo(r,2),r.ev===null)&&MI.setEvent(r,'power')===null&&(MI.jumpTo(r,7),MI.setEvent(r,'iron').id==='iron'&&r.ev.id==='iron'));
}
}

// ---------- 미션 모드 보강: 요구 조건에 정답 없음, 이벤트(2~4번), 챕터 보상 잠금, 본 가동 라인 ----------
{const MI=E.MISSION,P=id=>MI.partById(id),Q=(id,n)=>P(id).quests[n-1];
 const pass=(id,n,v,ev,cx)=>MI.evalQ(Q(id,n),v,ev||null,cx),ok1=(id,n,v,ev,cx)=>{const r=pass(id,n,v,ev,cx);return !r.invalid&&r.pass;},no1=(id,n,v,ev,cx)=>{const r=pass(id,n,v,ev,cx);return !r.invalid&&!r.pass&&r.rows.some(x=>!x.ok&&x.hint);};
 const NOFE={items:[]},FE={items:['철 촉매']};
 // F1 4-8 사실 글에는 공식과 주어진 값만(답인 0.8, 59 g, 117 g이 없고), 요구 라인의 것만 나옴
 {ok('F1 2-8 미션 8의 평형 비율은 0.95를 넘지 않음(모든 압력과 온도 조합)',MI.p2.PS.every(p=>MI.p2.TS.every(t=>MI.p2.p8Eq(p,t)<=0.95+1e-12)));
  ok('F1 2-1 입력 이름이 0분에서 10분이고 \'~\' 기호가 없음',Q('p2',1).inputs.every(i=>i.label.indexOf('~')<0)&&Q('p2',1).inputs[0].options.map(o=>o[1]).join()==='0분에서 10분,10분에서 20분,20분에서 30분,30분에서 40분');}
 // R1 요구 조건에는 통과 범위(숫자에서 숫자), 정답 말, 고른 답이 없고 목표만 있음. 이벤트와 라인 조합, 보상 유무를 모두 훑음
 {const bad=[],all=[];
  for(const p of MI.parts)for(const q of p.quests){const evs=q.final?[null].concat(p.events||[]):(q.evs?[null].concat(q.evs):[null]);
   for(const e of evs)for(const cx of [undefined,NOFE,{items:['철 촉매','백금 촉매 모듈'],lines:['l1','l3']},{items:[],lines:['l2','l3']}]){const w=MI.view(q,e,cx);w.req.forEach(r=>{all.push(r);if(/\d+(\.\d+)?에서 \d/.test(r)||/정답/.test(r))bad.push(p.id+q.id+': '+r);});}}
  ok('R1 모든 미션(이벤트, 라인, 보상 조합 포함)의 요구 조건에 통과 범위(숫자에서 숫자)나 정답이 없음',bad.length===0&&all.length>60,bad.slice(0,3).join(' | '));
  const rq=(id,n)=>Q(id,n).req.join(' ');
  ok('R1 요구 조건 대표 문구: 목표만 적음',rq('p2',5).indexOf('5.5')<0);}
 // R2 첫 미달 힌트는 통과 기준 숫자를 그대로 말하지 않음(방향만)
  {const dig=r=>r.rows.filter(x=>!x.ok).map(x=>x.hint).join(' ');
  ok('R2 힌트 방향만: 2-3은 반대로 고르라는 말이 없고, 2-7은 철 촉매가 시간을 두 배로 한다는 말이 없음',!/반대로/.test(dig(pass('p2',3,{a:'neg',b:'pos',c:'stay'})))&&!/두 배/.test(dig(pass('p2',7,{t:425,c:'no',k:'no'}))));}
 // E1 이벤트: 미션 4 폭염은 들어갈 때 절반 확률(난수 < 0.5), 최종 미션 8은 3개 중 하나, 그 밖의 미션은 없음, 지정(setEvent)과 'none'
 {const r=rnd=>MI.newRun(P('p2'),()=>rnd);
  const at=(rnd,n)=>{const x=r(rnd);MI.jumpTo(x,n-1);return (x.ev||x.evPend)?(x.ev||x.evPend).id:null;};
  ok('E1 난수 0.49면 미션 4는 폭염(heat), 0.5와 0.9면 없음, 미션 1에서 3과 5에서 7은 늘 없음, 미션 8은 난수 0.1, 0.4, 0.9에 전기, 냉각기, 철 촉매',at(0.49,4)==='heat'&&at(0.5,4)===null&&at(0.9,4)===null&&[1,2,3,5,6,7].every(n=>at(0.1,n)===null)&&at(0.1,8)==='power'&&at(0.4,8)==='cooler'&&at(0.9,8)==='iron');
  ok('E1 지정: 미션 4에서 heat, none이 되고 다른 이벤트는 안 됨, 미션 8에서는 전기, 냉각기, 철 촉매 셋만 되고 heat는 안 됨, 이벤트 없는 미션에서는 모두 안 됨',(()=>{const x=r(0.9);MI.jumpTo(x,3);const okA=MI.setEvent(x,'heat').id==='heat'&&x.ev.id==='heat'&&MI.setEvent(x,'none')&&x.ev===null&&MI.setEvent(x,'power')===null&&MI.setEvent(x,'urgent')===null;MI.jumpTo(x,7);const okB=['power','cooler','iron'].every(id=>MI.setEvent(x,id)&&x.ev.id===id)&&MI.setEvent(x,'heat')===null&&MI.setEvent(x,'rush')===null&&MI.setEvent(x,'urgent')===null;MI.jumpTo(x,0);return okA&&okB&&MI.setEvent(x,'heat')===null;})());
  let hit=0;for(let k=0;k<1000;k++){const x=MI.newRun(P('p2'),()=>(k+0.5)/1000);MI.jumpTo(x,3);if(x.ev||x.evPend)hit++;}
  ok('E1 미션 4에 들어갈 때 폭염이 걸리는 비율이 50%(균등 난수 1000개 중 '+hit+'개)',hit===500);}
 // E2 폭염 안내: 35℃와 반감기 절반, 이벤트 글이 미션 글에 정답을 말하지 않음
 {const heat=MI.p2.EV_HEAT,w=MI.view(Q('p2',4),heat);
  ok('E2 폭염 글에 35℃와 반감기 절반이 있고, 폭염 사실 글의 반감기는 3개월과 6개월, 미션 글에 정답 설계(부촉매 1.2 M 12개월)를 말하지 않음',heat.line.indexOf('35℃')>=0&&heat.line.indexOf('절반')>=0&&w.facts.join().indexOf('3개월')>=0&&w.facts.join().indexOf('6개월')>=0&&!/12개월/.test(w.req.join()+w.goal+heat.line)&&JSON.stringify(Q('p2',4).facts).indexOf('35℃')<0);}
 // C1 챕터 보상은 없음, 진행 상태(run.items)는 비어 있음
 {const run=(pt,failSet)=>{const r=MI.newRun(pt);const out=[];for(let i=0;i<r.part.quests.length;i++){r.settled=true;r.pts[r.idx]=failSet.indexOf(i)>=0?0:1;const n=MI.next(r);out.push(n.over?'끝':(n.reward?n.reward.reward.item:'-'));}return {out,items:r.items};};
  const a=run(P('p2'),[2]),b=run(P('p2'),[0,1,3]);
  ok('C1 파트2: 어떤 미션을 통과하든 챕터 보상(철 촉매 등)이 없고 보유 아이템이 비어 있음',a.out.join()==='-,-,-,-,-,-,-,끝'&&a.items.length===0&&b.out.join()==='-,-,-,-,-,-,-,끝'&&b.items.length===0);
}
 // L1 본 가동 요구 라인: 2개나 3개, 난수에 따라 네 가지가 모두 나오고 지정과 검사가 됨
 // U1 화면 코드: 그래프 세로 글자는 첫 점의 값 글자와 겹치지 않게 왼쪽 끝에 놓음, 잠긴 선택지와 켜진 라인만 보임, 가운데 칸이 넓어짐
 {const ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8'),hd=fs.readFileSync(path.join(__dirname,'_head.html'),'utf8');
  ok('U1 그래프 세로 이름(농도(M))이 x=4, 위쪽 y=12에 있고(첫 점의 값 글자는 x=54), 잠금 선택지와 라인 켜짐 처리 코드가 있고, 가운데 칸이 580px로 넓어짐',ui.indexOf('<text x="4" y="12" font-size="12"')>=0&&ui.indexOf("class=\"pill lk\"")>=0&&ui.indexOf('i.when&&!i.when(mvals)')>=0&&hd.indexOf('#mMid{left:440px;width:580px}')>=0&&hd.indexOf('#mLeft{left:20px;width:400px}')>=0&&hd.indexOf('#mRight{left:1040px;right:20px}')>=0);}
}

// 미리보기(live): 파트 2와 4의 16개 미션 모두 있고, 판정(check)이 이미 보여 주는 수치와 같고, 통과나 미달을 말하지 않음
{const MI=E.MISSION,PP=id=>MI.partById(id);
 const all=[];MI.parts.forEach(p=>p.id!=='p3'&&p.quests.forEach(q=>all.push([p.id,q.id])));
 const NONE=['p2.1','p2.3','p2.4','p2.6','p2.8'];
 ok('L1 미리보기가 20개 미션마다 있고, 아무것도 안 정했을 때도 오류 없이 빈 글',all.length===16&&all.every(a=>{const r=MI.live(a[0],a[1],{},null);return r&&r.m&&r.line===''&&r.nums.length===0;}));
 const cases=[['p2',2,{t:50,q:'b'}],['p2',2,{t:30,q:'b'}],['p2',2,{t:60,q:'b'}],['p2',5,{f:'1:3',t:6,d:'fwd',k:'go'}],['p2',5,{f:'1:3',t:5.55,d:'fwd',k:'go'}],['p2',7,{t:425,c:'yes',k:'no'}],['p2',7,{t:400,c:'no',k:'no'}]];
 let bad=[];
 for(const c of cases){const pid=c[0],qid=c[1],ev=c[3]||null,r=MI.live(pid,qid,c[2],ev),e=MI.evalQ(PP(pid).quests[qid-1],c[2],ev);
  if(e.invalid)continue;
  if(r.nums.length===0||!r.nums.every(n=>r.line.indexOf(n)>=0&&e.rows.some(x=>x.label.indexOf(n)>=0)))bad.push(pid+qid+JSON.stringify(c[2])+' '+r.nums+' | '+e.rows.map(x=>x.label).join(' / '));}
 ok('L2 한 줄 글의 수치(분해 시간, 유통기한, 농도, 끓는점, 어는점, 시간, 부분압력 등)가 check 의 글에 나온 수치와 같음 ('+cases.length+'개 값)',bad.length===0,bad.slice(0,3).join(' | '));
 ok('L3 읽을 글이 없는 미션(파트2 미션 1, 3, 4, 6, 8)은 어떤 값이어도 읽을 글이 없음',NONE.every(k=>{const a=k.slice(0,2),n=Number(k.slice(3)),ins=PP(a).quests[n-1].inputs,v={};ins.forEach(i=>{v[i.key]=i.options?i.options[0][0]:1;});return MI.live(a,n,v,null).line==='';}));
 ok('L4 도우미 값: 10분 뒤 남은 농도 0.84, 0.71, 0.5, 0.25, 0.0625',[20,30,40,50,60].map(T=>Math.round(MI.p2.remain(T)*1e4)/1e4).join()==='0.8409,0.7071,0.5,0.25,0.0625');
 const words=/통과|미달|정답|맞았|틀렸|오답|합격|승인/;
 const some=[];for(const a of all){const q=PP(a[0]).quests[a[1]-1],ev=q.final?(PP(a[0]).events||[])[0]:null,vw=MI.view(q,ev),v={};vw.inputs.forEach(i=>{v[i.key]=i.type==='choice'?i.options[0][0]:(i.min+i.max)/4;});some.push(MI.live(a[0],a[1],v,ev).line);}
 ok('L5 읽을 글에 통과나 미달, 정답, 승인 같은 말이 없고 화살표나 가운뎃줄 글자가 없음',some.every(t=>!words.test(t)&&!/[—–→←×−]/.test(t)),some.join(' | ').slice(0,200));
 ok('L6 파트 2 이름이 반응 속도와 화학 평형이고 아이디는 p2, 옛 이름은 어디에도 없음',PP('p2').name==='CHEMICAL FACTORY: 반응 속도와 화학 평형'&&PP('p2').short==='반응 속도와 화학 평형'&&['_engine.js','_ui.js','_head.html','balance.test.js'].every(f=>f==='balance.test.js'||fs.readFileSync(path.join(__dirname,f),'utf8').indexOf('빠르게 많이 만들기')<0));
 const ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8');
 ok('L7 그림(ART)이 20개 미션마다 있음',all.every(a=>ui.indexOf("T['"+a[0]+'.'+a[1]+"']=")>=0));
}

// ---------- 파트 3 용액 제조 연구소 (장소 5곳, 틀린 제출마다 5점 감점, 연구 포인트, 점수 규칙) ----------
{const MI=E.MISSION,L=MI.lab,P3=MI.partById('p3');
 const A=[{a:'yes'},{m:'nacl',V:1000,g:9},{s:'water',g:9,how:'fill',V:1000},{j:'ok'},{a:'yes'}];
 const W=[null,{m:'nacl',V:1000,g:90},{s:'water',g:9,how:'wf',V:1000},{j:'no'},null];
 const fresh=()=>L.newState();
 const clean=()=>{const s=fresh();const rs=A.map((v,i)=>{if(i===3){L.load(s);L.measure(s);}return L.submit(s,i,v);});return {s,rs};};
 {const {s,rs}=clean();
  ok('P3a 정답 5개가 차례로 통과하고 점수 5, 20, 25, 25, 25, 합계 100점 S, 프로젝트 성공',rs.every(r=>r.pass)&&rs.map(r=>r.pts).join()==='5,20,25,25,25'&&L.score(s)===100&&s.over&&s.over.grade==='S'&&s.over.success===true&&s.over.title==='완벽한 연구 성공');
  ok('P3a 연구 포인트는 통과할 때만 5, 10, 15, 15, 0이 쌓임',rs.map(r=>r.rp).join()==='5,10,15,15,0'&&L.RP.join()==='5,10,15,15,0'&&L.rp(s)===45);}
 {const s=fresh(),can=()=>[0,1,2,3,4].map(i=>L.can(s,i)?1:0).join('');
  const c0=can();L.submit(s,0,A[0]);const c1=can();L.submit(s,1,A[1]);const c2=can();L.submit(s,2,A[2]);const c3=can();L.load(s);L.measure(s);L.submit(s,3,A[3]);const c4=can();
  ok('P3b 접수대만 처음부터 열리고, 장소를 통과할 때마다 하나씩 열림(농도 계산실 5, 용액 제조실 15, 삼투압 검사실 30, 최종 품질 검사실 45 포인트)',c0==='10000'&&c1==='11000'&&c2==='11100'&&c3==='11110'&&c4==='11111'&&L.NEED.join()==='0,5,15,30,45');
  const t=fresh();const x=L.submit(t,2,A[2]);
  ok('P3b 잠긴 장소에 정답을 내도 받지 않고(오류), 감점이나 시도로 세지 않음',x.invalid&&t.miss[2]===0&&t.tries[2]===0&&!t.done[2]&&L.score(t)===0);}
 {const s=fresh();L.submit(s,0,A[0]);
  const w1=L.submit(s,1,W[1]),left1=L.left(s,1),w2=L.submit(s,1,W[1]),left2=L.left(s,1);
  const lockedYet=L.can(s,2),g1=L.submit(s,1,A[1]);
  ok('P3c 틀린 제출마다 5점 감점(20에서 15, 10), 틀려도 다음 장소는 안 열리고, 통과하면 남은 10점을 받음',!w1.pass&&w1.pen===5&&left1===15&&w2.pen===5&&left2===10&&lockedYet===false&&g1.pass&&g1.pts===10&&L.left(s,1)===10);
  ok('P3c 감점돼도 연구 포인트는 그대로 15(점수와 따로), 점수는 5 + 10 = 15',L.rp(s)===15&&L.score(s)===15);
  const f=fresh();L.submit(f,0,A[0]);for(let k=0;k<6;k++)L.submit(f,1,W[1]);L.submit(f,1,A[1]);
  ok('P3c 감점은 0점 아래로 내려가지 않음(20점 장소에서 6번 틀려도 0점이고 통과는 가능)',L.left(f,1)===0&&f.done[1]&&L.score(f)===5&&f.miss[1]===6);
  const bad=fresh();L.submit(bad,0,A[0]);const inv=L.submit(bad,1,{m:'nacl',V:'abc',g:9});
  ok('P3c 형식이 틀린 제출(숫자 아님)은 감점이나 시도로 안 셈',inv.invalid&&bad.miss[1]===0&&bad.tries[1]===0&&L.left(bad,1)===20);}
 {const run=(m2,m3,m4)=>{const s=fresh();L.submit(s,0,A[0]);for(let k=0;k<m2;k++)L.submit(s,1,W[1]);L.submit(s,1,A[1]);for(let k=0;k<m3;k++)L.submit(s,2,W[2]);L.submit(s,2,A[2]);L.load(s);L.measure(s);for(let k=0;k<m4;k++)L.submit(s,3,W[3]);L.submit(s,3,A[3]);L.submit(s,4,A[4]);return s.over;};
  const o0=run(0,0,0),o8=run(3,3,2),o10=run(4,3,3),o1=run(1,0,0),o12=run(4,5,5);
  ok('P3d 한 번도 안 틀리면 100점 S, 1번 틀리면 95점 A, 8번 틀리면 60점 B 성공',o0.score===100&&o0.grade==='S'&&o1.score===95&&o1.grade==='A'&&o1.success===true&&o8.score===60&&o8.grade==='B'&&o8.success===true&&o8.title==='연구 승인');
  ok('P3d 10번 틀리면 50점 C 프로젝트 실패, 14번 틀리면 30점 D 실패(점수는 계속 내려감)',o10.score===50&&o10.grade==='C'&&o10.success===false&&o12.score===30&&o12.grade==='D'&&o12.success===false);}
 ok('P3e 등급표: S 100, A 80~99, B 60~79, C 40~59, D 20~39, F 0~19이고 이름은 완벽한 연구 성공, 우수한 연구 성공, 연구 승인, 보완 필요, 연구 미흡, 연구 실패',[[100,'S'],[99,'A'],[80,'A'],[79,'B'],[60,'B'],[59,'C'],[40,'C'],[39,'D'],[20,'D'],[19,'F'],[0,'F']].every(x=>L.gradeOf(x[0]).g===x[1])&&L.GRADES.map(g=>g.res).join()==='완벽한 연구 성공,우수한 연구 성공,연구 승인,보완 필요,연구 미흡,연구 실패'&&L.GRADES.map(g=>g.range).join()==='100점,80점에서 99점,60점에서 79점,40점에서 59점,20점에서 39점,0점에서 19점');
 {const s=fresh();L.submit(s,0,A[0]);
  const r1=L.submit(s,1,{m:'sugar',V:1000,g:9}),r2=L.submit(s,1,{m:'nacl',V:500,g:9}),r3=L.submit(s,1,{m:'nacl',V:1000,g:0.9});
  ok('P3f 2단계 오답: 설탕, 부피 500 mL, 질량 0.9 g은 모두 미달',!r1.pass&&!r2.pass&&!r3.pass&&r1.rows.some(x=>!x.ok)&&r2.rows.some(x=>!x.ok)&&r3.rows.some(x=>!x.ok));
  ok('P3f 2단계 통과 범위: 8.9 g(0.89%)와 9.1 g(0.91%)은 통과, 8.8 g과 9.2 g은 미달',(()=>{const t=g=>{const q=fresh();L.submit(q,0,A[0]);return L.submit(q,1,{m:'nacl',V:1000,g}).pass;};return t(8.9)&&t(9.1)&&!t(8.8)&&!t(9.2);})());
  L.submit(s,1,A[1]);
  const m1=L.submit(s,2,{s:'ethanol',g:9,how:'fill',V:1000}),m2=L.submit(s,2,{s:'water',g:9,how:'wf',V:1000});
  ok('P3f 3단계: 물이 아닌 용매는 미달, 물에 먼저 9 g을 넣고 눈금까지 물을 맞추면(녹은 뒤 부피가 1 L를 넘음) 미달이고 이유 글이 나옴',!m1.pass&&!m2.pass&&m2.rows.some(x=>!x.ok&&/눈금선보다 커졌어요/.test(x.r))&&L.vol(9,1000,'wf')>1000&&L.vol(9,1000,'fill')===1000);
  ok('P3f 3단계 정답은 9 g을 녹인 뒤 1 L로 맞추기, 다른 질량(7 g)은 미달',L.submit(s,2,{s:'water',g:7,how:'fill',V:1000}).pass===false&&L.submit(s,2,A[2]).pass===true);}
 {const s=fresh();L.submit(s,0,A[0]);L.submit(s,1,A[1]);
  const pre=L.measure(s),preL=L.load(s);L.submit(s,2,A[2]);
  const early=L.submit(s,3,A[3]),noLoad=L.measure(s),ld=L.load(s),mm=L.measure(s);
  ok('P3k 용액 넣기: 만들기 전에는 넣을 수 없고(null), 넣기 전 측정은 안 되고(null), 넣은 뒤에야 측정이 켜지며, 용액을 다시 만들면 넣은 상태가 풀림',preL===null&&noLoad===null&&ld&&ld.g===9&&ld.vol===1000&&mm!==null&&(()=>{const u=fresh();L.submit(u,0,A[0]);L.submit(u,1,A[1]);L.submit(u,2,A[2]);L.load(u);L.measure(u);L.submit(u,3,A[3]);const was=u.loaded&&u.measured;u.data.made={g:7,V:1000,how:'fill',vol:1000,pct:0.7,molar:0.12};L.submit(u,4,A[4]);L.submit(u,2,A[2]);return was&&u.loaded===false&&u.measured===false&&L.measure(u)===null;})());
  ok('P3g 용액을 만들기 전에는 측정이 안 되고, 만든 뒤 측정 전의 4단계 제출은 오류(감점 없음), 측정이 NaCl 0.154 M과 삼투 농도 308 mOsm/L를 읽어 줌',pre===null&&early.invalid&&s.miss[3]===0&&mm&&mm.molar===0.154&&mm.osm===308);
  const a1=L.submit(s,3,{}),a2=L.submit(s,3,{j:'no'}),a3=L.submit(s,3,{j:'no'}),a4=L.submit(s,3,A[3]);
  ok('P3g 4단계는 삼투 농도 입력칸이 없고 적합/부적합만 고름: 고르지 않으면 오류(감점 없음), 부적합을 고르면 미달과 5점 감점(해설에 허용 범위 270에서 310), 적합은 통과',P3.quests[3].inputs.length===1&&P3.quests[3].inputs[0].key==='j'&&a1.invalid&&!a2.pass&&!a3.pass&&a4.pass&&s.miss[3]===2&&L.left(s,3)===15&&a2.rows.some(x=>/허용 범위 270에서 310/.test(x.r)));
  ok('P3g 계산 연결: 9 g을 1 L로 하면 0.9%, 0.154 M, 308 mOsm/L',Math.abs(L.pct(9,1000)-0.9)<1e-9&&L.molar(9,1000)===0.154&&L.osm(9,1000)===308);}
 {const {s}=clean();ok('P3h 5곳을 모두 통과하면 종료 정보(점수, 등급, 문구)가 생김',s.over&&s.over.line&&s.over.score===100);
  const u=fresh();L.submit(u,0,A[0]);L.submit(u,1,A[1]);L.submit(u,2,A[2]);L.load(u);L.measure(u);L.submit(u,3,A[3]);
  u.data.made={g:7,V:1000,how:'fill',vol:1000,pct:0.7,molar:0.12};
  const f=L.submit(u,4,A[4]);
  ok('P3h 최종 검사: 만든 값이 목표에서 벗어나면 미달이고 5점 감점, 표 행마다 그 단계(2 또는 3)부터 다시 열림',!f.pass&&f.pen===5&&f.redo===2&&u.done.join()==='true,true,false,false,false'&&u.over===null&&f.rows.length===4&&f.rows.some(x=>x.redo===2));}
 {const all=P3.quests.map(q=>MI.view(q,null,L.newState())),txt=all.map(w=>w.req.concat(w.facts||[]).join('|')).join('|');
  ok('P3i 요구 조건과 사실 글에 정답(9 g, 0.154, 308, 58.5, 0.89, 0.91)이 없고 통과 범위나 정답 말도 없음',!/(^|[^\d.])9 ?g|0\.154|308|58\.5|0\.89|0\.91|정답/.test(txt)&&all.every(w=>w.req.every(r=>!/\d+(\.\d+)?에서 \d/.test(r))));
  ok('P3i 파트 3 구성: 장소 5곳 이름, 점수 5/20/25/25/25 합 100, 감점 5',P3.quests.map(q=>q.title).join()==='의뢰서 확인,용질 양 계산,용액 제조,삼투 농도 확인,최종 품질 검사'&&L.PTS.join()==='5,20,25,25,25'&&L.PTS.reduce((a,b)=>a+b)===100&&L.PEN===5&&L.PLACES.length===5);}
 {const ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8'),q3=P3.quests[2],facts=q3.facts.join('|'),lab=ui.slice(ui.indexOf('var LMAT')),calc=ui.slice(ui.indexOf('function labCalc'),ui.indexOf('function labMeasTxt'));
  ok('P3m 미션 창 왼쪽 맨 위에 필요한 재료 카드(장소마다 아이콘과 이름), 설명 글은 그 아래',ui.includes("function labLeft(q,i){return labMat(i)+'<h2>'")&&ui.includes("LMAT=[[['doc','연구 의뢰서']],[['jar','NaCl']")&&['비커','용액 제조 장치','농도 조절 다이얼','반투막 실험 장치','물 분자','용질 입자','삼투 농도 측정기','최종 용액','품질 검사 장치'].every(s=>lab.indexOf("'"+s+"'")>=0));
  ok('P3m 농도 계산실 가운데에 농도 계산기 그림(식의 빈칸 모양)이 있고 빈칸에 숫자(9, 1000)가 없음',ui.includes("+labCalc();")&&calc.includes('농도 계산기')&&calc.includes('농도(%) =')&&!calc.includes('>9<')&&!calc.includes('>1000<'));
  ok('P3m 용액 제조실: 다이얼 이름이 농도 조절 다이얼, 다이얼 옆에 지금 눈금 부피의 농도(%)가 나오고(lwDp), 비커 그림과 용액 제조 장치 이름표가 있고, 최종 부피 1 L 정답은 그대로',q3.inputs.filter(x=>x.key==='V')[0].label.includes('농도 조절 다이얼')&&facts.includes('농도 조절 다이얼')&&ui.includes('id="lwDp"')&&ui.includes('function labDp')&&ui.includes('>비커<')&&ui.includes('>용액 제조 장치<')&&q3.ans.V===1000);
  ok('P3m 삼투압 검사실: 용액 넣기 버튼(lwLd)이 있고 측정 버튼은 넣기 전엔 꺼져 있으며, 그림에 물 분자와 용질 입자 범례가 있음',ui.includes('id="lwLd"')&&ui.includes("id=\"lwMeas\"'+(mr.lab.loaded?'':' disabled')")&&ui.includes('>물 분자<')&&ui.includes('>용질 입자<')&&ui.includes('load:function(){return labLoad'));
  ok('P3m 최종 품질 검사실: 표 위에 최종 용액(플라스크)과 품질 검사 장치 그림이 있음',ui.includes('>최종 용액<')&&ui.includes('>품질 검사 장치<')&&ui.indexOf('>최종 용액<')<ui.indexOf('class="ltb"'));}
 {const ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8'),hd=fs.readFileSync(path.join(__dirname,'_head.html'),'utf8');
  ok('P3j 화면: 방향키와 WASD, E 키, 눌러서 걸어가기, 연구 포인트 표시, 교육용 단순화 모델 문구, 막 애니메이션이 있음',/ArrowLeft/.test(ui)&&/labGoTo/.test(ui)&&/연구 포인트/.test(ui)&&/교육용 단순화 모델이며 실제 의료용 용액의 안전성을 판정하는 것은 아니에요/.test(ui)&&/lmw1/.test(hd));
  ok('P3j 화면: 틀리면 5점이 깎였다고 말하고, 실패 때 다시 계산하기 버튼이 있음',/점이 깎였어요/.test(ui)&&/남은 점수|받을 수 있는 점수/.test(ui)&&/다시 계산하기/.test(ui));
  ok('P3k 시작 화면 이름은 용액 제조 연구소와 화학 공정 플랜트, 브리핑과 끝 화면 제목은 원래 이름, 메뉴에 점수로 마치기 항목이 없고, 끝 화면 문구는 의료용 용액 이야기',P3.short==='용액 제조 연구소'&&MI.partById('p4').short==='화학 공정 플랜트'&&P3.name==='완벽한 용액 제조 연구소'&&MI.partById('p4').name==='CATALYST: CHEMICAL PLANT'&&/p.short||p.name/.test(ui)&&!/지금까지의 점수로/.test(ui)&&L.DISCLAIMER==='이 결과는 게임 속 평가예요. 실제 의료용 용액의 안전성을 판정하는 것은 아니에요.'&&!/공정/.test(L.DISCLAIMER));
  ok('P3j 디버그 훅: __dbg.mission 이 연구소 실행에서 solve, submit 을 LABDBG 로 넘기고 lab 훅이 모두 있음',/LABDBG/.test(ui)&&/lab:LABDBG/.test(ui)&&['pos','near','win','res','state','stations','step','key','walk','open','close','measure','submit','solve','finish','load'].every(k=>new RegExp('\\b'+k+'\\b').test(ui.slice(ui.indexOf('var LABDBG')))));}
}

// ---------- 파트 4 화학 공정 플랜트 (시스템 4개, CO 산화 미션 8개) ----------
{const MI=E.MISSION,P4=MI.partById('p4'),Q=n=>P4.quests[n-1],X=MI.p4;
 const A=[{p:2,s:'ok'},{x:0.5,a:1.5,b:0.75},{a:1.5,b:3,c:2,d:1.5},{a:'exo',b:283,c:849,d:'same'},{a:'new',b:80,c:'same',d:'up'},{a:0.01,b:0.015,m:1,n:0},{a:3,b:4,c:'e',k:'c3'},{c:'b',t:300,x:0.8,p:6.25,h:'same'}];
 const ev=(n,v)=>MI.evalQ(Q(n),v,null,null),yes=(n,v)=>{const r=ev(n,v);return !r.invalid&&r.pass;},no=(n,v)=>{const r=ev(n,v);return !r.invalid&&!r.pass&&r.rows.some(x=>!x.ok);};
 ok('Q4a 8개 미션의 정답이 모두 통과',A.every((v,i)=>yes(i+1,v)),A.map((v,i)=>yes(i+1,v)?'':('p4-'+(i+1))).join(' '));
 {const q3=Q(3),w=MI.view(q3,null,null),own=q3.inputs.filter(x=>x.key==='d')[0];
  ok('Q4m 미션 3 원료 설정: 공급 밸브 선택지(0.5~3.0 mol)가 있고 안 고르면 오류(미달 아님), 계산이 맞아도 밸브가 계수비(1.5 mol)에 안 맞으면 미달, 맞으면 통과, 요구 조건에 정답 숫자는 없음',own&&own.type==='choice'&&own.options.length===5&&MI.evalQ(q3,{a:1.5,b:3,c:2},null,null).invalid&&[0.5,1,2,3].every(d=>no(3,{a:1.5,b:3,c:2,d}))&&yes(3,{a:1.5,b:3,c:2,d:1.5})&&!/1.5/.test(w.req.concat(w.facts).join('|')));
  ok('Q4m 파트 4 부제가 교과 개념으로 촉매 반응 공정을 완성한다는 말이고, 브리핑에 촉매 활용 공정 최적화와 핵심 흐름 한 줄(5단계)이 있고 화살표가 없음',/교과 개념으로 촉매 반응 공정을 완성해요/.test(P4.sub)&&/촉매를 활용한 화학 반응 공정 최적화/.test(P4.brief)&&P4.flow.split(', ').length===5&&/물질의 상태와 성질 파악/.test(P4.flow)&&/최적 조건 결정$/.test(P4.flow)&&!/[→⇒⟶➔]/.test(P4.flow));}
 ok('Q4b 제목이 사진의 미션 이름과 같음',P4.quests.map(q=>q.title).join()==='기체의 상태와 압력 분석,혼합 기체의 조성 분석,반응물의 양적 관계 설정,반응 엔탈피와 에너지 변화 분석,활성화 에너지와 유효 충돌 분석,촉매에 따른 반응 속도 비교,온도·농도에 따른 반응 속도 분석,최종 반응 조건 결정 및 공정 평가');
 ok('Q4b 시스템 4개(챕터)가 미션 2개씩이고 소제목이 이름에 들어 있고 이벤트가 없음',P4.chapters.length===4&&P4.chapters.every((c,i)=>c.to-c.from===1&&c.from===i*2)&&['물질의 세 가지 상태','화학 변화의 자발성 및 에너지','반응 속도)','반응 속도 및 용액의 성질'].every((t,i)=>P4.chapters[i].name.indexOf(t)>=0)&&!P4.events);
 ok('Q4c 대표 오답 미달(압력 1.0, 공급 판단 틀림, 몰분율 0.3, 부분압 틀림, 양적 관계, 흡열, 566 kJ, 같은 경로, 차수, 3배 아님, 촉매 가, 330 K 초과)',no(1,{p:1,s:'ok'})&&no(1,{p:2,s:'high'})&&no(2,{x:0.3,a:1.5,b:0.75})&&no(2,{x:0.5,a:1.5,b:1.5})&&no(3,{a:3,b:3,c:2,d:1.5})&&no(3,{a:1.5,b:3,c:1,d:1.5})&&no(3,{a:1.5,b:3,c:2,d:1})&&no(3,{a:1.5,b:3,c:2,d:3})&&no(4,{a:'endo',b:283,c:849,d:'same'})&&no(4,{a:'exo',b:566,c:849,d:'same'})&&no(4,{a:'exo',b:283,c:566,d:'same'})&&no(4,{a:'exo',b:283,c:849,d:'dir'})&&no(5,{a:'same',b:80,c:'same',d:'up'})&&no(5,{a:'new',b:200,c:'same',d:'up'})&&no(6,{a:0.02,b:0.015,m:1,n:0})&&no(6,{a:0.01,b:0.015,m:2,n:0})&&no(6,{a:0.01,b:0.015,m:1,n:1})&&no(7,{a:2,b:4,c:'e',k:'c3'})&&no(7,{a:3,b:4,c:'h',k:'c3'})&&no(7,{a:3,b:4,c:'e',k:'c1'})&&no(8,{c:'a',t:300,x:0.8,p:25,h:'same'})&&no(8,{c:'b',t:340,x:0.8,p:6.25,h:'same'}));
 ok('Q4d 경계: 1번 압력 1.95~2.05 atm 통과(1.94, 2.06 미달), 4번 282~284 kJ 통과(281, 285 미달), 6번 속도 0.0095~0.0105 통과(0.0094 미달)',yes(1,{p:'1.95',s:'ok'})&&yes(1,{p:'2.05',s:'ok'})&&no(1,{p:'1.94',s:'ok'})&&no(1,{p:'2.06',s:'ok'})&&yes(4,{a:'exo',b:282,c:849,d:'same'})&&yes(4,{a:'exo',b:284,c:849,d:'same'})&&no(4,{a:'exo',b:281,c:849,d:'same'})&&no(4,{a:'exo',b:285,c:849,d:'same'})&&yes(6,{a:0.0095,b:0.015,m:1,n:0})&&yes(6,{a:0.0105,b:0.015,m:1,n:0})&&no(6,{a:0.0094,b:0.015,m:1,n:0}));
 ok('Q4e PV = nRT: 2.0 mol, 300 K, 24.6 L, R 0.082는 2.0 atm이고, 혼합 기체 CO 3.0, O₂ 1.5, N₂ 1.5 mol에서 X_CO는 0.5',Math.abs(X.gasP(2.0,27,24.6)-2.0)<1e-9&&Math.abs(X.xCO()-0.5)<1e-9);
 ok('Q4e 헤스 법칙: 394 - 111 = 283 kJ, CO 3.0 mol은 849 kJ, 2 CO + O₂는 566 kJ(해설에만 나옴)',X.DH_CO===283&&3*X.DH_CO===849&&2*X.DH_CO===566);
 ok('Q4e 7번: 농도 0.60 M은 3배, 320 K는 4배라 합쳐 12배',Math.abs(X.rate7(0.6,300)-3)<1e-9&&Math.abs(X.rate7(0.2,320)-4)<1e-9&&Math.abs(X.rate7(0.6,320)-12)<1e-9);
 ok('Q4e 8번: 40초 뒤 남은 비율은 촉매 가 300 K 25%, 나 300 K 6.25%, 310 K 0.39%, 320 K 0.0015%',Math.abs(X.remainOf('a',300)-25)<1e-9&&Math.abs(X.remainOf('b',300)-6.25)<1e-9&&Math.abs(X.remainOf('b',310)-0.390625)<1e-6&&Math.abs(X.remainOf('b',320)-0.0015259)<1e-6&&X.halfOf('b',300)===10&&X.halfOf('a',300)===20);
 {const w=P4.quests.map(q=>MI.view(q,null,null)),txt=w.map(x=>x.req.concat(x.facts||[]).join('|')).join('|');
  ok('Q4f 요구 조건과 사실 글에 정답(283, 849, 566, 6.25, 0.015, 0.010, 12배, 80 kJ)이 없고 통과 범위나 정답 말이 없음',!/283|849|566|6\.25|0\.015|0\.010|12배|12 배|80 kJ|정답/.test(txt)&&w.every(x=>x.req.every(r=>!/\d+(\.\d+)?에서 \d/.test(r))));
  const ex=P4.quests.map(q=>typeof q.explain==='function'?q.explain(null):q.explain);
  ok('Q4f 해설은 정답으로 시작함',ex.every(t=>t.indexOf('정답')===0));
  ok('Q4f 미리보기(live)는 값을 입력해도 빈 글이고 수치가 없음(답을 미리 알려 주지 않음)',P4.quests.every((q,i)=>{const r=MI.live('p4',q.id,A[i],null);return r&&r.line===''&&r.nums.length===0;}));
  const ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8');
  ok('Q4g 그림(ART) p4-1에서 p4-8이 모두 있음',[1,2,3,4,5,6,7,8].every(n=>ui.indexOf("T['p4."+n+"']=")>=0));
  ok('Q4g 파트 4 이름이 CATALYST: CHEMICAL PLANT이고 이벤트, 라인 선택, 보상이 없음',P4.name==='CATALYST: CHEMICAL PLANT'&&!P4.events&&P4.quests.every(q=>!q.lines&&!q.reward));}
 {const labels=(n,v)=>ev(n,v).rows.map(x=>x.label).join(' | ');
  const bad7=[],bad8=[];
  ['c1','c2','c3','c4','c5'].forEach(kk=>{const L7=labels(7,{a:2,b:2,c:'h',k:kk}),r=ev(7,{a:2,b:2,c:'h',k:kk});if(/\d+(\.\d+)?배/.test(r.rows[3].label)&&!/10배/.test(r.rows[3].label)||/12|3\.|4\./.test(r.rows[3].label))bad7.push(kk+':'+r.rows[3].label);});
  ['a','b'].forEach(c=>[300,310,320,330,340].forEach(t=>[0.4,0.8].forEach(x=>{const r=ev(8,{c,t,x,p:77,h:'up'}),rem=X.remainOf(c,t),txt=r.rows.map(y=>y.label).join(' | '),f2=String(Math.round(rem*100)/100);if(new RegExp('(^|[^0-9.])'+f2.replace('.','\.')+'%').test(txt))bad8.push(c+t+x+': '+txt);})));
  ok('Q4i 첫 미달 행 글에 정답 숫자가 없음: 7번은 고른 조건의 속도 배수(12배 등)를 안 보이고, 8번은 남는 비율(6.25 등)을 안 보이며 목표 충족 여부만 말함',bad7.length===0&&bad8.length===0&&/목표\(10배 이상\)/.test(labels(7,{a:2,b:2,c:'h',k:'c3'}))&&/목표\(10% 이하\)/.test(labels(8,{c:'b',t:300,x:0.4,p:77,h:'up'})),bad7.concat(bad8).slice(0,2).join(' || '));
  ok('Q4i 8번 해설은 촉매 가가 310 K에서 330 K까지 통과한다고 말하고(실제로 310, 320, 330 K 통과), 파트 4 브리핑에 신입 화학공정 엔지니어, 표준 화학 생산라인, 난이도 보통이 있음',[310,320,330].every(t=>yes(8,{c:'a',t,x:0.8,p:X.remainOf('a',t),h:'same'}))&&/310 K에서 330 K/.test(typeof Q(8).explain==='function'?Q(8).explain(null):Q(8).explain)&&/신입 화학공정 엔지니어/.test(P4.brief)&&/표준 화학 생산라인/.test(P4.brief)&&/난이도는 보통/.test(P4.brief));
  const ui2=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8');
  ok('Q4j 그림: 삼투 물 분자는 오른쪽에서 왼쪽(lmw2)이 3개로 더 많고, 에너지 그래프는 생성물 끝이 반응물보다 낮고(y 150), 헤스 그림 눈금이 값에 비례(22, 50, 122)',/p\[2\]==='a'\?'2':'1'/.test(ui2)&&ui2.indexOf('C160 20 175 150 205 150')>=0&&ui2.indexOf("['CO + 1/2 O₂',50]")>=0&&ui2.indexOf("['CO₂',122]")>=0);
  ok('P3l 용해 부피 0.3 mL/g: 9 g을 1 L 물에 먼저 넣으면 0.8976%라 미달(범위 0.898 ~ 0.902), 녹인 뒤 1 L로 맞추면 통과',Math.abs(MI.lab.vol(9,1000,'wf')-1002.7)<1e-9&&(()=>{const q=MI.lab.newState();MI.lab.submit(q,0,{a:'yes'});MI.lab.submit(q,1,{m:'nacl',V:1000,g:9});const w=MI.lab.submit(q,2,{s:'water',g:9,how:'wf',V:1000}),c=MI.lab.submit(q,2,{s:'water',g:9,how:'fill',V:1000});return !w.pass&&w.rows.some(x=>!x.ok&&/농도가 목표보다 낮아요/.test(x.r))&&c.pass;})());}
 {const r=MI.newRun(P4);const a=MI.submit(r,{p:1,s:'ok'}),b=MI.submit(r,{p:1,s:'ok'});
  ok('Q4h 파트 4 흐름: 첫 미달은 한 번 더, 두 번째 미달은 0점과 해설(기존 틀 그대로)',a.retry&&!b.retry&&b.pts===0&&!!b.explain&&r.settled);
  const t=MI.newRun(P4);A.forEach((v,i)=>{MI.jumpTo(t,i);MI.submit(t,v);});
  ok('Q4h 8개를 모두 통과하면 100점 S',MI.scoreOf(t)===100&&MI.finish(t).grade==='S');}
}

// ---------- 파트 2 쉬운 버전(p2e): 정답 8개 통과, 대표 오답 미달(한 줄 힌트), 무제한 재도전과 점수 유지, 별 3개 조합, 숫자 ----------
{const MI=E.MISSION,PE=MI.partById('p2e'),X=MI.p2e,Qe=n=>PE.quests[n-1],ev=(n,v)=>MI.evalQ(Qe(n),v,null,null);
  const yes=(n,v)=>{const r=ev(n,v);return !r.invalid&&r.pass;},no=(n,v)=>{const r=ev(n,v);return !r.invalid&&!r.pass&&r.rows.filter(x=>!x.ok).every(x=>x.hint&&x.hint.indexOf('\n')<0);},A=n=>Qe(n).ans;
  ok('E0 쉬운 버전: 파트 목록(p2, p3, p4)은 그대로 3개이고, p2e는 partById로만 찾고 시스템 4개 미션 8개 챕터마다 2개',MI.parts.length===3&&MI.parts.map(p=>p.id).join()==='p2,p3,p4'&&!!PE&&PE.easy===true&&PE.quests.length===8&&PE.chapters.length===4&&PE.chapters.every((c,i)=>c.from===i*2&&c.to===i*2+1)&&!PE.events);
  ok('E0 이름과 한 줄 소개와 시스템 이름이 계획서와 같음',PE.name==='CHEMICAL FACTORY: 반응 속도와 화학 평형 (쉬운 버전)'&&PE.sub==='보고, 누르고, 맞혀라! 계산 없이 푸는 화학 공장'&&PE.chapters.map(c=>c.name).join('|')==='반응 속도 관찰 시스템 (반응 속도)|도우미 연구 시스템 (촉매와 반감기)|균형 관찰 시스템 (화학 평형)|공장 운영 시스템 (평형과 반응 속도)'&&PE.quests.map(q=>q.title).join('|')==='거품 경주|따뜻한 방 실험|빠르게 도우미, 느리게 도우미|절반 타이머 유통기한|왔다 갔다 균형 찾기|꾹 누르면 어디로?|빠르게? 많이? 온도 고르기|비료 공장 본 가동');
  ok('E0 힌트 카드 8개가 계획서 문장 그대로',PE.quests.map(q=>q.hint).join('|')==='같은 시간 동안 거품이 많이 생기면 빠른 반응이야!|따뜻하면 공이 신나서 언덕을 더 많이 넘어!|빠르게 도우미는 언덕을 낮추고, 느리게 도우미는 언덕을 높여. 도우미는 일이 끝나도 그대로 남아!|타이머가 한 번 울릴 때마다 남은 양이 딱 절반이 돼!|공은 계속 왔다 갔다 해. 그런데 양쪽 개수가 더 이상 안 변하면 그게 균형(평형)이야!|꾹 누르면 좁아서 답답해! 그래서 공 개수가 적은 쪽으로 움직여.|뜨거우면 빨라져. 그런데 암모니아는 열을 내는 반응이라 뜨거우면 덜 생겨. 중간을 찾아!|만든 암모니아를 빼내면 빈자리를 채우려고 더 만들어져! 지금까지 모은 카드를 다 써 봐.');
  ok('E1 정답 8개가 모두 통과',[1,2,3,4,5,6,7,8].every(n=>yes(n,A(n))));
  ok('E1 미션 1: 순서가 틀리거나 줄어든다를 안 고르거나 시작을 안 누르면 미달(한 줄 힌트), 안 고른 칸은 오류',no(1,{go:1,ord:'a,b,c',more:1,tr:'down'})&&no(1,{go:1,ord:'b,c,a',more:1,tr:'up'})&&no(1,{go:1,ord:'b,c,a',more:1,tr:'same'})&&ev(1,{go:0,ord:'b,c,a',more:1,tr:'down'}).invalid&&ev(1,{go:1,ord:'b,_,a',more:1,tr:'down'}).invalid&&ev(1,{go:1,ord:'b,b,a',more:1,tr:'down'}).invalid&&X.BUB.b[0]>X.BUB.c[0]&&X.BUB.c[0]>X.BUB.a[0]&&X.BUB.b.every((x,i,a)=>!i||x<a[i-1]));
  ok('E1 미션 2: 공 수 2, 3, 6, 9. 차가움, 보통, 뜨거움은 미달(뜨거움은 더 낮은 온도로도 된다는 한 줄), 따뜻만 통과, 별은 따뜻일 때만',X.CNT.c===2&&X.CNT.n===3&&X.CNT.w===6&&X.CNT.h===9&&no(2,{t:'c'})&&no(2,{t:'n'})&&yes(2,{t:'w'})&&no(2,{t:'h'})&&/더 낮은 온도/.test(ev(2,{t:'h'}).rows[0].hint)&&Qe(2).star({t:'w'})&&!Qe(2).star({t:'h'})&&ev(2,{}).invalid);
  ok('E1 미션 3: 가 빠르게, 나 느리게, X만 통과. 도우미 카드는 같은 카드를 두 번 놓을 수 있음',no(3,{ord:'neg,pos',run:1,rs:'neg,pos',q:'x'})&&no(3,{ord:'none,neg',run:1,rs:'none,neg',q:'x'})&&no(3,{ord:'pos,none',run:1,rs:'pos,none',q:'x'})&&no(3,{ord:'pos,neg',run:1,rs:'pos,neg',q:'o'})&&ev(3,{ord:'pos,neg',run:0,q:'x'}).invalid&&ev(3,{ord:'pos,neg',run:1,rs:'pos,none',q:'x'}).invalid&&!ev(3,{ord:'pos,pos',run:1,rs:'pos,pos',q:'x'}).invalid);
  ok('E1 미션 4: 8칸 + 느리게 도우미는 12개월 4칸, 24개월 2칸. 폭염을 안 풀면(시원한 창고 없이) 미달, 다른 조합도 미달',near4(X.left(8,'neg',true,1),4)&&near4(X.left(8,'neg',true,2),2)&&X.left(8,'neg',false,2)<2&&X.left(8,'none',true,2)<2&&X.left(4,'neg',true,2)<2&&yes(4,{amt:8,hp:'neg',ff:2,cool:1,cl:1})&&no(4,{amt:8,hp:'neg',ff:2,cool:0})&&no(4,{amt:8,hp:'neg',ff:2,cool:1})&&no(4,{amt:4,hp:'neg',ff:2,cool:1,cl:1})&&no(4,{amt:8,hp:'none',ff:2,cool:1,cl:1})&&ev(4,{amt:8,hp:'neg',ff:1,cool:1,cl:1}).invalid&&near4(X.at(8,'neg',true,12),4)&&near4(X.at(8,'neg',true,24),2)&&near4(X.at(8,'neg',false,24),1));
  function near4(a,b){return Math.abs(a-b)<1e-9;}
  ok('E1 미션 5: 레시피 1 : 3, 숫자가 멈춘 뒤 3초 안(3.2초에서 6.2초), O X 퀴즈 X만 통과',X.EQ.p[X.EQ.eqAt]===X.EQ.p[X.EQ.eqAt+1]&&X.EQ.p[X.EQ.eqAt-1]<X.EQ.p[X.EQ.eqAt]&&X.EQ.f[X.EQ.eqAt]===X.EQ.r[X.EQ.eqAt]&&yes(5,{n:1,h:3,go:1,eq:1,bt:3.2,q:'x'})&&ev(8,{t:'mid',p:'h',c:'fe',s:'on',run:1,rs:'low|h|fe|on'}).invalid&&ev(8,{t:'mid',p:'h',c:'fe',s:'on',run:1}).invalid&&yes(5,{n:1,h:3,go:1,eq:1,bt:6.2,q:'x'})&&no(5,{n:1,h:3,go:1,eq:1,bt:2.4,q:'x'})&&no(5,{n:1,h:3,go:1,eq:1,bt:6.4,q:'x'})&&no(5,{n:2,h:3,go:1,eq:1,bt:4,q:'x'})&&no(5,{n:1,h:2,go:1,eq:1,bt:4,q:'x'})&&no(5,{n:1,h:3,go:1,eq:1,bt:4,q:'o'})&&ev(5,{n:1,h:3,go:1,eq:0,q:'x'}).invalid);
  ok('E1 미션 6: 피스톤 2번이면 제품 게이지 목표 7칸, 1번은 미달, HI 카드만 통과',X.PUSH[2]===X.GOALP&&X.PUSH[1]<X.GOALP&&yes(6,{press:2,c:'hi'})&&yes(6,{press:4,c:'hi'})&&no(6,{press:1,c:'hi'})&&no(6,{press:2,c:'nh'}));
  ok('E1 미션 7: 5칸 중 3칸(400~450도)만 속도와 생산량이 둘 다 초록',[1,2,3,4,5].map(T=>yes(7,{T})).join()==='false,false,true,false,false'&&[1,2,3,4,5].every(T=>no(7,{T})||T===3)&&X.TL[2]==='400~450도'&&ev(7,{}).invalid);
  {const T=['low','mid','high'],P=['n','h','x'],C=['no','fe'],S=['off','on'],all=[];T.forEach(t=>P.forEach(p=>C.forEach(c=>S.forEach(s=>all.push({t,p,c,s,run:1,rs:[t,p,c,s].join('|')})))));const full=all.filter(v=>{const x=X.stars(v);return x.prod&&x.speed&&x.cost;});
   ok('E1 미션 8: 조합 36개 중 별 3개는 중간 온도, 높은 압력, 철 촉매, 빼내기 켬 하나뿐이고, 압력만 아주 높음으로 바꾸면 비용 별만 빠짐',all.length===36&&full.length===1&&JSON.stringify(full[0])===JSON.stringify({t:'mid',p:'h',c:'fe',s:'on',run:1,rs:'mid|h|fe|on'})&&(()=>{const x=X.stars({t:'mid',p:'x',c:'fe',s:'on'});return x.prod&&x.speed&&!x.cost;})()&&yes(8,A(8))&&all.filter(v=>v!==full[0]&&!(v.t==='mid'&&v.p==='h'&&v.c==='fe'&&v.s==='on')).every(v=>no(8,v))&&ev(8,Object.assign({},A(8),{run:0})).invalid);}
  ok('E2 틀려도 점수를 안 깎고 몇 번이든 다시: 오답 6번 연속 retry, 미션이 안 끝나고 점수 0, 그 뒤 정답이면 통과',(()=>{const r=MI.newRun(PE);let o;for(let i=0;i<6;i++){o=MI.submit(r,{go:1,ord:'a,b,c',more:1,tr:'up'});if(o.invalid||o.pass||!o.retry||r.settled||MI.scoreOf(r)!==0||r.pts[0]!==undefined)return false;}const g=MI.submit(r,A(1));return g.pass&&r.settled&&MI.scoreOf(r)===13;})());
  ok('E2 8개를 모두 통과하면 100점 S, 보너스 별은 점수가 아니라 따로 세고(따뜻일 때 1개), 어려운 버전은 그대로 2번 미달에 0점',(()=>{const r=MI.newRun(PE);PE.quests.forEach((q,i)=>{MI.jumpTo(r,i);const o=MI.submit(r,q.ans);if(!o.pass)throw new Error('m'+(i+1));});const f=MI.finish(r),h=MI.newRun(MI.partById('p2'));const bad={iv:'10:20',a:1,b:1,c:0,e:'big',d:'slow'};MI.submit(h,bad);const b=MI.submit(h,bad);return MI.scoreOf(r)===100&&f.grade==='S'&&f.approved&&r.stars===1&&b.pts===0&&!b.retry&&(()=>{const w=MI.newRun(PE);w.pts=[1,1,1,0,0,0,0,0];const g=MI.finish(w);return g.grade==='D'&&/힌트 카드/.test(g.line);})();})());
  ok('E3 쉬운 버전 화면 글: 힌트 카드 외에는 반말(해!, 이야!)과 격식체 니다가 없고, 요구 조건에 정답 숫자 말이 없음',PE.quests.every(q=>q.req.concat([q.goal]).every(t=>!/니다|\->|<=>|→/.test(t)))&&PE.quests.every(q=>[q.after&&typeof q.after==='string'?q.after:'',q.title,q.goal].concat(q.req).every(t=>!/(이야|해|줘|봐)[!.]$/.test(t)||/요[.!]$/.test(t)))&&PE.quests.every(q=>q.check(q.ans).concat([]).every(r=>!/니다/.test(r.label+r.hint))));
  const ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8'),hd=fs.readFileSync(path.join(__dirname,'_head.html'),'utf8');
  ok('E4 화면: 그림(ART) p2e 1에서 8, 난이도 줄 ni_p2diff(기본 어려움), 시작 버튼이 쉬움이면 p2e로 감, 방(RTH) p2e는 fac',[1,2,3,4,5,6,7,8].every(n=>ui.indexOf("T['p2e."+n+"']=")>=0)&&/ni_p2diff/.test(ui)&&/localStorage\.getItem\('ni_p2diff'\)==='easy'\?'easy':'hard'/.test(ui)&&/p2e:'fac'/.test(ui)&&/mBegin\(partId==='p2'&&P2D==='easy'\?'p2e':partId\)/.test(ui)&&/id="p2d"/.test(hd));
}

// 쉬운 버전 보강: 8개 모두 통과하면 끝 화면 글이 "모든 미션", 7개면 "거의 모든 미션"(어려운 버전도 같은 규칙), 문 안내는 미션 파트에서 "앞 미션"
{const MI=E.MISSION,fin=(p,k)=>{const r=MI.newRun(MI.partById(p));r.pts=[1,1,1,1,1,1,1,1].map((x,i)=>i<k?1:0);return MI.finish(r).line;};
 const ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8'),hd=fs.readFileSync(path.join(__dirname,'_head.html'),'utf8');
 ok('E5 끝 화면 글: 8개 통과는 "모든 미션을 통과했어요", 7개는 "잘했어요"(쉬운, 어려운 둘 다)',/^모든 미션을 통과/.test(fin('p2e',8))&&/^모든 미션을 통과/.test(fin('p2',8))&&/^잘했어요/.test(fin('p2e',7))&&/^잘했어요/.test(fin('p2',7)));
 ok('E5 문 안내: 방 미션 파트는 "앞 미션을 먼저 끝내요", 연구소(p3)는 "앞 장소"가 남아 있음',/ROOM\?'앞 미션을 먼저 끝내요\.':'앞 장소를 먼저 끝내요'\+doorNeed\(\)/.test(ui)&&/연구 포인트 '\+MI\.lab\.NEED\[i\]\+'이 필요해요\. 앞 장소를 먼저 끝내요/.test(ui));
 ok('E5 다시 그릴 때 전환 없이 현재 상태로 그리는 규칙(.art.nt)이 있음',/\.art\.nt \.tr\{transition:none/.test(hd)&&/classList\.add\('nt'\)/.test(ui));}

// ---------- 파트 4 쉬운 버전(p4e): 정답 8개 통과, 대표 오답 미달(한 줄 힌트), 무제한 재도전, 제목과 챕터 이름 그대로 ----------
{const MI=E.MISSION,PE=MI.partById('p4e'),X=MI.p4e,Qe=n=>PE.quests[n-1],ev=(n,v)=>MI.evalQ(Qe(n),v,null,null),A=n=>Qe(n).ans;
  const yes=(n,v)=>{const r=ev(n,v);return !r.invalid&&r.pass;},no=(n,v)=>{const r=ev(n,v);return !r.invalid&&!r.pass&&r.rows.filter(x=>!x.ok).every(x=>x.hint&&x.hint.indexOf('\n')<0);};
  const w=(n,k,val)=>Object.assign({},A(n),{[k]:val});
  ok('F0 모든 반응식은 등호 대신 화살표(상태 기호)나 ⇌',!/2CO \+ O₂ =|1\/2 O₂ =|C \+ O₂ =|2H₂O₂ =/.test(require('fs').readFileSync(__dirname+'/_engine.js','utf8')+require('fs').readFileSync(__dirname+'/_ui.js','utf8')));
  ok('F0 p4e: 파트 목록은 p2, p3, p4 그대로, 챕터 4개 이름과 미션 8개 제목이 계획서와 같고 이벤트가 없음',MI.parts.map(p=>p.id).join()==='p2,p3,p4'&&PE.easy&&PE.quests.length===8&&PE.chapters.map(c=>c.name).join('|')==='기체의 성질|반응의 양적 관계와 에너지|촉매와 반응 속도|반응 속도 최적화'&&PE.chapters.every((c,i)=>c.from===i*2&&c.to===i*2+1)&&PE.quests.map(q=>q.title).join('|')==='탱크 압력과 공급 가능 여부|혼합 기체의 조성|반응물의 양적 관계|반응 엔탈피와 헤스 법칙|촉매의 역할|촉매에 따른 반응 속도와 차수|속도에 영향을 주는 요인|최종 조건 결정'&&!PE.events&&PE.name==='CATALYST: CHEMICAL PLANT (쉬운 버전)');
  ok('F1 정답 8개가 모두 통과하고 해설이 정답, 이유, 흔한 오답 3줄이고 문제 카드 3칸(목표, 주어진 값, 풀이 순서) 글이 모두 있음',[1,2,3,4,5,6,7,8].every(n=>yes(n,A(n)))&&PE.quests.every(q=>{const L=q.after.split('\n');return L.length===3&&/^정답:/.test(L[0])&&/^이유:/.test(L[1])&&/^흔한 오답:/.test(L[2])&&q.goal&&q.facts.length&&q.req.length;}));
  ok('F1 미션 1: 몰수가 곧 atm. (가) 2.0 범위 안, (나) 1.0 낮음, (다) 4.0 높음. 오답과 안 고른 칸',X.judge(2)==='ok'&&X.judge(1)==='low'&&X.judge(4)==='high'&&yes(1,A(1))&&no(1,w(1,'pa',0.2))&&no(1,w(1,'sb','ok'))&&no(1,w(1,'pc',2))&&no(1,w(1,'sc','ok'))&&no(1,w(1,'sa','low'))&&ev(1,{pa:2}).invalid);
  ok('F1 미션 2: CO 3.0, N₂ 3.0 mol. 0.5, CO 1.5 atm, N₂ 1.5 atm. CO만으로 나눈 1.0, 3.0 atm은 미달, O₂ 없음',yes(2,{x:'0.5',a:'1.5',b:'1.5'})&&no(2,w(2,'x',1))&&no(2,w(2,'a',3))&&no(2,w(2,'b',3))&&no(2,w(2,'b',0.75))&&!/O₂/.test(Qe(2).facts[0])&&/N₂ 3.0 mol/.test(Qe(2).facts[0]));
  ok('F1 미션 3: 1.5, 3.0, 2.0 mol과 밸브 1.5. (다)에 3.0이나 밸브 3.0은 미달',no(3,w(3,'c',3))&&no(3,w(3,'a',3))&&no(3,w(3,'b',1.5))&&no(3,w(3,'d',3))&&no(3,w(3,'d',0.5)));
  ok('F1 미션 4: 발열, 283, 566(CO 2.0 mol), 같아요. 394, 흡열, 849는 미달',no(4,w(4,'b',394))&&/반응 \(1\)의 값/.test(ev(4,w(4,'b',394)).rows[1].hint)&&no(4,w(4,'a','endo'))&&no(4,w(4,'c',283))&&no(4,w(4,'c',849))&&no(4,w(4,'d','dir'))&&yes(4,w(4,'b','282.5')));
  ok('F1 미션 5: 새 경로, 80 kJ, 그대로(-283), 유효 충돌 늘어요. 120, ΔH 작아져요는 미달',no(5,w(5,'b',120))&&no(5,w(5,'c','less'))&&no(5,w(5,'a','same'))&&no(5,w(5,'d','same'))&&Qe(5).inputs[3].options[0][1].indexOf('Ea 이상')>=0);
  ok('F1 미션 6 조건: O₂ 40, 40, 80 mM, 0~20초 평균, 같은 속도식 가정',/\[O₂\] 40 mM, 속도 1/.test(Qe(6).facts.join())&&/\[O₂\] 80 mM, 속도 2/.test(Qe(6).facts.join())&&/같은 속도식/.test(Qe(6).facts.join()));
  ok('F1 미션 6: 1, 1.5 mM/초, 차수 1과 0, 추가 문항 2배. 계수로 안 나눈 2, 3, 차수 2는 미달, 그래프 값은 mM',yes(6,A(6))&&no(6,w(6,'a',2))&&no(6,w(6,'b',3))&&no(6,w(6,'m',2))&&no(6,w(6,'n',1))&&no(6,w(6,'k','1.5'))&&JSON.stringify(Qe(6).graph.series.map(s=>s.pts.map(p=>p[1])))==='[[80,40,20],[80,20,5]]'&&/가상의 실험 자료/.test(Qe(6).graph.xl));
  ok('F1 미션 7: 3배, 2배, 온도 영향 6개, 원인 2개, 운전 조건 문항 없음. 농도로 k가 커진다는 오답은 미달',yes(7,A(7))&&!Qe(7).inputs.some(i=>i.key==='k')&&no(7,w(7,'a',2))&&no(7,w(7,'b',1))&&no(7,w(7,'r1','k'))&&no(7,w(7,'r2','n'))&&['t1','t2','t3','t4','t5','t6'].every(t=>Qe(7).inputs.find(i=>i.key===t).options.filter(o=>o[0]!==A(7)[t]).every(o=>no(7,w(7,t,o[0]))))&&Qe(7).inputs.filter(i=>/^t[1-6]$/.test(i.key)).length===6&&!/K당|8배|켈빈 버튼|온도 버튼/.test(JSON.stringify(Qe(7).facts)));
  ok('F1 미션 8: 촉매 나, 80 mM, 6~7 %(6.25), 보강 80초, 온도 영향 4개. 촉매 가는 25 %라 미달, 0.0625는 단위 힌트',X.remain('b')===6.25&&X.remain('a')===25&&yes(8,A(8))&&yes(8,w(8,'p','6'))&&yes(8,w(8,'p','7'))&&no(8,w(8,'p',0.0625))&&/단위가 %/.test(ev(8,w(8,'p',0.0625)).rows[2].hint)&&no(8,w(8,'p',8))&&no(8,w(8,'c','a'))&&no(8,w(8,'x','40'))&&no(8,w(8,'g','60'))&&['h1','h2','h3','h4'].every(t=>Qe(8).inputs.find(i=>i.key===t).options.filter(o=>o[0]!==A(8)[t]).every(o=>no(8,w(8,t,o[0]))))&&yes(8,Object.assign({},A(8),{c:'a',p:25}))===false);
  ok('F2 틀려도 점수를 안 깎고 몇 번이든 다시, 8개 통과하면 100점 S',(()=>{const r=MI.newRun(PE);for(let i=0;i<5;i++){const o=MI.submit(r,w(1,'pa',9));if(o.invalid||o.pass||!o.retry||r.settled||MI.scoreOf(r)!==0)return false;}PE.quests.forEach((q,i)=>{MI.jumpTo(r,i);if(!MI.submit(r,q.ans).pass)throw new Error('m'+(i+1));});return MI.scoreOf(r)===100&&MI.finish(r).grade==='S'&&MI.finish(r).line.indexOf('모든 미션')===0;})());
  const ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8'),hd=fs.readFileSync(path.join(__dirname,'_head.html'),'utf8');
  ok('F3 화면: ni_p4diff 기본 어려움, 시작 버튼이 쉬움이면 p4e, 방 p4e는 gas, 그림 p4e 1에서 8, 입력칸 예시와 단위 칸',/localStorage\.getItem\('ni_p4diff'\)==='easy'\?'easy':'hard'/.test(ui)&&/partId==='p4'&&P4D==='easy'\)mBegin\('p4e'\)/.test(ui)&&/p4e:'gas'/.test(ui)&&[1,2,3,4,5,6,7,8].every(n=>ui.indexOf("T['p4e."+n+"']=")>=0)&&/id="p4d"/.test(hd)&&/예: /.test(ui)&&/\.nr \.u\{min-width/.test(hd));
  ok('F4 글 규칙: 화살표는 상태 기호(g, s)가 든 반응식 줄에만 있고, 반응식에 등호가 없고 상태 기호가 붙음',(()=>{const en=fs.readFileSync(path.join(__dirname,'_engine.js'),'utf8').split('\n');const a=en.findIndex(l=>/^var P4E = /.test(l)),b=en.findIndex(l=>/^var P4E_PART/.test(l));return en.slice(a,b).every(l=>l.indexOf('→')<0||/\((?:g|s|l|aq)\)/.test(l))&&!/CO\(g\) \+ ½O₂\(g\) =|2CO\(g\) \+ O₂\(g\) =/.test(en.slice(a,b).join('\n'));})());
}

// 파트 4 쉬운 버전 보강: 틀린 선택은 고른 답을 그대로 적고, 음수 입력은 부호 안내, 화살표 예외는 상태 기호 화학식 사이에서만
{const MI=E.MISSION,PE=MI.partById('p4e'),Qe=n=>PE.quests[n-1],ev=(n,v)=>MI.evalQ(Qe(n),v,null,null),A=n=>Qe(n).ans;
 const r7=ev(7,Object.assign({},A(7),{t1:'dn',t4:'ea',r1:'k'})).rows,ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8');
 ok('F5 미션 7: 틀리게 고르면 고른 답을 그대로 적음(빨라져요라고 적지 않음)',/느려져요/.test(r7[2].label)&&!r7[2].ok&&/Ea가 낮아져요/.test(r7[5].label)&&/속도 상수 k가 커져요/.test(r7[8].label)&&/빨라져요/.test(ev(7,A(7)).rows[2].label));
 ok('F5 미션 4: -283 입력은 쉼표 오류가 아니라 부호 없이 적으라는 안내(정답 숫자 없음)',(()=>{const r=ev(4,Object.assign({},A(4),{b:'-283'}));return r.invalid&&/부호 없이/.test(r.msg)&&!/283/.test(r.msg);})());
 ok('F5 해설: 미션 6에 촉매가 바뀌면 차수가 바뀔 수 있다는 말, 미션 8에 약 66초, 해설은 여전히 3줄',/차수가 바뀔 수도/.test(Qe(6).after)&&/약 66초/.test(Qe(8).after)&&PE.quests.every(q=>q.after.split('\n').length===3));
 ok('F5 그림: p4e 5번은 에너지 비율(Ea 200:ΔH 283, 촉매 120)과 ΔH 표시가 따로이고 어려운 p4 5번 그림은 그대로, p2e 재시도 초기화는 p2e에만',/y=\"84\"/.test(ui)&&ui.indexOf("T['p4.5']={vb:164")>=0&&/mr\.part\.id==='p2e'&&MI\.cur\(mr\)\.id===5/.test(ui));
 const cp=require('child_process').spawnSync(process.execPath,['check-copy.js','--selftest'],{cwd:__dirname,encoding:'utf8'});
 ok('F5 check-copy 화살표 예외: 상태 기호 화학식 사이만 허용하고 function(s) 같은 코드는 막음(자체 검사)',cp.status===0&&/SELFTEST OK/.test(cp.stdout));}

// ---------- 검토 반영: 폭염 흐름(먼저 보통 설계, 통과하면 이벤트, 다시 설계), 숫자 오류 문구 ----------
{const MI=E.MISSION,P2=MI.partById('p2'),ans=P2.quests[3].ans,heatAns=Object.assign({},ans,{e:12});
 const r=MI.newRun(P2,()=>0.1);MI.jumpTo(r,3);
 ok('R6 폭염 흐름: 들어갈 때는 보통 조건(ev 없음, 대기 중)이고, 보통 설계를 통과하면 점수 없이 이벤트가 걸리고 제출 횟수는 그대로',r.ev===null&&r.evPend&&r.evPend.id==='heat'&&(()=>{const o=MI.submit(r,ans);return !o.pass&&o.retry&&o.event.id==='heat'&&r.tries===0&&!r.settled&&r.ev.id==='heat'&&r.pts[3]===undefined;})());
 ok('R6 폭염 뒤에는 폭염 조건으로 다시 설계해야 통과(보통 정답 24개월 예상은 미달, 12개월 예상은 통과)',(()=>{const a=MI.submit(r,ans);const b=MI.submit(r,heatAns);return !a.pass&&b.pass&&r.settled;})());
 ok('R6 이벤트가 없으면 보통 설계로 바로 통과하고, setEvent 로 지정하면 처음부터 폭염',(()=>{const x=MI.newRun(P2,()=>0.9);MI.jumpTo(x,3);const o=MI.submit(x,ans);const y=MI.newRun(P2,()=>0.9);MI.jumpTo(y,3);MI.setEvent(y,'heat');return o.pass&&y.ev.id==='heat'&&!y.evPend;})());
 const ie=(v,k)=>MI.inputError({inputs:[{key:'x',type:'num',min:0,max:10}]},{x:v});
 ok('C1 숫자 칸 오류 문구: 비어 있으면 숫자를 적어 달라, 음수, 쉼표, 글자, 범위 밖을 구분',ie('')==='숫자를 적어 주세요.'&&ie('-3')==='음수는 적지 않아요.'&&ie('1,5')==='쉼표 없이 적어 주세요.'&&ie('abc')==='숫자만 적어 주세요.'&&/사이의 숫자/.test(ie('99'))&&ie('5')==='');
 ok('H1 H2 파트 2 3번 미션에 계획서에 없는 부촉매 이름이 없고 소개 글은 과산화수소',!/묽은 인산/.test(JSON.stringify(P2.quests[2].facts))&&/과산화수소의/.test(P2.blurb)&&!/과산화 수소/.test(P2.blurb));}

// ---------- 검토 반영 2: 파트 3, 알츠하이머, 쉬운 버전 화면 ----------
{const MI=E.MISSION,ui=fs.readFileSync(path.join(__dirname,'_ui.js'),'utf8'),hd=fs.readFileSync(path.join(__dirname,'_head.html'),'utf8'),en=fs.readFileSync(path.join(__dirname,'_engine.js'),'utf8');
 const L3=MI.lab.quests;
 ok('R7 파트 3: 제조 시작 버튼, 점수가 깎인 글은 그 장소 점수를 못 넘고 점수로 적음, 공식은 ×, 목표 글에 1 L 없음, 농도는 4자리',/'제조 시작'/.test(ui)&&/점수 '\+\(MI\.lab\.PTS\[i\]-MI\.lab\.left\(mr\.lab,i\)\)\+'점 깎였어요/.test(ui)&&/× 100/.test(L3[2].facts[0])&&!/1 L/.test(L3[2].facts.join('|'))&&/fmt\(c, 4\)/.test(en));
 ok('R7 파트 3: 잠긴 문에 연구 포인트 안내(doorNeed), 조이스틱은 장소 창이 열리면 숨김, 연구원이 장소 이름표 아래 층',/function doorNeed/.test(ui)&&/#lRoom:has\(\+ #lWin\.show\) \.joy/.test(hd)&&/insertBefore\(av,f\)/.test(ui));
 const water=MI.lab.vol(9,1000,'wf'),pc=9/water*100;
 ok('R7 물 먼저 0.8976%: 4자리로 적으면 통과 범위(0.898 이상) 밖이라는 화면과 같음',Math.abs(pc-0.8976)<1e-4&&Number(pc.toFixed(4))<0.898);
 ok('R7 알츠하이머: 주 단위(156주), 개월 표시 없음, 시스템 관문 n/10은 승패 줄(ttl 바로 아래), 열린 창에서 시간 멈춤, 사건 카드 클릭 지연',/'<b>'\+Math\.floor\(st\.week\)\+'주<\/b> \/ '\+K\.TOTAL_WEEKS\+'주'/.test(ui)&&/156주 완주, 승리/.test(ui)&&!/36개월 완주/.test(ui)&&/<\/div><div class="why"><b>시스템 관문 '\+GATE\.passed\(st\)/.test(ui)&&/\['evoOv','labOv','pick','trOv','menu','brief'\]/.test(ui)&&/performance\.now\(\)-evT<400/.test(ui)&&/26주간 부작용/.test(en)&&/156주가 끝났지만/.test(en));
 ok('R7 알츠하이머: 카드 8에 R 단위, 카드 10은 압축 마스터와 연결 줄, 관문 농도는 같은 자릿수, 뇌 지도 틀은 목표 글 아래',/R = 0\.082 atm·L\/\(mol·K\)/.test(en)&&/c\.toFixed\(2\) \+ ' M \(목표 0\.20 M\)'/.test(en)&&/#brain\{position:absolute;left:210px;right:350px;top:160px/.test(hd));
 ok('R7 쉬운 버전 화면: 한 화면에 넣는 ezFit(tight, tight2, tight3)과 남은 단계 줄 갱신(ezUp)과 슬롯 중립색, 조사 을/를',/function ezFit/.test(ui)&&/function ezUp/.test(ui)&&/\.tight3/.test(hd)&&/#mMid \.ezs\.on\{border-style:solid;border-color:#7d93b4/.test(hd)&&/% 28 \? '을' : '를'/.test(en));}

console.log(fails ? '\n' + fails + ' FAILED' : '\nALL PASS'); process.exit(fails ? 1 : 0);
