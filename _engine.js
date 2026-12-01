
// ===================== ENGINE (렌더러와 분리, 헤드리스 테스트 대상) =====================
var K = {
  WEEKS_PER_SEC: 1, TOTAL_WEEKS: 156, SHUTTLE_BONUS: 4.5, ANTIBODY_POLARITY: 3.0,
  SPREAD_RATE: 0.03, TAU_PENALTY: 0.6, ARIA_BASE: 0.012, APOE_RISK: 1.3, ARIA_EXP: 1.3, C_REF: 10,
  BUBBLES: false, RP_BASE: 3.0, ATOM_RATE: 0, ATOM_W: {C:.3,H:.3,O:.2,N:.2}, ATOM_CAP: 40,
  BUBBLE_EVERY: [6,14], BUBBLE_TTL: 4, BUBBLE_RP: 6, SYNTH_SEC_PER_RP: 0.6, PIPE_SLOTS: 3,
  CLEAR_K: 0.06, AMY_START: 50, AMY_GROWTH: 0.003, COG_K: 0.0055, COHORT: 40,
  TAU_THRESHOLD: 30, LOSE_TAU: 50, CATALYST_N: 2
};
var N = function(id,tree,name,rp,atoms,dH,req,reqAny,excl,mods,g,t,c){
  return {id:id,tree:tree,name:name,cost:Object.assign({rp:rp},atoms),dH:dH,req:req,reqAny:reqAny,excl:excl,mods:mods,gain:g,tradeoff:t,concept:c};
};
var NODES = [
 N('A1','A','지질친화성 조정 (logP 올리기)',8,{C:6,H:8},-1,[],[],[],{add:{logP:.6},mul:{}},'logP +0.6','수용성 -10%','비극성 영역이 클수록 지질막 통과가 쉬워져요'),
 N('A2','A','수소결합 주개 감소 (HBD 줄이기)',10,{O:4},-1,['A1'],[],[],{add:{HBD:-1},mul:{Kd:1.15}},'HBD -1','K_d 1.15배 (결합력 낮아짐)','떼어낼 수소결합이 적을수록 막을 넘기 쉬워요'),
 N('A3','A','극성 표면적 감소 (TPSA 줄이기)',12,{N:3,O:3},1,['A1'],[],[],{add:{TPSA:-20,plasmaBind:.08},mul:{}},'TPSA -20으로 뇌 도달률 올라감','혈장단백 결합 +8%로 유리약물 줄어듦','극성이 클수록 막 지질과의 상호작용이 불리해져요'),
 N('A4','A','분자량 축소 (MW 줄이기)',14,{C:10},1,['A2'],[],[],{add:{},mul:{MW:.8,Kd:1.25}},'MW 0.8배','K_d 1.25배 (접촉 면적 줄어듦)','작을수록 통과는 쉽지만 결합력이 줄어들어요'),
 N('A5','A','P-gp 유출 회피',16,{C:8,H:6},-1,['A3'],[],[],{add:{},mul:{retention:1.35}},'뇌 내 잔류율 +35%','없음','통과해도 다시 퍼내는 수송체가 있어요'),
 N('A6','A','Transferrin receptor shuttle',40,{C:20,H:24,N:8,O:10},-1,['A3','C3'],[],[],{add:{bbb:4.5},mul:{aria:.35},flag:{shuttle:1}},'bbbScore +4.5, ARIA 위험 0.35배','연구점수가 매우 많이 들어요 · 실제 셔틀 항체는 초기 임상에서 주입 반응이 절반 가까이 생겼고(전처치로 줄어듦), 가벼운 빈혈도 보고됐어요(약 8~13%).','TfR1 셔틀(2+1 이중특이 항체)로 크기·극성의 한계를 우회해요. 실제 trontinemab은 3상 진행 중이에요(미허가, 2026.11 기준)'),
 N('A7','A','SC 제형 전환',18,{H:6,O:4},1,[],['A6','B2'],[],{add:{},mul:{rp:1.25}},'rpRate +25%','없음','피하주사(SC) 제형으로 투여 편의가 좋아져요. 레카네맙 SC는 미국에서 2025년 8월 유지 투여용으로, 2026년 7월 시작 투여용으로 승인됐어요. ARIA를 줄인다는 근거는 없어요.'),
 N('B1','B','protofibril 선택성',10,{C:8,N:4},-1,[],[],[],{add:{},mul:{tau:.8,clear:.9}},'타우 확산 -20%','plaque 제거 -10%','가용성 응집체를 먼저 잡는 전략이에요 (lecanemab 계열)'),
 N('B2','B','plaque 선택성',10,{C:8,O:4},-1,[],[],[],{add:{},mul:{clear:1.35,aria:1.3}},'plaque 제거 +35%','ARIA 위험 1.3배 (도나네맙 ARIA-E 약 24% vs 레카네맙 12.6%)','침착된 플라크(N3pG)를 직접 제거하고, 제거 후 투약을 멈추는 한정 기간 치료예요 (donanemab 계열). 제거 후 투약을 멈춘 뒤에도 3년까지 진행을 늦추는 효과가 이어졌다고 보고됐지만(외부 비교군과 비교), 76주에 제거 기준을 못 채워 계속 투여한 군은 ARIA-E 24.2%·ARIA-H 37.6%로 더 높았어요 (사후 분석)'),
 N('B3','B','친화도 강화 (K_d 낮추기)',15,{N:6,O:4},-1,[],['B1','B2'],[],{add:{},mul:{Kd:.5}},'K_d 0.5배','없음','같은 농도에서 결합률이 올라가요 (평형상수의 의미)'),
 N('B4','B','pyroglutamate-Aβ 표적화',18,{C:10,N:5},1,['B2'],[],[],{add:{},mul:{clear:1.25}},'성숙 plaque 제거 +25%','없음','변형된 N 말단을 노리는 선택성이에요'),
 N('B5','B','Fc 조작 (microglia 활성 올리기)',20,{C:12,H:10},-1,['B3'],[],['B6'],{add:{},mul:{clear:1.3,aria:1.4}},'clearRate 1.3배','ariaRisk 1.4배','면역세포를 끌어들이면 제거는 빠르지만 혈관 염증이 커져요'),
 N('B6','B','Fc 사일싱',20,{C:12,O:6},1,['B3'],[],['B5'],{add:{},mul:{aria:.7,clear:.85}},'ariaRisk 0.7배','clearRate 0.85배','Fc 조작과 둘 중 하나만 고를 수 있어요'),
 N('B7','B','anti-tau 병용',45,{C:18,H:20,N:10,O:8},-1,['B3','C4'],[],[],{add:{},mul:{tau:.55}},'타우 확산 속도 -45%','연구비가 매우 커요','플라크를 걷어 낸 뒤에도 타우·염증은 이어지는 smoldering disease라서 아밀로이드만으로는 부족해요 (MTBR-tau 표적 항체 등 개발 중)'),
 N('C1','C','정기 MRI 모니터링',8,{},0,[],[],[],{add:{},mul:{trustDmg:.4},flag:{mri:1}},'ARIA 조기 발견, 신뢰도 피해 0.4배','연구점수만 사용','무증상 ARIA는 MRI로만 보여요. 레카네맙은 3·5·7·14회 투여 전에 안전성 MRI를 찍어요(미국 라벨, 2025.08 개정). ARIA는 첫 3~6개월에 집중돼요. 아직 어떤 검사로도 ARIA를 미리 정확히 예측하지는 못해요.'),
 N('C2','C','ApoE4 유전형 검사',10,{},0,[],[],[],{add:{},mul:{},flag:{apoe:1}},'동형접합 고위험군을 미리 가려 ARIA 위험 가산(1.3배) 제거','연구점수만 사용','ARIA-E 발생률은 ApoE4 비보인자 5.4% · 이형 10.9% · 동형 32.6% (CLARITY AD). 다만 ARIA-E의 59%는 동형접합이 아닌 환자에서 생겨 유전형만으로는 위험을 다 가려내지 못해요'),
 N('C3','C','혈장 pTau217 바이오마커',12,{},0,['C1'],[],[],{add:{braakShift:1},mul:{rp:1.1}},'시작 Braak 단계 -1, rpRate +10%','연구점수만 사용','혈액 p-tau217로 조기 진단을 도와요. 절단값을 두 개 쓰면 정확도가 약 90%까지 오르고, 애매한 결과(회색지대)는 20% 이하가 목표예요. 이 구간은 PET이나 뇌척수액으로 확인해요. 같은 p-tau217도 키트마다 절단값이 달라 따로 검증해야 해요.'),
 N('C4','C','단계적 증량 (titration)',14,{},0,['C1'],[],[],{add:{},mul:{aria:.65},flag:{titration:1}},'ariaRisk 0.65배','초기 26주 clearRate -20%','용량을 천천히 올리면 혈관이 적응할 시간을 벌어요. 도나네맙 점진 증량은 ARIA-E를 약 24%에서 15%로 낮췄어요 (무작위 비교)'),
 N('C5','C','투약 일시중단 프로토콜',12,{},0,['C4'],[],[],{add:{},mul:{},flag:{autoReduce:1}},'ARIA 발생 시 자동 감량, 피해 0.5배','연구점수만 사용','멈추는 것도 치료 전략이에요. 무증상·경도·안정이면 관찰하고, 증상이 있거나 중등도 이상이면 중단해요. ARIA-E는 3~4개월 안에 사라지는지 MRI로 확인하고 재개하고, ARIA-H(미세출혈)는 더 늘지 않는지(안정화) 확인해요'),
 N('C6','C','규제 패스트트랙',20,{},0,['C3'],[],[],{add:{},mul:{rp:1.2}},'rpRate +20%','연구점수만 사용','없음'),
 N('C7','C','환자 등록 확대',16,{},0,['C6'],[],[],{add:{},mul:{rp:1.3,aria:1.15}},'rpRate +30%','ARIA 이벤트 빈도 +15%','규모가 커지면 드문 부작용까지 드러나요')
];
var NODE = {}; NODES.forEach(function(n){NODE[n.id]=n;});
var COMBOS = [
 {id:'X1',name:'뇌 장벽 투과 최적화',req:['A2','A3'],mods:{add:{bbb:1.2},mul:{}}},
 {id:'X2',name:'저용량 고효율 요법',req:['A6','C4'],mods:{add:{},mul:{aria:.6}}},
 {id:'X3',name:'소분자 전환',req:['A4','B3'],mods:{add:{bbb:3.0},mul:{clear:.5}},warn:true},
 {id:'X4',name:'조기 개입',req:['B2','C3'],mods:{add:{},mul:{}},flag:{earlyIntervention:1}},
 {id:'X5',name:'이중 표적 셔틀',req:['A6','B7'],mods:{add:{},mul:{tau:.75}}}
];
var COMPANIES = {
 antibody_house:{name:'Antibody House',desc:'결합력 ★★★★★ · 표적 계열 비용 -20% · 첫 플레이 추천',mods:{add:{bbb:-1.0},mul:{Kd:.7,aria:1.2}},base:'ab',discount:{tree:'B',f:.8}},
 shuttle_lab:{name:'Shuttle Lab',desc:'뇌 장벽 기술 ★★★★★ · 「택배 셔틀 붙이기」 비용 -40%, 선행 조건 면제 (쉬움)',mods:{add:{},mul:{rp:.8}},base:'ab',discount:{id:'A6',f:.6},exempt:{A6:'C3'}},
 small_lab:{name:'Small-Molecule Lab',desc:'시작 약물이 소분자, 질병 수정 효과 낮음 (하드)',mods:{add:{},mul:{clear:.3}},base:'sm'}
};
var BASE_AB = {type:'ab',MW:148000,logP:0,HBD:0,TPSA:0,Kd:0.25,retention:.7,plasmaBind:.1,bbb:0,aria:1,clear:1,rp:1,tau:1,trustDmg:1,braakShift:0};
var BASE_SM = {type:'sm',MW:379,logP:4.1,HBD:0,TPSA:38.8,Kd:0.25,retention:.7,plasmaBind:.1,bbb:0,aria:1,clear:1,rp:1,tau:1,trustDmg:1,braakShift:0};
var X3_SM = {type:'sm',MW:450,logP:3.2,HBD:1,TPSA:60};
var REGIONS = [
 {id:'ento',ko:'내후각피질',braak:1,w:.10,to:['hippo'],xy:[232,232],tau:55},
 {id:'hippo',ko:'해마',braak:2,w:.18,to:['amyg'],xy:[200,210],tau:35},
 {id:'amyg',ko:'편도체',braak:3,w:.10,to:['itc'],xy:[255,213],tau:10},
 {id:'itc',ko:'하측두엽',braak:4,w:.14,to:['assoc','pfc'],xy:[130,205],tau:0},
 {id:'assoc',ko:'두정 연합',braak:5,w:.16,to:['occ','sm'],xy:[205,105],tau:0},
 {id:'pfc',ko:'전두엽',braak:5,w:.16,to:['sm'],xy:[325,135],tau:0},
 {id:'occ',ko:'후두엽',braak:6,w:.08,to:[],xy:[100,125],tau:0},
 {id:'sm',ko:'감각운동피질',braak:6,w:.08,to:[],xy:[264,100],tau:0}
];

// ---- 상황 변수: 환자군(환자 유형) · 난이도 · 이벤트 ----
K.EVENT_GAP=[14,24];
var PROFILES={
 early:{ko:'초기 단계 환자군',brief:'타우가 내후각·해마에 머물고 제거 반응이 좋은 환자들이에요. 아밀로이드를 공격적으로 걷어내는 쪽이 유리해요.',risk:1.2,clear:1.1,spread:1,amy:45,tau:{ento:38,hippo:12,amyg:0}},
 apoe4:{ko:'APOE4 고위험 환자군',brief:'아밀로이드 부담이 크고 부작용(뇌 부종·출혈)에 매우 취약한 환자들이에요. 유전형 선별·MRI·점진 증량이 핵심이고, 강한 제거 전략은 위험해요.',risk:3.2,clear:1,spread:1,amy:70,tau:{}},
 advanced:{ko:'진행 단계 환자군',brief:'타우가 이미 변연계·측두엽까지 퍼졌고 제거 반응이 약한 환자들이에요. 아밀로이드만으로는 부족해요. 항타우와 시간 싸움이에요.',risk:1.2,clear:.9,spread:1.15,amy:45,tau:{ento:65,hippo:50,amyg:28,itc:10}}
};
var SCN={std:{ko:'표준',d:'특별한 조건이 없어요',rp:1,aria:1,rival:1,cost:1},fast:{ko:'패스트 트랙',d:'심사가 빨라 드문 부작용을 덜 걸러 내요. 개발 비용 30% 할인, 부작용 위험 20% 증가.',rp:1,aria:1.2,rival:1,cost:.7},tight:{ko:'자금난',d:'연구점수가 25% 덜 들어와요. 대신 경쟁사도 느려져요',rp:.75,aria:1,rival:.8,cost:1}};
var WAVES=[
 {id:'apoe4',ko:'APOE4 보유 환자군이 합류했어요',d:'부작용에 더 취약해요. 부작용 위험 1.2배, 아밀로이드 +4',fx:function(st){st.ariaPerm*=1.2;st.regions.forEach(function(r){r.amy=Math.min(100,r.amy+4);});}},
 {id:'advanced',ko:'진행기 환자군이 합류했어요',d:'타우가 이미 퍼져 있어요. 내후각·해마 타우 +8',fx:function(st){st.regions.forEach(function(r){if(r.id==='ento'||r.id==='hippo')r.tau=Math.min(100,r.tau+8);});}},
 {id:'early',ko:'조기 진단 환자군이 합류했어요',d:'제거 반응이 좋아요. 아밀로이드 -4, 인지 기능 +3',fx:function(st){st.regions.forEach(function(r){r.amy=Math.max(0,r.amy-4);});st.cognition=Math.min(100,st.cognition+3);}},
 {id:'vascular',ko:'혈관 질환을 함께 가진 환자군이 합류했어요',d:'뇌혈관이 약해요. 부작용 위험 1.1배, 연구점수 +15',fx:function(st){st.ariaPerm*=1.1;st.rp+=15;}}
];
var WAVE_WEEKS=[26,62,100];
var PHASES=['평시','확산 시작','광범위 확산','위기'];
function phaseOf(st){var n=st.regions.filter(function(r){return r.tau>=20;}).length;return n>=5?3:n>=3?2:n>=1?1:0;}
function achievements(st){var o=st.over||{};return [{ko:'부작용 없이 완주',ok:!!o.win&&st.ariaCount===0},{ko:'경쟁사 승인 전에 완주',ok:!!o.win&&!st.rivalWon},{ko:'작용기 3개 장착',ok:st.groups.length>=K.MAX_GROUPS},{ko:'연구점수 100 이상 남김',ok:!!o.win&&st.rp>=100},{ko:'첫 임상 시험 통과',ok:!!st.trialPassed},{ko:'실패 뒤 재설계로 통과',ok:!!st.redesign},{ko:'도감 완성',ok:Object.keys(st.disc||{}).length>=Object.keys(LAB).length}];}
var ADVISORS={
 safety:{ko:'안전성 자문위원',d:'부작용 위험 15% 감소',fx:function(st){st.ariaPerm*=.85;}},
 tau:{ko:'타우 연구 자문위원',d:'타우 확산 10% 감소',fx:function(st){st.tauPerm*=.9;}},
 fund:{ko:'연구비 자문위원',d:'연구점수가 10% 더 들어와요',fx:function(st){st.rpPerm*=1.1;}},
 reg:{ko:'규제 자문위원',d:'경쟁사 진행 10% 느려짐',fx:function(st){st.rivalRate*=.9;}},
 patient:{ko:'환자단체 자문위원',d:'신뢰도 +10으로 시작',fx:function(st){st.trust=Math.min(100,st.trust+10);}}};
function applyAdvisor(st,id){var a=ADVISORS[id];if(!a||st.adv)return false;a.fx(st);st.adv=id;return true;}
var DIFF={easy:{ko:'쉬움',aria:.8,spread:.8,rival:190},normal:{ko:'보통',aria:1,spread:1,rival:135},hard:{ko:'어려움',aria:1.25,spread:1.2,rival:105}};
function amyAvg(st){return st.regions.reduce(function(s,r){return s+r.amy;},0)/8;}
function rawApoe4(st){return st.profile==='apoe4'&&!st.drug.flags.apoe;}
var EVENTS=[
 {id:'aria_case',min:8,max:110,ok:function(st){return st.ariaCount>=1;},
  title:'첫 부작용 사례',text:'투약 중인 환자 한 명에게서 부작용(뇌 부종·출혈) 소견이 보고됐어요. 임상 현장이 당신의 대응을 기다려요.',
  ch:[{l:'투약을 잠시 멈추고 MRI로 확인',d:'투여량이 절반이 되고, 신뢰도 +3 (정기 MRI 감시가 있으면 +8)'},{l:'투약을 이어 가며 MRI로 지켜보기',d:'투여량은 그대로, 신뢰도 +2'},{l:'추가 확인 없이 계속 투약',d:'연구점수 +10, 신뢰도 -3 (APOE4 고위험 환자군인데 유전자 검사를 안 했으면 -14)'}],
  best:function(st){return rawApoe4(st)?0:(st.drug.flags.mri?1:0);},
  why:function(st,b){return b===0?'APOE4 고위험 환자이거나 정기 MRI 감시가 없으면, 일단 투약을 멈추고 MRI로 확인한 뒤 다시 시작하는 것이 안전해요.':'정기 MRI 감시가 있고 증상이 없는 가벼운 부작용이면, 투약을 이어 가며 MRI로 지켜보는 것이 표준이에요. 실제 약은 용량을 줄이지 않고, 증상이 있거나 심하면 잠시 멈췄다가 다시 시작해요.';},
  act:function(st,i){
   if(i===0){st.dose=Math.max(1,st.dose*.5);st.trust+=st.drug.flags.mri?8:3;return '투약을 잠시 멈추고 MRI로 확인했어요. 투여량이 절반이 됐어요.';}
   if(i===1){st.trust+=2;return st.drug.flags.mri?'투약을 이어 가며 MRI로 지켜봐요.':'정기 MRI 감시 없이 투약을 이어 가요. 부작용을 늦게 알아챌 수 있어요.';}
   var r=rawApoe4(st);st.trust-=r?14:3;st.rp+=10;return r?'APOE4 환자에게서 추가 사례가 나와 신뢰도가 크게 떨어졌어요.':'큰 문제 없이 지나갔지만 신뢰도가 조금 깎였어요.';}},
 {id:'rival_data',min:25,max:95,ok:function(){return true;},
  title:'경쟁사 임상 결과 발표',text:'경쟁사가 3상 중간 결과를 학회에서 공개했어요. 시장의 시선이 쏠려요.',
  ch:[{l:'우리 데이터를 조기 공개',d:'경쟁사 진척 -12. 데이터가 약하면 역풍'},{l:'안전성 데이터 보강',d:'신뢰도 +5, 경쟁은 그대로'},{l:'연구비 증액·가속',d:'연구점수 +40, 6개월간 부작용 위험 1.25배'}],
  best:function(st){return st.cognition>=85?0:(st.trust<70?1:2);},
  why:function(st,b){return b===0?'인지 기능이 잘 유지되고 있어 데이터가 강해요. 먼저 공개하면 유리해요.':b===1?'신뢰도가 낮을 때 서두르면 안전성 우려가 커져요. 안전성 근거부터 쌓으세요.':'데이터도 신뢰도도 어중간하면 자원을 늘려 속도를 내는 편이 나아요.';},
  act:function(st,i){
   if(i===0){if(st.cognition>=85){st.rival=Math.max(0,st.rival-12);st.trust+=3;return '선점에 성공해 경쟁사 진척을 늦췄어요.';}st.trust-=10;return '데이터가 약해 역풍을 맞았어요.';}
   if(i===1){st.trust+=5;return '안전성 근거를 보강했어요.';}
   st.rp+=40;st.ariaBuff={mul:1.25,until:st.week+26};return '자원을 늘렸지만 6개월간 부작용 위험이 올라가요.';}},
 {id:'fast_approval',min:55,max:125,ok:function(st){return amyAvg(st)<48;},
  title:'규제당국 조건부 승인 제안',text:'규제당국이 확증 시험을 조건으로 가속(조건부) 승인을 제안했어요.',
  ch:[{l:'조건부 승인 수락',d:'연구점수 +30, 신뢰도 +10, 경쟁사 -15, 환자군이 넓어져 부작용 위험 1.15배(영구)'},{l:'정식 승인까지 대기',d:'변화 없음'}],
  best:function(st){return (st.trust<65||st.rival>60)?0:1;},
  why:function(st,b){return b===0?'신뢰도가 낮거나 경쟁사가 앞서 가고 있다면 조건부 승인이 시간을 벌어 줘요.':'신뢰도도 여유 있고 경쟁도 느긋하면, 환자군이 넓어져 부작용이 늘어날 위험을 떠안을 이유가 없어요.';},
  act:function(st,i){if(i===0){st.trust+=10;st.rp+=30;st.ariaPerm*=1.15;st.rival=Math.max(0,st.rival-15);return '조건부 승인으로 자원과 신뢰를 얻었지만 안전성 부담이 커져요.';}return '정식 승인까지 기다려요.';}},
 {id:'tau_surge',min:30,max:115,ok:function(st){return st.regions[3].tau>25;},
  title:'타우 PET: 확산 가속',text:'하측두피질까지 타우가 번졌다는 PET 소견이 나왔어요. 연구 방향을 정해야 해요.',
  ch:[{l:'anti-tau 병용 연구 확대',d:'연구점수 -25, 타우 확산 -12% (영구)'},{l:'아밀로이드 제거 강화',d:'투여량 +1.5, 아밀로이드 -10'},{l:'관찰만 하며 자원 비축',d:'연구점수 +15, 타우 확산 +5%'}],
  best:function(st){return st.profile==='advanced'?0:1;},
  why:function(st,b){return b===0?'이미 타우가 퍼진 진행기 환자는 아밀로이드를 걷어도 타우가 계속 진행해요(smoldering disease). 항타우가 답이에요.':'초기·고위험 환자는 아밀로이드가 타우 확산의 씨앗이므로 제거를 강화하는 편이 먼저예요 (단 APOE4는 부작용 감시 필수).';},
  act:function(st,i){
   if(i===0){st.rp=Math.max(0,st.rp-25);st.tauPerm*=.88;return '항타우 연구에 투자했어요. 확산 속도가 영구히 줄었어요.';}
   if(i===1){st.dose=Math.min(10,st.dose+1.5);st.regions.forEach(function(r){r.amy=Math.max(0,r.amy-10);});return st.profile==='advanced'?'아밀로이드는 줄었지만 이미 퍼진 타우에는 효과가 제한적이에요.':'아밀로이드를 걷어내 타우 확산의 씨앗을 줄였어요.';}
   st.rp+=15;st.tauPerm*=1.05;return '관찰만 한 사이 타우가 조금 더 빨라졌어요.';}},
 {id:'funding',min:35,max:105,ok:function(){return true;},
  title:'연구비 위기',text:'투자 라운드가 지연되고 있어요. 어떻게 자금을 확보할까요?',
  ch:[{l:'대형 제약사와 라이선스',d:'연구점수 +60, 이후 연구점수 수익 -8% (영구)'},{l:'정부 과제 신청',d:'연구점수 +25, 신뢰도 +3'},{l:'현 체제 유지',d:'변화 없음'}],
  best:function(st){return st.rp<25?0:(st.rp<80?1:2);},
  why:function(st,b){return b===0?'자원이 바닥이라면 수익을 나눠서라도 큰 자금이 필요해요.':b===1?'급하지는 않으니 조건 없는 정부 과제가 가성비가 좋아요.':'자원이 충분하면 수익을 내줄 이유가 없어요.';},
  act:function(st,i){if(i===0){st.rp+=60;st.rpPerm*=.92;return '라이선스 계약으로 자금은 확보했지만 수익을 나눠요.';}if(i===1){st.rp+=25;st.trust+=3;return '정부 과제를 받았어요.';}return '현 체제를 유지해요.';}},
 {id:'dsmb',min:85,max:145,ok:function(){return true;},
  title:'안전성 감시 위원회 중간 분석',text:'안전성 감시 위원회가 중간 안전성·효능 자료를 검토하고 투여량 방침을 물어요.',
  ch:[{l:'용량 20% 감량',d:'신뢰도 +4'},{l:'현행 유지',d:'변화 없음'},{l:'용량 +1 증량',d:'제거 속도와 부작용 위험이 함께 올라요'}],
  best:function(st){return (st.trust<55||rawApoe4(st))?0:(amyAvg(st)>35&&st.trust>=70?2:1);},
  why:function(st,b){return b===0?'신뢰도가 낮거나 APOE4 고위험 환자가 선별되지 않았다면 안전 마진이 우선이에요.':b===2?'신뢰도가 충분하고 아밀로이드가 아직 높다면 증량으로 목표에 닿아야 해요.':'지금 설정이 안전과 효능의 균형점이에요.';},
  act:function(st,i){if(i===0){st.dose=Math.max(1,st.dose*.8);st.trust+=4;return '용량을 줄였어요.';}if(i===1)return '용량을 유지해요.';st.dose=Math.min(10,st.dose+1);if(rawApoe4(st)){st.trust-=10;return '증량 후 APOE4 환자에게서 부작용이 늘었어요.';}return '용량을 올렸어요.';}},
 // ---- 실제 사례·뉴스에서 영감을 받은 시나리오 (수치·결과는 가상) ----
 {id:'label_warning',real:'FDA는 2023년 레카네맙 정식 승인 때 ApoE4 동형접합자의 부작용(뇌 부종·출혈) 위험을 라벨에 경고로 올렸어요.',min:30,max:120,ok:function(st){return st.ariaCount>=1;},
  title:'규제당국, 안전성 라벨 강화 요구',text:'당국이 부작용(뇌 부종·출혈) 위험, 특히 APOE4 보인자의 위험을 라벨 경고에 넣고 MRI 감시 일정을 명시하라고 요구했어요.',
  ch:[{l:'전면 수용 + MRI 일정 강화',d:'연구점수 -10, 신뢰도 +5'},{l:'일부 문구에 이의 제기',d:'받아들여지면 무사, 아니면 신뢰도 하락'}],
  best:function(st){return (rawApoe4(st)||!st.drug.flags.mri)?0:1;},
  why:function(st,b){return b===0?'고위험군을 못 가렸거나 MRI 감시 체계가 없으면 이의 제기는 근거가 약해 역풍을 맞아요.':'이미 MRI 감시와 선별 체계를 갖췄다면 불필요한 경고 문구에는 근거를 들어 이의를 제기할 수 있어요.';},
  act:function(st,i){if(i===0){st.rp=Math.max(0,st.rp-10);st.trust+=5;return '라벨을 수용해 당국과 신뢰를 쌓았어요.';}if(st.drug.flags.mri&&!rawApoe4(st)){st.trust+=2;return '근거 자료가 받아들여졌어요.';}st.trust-=9;return '근거가 부족해 이의가 기각되고 신뢰가 떨어졌어요.';}},
 {id:'retraction',real:'2022년 아밀로이드 베타 연구 부정 의혹이 불거졌고, 영향력 큰 2006년 Nature 논문은 2024년 철회됐어요. 아밀로이드 가설 전체가 틀렸다는 뜻은 아니지만 논란이 커졌어요.',min:35,max:120,ok:function(){return true;},
  title:'핵심 논문 철회 스캔들',text:'아밀로이드 연구의 유명 논문 일부가 조작 의혹으로 철회됐다는 보도가 쏟아져요. 투자자와 의료진이 아밀로이드 전략을 다시 물어요.',
  ch:[{l:'독립 재현 데이터 공개',d:'연구점수 -20, 신뢰도 +6'},{l:'타우 등 다른 표적 강조로 전환',d:'타우 확산 -5% (영구)'},{l:'공식 대응 없이 지켜보기',d:'변화 없음'}],
  best:function(st){return (st.owned.indexOf('B7')>=0||st.profile==='advanced')?1:0;},
  why:function(st,b){return b===0?'우리 약이 아밀로이드 제거에 의존한다면 독립 재현 데이터로 신뢰를 지켜야 해요.':'진행기 환자이거나 타우 전략을 병행하고 있다면, 다른 표적을 강조하는 편이 나아요.';},
  act:function(st,i){if(i===0){st.rp=Math.max(0,st.rp-20);st.trust+=6;return '재현 데이터가 신뢰를 지켰어요.';}if(i===1){st.tauPerm*=.95;st.trust+=(st.owned.indexOf('B7')>=0?3:-3);return st.owned.indexOf('B7')>=0?'다중 표적 전략이 호평을 받았어요.':'항타우 근거가 부족해 설득력이 약했어요.';}st.trust-=4;return '침묵이 길어지며 불안이 커졌어요.';}},
 {id:'strike',real:'2024년 한국에서는 전공의 집단 사직으로 대형병원 진료·임상시험 운영이 흔들렸어요.',min:30,max:120,ok:function(){return true;},
  title:'의사 파업으로 임상 현장 마비',text:'의료 파업으로 주요 병원의 영상 촬영·환자 방문이 줄었어요. 환자 모집과 모니터링에 차질이 생겼어요.',
  ch:[{l:'원격 모니터링 + 지방 센터 확대',d:'연구점수 -15, 피해 최소화'},{l:'모집 중단 후 사태 종료 대기',d:'연구점수 수익 -5% (영구)'},{l:'해외 센터로 일부 이관',d:'연구점수 -30, 신뢰도 +3'}],
  best:function(st){return st.rp<40?1:(st.drug.flags.mri?0:2);},
  why:function(st,b){return b===1?'자원이 부족하면 비싼 대응보다 일단 멈추고 비용을 아끼는 것이 나아요.':b===0?'이미 MRI 모니터링 체계가 있다면 원격·지방 센터로 쉽게 이어 갈 수 있어요.':'MRI 체계가 없는데 자원이 있다면 해외 센터로 분산하는 편이 안전해요.';},
  act:function(st,i){if(i===0){st.rp=Math.max(0,st.rp-15);return '원격 모니터링으로 피해를 줄였어요.';}if(i===1){st.rpPerm*=.95;return '모집을 멈춰 비용은 아꼈지만 속도가 느려졌어요.';}st.rp=Math.max(0,st.rp-30);st.trust+=3;return '해외 센터로 분산해 안정시켰어요.';}},
 {id:'rival_drug',real:'레카네맙에 이어 도나네맙이 허가되고 피하주사 제형 등이 이어지며 항체 치료제 경쟁이 가열됐어요.',min:40,max:120,ok:function(){return true;},
  title:'경쟁 항체 허가 확대',text:'경쟁사 약물이 새 제형·적응증으로 허가를 넓혔어요. 병원들이 비교 자료를 요구해요.',
  ch:[{l:'가격 인하로 맞대응',d:'연구점수 수익 -5% (영구), 경쟁사 -6'},{l:'안전성 차별화 홍보',d:'신뢰도 +4'},{l:'대응 없이 연구에 집중',d:'변화 없음'}],
  best:function(st){return st.trust<70?1:(st.rival>55?0:2);},
  why:function(st,b){return b===1?'신뢰도가 낮다면 가격보다 안전성 근거로 차별화해야 해요.':b===0?'경쟁사가 앞서 가고 있다면 가격으로 시간을 벌어야 해요.':'지금 우위가 있다면 불필요한 출혈 대신 연구에 집중하세요.';},
  act:function(st,i){if(i===0){st.rpPerm*=.95;st.rival=Math.max(0,st.rival-6);return '가격 인하로 경쟁사를 늦췄어요.';}if(i===1){st.trust+=4;return '안전성 근거가 호평을 받았어요.';}return '연구에 집중해요.';}},
 {id:'congress',min:10,max:150,ok:function(st){return !!(st.lastTrial&&st.lastTrial.pass);},
  title:'학회 초청: 임상 결과 발표',text:'지난 임상 시험 통과 소식에 국제 학회가 발표를 요청했어요. 어디까지 공개할지 정해야 해요.',
  ch:[{l:'데이터 전면 공개',d:'신뢰도 +6, 경쟁사 진행 +4'},{l:'핵심만 발표',d:'신뢰도 +2, 연구점수 +10'},{l:'발표 사양',d:'변화 없음'}],
  best:function(st){return st.trust<70?0:1;},
  why:function(st,b){return b===0?'신뢰도가 낮을 땐 경쟁사에 정보를 주더라도 투명성으로 신뢰를 쌓는 편이 나아요.':'신뢰도에 여유가 있으니 핵심만 알리고 연구 자원을 챙기는 편이 효율적이에요.';},
  act:function(st,i){if(i===0){st.trust+=6;st.rival=Math.min(99,st.rival+4);return '전면 공개로 신뢰를 얻었지만 경쟁사도 힌트를 얻었어요.';}if(i===1){st.trust+=2;st.rp+=10;return '핵심 결과만 발표했어요.';}return '발표를 미뤘어요.';}},
 {id:'trial_press',min:20,max:150,ok:function(st){return (st.failStreak||0)>=2&&!!(st.lastTrial&&!st.lastTrial.pass);},
  title:'언론: 임상 연속 실패',text:'임상 시험이 연달아 통과하지 못했다는 기사가 나왔어요. 투자자와 환자들이 불안해해요.',
  ch:[{l:'재설계 계획 공개',d:'연구점수 -10, 신뢰도 +5'},{l:'공식 대응 없음',d:'신뢰도 -5'}],
  best:function(st){return st.rp>=10?0:1;},
  why:function(st,b){return b===0?'연구점수 여유가 있다면 다음 설계 계획을 보여 주는 편이 신뢰 하락을 막아요.':'연구점수가 바닥이라면 지금은 버티고 다음 시험에 집중해야 해요.';},
  act:function(st,i){if(i===0){st.rp=Math.max(0,st.rp-10);st.trust+=5;return '다음 설계 계획을 공개해 불안을 달랬어요.';}st.trust-=5;return '침묵이 불신을 키웠어요.';}},
 {id:'cms_registry',real:'미국 메디케어는 항아밀로이드 항체를 환자 등록(레지스트리) 조건으로 급여했어요.',min:45,max:125,ok:function(){return true;},
  title:'보험 급여 조건: 환자 등록 의무',text:'보험당국이 급여 조건으로 모든 투약 환자를 장기 등록(레지스트리)하라고 요구했어요. 행정 부담이 커요.',
  ch:[{l:'조건 수용',d:'연구점수 -15, 신뢰도 +6'},{l:'조건 완화 협상',d:'연구점수 -5, 신뢰도 +3'},{l:'거부',d:'신뢰도 -6'}],
  best:function(st){return st.trust<75?0:1;},
  why:function(st,b){return b===0?'신뢰도가 낮다면 비용이 들어도 조건을 받아들여 안전망을 보여 주는 편이 나아요.':'신뢰도에 여유가 있으니 비용을 줄이는 협상이 효율적이에요.';},
  act:function(st,i){if(i===0){st.rp=Math.max(0,st.rp-15);st.trust+=6;return '등록 체계를 갖춰 신뢰를 얻었어요.';}if(i===1){st.rp=Math.max(0,st.rp-5);st.trust+=3;return '부담을 줄이는 선에서 합의했어요.';}st.trust-=6;return '거부로 급여 협상이 틀어졌어요.';}},
 {id:'blood_test',real:'2025년 5월 미국에서 알츠하이머 진단을 돕는 혈액 검사(p-tau217)가 처음 허가됐어요. 증상이 있는 55세 이상이 대상이고, 다른 검사와 함께 판단해야 해서 PET 검사를 줄일 수 있어요.',min:30,max:110,ok:function(){return true;},
  title:'혈액검사 허가로 진단 확대',text:'혈액 p-tau217 검사가 허가됐어요. 증상이 있는 환자의 진단을 훨씬 싸게 도울 수 있게 됐어요.',
  ch:[{l:'혈액 검사 즉시 도입',d:'연구점수 +15 (「혈액으로 조기 진단」을 개발했다면 +30, 신뢰도 +3)'},{l:'PET 중심 진단 유지',d:'신뢰도 +2, 연구점수 -5'}],
  best:function(st){return st.owned.indexOf('C3')>=0?0:1;},
  why:function(st,b){return b===0?'이미 혈액으로 조기 진단하는 체계(「혈액으로 조기 진단」)가 있어 새 검사를 바로 활용할 수 있어요.':'바이오마커 체계가 없으면 검증 없이 도입하기보다 PET으로 확인하는 것이 안전해요.';},
  act:function(st,i){if(i===0){if(st.owned.indexOf('C3')>=0){st.rp+=30;st.trust+=3;return '혈액 검사로 환자 모집이 빨라졌어요.';}st.rp+=15;st.trust-=4;return '검증 체계가 없어 오분류가 생겼어요.';}st.rp=Math.max(0,st.rp-5);st.trust+=2;return 'PET으로 확인해 정확도를 지켰어요.';}},
 {id:'cold_chain',real:'항체 의약품은 냉장 유통이 필수라 물류 장애가 곧 공급 차질로 이어져요.',min:30,max:120,ok:function(st){return st.drug.type==='ab';},
  title:'냉장 유통망 장애',text:'폭염과 물류 차질로 항체 약물의 냉장 유통망에 문제가 생겼어요. 일부 병원에서 보관 온도가 벗어났어요.',
  ch:[{l:'비상 재고로 교체 공급',d:'연구점수 -20, 신뢰도 유지'},{l:'해당 물량 폐기 후 재공급 대기',d:'신뢰도 -3'}],
  best:function(st){return st.rp>=30?0:1;},
  why:function(st,b){return b===0?'자원에 여유가 있으니 즉시 교체해 환자 공백을 막는 편이 나아요.':'자원이 부족하면 무리한 교체보다 폐기 후 재공급을 기다려 비용을 지키세요.';},
  act:function(st,i){if(i===0){st.rp=Math.max(0,st.rp-20);return '비상 재고를 풀어 공급 공백을 막았어요.';}st.trust-=3;return '재공급까지 일부 환자의 투약이 밀렸어요.';}},
 {id:'aria_death',real:'레카네맙·도나네맙 투약 환자의 사망 사례가 언론에 보도되며 안전성 논쟁이 일었어요.',min:50,max:130,ok:function(st){return st.ariaCount>=3;},
  title:'부작용 관련 사망 사례 보도',text:'뇌출혈로 사망한 환자가 부작용(뇌 부종·출혈)과 연관됐을 수 있다는 보도가 나왔어요. 의료진과 가족이 설명을 요구해요.',
  ch:[{l:'독립 안전성 위원회 소집 + 투약 감량',d:'용량 30% 감량, 신뢰도 +6'},{l:'개별 사례 조사 결과를 기다림',d:'신뢰도 -5 (고위험군이면 -15)'},{l:'공식 해명 발표',d:'신뢰도 +2, MRI가 있으면 +5'}],
  best:function(st){return (rawApoe4(st)||!st.drug.flags.mri)?0:2;},
  why:function(st,b){return b===0?'고위험군을 못 가렸거나 모니터링이 부족하면 해명보다 먼저 안전 조치를 보여 줘야 해요.':'MRI 감시와 선별 체계로 데이터를 보여 줄 수 있다면 투명한 해명이 가장 효과적이에요.';},
  act:function(st,i){if(i===0){st.dose=Math.max(1,st.dose*.7);st.trust+=6;return '독립 위원회와 감량으로 불안을 가라앉혔어요.';}if(i===1){st.trust-=rawApoe4(st)?15:5;return '기다리는 사이 여론이 악화됐어요.';}st.trust+=st.drug.flags.mri?5:2;return st.drug.flags.mri?'MRI 데이터를 근거로 설득력 있게 해명했어요.':'근거가 부족해 해명 효과가 작았어요.';}}
];


function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function applyMods(s,m,f){ // 덧셈, 곱셈, 플래그 순서 고정
  for(var k in (m.add||{})) s[k]=(s[k]||0)+m.add[k];
  for(var k2 in (m.mul||{})) s[k2]=(s[k2]===undefined?1:s[k2])*m.mul[k2];
}
var LAB={
 ethanol:{ko:'에탄올',f:'C2H6O',atoms:{C:2,H:6,O:1},use:'용매로 쓰면 작은 분자 약은 합성이 30% 빨라지고, 항체(단백질)는 변성돼 40% 느려져요. 하이드록시기(-OH) 작용기로 붙이면 표적에 더 세게 붙어요.'},
 acetic:{ko:'아세트산',f:'C2H4O2',atoms:{C:2,H:4,O:2},use:'촉매 합성(재료 1개 소모)에 필요해요. 실제 촉매는 반응 뒤에도 그대로 남지만, 이 게임에서는 한 번 쓰면 없어져요. 카복실기(-COOH)로 붙이면 붙는 힘이 늘지만 부작용이 조금 늘어요.'},
 ammonia:{ko:'암모니아',f:'NH3',atoms:{N:1,H:3},use:'아미노기(-NH2) 작용기로 붙이면 표적에 아주 세게 붙지만 뇌 장벽 통과가 나빠져요.'},
 amide:{ko:'아세트아마이드',f:'C2H5NO',atoms:{C:2,H:5,N:1,O:1},use:'아마이드기(-CONH2)로 붙이면 잘 끊어지지 않아서 약이 몸속에서 더 오래 버텨요.'}
};
var GROUPS={
 ethanol:{ko:'하이드록시기 (-OH)',mods:{add:{HBD:1},mul:{Kd:.9}}},
 acetic:{ko:'카복실기 (-COOH)',mods:{add:{TPSA:10},mul:{Kd:.88,aria:1.1}}},
 ammonia:{ko:'아미노기 (-NH2)',mods:{add:{HBD:1,TPSA:6},mul:{Kd:.8}}},
 amide:{ko:'아마이드기 (-CONH2)',mods:{add:{TPSA:6},mul:{retention:1.15}}}
};
K.GRADE={WIN_COG:50,WIN_AMY:20,S_COG:75,S_TRUST:70,A_COG:60};K.MAX_GROUPS=3;K.DISC_RP=6;K.DISC_RP_MISS=2;
K.ORDER_BASE=6; K.ORDER_ATOMS=3;
function orderCost(st){return Math.round(K.ORDER_BASE*(1+.5*st.orders));}
function labOrder(st,a){var c=orderCost(st);if(!{C:1,H:1,O:1,N:1}[a])return '없는 원소';if(st.rp<c)return '연구점수 부족 (시약 주문 '+c+')';st.rp-=c;st.orders++;st.atoms[a]=Math.min(K.ATOM_CAP,st.atoms[a]+K.ORDER_ATOMS);say(st,'시약 주문: '+{C:'탄소',H:'수소',O:'산소',N:'질소'}[a]+' +'+K.ORDER_ATOMS+' (연구점수 -'+c+')');return true;}
function labCraft(st,id,correct){var r=LAB[id];if(!r)return '없는 레시피';for(var a in r.atoms)if(st.atoms[a]<r.atoms[a])return '재료 부족';
 for(var b in r.atoms)st.atoms[b]-=r.atoms[b];st.lab[id]++;st.disc=st.disc||{};if(!st.disc[id]){var bn=correct===false?K.DISC_RP_MISS:K.DISC_RP;st.disc[id]=1;st.rp+=bn;say(st,r.ko+' 첫 합성, 도감에 등록했어요. 연구점수 +'+bn);}else say(st,r.ko+' 합성 완료');return true;}
function labAttach(st,id){var g=GROUPS[id];if(!g||st.lab[id]<1)return '재고 없음';if(st.groups.length>=K.MAX_GROUPS)return '작용기는 '+K.MAX_GROUPS+'개까지';
 if(st.groups.indexOf(id)>=0)return '이미 붙였어요';st.lab[id]--;st.groups.push(id);st.drug=computeDrug(st.company,st.owned,st.combos,st.groups);say(st,'약에 '+g.ko.replace(' (','(')+'를 붙였어요');return true;}
function computeDrug(company, owned, combos, groups){
  var co=COMPANIES[company]; var s=Object.assign({},co.base==='sm'?BASE_SM:BASE_AB); s.flags={};
  var list=owned.map(function(i){return NODE[i];});
  var cm=combos.map(function(i){return COMBOS.filter(function(c){return c.id===i;})[0];});
  if(combos.indexOf('X3')>=0) Object.assign(s,X3_SM);
  var gl=(groups||[]).map(function(i){var g=GROUPS[i];return {mods:(s.type==='ab')?{add:{},mul:Object.assign({},g.mods.mul,{aria:(g.mods.mul.aria||1)*1.1})}:g.mods};});
  var hasG=function(x){return groups&&groups.indexOf(x)>=0;};
  if(hasG('ethanol')&&hasG('acetic'))gl.push({mods:{add:{},mul:{Kd:.9}}});
  if(hasG('ammonia')&&hasG('acetic'))gl.push({mods:{add:{},mul:{retention:1.1}}});
  var src=[{mods:co.mods}].concat(list).concat(cm).concat(gl);
  src.forEach(function(x){for(var k in (x.mods.add||{})) s[k]=(s[k]||0)+x.mods.add[k];});
  src.forEach(function(x){for(var k in (x.mods.mul||{})) s[k]=(s[k]===undefined?1:s[k])*x.mods.mul[k];});
  list.concat(cm).forEach(function(x){var f=x.mods&&x.mods.flag||x.flag||{};for(var k in f) s.flags[k]=f[k];});
  s.polarity = s.type==='ab' ? K.ANTIBODY_POLARITY : .45*s.HBD+.012*s.TPSA-.35*s.logP;
  s.size = Math.log10(s.MW)-2.6;
  s.bbbScore = 6.0-2.0*s.polarity-2.6*s.size+s.bbb;
  s.uptake = 90/(1+Math.exp(-s.bbbScore));
  return s;
}
function braakNow(st){var b=0;st.regions.forEach(function(r){if(r.tau>K.TAU_THRESHOLD&&r.braak>b)b=r.braak;});return b;}
function theta(d,dose){var brain=dose*(1-d.plasmaBind)*d.uptake/100*d.retention;return brain/(brain+d.Kd);}
function derive(st){
  var d=st.drug, bk=Math.max(0,braakNow(st)-(d.braakShift||0));
  var th=theta(d,st.dose);
  var clearMul=d.clear*((d.flags.titration&&st.week<26)?.8:1);
  var P=PROFILES[st.profile],D=DIFF[st.diff],buff=st.week<st.ariaBuff.until?st.ariaBuff.mul:1;
  var clear=K.CLEAR_K*th*clearMul*P.clear*(1-K.TAU_PENALTY*bk/6);
  var aria=K.ARIA_BASE*Math.pow(st.dose/K.C_REF,K.ARIA_EXP)*d.aria*(d.flags.apoe?1:P.risk)*D.aria*st.ariaPerm*buff;
  return {theta:th,clear:clear,aria:aria,rpRate:K.RP_BASE*d.rp*st.rpPerm*(st.rivalWon?.85:1),tauSpread:K.SPREAD_RATE*d.tau*D.spread*P.spread*st.tauPerm};
}
function nodeCost(st,id){
  var n=NODE[id],c=Object.assign({},n.cost),co=COMPANIES[st.company],f=1;
  if(co.discount&&((co.discount.tree&&co.discount.tree===n.tree)||co.discount.id===id)) f=co.discount.f;
  var same=st.owned.filter(function(o){return NODE[o].tree===n.tree;}).length;c={rp:Math.round(c.rp*f*(1+.05*same)*(st.costMul||1))}; return c; // CHON은 합성 실험실 전용
}
function newState(company,seed,diff,profile,scn){
  var rand=rng(seed||1); diff=DIFF[diff]?diff:'normal';
  if(!PROFILES[profile]) profile=['early','apoe4','advanced'][Math.floor(rand()*3)];
  var P=PROFILES[profile];
  var st={week:0,paused:true,speed:1,rp:0,atoms:{C:6,H:10,O:4,N:2},atomAcc:0,orders:0,lab:{ethanol:0,acetic:0,ammonia:0,amide:0},groups:[],owned:[],combos:[],pipeline:[null,null,null],
    dose:5,regions:REGIONS.map(function(r){return {id:r.id,ko:r.ko,braak:r.braak,w:r.w,to:r.to,xy:r.xy,tau:P.tau[r.id]!==undefined?P.tau[r.id]:r.tau,amy:P.amy};}),
    cognition:100,trust:100,company:company,pendingAria:[],news:[],bubbles:[],bubbleT:8,nextId:1,
    earlyUsed:false,over:null,rand:rand,drug:computeDrug(company,[],[]),
    profile:profile,diff:diff,event:null,fired:{},eventT:10+rand()*8,log:[],ariaCount:0,
    ariaPerm:1,tauPerm:1,rpPerm:1,ariaBuff:{mul:1,until:0},failStreak:0,rival:0,rivalRate:100/DIFF[diff].rival*(.9+.2*rand()),rivalWon:false,scn:SCN[scn]?scn:'std',ph:0};
  var S=SCN[st.scn];st.rpPerm*=S.rp;st.ariaPerm*=S.aria;st.rivalRate*=S.rival;st.costMul=S.cost;st.ph=phaseOf(st);st.lastScore=trialEval(st).score;
  return st;
}
function trialReport(st){var d=st.drug,dv=derive(st);
  if(dv.aria>.03)return {key:'ar',ko:'부작용 위험이 높아요',tip:'투여량을 낮추거나 「천천히 늘려 투여」로 부작용 위험을 줄이세요.'};
  var s=[['up',Math.log10(d.uptake*10+1)/3,'뇌 장벽 통과율이 낮아요','침투 계열을 개발하거나 작용기를 바꿔 보세요.'],['th',dv.theta,'표적에 붙는 힘이 약해요','표적 계열을 개발하거나 하이드록시기·아미노기 작용기를 붙여 보세요.'],['cl',dv.clear/.1,'찌꺼기 제거가 느려요','투여량을 올리거나, 약이 뇌에 오래 머물게 해 보세요(「퍼내는 펌프 피하기」).']].sort(function(a,b){return a[1]-b[1];});
  if(s[0][1]>=.6)return {key:'ok',ko:'약 성능이 균형 잡혔어요',tip:'약은 충분히 좋아요. 투여량을 조절하며 사건에 대비하세요.'};
  return {key:s[0][0],ko:s[0][2],tip:s[0][3]};}
K.TRIAL_RP=10;K.TRIAL_CD=28;K.TRIAL_NEED=.25;K.TRIAL_OK=.6;K.TRIAL_REWARD=2;K.TRIAL_RIVAL=1.02;K.TRIAL_CONSOL=4;
function trialEval(st){var d=st.drug,dv=derive(st),sc=Math.min(Math.log10(d.uptake*10+1)/3,dv.theta,dv.clear/.1);if(dv.aria>.03)sc*=.5;return {rep:trialReport(st),score:sc};}
// 예상과 실제 판정이 어긋나지 않도록 시험 판정은 이 함수 하나만 쓴다. 점수가 좋아도 지난 시험보다 나아진 게 없으면(gain<=0) 통과로 치지 않는다
function trialForecast(st){var ev=trialEval(st),base=st.lastScore||0,gain=(ev.score-base)/Math.max(.001,base);
  return {pass:(ev.score>=K.TRIAL_OK&&gain>0)||gain>=K.TRIAL_NEED,gain:gain,need:K.TRIAL_NEED,first:!st.trials,score:ev.score,rep:ev.rep};}
function trialCost(st){return Math.round(K.TRIAL_RP*(1+.5*(st.trials||0)));}
function trialBlock(st){
  if(!st.owned.length&&!st.groups.length)return '먼저 약을 개발하거나 작용기를 붙여 주세요. 지금 약으로는 시험해도 달라질 게 없어요';
  if(st.week<(st.trialNext||0))return '다음 시험까지 '+Math.ceil(st.trialNext-st.week)+'주 남았어요';
  var c=trialCost(st);if(st.rp<c)return '연구점수가 모자라요 (시험 '+c+')';
  return null;}
function runTrial(st){
  var blk=trialBlock(st);if(blk)return {ok:false,msg:blk};
  var c=trialCost(st),fc=trialForecast(st);
  st.rp-=c;st.trials=(st.trials||0)+1;st.trialNext=st.week+K.TRIAL_CD;
  var ev={score:fc.score,rep:fc.rep},gain=fc.gain,pass=fc.pass;
  var rep={pass:pass,num:st.trials,cost:c,score:ev.score,gain:gain,first:fc.first,need:fc.need,key:ev.rep.key,ko:ev.rep.ko,tip:ev.rep.tip,reward:0};
  if(pass){st.trust=Math.min(100,st.trust+8);rep.reward=c*K.TRIAL_REWARD;st.rp+=rep.reward;st.trialPassed=(st.trialPassed||0)+1;st.rivalRate*=K.TRIAL_RIVAL;st.failStreak=0;if(st.trialFails)st.redesign=1;}else{st.rp+=K.TRIAL_CONSOL;st.trialFails=(st.trialFails||0)+1;st.failStreak=(st.failStreak||0)+1;}
  st.lastScore=Math.max(st.lastScore||0,ev.score);st.lastTrial=rep;
  say(st,'임상 시험 '+rep.num+'차 '+(pass?'통과. 신뢰도 +8, 연구점수 +'+rep.reward+'. 결과가 알려져 경쟁사 투자가 늘었어요':'미통과. '+rep.ko));
  return {ok:true,rep:rep};}
function say(st,t){st.news.unshift(t);if(st.news.length>30)st.news.pop();}
// 같은 선택의 정답은 상황(ΔH, 약물 종류, 장비 포화)에 따라 바뀐다
function isProtein(st,n){return st.drug.type==='ab'&&n.tree==='B';}
function condMult(st,n,cond){
  var prot=isProtein(st,n),m;
  if(cond==='catalyst') m=prot?1.3:1.5;
  else if(prot) m=cond==='cool'?1.4:.5;
  else if(n.dH===0) m=1;
  else m=((n.dH<0)===(cond==='cool'))?1.4:.7;
  if(cond!=='catalyst'&&st.pipeline.filter(function(p){return p&&p.cond===cond;}).length>=2) m*=.75;
  return m;
}
function bestCond(st,n,hasN){var b=null,bm=-1;['cool','heat','catalyst'].forEach(function(k){if(k==='catalyst'&&!hasN)return;var m=condMult(st,n,k);if(m>bm+1e-9){bm=m;b=k;}});return {cond:b,mult:bm};}
function worstCond(st,n){var w=null,wm=9;['cool','heat'].forEach(function(k){var m=condMult(st,n,k);if(m<wm){wm=m;w=k;}});return w;}
function whyWrong(st,n,cond){
  if(cond==='catalyst') return '촉매는 활성화 에너지를 낮춰 속도만 올릴 뿐 평형 위치는 바꾸지 못해요 (아세트산 1개 소모).';
  if(isProtein(st,n)&&cond==='heat') return '항체 같은 단백질은 가열하면 변성되어 활성을 잃어요. 발열인지 흡열인지와 상관없이 저온이 원칙이에요.';
  var busy=st.pipeline.filter(function(p){return p&&p.cond===cond;}).length>=2;
  if(busy) return (cond==='cool'?'냉각기':'가열기')+' 2대가 이미 가동 중이라 용량이 포화됐어요. 다른 조건이나 촉매가 나아요.';
  return n.dH<0?'발열 반응은 가열하면 평형이 반응물 쪽으로 이동해 수율이 떨어져요 (르샤틀리에).':'흡열 반응은 냉각하면 평형이 반응물 쪽으로 이동해 수율이 떨어져요 (르샤틀리에).';
}
function canBuy(st,id){
  var n=NODE[id],co=COMPANIES[st.company],why=[];
  if(st.owned.indexOf(id)>=0) return {ok:false,why:['보유 중']};
  n.req.forEach(function(r){if(!(co.exempt&&co.exempt[id]===r)&&st.owned.indexOf(r)<0)why.push('선행: '+r);});
  if(n.reqAny.length&&!n.reqAny.some(function(r){return st.owned.indexOf(r)>=0;}))why.push('선행(택1): '+n.reqAny.join(' 또는 '));
  n.excl.forEach(function(e){if(st.owned.indexOf(e)>=0)why.push('배타: '+e);});
  st.pipeline.forEach(function(p){if(p&&p.nodeId===id)why.push('합성 중');});
  return {ok:why.length===0,why:why};
}
var SOLV_WHY='에탄올 용매는 항체(단백질)를 변성시켜 합성이 느려져요.';
function buy(st,id,cond,solv){ // 성공 시 true, 실패 시 사유 문자열
  var cb=canBuy(st,id); if(!cb.ok) return cb.why.join(', ');
  var n=NODE[id],c=nodeCost(st,id),inst=n.dH===0;
  var useCat=(!inst&&cond==='catalyst'),useSol=(!inst&&!!solv);
  if(!inst){ if(st.pipeline.indexOf(null)<0) return '파이프라인이 가득 찼어요'; }
  if(st.rp<c.rp) return '연구점수 부족';
  if(useCat&&st.lab.acetic<1) return '촉매에는 아세트산이 필요해요 (실험실에서 합성)';
  if(useSol&&st.lab.ethanol<1) return '용매에는 에탄올이 필요해요 (실험실에서 합성)';
  st.rp-=c.rp; if(useCat)st.lab.acetic--; if(useSol)st.lab.ethanol--;
  var gr=st.gates&&st.gates[id]; if(gr&&gr.res==='pass'&&!gr.paid){gr.paid=1;gr.rp=Math.floor(c.rp/2);st.rp+=gr.rp;say(st,'시스템이 가동돼서 연구점수 +'+gr.rp+' 돌려받았어요');} // 시스템 관문 보상: 비용의 절반(내림), 개발 시작 때 한 번
  if(inst){complete(st,id);return true;}
  var solvAb=useSol&&st.drug.type==='ab',mult=condMult(st,n,cond)*(useSol?(solvAb?.6:1.3):1),good=condMult(st,n,cond)>=bestCond(st,n,false).mult-1e-9; // 촉매는 항상 허용(빠름), 온도 선택만 정오 판정
  st.pipeline[st.pipeline.indexOf(null)]={nodeId:id,cond:cond,progress:0,total:c.rp*K.SYNTH_SEC_PER_RP/mult,mult:mult,paid:{rp:c.rp,atoms:{}}};
  if(good&&n.dH!==0){var bonus=Math.round(c.rp*.2);st.rp+=bonus;say(st,solvAb?'온도 선택은 알맞아 연구점수 +'+bonus:'알맞은 조건, 수율이 좋아 연구점수 +'+bonus);}
  if(solvAb)say(st,SOLV_WHY);
  if(n.dH!==0) st.log.push({week:st.week,kind:'chem',title:id+' '+n.name,pick:({cool:'냉각',heat:'가열',catalyst:'촉매'})[cond],good:good,why:good?(solvAb?SOLV_WHY:''):whyWrong(st,n,cond)});
  if(!good) say(st,'수율 저하 · '+id+': '+whyWrong(st,n,cond));
  return true;
}
function cancel(st,slot){
  var p=st.pipeline[slot]; if(!p) return;
  st.rp+=p.paid.rp*.5; for(var a in p.paid.atoms) if(a!=='rp') st.atoms[a]=Math.min(K.ATOM_CAP,st.atoms[a]+Math.floor(p.paid.atoms[a]*.5));
  st.pipeline[slot]=null; say(st,'합성 취소, 투입 자원의 50% 회수');
}
function complete(st,id){
  st.owned.push(id); var n=NODE[id];
  if(id==='C6') st.rival=Math.max(0,st.rival-8);
  if(id==='C3'){var b=braakNow(st);st.regions.forEach(function(r){if(r.braak===b&&r.tau>K.TAU_THRESHOLD)r.tau*=.6;});}
  COMBOS.forEach(function(c){if(st.combos.indexOf(c.id)<0&&c.req.every(function(r){return st.owned.indexOf(r)>=0;})){st.combos.push(c.id);st.lastCombo=c;say(st,'조합 해금 '+c.name);}});
  st.drug=computeDrug(st.company,st.owned,st.combos,st.groups);
  say(st,id+' 개발 완료');
}
function useEarly(st){
  if(st.combos.indexOf('X4')<0||st.earlyUsed) return false;
  var b=braakNow(st); st.regions.forEach(function(r){if(r.braak===b)r.tau=Math.min(r.tau,K.TAU_THRESHOLD*.8);});
  st.earlyUsed=true; say(st,'조기 개입: Braak '+b+'단계 진행을 되돌렸어요'); return true;
}
K.RIVAL_BUB=3;K.RIVAL_BUB_P=.3;K.RIVAL_BUB_TTL=6;
function collectBubble(st,id){var i=st.bubbles.findIndex(function(b){return b.id===id;});if(i<0)return;var b=st.bubbles.splice(i,1)[0];if(b.rv){st.rival=Math.max(0,st.rival-K.RIVAL_BUB);say(st,'경쟁사 임상 지연 정보를 잡았어요. 경쟁사 진행 -'+K.RIVAL_BUB+'%');}else st.rp+=K.BUBBLE_RP;}
function ariaHit(st){
  var d=st.drug,f=d.flags,dmgK=d.trustDmg*(f.autoReduce?.5:1); st.ariaCount++;
  if(st.rand()<.7){
    if(f.mri){st.trust-=15*dmgK;say(st,'뇌 부종(부작용)을 MRI로 일찍 찾았어요. 용량을 조정해야 해요');}
    else{st.pendingAria.push({due:st.week+13,dmg:15*dmgK});say(st,'환자 일부에서 이상 소견 의심… (MRI 없음, 원인 불명)');}
  }else{st.trust-=8*dmgK;say(st,'뇌 미세출혈(부작용) 보고');}
  if(f.autoReduce) st.dose=Math.max(1,st.dose*.8);
}
function resolveEvent(st,i){
  var ev=EVENTS.filter(function(e){return e.id===st.event.id;})[0],b=st.event.best,why=ev.why(st,b);
  var t=ev.act(st,i);st.trust=Math.min(100,st.trust);
  st.log.push({week:st.week,kind:'event',title:ev.title,pick:ev.ch[i].l,best:ev.ch[b].l,good:i===b,why:i===b?'':why});
  if(i===b){st.rp+=10;t+=' (적절한 판단, 연구점수 +10)';}
  say(st,ev.title+', '+t); st.event=null;
}
function step(st,dt){
  if(st.over||st.event) return;
  st.week+=dt; var dv=derive(st),d=st.drug;
  st.rp+=dv.rpRate*dt;
  st.atomAcc+=K.ATOM_RATE*dt;
  while(st.atomAcc>=1){st.atomAcc-=1;var r=st.rand(),acc=0,pick='N';for(var a in K.ATOM_W){acc+=K.ATOM_W[a];if(r<acc){pick=a;break;}}if(st.atoms[pick]<K.ATOM_CAP)st.atoms[pick]++;}
  st.bubbles=st.bubbles.filter(function(b){b.ttl-=dt;return b.ttl>0;});
  st.bubbleT-=dt; if(st.bubbleT<=0){var rvB=st.rival>=20&&!st.rivalWon&&st.rand()<K.RIVAL_BUB_P; // 연구점수 거품은 K.BUBBLES가 켜져 있을 때만, 경쟁사 거품은 항상
    if(rvB||K.BUBBLES){var rg=st.regions[Math.floor(st.rand()*8)];st.bubbles.push({id:st.nextId++,x:rg.xy[0]+(st.rand()-.5)*50,y:rg.xy[1]+(st.rand()-.5)*40,ttl:rvB?K.RIVAL_BUB_TTL:K.BUBBLE_TTL,rv:rvB});if(rvB)say(st,'경쟁사 소식이 떴어요. 뇌 지도의 파란 거품을 누르면 경쟁사 진행이 '+K.RIVAL_BUB+'% 줄어요');}
    st.bubbleT=K.BUBBLE_EVERY[0]+st.rand()*(K.BUBBLE_EVERY[1]-K.BUBBLE_EVERY[0]);}
  for(var i=0;i<3;i++){var p=st.pipeline[i];if(p){p.progress+=dt/p.total;if(p.progress>=1){st.pipeline[i]=null;complete(st,p.nodeId);d=st.drug;}}}
  var dt0=st.regions.map(function(){return 0;});
  // 아밀로이드가 먼저 깔린 영역일수록 타우가 잘 번진다 (아밀로이드가 먼저, 타우가 나중)
  st.regions.forEach(function(ri){if(ri.tau>K.TAU_THRESHOLD)ri.to.forEach(function(t){var j=st.regions.findIndex(function(x){return x.id===t;});dt0[j]+=dv.tauSpread*ri.tau*(.35+.65*st.regions[j].amy/100);});});
  st.rival=Math.min(100,st.rival+st.rivalRate*dt);
  st.rn=st.rn||{};[25,50,75,95].forEach(function(t){if(st.rival>=t&&!st.rn[t]){st.rn[t]=1;say(st,'경쟁사 약물 임상 '+t+'% 진행'+(t>=95?', 곧 허가를 신청해요':''));}});
  if(st.rival>=100&&!st.rivalWon){st.rivalWon=true;say(st,'경쟁사 약물이 먼저 승인됐어요. 최고 등급은 B예요. 연구점수가 15% 덜 들어와요.');}
  st.rg=st.rg||{};st.regions.forEach(function(r){[[50,'기능이 절반으로 떨어졌어요'],[95,'기능을 잃었어요']].forEach(function(t){var k=r.id+t[0];if(r.tau>=t[0]&&!st.rg[k]){st.rg[k]=1;say(st,r.ko+' '+t[1]+' (타우 '+t[0]+')');}});});
  var ph=phaseOf(st);if(ph>st.ph){st.ph=ph;say(st,['','타우가 퍼지기 시작했어요. 20을 넘은 영역이 생겼어요.','타우가 여러 영역으로 퍼졌어요. 항타우 약을 서두르세요.','위기예요. 타우가 5곳 이상으로 퍼졌어요.'][ph]);}
  st.waves=st.waves||[];if(st.waves.length<WAVE_WEEKS.length&&st.week>=WAVE_WEEKS[st.waves.length]){var wv=WAVES[Math.floor(st.rand()*WAVES.length)];st.waves.push(wv.id);wv.fx(st);say(st,wv.ko+'. '+wv.d+'.');}
  st.eventT-=dt;
  if(st.eventT<=0){var el=EVENTS.filter(function(e){return !st.fired[e.id]&&st.week>=e.min&&st.week<=e.max&&e.ok(st);});
    if(el.length){var e=el[Math.floor(st.rand()*el.length)];st.fired[e.id]=1;st.event={id:e.id,best:e.best(st)};st.eventT=K.EVENT_GAP[0]+st.rand()*(K.EVENT_GAP[1]-K.EVENT_GAP[0]);}else st.eventT=4;}
  st.regions.forEach(function(rj,j){rj.tau=Math.min(100,rj.tau+dt0[j]*(1-rj.tau/100)*dt);
    rj.amy=Math.max(0,Math.min(100,rj.amy+(K.AMY_GROWTH*100*(1-rj.amy/100)-dv.clear*rj.amy)*dt));});
  var sum=0;st.regions.forEach(function(r){sum+=r.w*r.tau;}); st.cognition-=K.COG_K*sum*dt;
  var pm=1-Math.pow(1-Math.min(.999,dv.aria),K.COHORT); // 월간, 환자군 K.COHORT명
  if(st.rand()<pm/4.33*dt) ariaHit(st);
  st.pendingAria=st.pendingAria.filter(function(a){if(st.week>=a.due){st.trust-=a.dmg;say(st,'늦게 나타난 뇌 부종(부작용) 증상, 신뢰도 하락');return false;}return true;});
  var amy=st.regions.reduce(function(s,r){return s+r.amy;},0)/8;
  if(st.regions[7].tau>K.LOSE_TAU) st.over={win:false,why:'타우가 감각운동피질에 닿았어요'};
  else if(st.trust<=0) st.over={win:false,why:'신뢰도 0, 임상 중단'};
  else if(st.cognition<25) st.over={win:false,why:'인지 기능 25% 미만'};
  else if(st.week>=K.TOTAL_WEEKS){
    if(st.cognition>=K.GRADE.WIN_COG&&amy<K.GRADE.WIN_AMY){var g=(st.cognition>=K.GRADE.S_COG&&st.trust>=K.GRADE.S_TRUST&&st.combos.indexOf('X5')>=0)?'S':st.cognition>=K.GRADE.A_COG?'A':'B';if(st.rivalWon&&g!=='B')g='B';st.over={win:true,grade:g,why:'36개월 완주'};}
    else st.over={win:false,why:'36개월이 끝났지만 목표(인지 기능 50% 이상, 아밀로이드 20 미만)에 못 미쳤어요'};
  }
  if(st.over){st.over.amy=amy;st.over.cognition=st.cognition;st.over.trust=st.trust;st.over.week=st.week;}
}
// strategy: {company, order:[ids], cond:'right'|'wrong'|'catalyst', dose:function(drug,state)}
function simulate(S,seed){
  var st=newState(S.company||'antibody_house',seed,S.diff||'normal',S.profile),idx=0,tr={n:0,pass:0,net:0,earn:0,inc:0,mark:0};
  while(!st.over){
    if(st.event){resolveEvent(st,S.event==='wrong'?(st.event.best+1)%EVENTS.filter(function(e){return e.id===st.event.id;})[0].ch.length:st.event.best);continue;}
    if(S.dose) st.dose=S.dose(st.drug,st);
    if(idx<S.order.length){var id=S.order[idx],n=NODE[id];
      var cond=S.cond==='wrong'?worstCond(st,n):S.cond==='catalyst'?'catalyst':bestCond(st,n,false).cond;
      if(canBuy(st,id).ok&&buy(st,id,cond)===true) idx++;}
    st.bubbles.forEach(function(b){if(st.rand()<.8)collectBubble(st,b.id);});
    // 임상 시험 정책: smart는 새 노드나 작용기가 생겼을 때만, spam은 쿨다운마다
    var prog=st.owned.length+st.groups.length;
    if((S.trial==='spam'||(S.trial==='smart'&&prog>tr.mark))&&st.week>=(st.trialNext||0)&&st.rp>=trialCost(st)){
      var rp0=st.rp,r=runTrial(st);if(r.ok){tr.n++;tr.mark=prog;tr.net+=st.rp-rp0;tr.earn+=st.rp-rp0+r.rep.cost;if(r.rep.pass)tr.pass++;}}
    tr.inc+=derive(st).rpRate*.1;
    step(st,.1);
  }
  st.over.trials=tr.n;st.over.trialPass=tr.pass;st.over.trialNet=tr.net;st.over.trialEarn=tr.earn;st.over.income=tr.inc;
  return st.over;
}
// ===================== 시스템 관문 (개발 트리 항목 10개에 하나씩. 퀘스트 데이터와 판정은 quest-draft 것 그대로) =====================
// 관문은 개발을 막지 않아요. 통과하면 그 항목의 개발 비용 절반(내림)을 개발을 시작할 때 돌려받아요. simulate 는 관문을 쓰지 않아요.
var GATE=(function(){
// 진화형(도감 이름) 하나가 묶고 있는 케미몬 재료 목록
var EVOS = {
  '삼투압': ['몰랄 농도', '판트호프 법칙', '반투막'],
  '삼투 현상 실험': ['U자관', '반투막', '설탕(설탕물)'],
  '소금제설사': ['몰랄 농도', '얼음', '염화나트륨'],
  '끓는점 오름 시럽': ['설탕(설탕물)', '끓는점', '몰랄 오름 상수'],
  '설탕물 농도차에 따른 증기 압력 내림': ['유리관으로 연결된 두 플라스크', '설탕(설탕물)', '수은'],
  '정촉매와 반응속도 실험': ['과산화 수소', '아이오딘화 칼륨'],
  '부촉매와 반응속도 실험': ['과산화 수소', '부촉매(묽은 인산)'],
  '에너지언덕': ['활성화 에너지', '반응속도', '유효충돌'],
  '촉매와 유효충돌': ['촉매', '유효충돌', '반응속도'],
  '볼츠만 부스터': ['온도', '반응속도', '활성화 에너지'],
  '오산화 이질소 분해 반응의 반감기': ['오산화 이질소', '반감기', '반응속도'],
  '산소 생성 슬라임': ['과산화 수소', '촉매', '온도'],
  '열수 생성자': ['수소', '산소', '발열반응'],
  '압축 마스터': ['압력', '부피', '이상 기체 방정식'],
  '빵빵몬': ['온도', '부피'],
  '물과 설탕물의 증기 압력 비교': ['설탕(설탕물)', '수은', '물'],
  '끊는점 계산기': ['증기 압력 내림', '끓는점', '설탕(설탕물)']   // 끊는점은 도감 표기 그대로
};
function sys(name, evoNames) {
  return { name: name, evos: evoNames.map(function (n) { return { name: n, mons: EVOS[n].slice() }; }) };
}

// ---------- 판정에 쓰는 순수 함수 ----------
// 쉼표 없는 숫자(소수 허용)만 받아요. 숫자 타입도 받아요. 그 밖에는 NaN
function parseNum(v) {
  if (typeof v === 'number') return isFinite(v) ? v : NaN;
  var s = String(v == null ? '' : v).trim();
  return /^(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
}
function within(v, lo, hi) { return v >= lo - 1e-9 && v <= hi + 1e-9; }
function fmt(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p) / p); }
function osmOf(g) { return 2 * (g / 58.5) * 1000; }                 // 1번: NaCl g 을 1 L 로 만들 때 mOsm/L
function concOf(mL) { return 0.050 / (mL / 1000); }                  // 2번: 0.050 mol 을 mL 로 녹일 때 M
function rxTime(T, cat) { return 80 / Math.pow(2, (T - 20) / 10) / (cat ? 4 : 1); } // 4번: 분
function pressOf(L) { return 0.082 * 313 / L; }                      // 8번: 산소 1 mol, 313 K 에서 기압
function freezeOf(m) { return -1.86 * m; }                           // 9번: 어는점(℃)
var O_GAS = [5, 8, 10, 12];
function smallestSafe() { return O_GAS.filter(function (L) { return pressOf(L) <= 3.0 + 1e-9; })[0]; }

function row(label, ok, hint) { return { label: label, ok: ok, hint: ok ? '' : hint }; }
var CH3 = [['pos', '정촉매'], ['neg', '부촉매'], ['none', '촉매 없음']];
var NAME3 = { pos: '정촉매', neg: '부촉매', none: '촉매 없음' };

// ---------- 알츠하이머 의뢰의 퀘스트 10개 ----------
// inputs: num(숫자 입력), slider, choice(선택 버튼). ans 는 정답 예(테스트와 디버그용)
var QUESTS = [
  { id: 1, title: '주사 용매 만들기',
    goal: '소금(NaCl)을 얼마나 녹일지 정해서, 몸과 삼투 농도가 맞는 주사 용매 1 L를 만들어요.',
    req: ['삼투 농도가 270에서 310 mOsm/L 사이여야 해요.', '최종 부피는 1 L로 정해져 있어요.'],
    facts: ['NaCl의 몰질량은 58.5 g/mol이에요.', 'NaCl은 물에 녹으면 Na⁺와 Cl⁻ 두 입자로 갈라져요.', '삼투 농도(mOsm/L) = 2 · (g ÷ 58.5) · 1000'],
    system: sys('등장 수액 설계기', ['삼투압', '삼투 현상 실험', '소금제설사']),
    inputs: [{ key: 'g', type: 'slider', label: 'NaCl 질량', unit: 'g', min: 0, max: 20, step: 0.1, def: 5 }],
    ans: { g: 9 },
    check: function (v) {
      var o = osmOf(parseNum(v.g));
      return [row('삼투 농도 ' + fmt(o, 1) + ' mOsm/L (목표 270에서 310)', within(o, 270, 310), o < 270 ? '농도가 낮아요. 소금을 더 녹여요.' : '농도가 높아요. 소금을 줄여요.')];
    },
    explain: '정답 예: 9 g. 9 ÷ 58.5 = 0.154 mol이고, 입자가 2배로 갈라지니 2 · 0.154 · 1000 = 308 mOsm/L예요. 약 7.9 g에서 9.07 g 사이면 270에서 310 안에 들어요.' },

  { id: 2, title: '원액 농도 맞추기',
    goal: '약물 원료 0.050 mol을 녹여 목표 농도 0.20 M 원액을 만들어요. 최종 부피를 정해요.',
    req: ['최종 부피가 240에서 260 mL 사이여야 해요(농도 0.20 M 근처).'],
    facts: ['몰 농도(M) = 용질의 몰 수 ÷ 용액의 부피(L)', '원료는 0.050 mol, 목표 농도는 0.20 M이에요.'],
    system: sys('농도 다이얼', ['끓는점 오름 시럽', '설탕물 농도차에 따른 증기 압력 내림']),
    inputs: [{ key: 'v', type: 'num', label: '최종 부피', unit: 'mL', min: 1, max: 5000 }],
    ans: { v: 250 },
    check: function (v) {
      var x = parseNum(v.v), c = concOf(x);
      return [row('지금 농도 ' + fmt(c, 3) + ' M (부피 240에서 260 mL가 목표)', within(x, 240, 260), x < 240 ? '너무 진해요. 부피를 늘려요.' : '너무 묽어요. 부피를 줄여요.')];
    },
    explain: '정답: 250 mL. 0.20 M = 0.050 mol ÷ 부피(L)이니, 부피 = 0.050 ÷ 0.20 = 0.25 L, 즉 250 mL예요.' },

  { id: 3, title: '합성 촉매 고르기',
    goal: '두 가지 상황에 알맞은 촉매를 골라요.',
    req: ['상황 1과 상황 2를 모두 맞혀야 통과해요.'],
    facts: ['정촉매는 반응을 빠르게 해요.', '부촉매는 반응을 느리게 해요.'],
    system: sys('촉매 스위치', ['정촉매와 반응속도 실험', '부촉매와 반응속도 실험']),
    inputs: [
      { key: 'a', type: 'choice', label: '상황 1: 합성 단계를 빠르게 하고 싶어요', options: CH3 },
      { key: 'b', type: 'choice', label: '상황 2: 보관 중 분해를 늦추고 싶어요', options: CH3 }],
    ans: { a: 'pos', b: 'neg' },
    check: function (v) {
      return [
        row('상황 1: ' + NAME3[v.a], v.a === 'pos', v.a === 'neg' ? '부촉매는 반응을 늦춰요. 빠르게 하려면 반대로 골라요.' : '촉매가 없으면 속도가 그대로예요.'),
        row('상황 2: ' + NAME3[v.b], v.b === 'neg', v.b === 'pos' ? '정촉매는 분해도 빠르게 해요. 늦추려면 반대로 골라요.' : '촉매가 없으면 분해 속도가 그대로예요.')];
    },
    explain: '정답: 상황 1은 정촉매, 상황 2는 부촉매예요. 정촉매는 활성화 에너지를 낮춰 합성을 빠르게 하고, 부촉매는 반응을 늦춰서 보관 중 분해를 줄여요.' },

  { id: 4, title: '반응 속도 올리기',
    goal: '온도와 촉매를 골라서, 반응 시간을 줄이면서 안전선도 지켜요.',
    req: ['반응 시간이 10분 이하여야 해요.', '온도가 안전선 60℃ 이하여야 해요.'],
    rules: ['기준은 20℃, 촉매 없음에서 80분이에요.', '온도가 10℃ 오를 때마다 시간이 절반이 돼요.', '촉매를 쓰면 시간이 다시 1/4이 돼요.'],
    system: sys('에너지 언덕 가속기', ['에너지언덕', '촉매와 유효충돌', '볼츠만 부스터']),
    inputs: [
      { key: 't', type: 'choice', label: '온도', options: [[20, '20℃'], [40, '40℃'], [60, '60℃'], [80, '80℃']] },
      { key: 'c', type: 'choice', label: '촉매', options: [['no', '촉매 없음'], ['yes', '촉매 있음']] }],
    ans: { t: 40, c: 'yes' },
    check: function (v) {
      var T = Number(v.t), cat = v.c === 'yes', t = rxTime(T, cat);
      return [
        row('반응 시간 ' + fmt(t, 2) + '분 (목표 10분 이하)', t <= 10 + 1e-9, '아직 느려요. 온도를 올리거나 촉매를 써 봐요.'),
        row('온도 ' + T + '℃ (안전선 60℃ 이하)', T <= 60, '너무 뜨거워요. 온도를 낮추고 촉매로 속도를 채워요.')];
    },
    explain: '정답 예: 40℃와 촉매. 시간 = 80분 ÷ 2^((온도 - 20) ÷ 10)이고, 촉매가 있으면 다시 1/4이에요. 40℃는 20분이고 촉매로 5분이 돼요. 60℃와 촉매는 1.25분, 60℃ 촉매 없음은 5분이라 둘 다 통과예요. 80℃는 안전선을 넘어요.' },

  { id: 5, title: '분해 속도 재기',
    goal: '그래프를 보고, 0분에서 10분까지 과산화 수소가 줄어드는 평균 속도를 구해요.',
    req: ['평균 소모 속도를 M/분 단위 숫자로 적어요(쉼표 없이, 소수 가능).', '0.048에서 0.052 사이면 통과예요.'],
    facts: ['평균 속도 = 농도 변화 ÷ 걸린 시간', '그래프: 0분 1.0 M, 10분 0.5 M, 20분 0.25 M'],
    graph: [[0, 1.0], [10, 0.5], [20, 0.25]],
    system: sys('분해 속도계', ['정촉매와 반응속도 실험', '오산화 이질소 분해 반응의 반감기']),
    inputs: [{ key: 'r', type: 'num', label: '평균 소모 속도(0분에서 10분)', unit: 'M/분', min: 0, max: 100 }],
    ans: { r: 0.05 },
    check: function (v) {
      var x = parseNum(v.r);
      return [row('평균 소모 속도 ' + fmt(x, 4) + ' M/분 (목표 0.048에서 0.052)', within(x, 0.048, 0.052), x > 0.052 ? '너무 커요. 농도가 줄어든 양을 시간으로 나눴는지 봐요.' : '너무 작아요. 0분과 10분의 농도 차이를 다시 봐요.')];
    },
    explain: '정답: 0.05 M/분. 0분에서 10분 사이에 농도가 1.0 M에서 0.5 M로 0.5 M 줄었어요. 평균 속도 = 0.5 ÷ 10 = 0.05 M/분이에요.' },

  { id: 6, title: '유통기한 정하기',
    goal: '약이 허용 농도 밑으로 내려가기 전에 팔 수 있는 유통기한을 개월 수로 정해요.',
    req: ['유통기한이 정확히 맞아야 통과해요.'],
    facts: ['반감기는 6개월이에요. 반감기마다 농도가 절반이 돼요.', '처음 농도의 1/8이 될 때가 최소 허용이에요.'],
    system: sys('유통기한 타이머', ['오산화 이질소 분해 반응의 반감기', '볼츠만 부스터']),
    inputs: [{ key: 'm', type: 'num', label: '유통기한', unit: '개월', min: 0, max: 600 }],
    ans: { m: 18 },
    check: function (v) {
      var x = parseNum(v.m);
      return [row('유통기한 ' + fmt(x, 2) + '개월 (정확한 값이 목표)', Math.abs(x - 18) < 1e-9, x < 18 ? '정확한 시점이 아니에요. 반감기가 몇 번 지나야 1/8이 될까요?' : '그때는 이미 1/8보다 낮아요. 반감기 횟수를 다시 세어 봐요.')];
    },
    explain: '정답: 18개월. 1/8 = (1/2)³이라 반감기가 3번 지나면 1/8이에요. 6개월 · 3 = 18개월이에요.' },

  { id: 7, title: '공정 산소 만들기',
    goal: '순수한 H₂O₂ 68 g을 분해할 때 생기는 산소의 질량을 구해요.',
    req: ['산소의 질량(g)이 31에서 33 사이여야 해요.'],
    facts: ['반응식: 2H₂O₂가 분해되어 2H₂O와 O₂가 돼요.', 'H₂O₂ 몰질량 34 g/mol, O₂ 몰질량 32 g/mol'],
    system: sys('산소 생산 라인', ['산소 생성 슬라임', '열수 생성자']),
    inputs: [{ key: 'm', type: 'num', label: '생기는 산소의 질량', unit: 'g', min: 0, max: 1000 }],
    ans: { m: 32 },
    check: function (v) {
      var x = parseNum(v.m);
      return [row('산소 ' + fmt(x, 2) + ' g (목표 31에서 33)', within(x, 31, 33), x > 33 ? '너무 많아요. 반응식의 계수 비를 다시 봐요.' : '너무 적어요. H₂O₂가 몇 mol인지부터 구해요.')];
    },
    explain: '정답: 32 g. H₂O₂ 68 g은 68 ÷ 34 = 2 mol이에요. 2 mol이 분해되면 O₂는 1 mol 생겨요. O₂ 1 mol은 32 g이에요.' },

  { id: 8, title: '산소 용기 고르기',
    goal: '산소 1 mol을 담을 용기를 골라요. 안전하면서 가장 작은 용기여야 해요.',
    req: ['용기 안 압력이 3.0 기압 이하여야 해요.', '안전한 용기 중 가장 작은 것을 골라요.'],
    rules: ['압력 P = nRT ÷ V로 구해요. 용기가 작을수록 압력이 높아져요.', '안전하다는 건 보관 최고 온도에서 압력이 한계를 넘지 않는다는 뜻이에요.'],
    facts: ['산소 n = 1 mol', '보관 최고 온도 40℃ = 313 K', 'R = 0.082, 압력 한계 3.0 기압'],
    system: sys('산소 생산·저장', ['산소 생성 슬라임', '압축 마스터', '빵빵몬']),
    inputs: [{ key: 'v', type: 'choice', label: '용기 부피', options: [[5, '5 L'], [8, '8 L'], [10, '10 L'], [12, '12 L']] }],
    ans: { v: 10 },
    check: function (v) {
      var L = Number(v.v), p = pressOf(L), safe = p <= 3.0 + 1e-9;
      return [
        row('압력 ' + fmt(p, 2) + ' 기압 (한계 3.0 기압 이하)', safe, '압력이 한계를 넘어요. 더 큰 용기를 골라요.'),
        row('안전한 용기 중 가장 작은 용기', safe && L === smallestSafe(), safe ? '더 작아도 안전한 용기가 있어요.' : '안전하지 않아서 가장 작은 안전한 용기가 될 수 없어요.')];
    },
    explain: '정답: 10 L. P = 0.082 · 313 ÷ V예요. 5 L는 5.13 기압, 8 L는 3.21 기압으로 한계를 넘어요. 10 L는 2.57 기압으로 안전해요. 12 L도 안전하지만(2.14 기압) 가장 작은 용기는 10 L예요.' },

  { id: 9, title: '저온 운반 액체',
    goal: '운반 용액의 어는점이 -1.86℃ 이하가 되도록, 녹이는 포도당의 몰랄 농도를 정해요.',
    req: ['몰랄 농도가 1.00에서 1.20 사이여야 해요. 너무 진하면 점도 문제가 생겨요.'],
    facts: ['어는점 내림 ΔTf = Kf · m (비전해질)', '물의 Kf는 1.86 ℃·kg/mol이에요.', '포도당은 비전해질이라 녹아도 입자가 갈라지지 않아요.'],
    system: sys('끓는점 설정기', ['물과 설탕물의 증기 압력 비교', '끊는점 계산기', '소금제설사']),
    inputs: [{ key: 'm', type: 'slider', label: '포도당 몰랄 농도', unit: 'mol/kg', min: 0, max: 3, step: 0.05, def: 0.5 }],
    ans: { m: 1.0 },
    check: function (v) {
      var m = parseNum(v.m);
      return [
        row('어는점 ' + fmt(freezeOf(m), 2) + '℃ (목표 -1.86℃ 이하, 몰랄 농도 1.00 이상)', m >= 1.0 - 1e-9, '어는점이 덜 내려가요. 농도를 더 올려요.'),
        row('점도가 너무 높지 않아요 (몰랄 농도 1.20 이하)', m <= 1.20 + 1e-9, '너무 진해서 점도가 높아요. 농도를 줄여요.')];
    },
    explain: '정답: 1.0 mol/kg. ΔTf = 1.86 · m이므로 어는점을 -1.86℃로 만들려면 m = 1.86 ÷ 1.86 = 1.0이에요. 1.00에서 1.20 사이가 통과이고, 더 낮으면 어는점이 충분히 안 내려가고 더 진하면 점도 문제로 미달이에요.' },

  { id: 10, title: '뇌 전달 펌프',
    goal: '바깥 농도가 290 mOsm/L일 때, 물이 펌프 안으로 들어와 약을 밀어내도록 펌프 안 용액의 농도를 골라요.',
    req: ['물이 펌프 안으로 들어오는 농도를 골라요.'],
    facts: ['삼투: 물은 묽은 쪽에서 진한 쪽으로 반투막을 지나가요.', '펌프 바깥 농도는 290 mOsm/L이에요.'],
    system: sys('삼투 방출 펌프', ['삼투 현상 실험', '삼투압', '압축 마스터']),
    inputs: [{ key: 'c', type: 'choice', label: '펌프 안 용액 농도', options: [[150, '150 mOsm/L'], [290, '290 mOsm/L'], [600, '600 mOsm/L']] }],
    ans: { c: 600 },
    check: function (v) {
      var c = Number(v.c);
      return [row('안쪽 ' + c + ' mOsm/L, 바깥 290 mOsm/L', c > 290, c === 290 ? '안팎 농도가 같아서 물이 움직이지 않아요.' : '안쪽이 더 묽어서 물이 밖으로 나가요.')];
    },
    explain: '정답: 600 mOsm/L. 안쪽이 바깥(290)보다 진해야 물이 안으로 들어와 약을 밀어내요. 150은 물이 밖으로 나가고, 290은 물이 움직이지 않아요.' }
];

// ---------- 판정 ----------
// 입력이 비었거나 형식이 틀리면 메시지를 돌려줘요(시도로 세지 않아요). 괜찮으면 빈 문자열
function inputError(q, values) {
  for (var i = 0; i < q.inputs.length; i++) {
    var inp = q.inputs[i], v = values ? values[inp.key] : undefined;
    if (inp.type === 'choice') {
      if (!inp.options.some(function (o) { return String(o[0]) === String(v); })) return '하나를 골라 주세요.';
    } else {
      var n = parseNum(v);
      if (isNaN(n)) return '쉼표 없이 숫자로 적어 주세요.';
      if (n < inp.min || n > inp.max) return inp.min + '에서 ' + inp.max + ' 사이의 숫자로 적어 주세요.';
    }
  }
  return '';
}
function evalQuest(q, values) {
  var bad = inputError(q, values);
  if (bad) return { invalid: true, msg: bad, pass: false, rows: [] };
  var rows = q.check(values);
  return { invalid: false, pass: rows.every(function (r) { return r.ok; }), rows: rows };
}

var MAP={A7:1,B1:2,B2:3,B3:4,B4:5,C6:6,B5:7,A2:8,C7:9,A3:10},TRIES=2;
function questFor(id){return MAP[id]?QUESTS[MAP[id]-1]:null;}
function rec(st,id){return st.gates?st.gates[id]:undefined;}
function pending(st,id){return questFor(id)&&!rec(st,id)?questFor(id):null;} // 아직 안 뜬 관문만
function open(q){return {q:q,tries:0,pass:false,settled:false};}
function submit(g,values){
  if(g.settled)return {invalid:true,msg:'이미 끝난 관문이에요.',pass:false,rows:[]};
  var e=evalQuest(g.q,values);
  if(e.invalid)return e;
  g.tries++;
  var out={invalid:false,pass:e.pass,rows:e.rows,tries:g.tries,retry:false};
  if(e.pass){g.pass=true;g.settled=true;}
  else if(g.tries<TRIES)out.retry=true;
  else{g.settled=true;out.explain=g.q.explain;}
  return out;
}
// 창이 닫힐 때 한 번만 기록해요. 안 풀고 닫으면 skip
function settle(st,id,g){
  if(!st.gates)st.gates={};
  if(st.gates[id])return st.gates[id].res;
  st.gates[id]={res:g.pass?'pass':(g.tries?'fail':'skip')};
  return st.gates[id].res;
}
function result(st,id){var r=rec(st,id);return r?r.res:'';}
function passed(st){var n=0;for(var k in MAP)if(result(st,k)==='pass')n++;return n;}
function reward(cost){return Math.floor(cost/2);}
return {map:MAP,total:QUESTS.length,quests:QUESTS,questFor:questFor,pending:pending,open:open,submit:submit,settle:settle,result:result,passed:passed,reward:reward,inputError:inputError,evalQuest:evalQuest};
})();
// ===================== 미션 모드 (파트 2~4: 데이터, 판정, 점수와 등급. 위쪽 알츠하이머 코드는 건드리지 않아요. 브라우저 없이 node 로 돌아요) =====================
// 입력 종류는 GATE 와 같아요: num(숫자), choice(선택 버튼). 이벤트가 있는 최종 미션은 variant(ev) 가 입력, 요구 조건, 정답 예를 바꿔요.
var MISSION=(function(){
// 진화형(도감 이름) 하나가 묶고 있는 케미몬. 도감 목록을 모르는 진화형은 케미몬 없이 이름만 보여요
var EVM = {
  '삼투압': ['몰랄 농도', '판트호프 법칙', '반투막'],
  '삼투 현상 실험': ['U자관', '반투막', '설탕(설탕물)'],
  '소금제설사': ['몰랄 농도', '얼음', '염화나트륨'],
  '끓는점 오름 시럽': ['설탕(설탕물)', '끓는점', '몰랄 오름 상수'],
  '설탕물 농도차에 따른 증기 압력 내림': ['유리관으로 연결된 두 플라스크', '설탕(설탕물)', '수은'],
  '정촉매와 반응속도 실험': ['과산화 수소', '아이오딘화 칼륨'],
  '부촉매와 반응속도 실험': ['과산화 수소', '부촉매(묽은 인산)'],
  '에너지언덕': ['활성화 에너지', '반응속도', '유효충돌'],
  '촉매와 유효충돌': ['촉매', '유효충돌', '반응속도'],
  '볼츠만 부스터': ['온도', '반응속도', '활성화 에너지'],
  '오산화 이질소 분해 반응의 반감기': ['오산화 이질소', '반감기', '반응속도'],
  '산소 생성 슬라임': ['과산화 수소', '촉매', '온도'],
  '압축 마스터': ['압력', '부피', '이상 기체 방정식'],
  '물과 설탕물의 증기 압력 비교': ['설탕(설탕물)', '수은', '물'],
  '끊는점 계산기': ['증기 압력 내림', '끓는점', '설탕(설탕물)']   // 끊는점은 도감 표기 그대로
};
function sys(name, evs) { return { name: name, evos: evs.map(function (n) { return { name: n, mons: (EVM[n] || []).slice() }; }) }; }
function parseNum(v) {
  if (typeof v === 'number') return isFinite(v) ? v : NaN;
  var s = String(v == null ? '' : v).trim();
  return /^(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
}
function within(v, lo, hi) { return v >= lo - 1e-9 && v <= hi + 1e-9; }
function eq(a, b) { return Math.abs(a - b) < 1e-9; }
function fmt(x, d) { var p = Math.pow(10, d); return String(Math.round(x * p) / p); }
function row(label, ok, hint) { return { label: label, ok: ok, hint: ok ? '' : hint }; }
function num(key, label, unit, min, max) { return { key: key, type: 'num', label: label, unit: unit, min: min, max: max }; }
function pick(key, label, options, extra) { var o = { key: key, type: 'choice', label: label, options: options }; for (var k in extra || {}) o[k] = extra[k]; return o; }
// cx: 진행 상태에서 온 정보({items: 얻은 보상, lines: 본 가동 의뢰가 요구하는 라인}). 없으면(테스트 등) 보상은 모두 얻은 것, 라인은 셋 모두로 봐요
function has(cx, item) { return !cx || !cx.items || cx.items.indexOf(item) >= 0; }
var IRON = '철 촉매', PLAT = '백금 촉매 모듈';
var YN = [['yes', '예'], ['no', '아니오']];
var DIRS = [['fwd', '정반응 쪽'], ['rev', '역반응 쪽'], ['same', '이동 없음']];
var THREE = [['w', '물'], ['d', '묽은 설탕물'], ['c', '진한 설탕물']];
var NTH = { w: '물', d: '묽은 설탕물', c: '진한 설탕물', a: '아세톤', e: '에탄올', h: '물' };
function dup3(v) { return v.o1 === v.o2 || v.o2 === v.o3 || v.o1 === v.o3; }

// ---------- 파트 2. 빠르게 만들까, 많이 만들까 ----------
var SHELF_TARGET = 18; // 유통기한 목표(개월 이상)
function shelfOf(add, T) { return (add === 'neg' ? 8 : 4) / (T === 30 ? 2 : 1) * 3; }
var ST_Y = [25, 35, 45], ST_C = [0, 5, 15], ST_T = { 300: 10, 450: 1, 600: 0.5 }, ST_F = { 300: 60 / 25, 450: 1, 600: 8 / 25 }; // ST_F: 미션 7의 수율을 450도 기준으로 나눈 온도 배수
function plantScore(v, ev) {
  var p = Number(v.p), y = Math.min(100, (ST_Y[p - 1] + (v.s === 'on' ? 10 : 0)) * ST_F[v.t]), tm = ST_T[v.t] / (v.c === 'yes' ? 2 : 1), co = ST_C[p - 1] * (ev && ev.id === 'power' ? 1.5 : 1);
  return y / tm - co;
}
function noIron(ev, cx) { return !!(ev && ev.id === 'iron') || !has(cx, IRON); }
// 철 촉매를 못 쓰면 가장 좋은 조합이 40이라 목표를 30으로 낮춰요(긴급 주문은 둘 다 10 더해요)
function plantGoal(ev, cx) { return (noIron(ev, cx) ? 30 : 60) + (ev && ev.id === 'urgent' ? 10 : 0); }
function plantCombos(ev, cx) {
  var out = [], p, t, c, s, cs = noIron(ev, cx) ? ['no'] : ['yes', 'no'], ss = ev && ev.id === 'cooler' ? ['off'] : ['on', 'off'], ts = [300, 450, 600];
  for (p = 1; p <= 3; p++) for (t = 0; t < 3; t++) for (c = 0; c < cs.length; c++) for (s = 0; s < ss.length; s++) out.push({ p: p, t: ts[t], c: cs[c], s: ss[s] });
  return out;
}
function plantAns(ev, cx) { // 정답 예: 목표를 넘는 조합 중 점수가 가장 큰 것
  var best = null, bs = -1e9;
  plantCombos(ev, cx).forEach(function (v) { var x = plantScore(v, ev); if (x > bs + 1e-9) { bs = x; best = v; } });
  return best;
}
function plantInputs(ev, cx) {
  var id = ev ? ev.id : '', cat = id === 'iron' ? [['no', '쓸 수 없어요']] : (has(cx, IRON) ? [['yes', '써요'], ['no', '안 써요']] : [['yes', '써요', '챕터 1 보상이 없어요'], ['no', '안 써요']]);
  return [pick('p', '압력 단계', [[1, '1단'], [2, '2단'], [3, '3단']]),
    pick('t', '온도', [[300, '300℃'], [450, '450℃'], [600, '600℃']]),
    pick('c', '철 촉매', cat),
    pick('s', '냉각 분리기', id === 'cooler' ? [['off', '쓸 수 없어요']] : [['on', '켜요'], ['off', '꺼요']])];
}
var EV2 = [
  { id: 'power', ko: '전기 요금 인상', line: '전기 요금이 올라서 압력 비용이 1.5배가 됐어요.' },
  { id: 'cooler', ko: '냉각기 고장', line: '냉각 분리기가 고장 나서 이번 가동에는 쓸 수 없어요.' },
  { id: 'iron', ko: '철 촉매 품절', line: '철 촉매가 품절이라 이번 가동에는 쓸 수 없어요. 철 촉매 없이는 목표 점수가 30으로 낮아져요.' },
  { id: 'urgent', ko: '긴급 주문', line: '긴급 주문이 들어와서 목표 점수가 10 올랐어요.' }];
// 미션 2에서 4의 이벤트: 들어갈 때 절반 확률로 하나가 생겨요(미션 8의 이벤트와 따로예요)
var EV_RUSH2 = { id: 'rush', ko: '긴급 주문', line: '긴급 주문이 들어와서 제한 시간이 절반인 10분이 됐어요.' };
var EV_RUSH3 = { id: 'rush', ko: '긴급 주문', line: '긴급 주문이 들어왔어요. 서두르는 상황이지만 촉매를 고르는 규칙은 그대로예요.' };
var EV_HEAT = { id: 'heat', ko: '여름 폭염', line: '폭염이라 창고가 더워질 수 있어요. 유통기한을 넉넉히 확보해요.' };
function rate7(T, c) { return { 300: 60, 450: 25, 600: 8 }[T] / ({ 300: 10, 450: 1, 600: 0.5 }[T] / (c === 'yes' ? 2 : 1)); }
function rate7All(cx) { var o = []; [300, 450, 600].forEach(function (t) { (has(cx, IRON) ? ['yes', 'no'] : ['no']).forEach(function (c) { o.push(rate7(t, c)); }); }); return o; }
function ironInputs(cx) {
  return [pick('t', '온도', [[300, '300℃'], [450, '450℃'], [600, '600℃']]),
    pick('c', '철 촉매', has(cx, IRON) ? [['yes', '써요'], ['no', '안 써요']] : [['yes', '써요', '챕터 1 보상이 없어요'], ['no', '안 써요']]), pick('k', '철 촉매는 평형 수율을 바꾸나요?', YN)];
}
var Q2 = [
  { id: 1, title: '분해 속도 측정',
    goal: '그래프를 보고, 과산화 수소가 0분에서 10분까지 줄어드는 평균 속도와 반응 속도를 구해요.',
    req: ['(가) 0분에서 10분까지 평균 소모 속도를 구해요.', '(나) 반응 속도를 구해요.', '(다) 평균 소모 속도가 그대로 이어진다고 보고, 20분의 농도를 어림해요.'],
    facts: ['그래프: 0분 1.0 M, 10분 0.6 M, 20분 0.36 M', '평균 소모 속도 = 농도 변화 ÷ 걸린 시간', '반응 속도 = 소모 속도 ÷ 반응식의 계수', 'H₂O₂의 계수는 2예요.', '어림한 농도 = 10분의 농도 - 평균 소모 속도 · 10분'],
    graph: { xmax: 20, xstep: 10, ymax: 1, ystep: 0.2, xl: '시간(분)', yl: '농도(M)', lab: true, series: [{ name: 'H₂O₂ 농도', color: '#3da5ff', pts: [[0, 1], [10, 0.6], [20, 0.36]] }] },
    system: sys('분해 속도계', ['정촉매와 반응속도 실험', '오산화 이질소 분해 반응의 반감기']),
    inputs: [num('a', '(가) 0분에서 10분 평균 소모 속도', 'M/분', 0, 100), num('b', '(나) 반응 속도(계수 2로 나눈 값)', 'M/분', 0, 100), num('c', '(다) 0분에서 10분 평균 소모 속도로 어림한 20분 농도', 'M', 0, 10)],
    ans: { a: 0.04, b: 0.02, c: 0.2 },
    after: '실제 20분 농도는 0.36 M이라, 어림한 0.2 M보다 커요. 농도가 줄수록 반응 속도가 느려지기 때문이에요.',
    check: function (v) {
      var a = parseNum(v.a), b = parseNum(v.b), c = parseNum(v.c);
      return [
        row('(가) 평균 소모 속도 ' + fmt(a, 4) + ' M/분 (목표 0.039에서 0.041)', within(a, 0.039, 0.041), a > 0.041 ? '너무 커요. 농도가 줄어든 양을 시간으로 나눴는지 봐요.' : '너무 작아요. 0분과 10분의 농도 차이를 다시 봐요.'),
        row('(나) 반응 속도 ' + fmt(b, 4) + ' M/분 (목표 0.019에서 0.021)', within(b, 0.019, 0.021), b > 0.021 ? '너무 커요. 소모 속도를 반응식의 계수로 나눴는지 봐요.' : '너무 작아요. 소모 속도를 계수 2로 나눈 값이에요.'),
        row('(다) 어림한 20분 농도 ' + fmt(c, 3) + ' M (목표 0.19에서 0.21)', within(c, 0.19, 0.21), c > 0.21 ? '너무 커요. 10분에서 20분 사이에 줄어드는 양을 평균 소모 속도 · 10분으로 어림해 봐요.' : '너무 작아요. 10분의 농도에서 줄어드는 양만 빼요.')];
    },
    explain: '정답: (가) 0.04 M/분, (나) 0.02 M/분, (다) 0.2 M. 0분에서 10분 사이에 농도가 1.0 M에서 0.6 M로 0.4 M 줄었어요. 평균 소모 속도 = 0.4 ÷ 10 = 0.04 M/분이에요. H₂O₂의 계수가 2라서 반응 속도 = 0.04 ÷ 2 = 0.02 M/분이에요. 같은 속도로 10분 더 줄면 0.6 - 0.04 · 10 = 0.2 M이에요. 실제 20분 농도는 0.36 M이라서 어림값보다 커요. 농도가 줄수록 반응 속도가 느려지기 때문이에요.' },

  { id: 2, title: '에너지 언덕 넘기',
    goal: '온도를 골라서, 목표 분해 시간을 지키면서 안전선도 넘지 않아요.', evs: [EV_RUSH2],
    req: ['분해 시간이 제한 시간 20분 이하여야 해요.', '온도가 안전선 60℃ 이하여야 해요.'],
    rules: ['20℃에서 목표 분해에 80분이 걸려요.', '온도가 10℃ 오를 때마다 시간이 절반이 돼요.', '제한 시간은 20분, 안전선은 60℃예요.'],
    variant: function (ev) {
      if (!ev) return {};
      return { req: ['분해 시간이 제한 시간 10분 이하여야 해요.', '온도가 안전선 60℃ 이하여야 해요.'], rules: ['20℃에서 목표 분해에 80분이 걸려요.', '온도가 10℃ 오를 때마다 시간이 절반이 돼요.', '긴급 주문이라 제한 시간은 10분, 안전선은 60℃예요.'] };
    },
    system: sys('에너지 언덕 가속기', ['에너지언덕', '촉매와 유효충돌', '볼츠만 부스터']),
    inputs: [pick('t', '온도', [[20, '20℃'], [30, '30℃'], [40, '40℃'], [50, '50℃'], [60, '60℃'], [70, '70℃']])],
    ans: { t: 50 },
    check: function (v, ev) {
      var T = Number(v.t), t = 80 / Math.pow(2, (T - 20) / 10), lim = ev ? 10 : 20;
      return [
        row('분해 시간 ' + fmt(t, 2) + '분 (제한 ' + lim + '분 이하)', t <= lim + 1e-9, '아직 느려요. 온도를 더 올려요.'),
        row('온도 ' + T + '℃ (안전선 60℃ 이하)', T <= 60, '너무 뜨거워요. 온도를 낮춰요.')];
    },
    explain: function (ev) { return (ev ? '정답 예: 50, 60℃. 긴급 주문이라 제한 시간이 10분이에요. 40℃는 20분이라 늦고, 50℃는 10분, 60℃는 5분이에요. 70℃는 안전선을 넘어요. 시간 = 80 ÷ 2^((온도 - 20) ÷ 10)이에요.' : '정답 예: 40, 50, 60℃. 시간 = 80 ÷ 2^((온도 - 20) ÷ 10)이에요. 40℃는 20분, 50℃는 10분, 60℃는 5분이라 모두 제한 시간 20분 안이고 안전선 60℃ 이하예요. 30℃는 40분이라 너무 느리고, 70℃는 2.5분이지만 안전선을 넘어요.'); } },

  { id: 3, title: '촉매 스위치',
    goal: '두 의뢰에 알맞은 촉매를 하나씩 골라요.', evs: [EV_RUSH3],
    req: ['(가)와 (나)에 알맞은 촉매를 골라요.'],
    facts: ['(가) 실험실 산소 발생기: 과산화 수소에서 산소를 빨리 얻고 싶어요.', '(나) 약국용 소독약: 과산화 수소가 오래가도록 보관하고 싶어요.', '정촉매는 반응을 빠르게 하고, 부촉매는 반응을 느리게 해요.'],
    system: sys('촉매 스위치', ['정촉매와 반응속도 실험', '부촉매와 반응속도 실험', '산소 생성 슬라임']),
    inputs: [pick('a', '(가) 실험실 산소 발생기', [['pos', '정촉매 (KI)'], ['neg', '부촉매 (묽은 인산)']]), pick('b', '(나) 약국용 소독약', [['pos', '정촉매 (KI)'], ['neg', '부촉매 (묽은 인산)']])],
    ans: { a: 'pos', b: 'neg' },
    check: function (v) {
      var N = { pos: '정촉매', neg: '부촉매' };
      return [
        row('(가) ' + N[v.a], v.a === 'pos', '부촉매는 분해를 늦춰요. 이 의뢰는 산소를 얼마나 빨리 얻느냐가 중요해요.'),
        row('(나) ' + N[v.b], v.b === 'neg', '정촉매는 분해를 빠르게 해서 소독약이 금방 상해요. 이 의뢰는 보관 기간이 중요해요.')];
    },
    explain: '정답: (가) 정촉매(KI), (나) 부촉매(묽은 인산). 정촉매는 활성화 에너지를 낮춰 H₂O₂를 빨리 분해해서 산소를 금방 얻어요. 소독약은 오래 보관해야 하니, 분해를 늦추는 부촉매를 넣어요.' },

  { id: 4, title: '유통기한 타이머',
    goal: '첨가제와 보관 온도를 골라서, 목표 유통기한을 넘기는 조합을 찾아요.', evs: [EV_HEAT],
    req: ['유통기한이 ' + SHELF_TARGET + '개월 이상이어야 해요.'],
    facts: ['처음 농도 1.2 M, 최소 허용 농도 0.15 M예요. 1.2에서 0.15는 처음의 1/8이라 반감기가 3번 지나요.', '첨가제 없음은 반감기 4개월, 부촉매는 반감기 8개월이에요.', '보관 온도가 30℃이면 반감기가 절반이 돼요. 20℃는 그대로예요.', '유통기한 = 반감기 · 3'],
    system: sys('유통기한 타이머', ['오산화 이질소 분해 반응의 반감기', '볼츠만 부스터']),
    inputs: [pick('a', '첨가제', [['none', '없음'], ['neg', '부촉매']]), pick('t', '보관 온도', [[20, '20℃ 그대로'], [30, '30℃']])],
    ans: { a: 'neg', t: 20 },
    check: function (v, ev) {
      var m = shelfOf(v.a, Number(v.t)), r = [row('유통기한 ' + fmt(m, 1) + '개월 (목표 ' + SHELF_TARGET + '개월 이상)', m >= SHELF_TARGET - 1e-9, '목표에 못 미쳐요. 반감기를 늘릴 방법을 찾아봐요.')];
      if (ev) r.push(row('폭염 대비: 첨가제 ' + (v.a === 'neg' ? '부촉매' : '없음'), v.a === 'neg', '폭염에는 반감기를 늘려 주는 첨가제가 꼭 필요해요.'));
      return r;
    },
    explain: '정답 예: 부촉매와 20℃. 1.2 M에서 0.15 M는 1/8이라 반감기가 3번 지나야 해요. 부촉매는 반감기 8개월이라 8 · 3 = 24개월이고, 20℃ 그대로라 줄지 않아요. 첨가제 없이 30℃이면 반감기가 2개월이라 6개월이에요. 첨가제 없이 20℃나 부촉매와 30℃는 반감기 4개월이라 정확히 12개월이에요.' },

  { id: 5, title: '평형 찾기',
    goal: '정반응과 역반응의 속도 그래프를 보고, 평형에 닿는 시각을 찾아요. N₂를 더 넣으면 평형이 어디로 움직일지도 골라요.',
    req: ['평형에 도달하는 시각을 구해요.', 'N₂를 더 넣을 때 평형이 이동하는 방향을 골라요.'],
    facts: ['N₂ + 3H₂ ⇌ 2NH₃', '평형은 정반응 속도와 역반응 속도가 같아진 상태예요.', '그래프에서 두 선이 처음 만나는 시각을 읽어요.'],
    graph: { xmax: 10, xstep: 1, ymax: 10, ystep: 2, xl: '시간(분)', yl: '반응 속도(상대값)', lab: false, series: [
      { name: '정반응 속도', color: '#3da5ff', pts: [[0, 10], [2, 8.67], [4, 7.33], [6, 6], [8, 6], [10, 6]] },
      { name: '역반응 속도', color: '#ffb454', pts: [[0, 0], [2, 2], [4, 4], [6, 6], [8, 6], [10, 6]] }] },
    system: sys('암모니아 합성 엔탈피 제어기 계열', ['암모니아 합성 엔탈피 제어기', '압축 마스터']),
    inputs: [num('t', '평형에 도달한 시각', '분', 0, 10), pick('d', 'N₂를 더 넣으면 평형은?', [['fwd', '정반응 쪽'], ['rev', '역반응 쪽'], ['same', '그대로']])],
    ans: { t: 6, d: 'fwd' },
    check: function (v) {
      var t = parseNum(v.t);
      return [
        row('평형 도달 시각 ' + fmt(t, 2) + '분 (목표 5.5에서 6.5)', within(t, 5.5, 6.5), t < 5.5 ? '아직 두 속도가 달라요. 두 선이 만나는 곳을 다시 봐요.' : '이미 만난 뒤예요. 두 선이 처음 만나는 곳을 봐요.'),
        row('N₂를 더 넣으면: ' + { fwd: '정반응 쪽', rev: '역반응 쪽', same: '그대로' }[v.d], v.d === 'fwd', v.d === 'same' ? '농도가 바뀌면 평형은 움직여요.' : 'N₂는 반응물이에요. 늘어난 반응물을 줄이는 쪽은 어느 쪽일까요?')];
    },
    explain: '정답: 6분, 정반응 쪽. 두 속도 그래프가 6분에 만나고 그 뒤로 같아요. 그때가 평형이에요. N₂는 반응물이라서, 더 넣으면 N₂를 줄이는 정반응 쪽으로 평형이 이동해요.' },

  { id: 6, title: '압력 조절',
    goal: '부피를 줄여 압력을 높이면 두 반응의 평형이 어디로 움직이는지 골라요.',
    req: ['암모니아 합성에서 부피를 줄일 때 평형의 이동 방향을 골라요.', '보너스 반응(HI 생성)에서 부피를 줄일 때 이동 방향을 골라요.', '압력 경고등이 켜지지 않게 압축기 단계를 골라요.'],
    facts: ['N₂ + 3H₂ ⇌ 2NH₃', 'H₂ + I₂ ⇌ 2HI', '부피를 줄이면 압력이 올라가요.', '압축기 단계가 높을수록 압력이 높고 설비 비용이 올라요: 1단 0, 2단 5, 3단 15예요.', '압력이 너무 높아지면 압력 경고등이 켜져요.'],
    system: sys('압력 평형 조절기', ['압축 마스터', '암모니아 합성 엔탈피 제어기']),
    inputs: [pick('a', 'N₂ + 3H₂ ⇌ 2NH₃에서 부피를 줄이면?', DIRS), pick('b', 'H₂ + I₂ ⇌ 2HI에서 부피를 줄이면?', DIRS), pick('k', '압축기 단계', [[1, '1단'], [2, '2단'], [3, '3단']])],
    ans: { a: 'fwd', b: 'same', k: 1 },
    check: function (v) {
      var N = { fwd: '정반응 쪽', rev: '역반응 쪽', same: '이동 없음' }, k = Number(v.k);
      return [
        row('암모니아 합성: ' + N[v.a], v.a === 'fwd', v.a === 'same' ? '양쪽 기체 분자 수가 달라서 평형이 움직여요. 계수의 합을 세어 봐요.' : '압력이 올라가면 기체 분자 수가 적은 쪽이 유리해요. 양쪽 계수의 합을 비교해요.'),
        row('HI 생성: ' + N[v.b], v.b === 'same', '이 반응도 양쪽 계수의 합을 세어 비교해 봐요.'),
        row('압축기 ' + k + '단 (설비 비용 ' + ST_C[k - 1] + ', 압력 경고등 ' + (k === 3 ? '켜짐' : '꺼짐') + ')', k <= 2, '압력 경고등이 켜졌어요. 압력을 조금 낮춰야 해요.')];
    },
    explain: '정답: 정반응 쪽, 이동 없음, 압축기 1단이나 2단. N₂ + 3H₂ ⇌ 2NH₃는 왼쪽 기체가 4 mol, 오른쪽이 2 mol이라서 압력을 높이면 분자 수가 줄어드는 정반응 쪽으로 움직여요. H₂ + I₂ ⇌ 2HI는 양쪽이 모두 2 mol이라서 압력이 바뀌어도 이동하지 않아요. 압축기는 단계가 높을수록 설비 비용이 오르고(1단 0, 2단 5, 3단 15), 3단이면 압력이 너무 높아져 경고등이 켜져서 1단이나 2단을 써요.' },

  { id: 7, title: '온도 딜레마',
    goal: '시간당 생산량이 가장 큰 온도와 철 촉매 사용 여부를 골라요.',
    req: ['고를 수 있는 조합 중 시간당 생산량이 가장 큰 조합을 골라요.', '철 촉매가 평형 수율을 바꾸는지 골라요.'],
    rules: ['암모니아 합성은 발열 반응이에요(ΔH = -92 kJ).'],
    facts: ['300℃: 평형 수율 60%, 평형 도달 시간 10시간', '450℃: 평형 수율 25%, 평형 도달 시간 1시간', '600℃: 평형 수율 8%, 평형 도달 시간 0.5시간', '시간당 생산량 = 수율 ÷ 시간', '철 촉매를 쓰면 도달 시간만 1/2이 돼요.'],
    system: sys('온도 딜레마', ['암모니아 합성 엔탈피 제어기', '볼츠만 부스터']),
    inputs: ironInputs(null),
    ans: { t: 450, c: 'yes', k: 'no' },
    variant: function (ev, cx) { return { inputs: ironInputs(cx), ans: { t: 450, c: has(cx, IRON) ? 'yes' : 'no', k: 'no' } }; },
    check: function (v, ev, cx) {
      var T = Number(v.t), r = rate7(T, v.c), best = -1;
      rate7All(cx).forEach(function (x) { if (x > best) best = x; });
      return [
        row('시간당 생산량 ' + fmt(r, 1) + ' (고를 수 있는 조합 중 가장 커야 해요)', r >= best - 1e-9, v.c === 'no' && has(cx, IRON) ? '철 촉매가 도달 시간에 어떤 영향을 주는지 다시 따져 봐요. 온도별 값도 다시 비교해요.' : '더 큰 조합이 있어요. 온도별 수율 ÷ 시간을 다시 비교해요.'),
        row('철 촉매가 평형 수율을 바꾸나요? ' + (v.k === 'yes' ? '예' : '아니오'), v.k === 'no', '촉매는 속도만 바꿔요. 정반응과 역반응을 똑같이 빠르게 하는지 생각해 봐요.')];
    },
    explain: function (ev, cx) {
      var tail = '촉매는 정반응과 역반응을 똑같이 빠르게 해서 평형에 빨리 닿게만 하고, 수율은 바꾸지 않아요.';
      if (!has(cx, IRON)) return '정답: 450℃, 철 촉매 없이, 그리고 평형 수율은 바뀌지 않아요(아니오). 챕터 1 보상이 없어서 철 촉매를 쓸 수 없으니 철 촉매 없이 300℃ 6, 450℃ 25, 600℃ 16 중에서 골라요. 가장 큰 값은 450℃의 25예요. ' + tail;
      return '정답: 450℃와 철 촉매, 그리고 평형 수율은 바뀌지 않아요(아니오). 철 촉매 없이는 300℃ 6, 450℃ 25, 600℃ 16이에요. 철 촉매를 쓰면 시간이 절반이라 12, 50, 32가 돼요. 가장 큰 값은 450℃에 철 촉매의 50이에요. ' + tail;
    } },

  { id: 8, title: '플랜트 본 가동', final: true,
    goal: '압력 단계, 온도, 철 촉매, 냉각 분리기를 골라서 플랜트를 본 가동해요. 점수가 목표를 넘어야 해요.',
    req: ['점수가 목표 60 이상이어야 해요.'],
    facts: ['점수 = 수율 ÷ 시간 - 압력 비용', '수율은 압력 단계 수율에 온도 배수를 곱해요. 압력 1단 25%, 2단 35%, 3단 45%예요. 냉각 분리기를 켜면 +10%p예요.', '온도 배수는 450℃ 기준이에요. 450℃ 1배, 300℃ 2.4배, 600℃ 0.32배예요(미션 7의 수율 25%, 60%, 8%와 같은 비율이에요).', '시간: 450℃ 1시간, 300℃ 10시간, 600℃ 0.5시간이에요. 철 촉매를 쓰면 절반이에요.', '압력 비용: 1단 0, 2단 5, 3단 15예요.'],
    inputs: plantInputs(null),
    ans: plantAns(null),
    variant: function (ev, cx) {
      var id = ev ? ev.id : '', f = Q2_FACTS.slice(), g = plantGoal(ev, cx);
      if (id === 'power') f.push('전기 요금 인상: 압력 비용이 1.5배예요(1단 0, 2단 7.5, 3단 22.5).');
      if (noIron(ev, cx)) f.push('철 촉매를 쓸 수 없어서 목표 점수가 ' + g + '으로 낮아졌어요.');
      return { inputs: plantInputs(ev, cx), ans: plantAns(ev, cx), req: ['점수가 목표 ' + g + ' 이상이어야 해요.'], facts: f };
    },
    check: function (v, ev, cx) {
      var s = plantScore(v, ev), g = plantGoal(ev, cx);
      return [row('점수 ' + fmt(s, 2) + ' (목표 ' + g + ' 이상)', s >= g - 1e-9, '점수가 모자라요. 시간을 줄이거나(온도, 철 촉매) 수율을 높여요(온도, 압력, 냉각 분리기). 압력 비용도 따져 봐요.')];
    },
    explain: function (ev, cx) {
      var a = plantAns(ev, cx), s = plantScore(a, ev);
      return '정답 예: 압력 ' + a.p + '단, ' + a.t + '℃, 철 촉매 ' + (a.c === 'yes' ? '사용' : '사용 안 함') + ', 냉각 분리기 ' + (a.s === 'on' ? '켬' : '끔') + '이면 점수가 ' + fmt(s, 1) + '이에요(목표 ' + plantGoal(ev, cx) + ' 이상). 점수 = 수율 ÷ 시간 - 압력 비용이에요. 발열 반응이라 450℃보다 낮은 300℃는 수율 배수가 2.4배지만 시간이 10시간이라 늦고, 600℃는 시간이 0.5시간이지만 수율 배수가 0.32배로 줄어요. 450℃가 시간과 수율의 균형이 가장 좋아요.';
    } }
];
var Q2_FACTS = Q2[7].facts;

// ---------- 파트 3. 용액 제조 연구소 ----------
var Q3 = [
  { id: 1, title: '설탕물 제조',
    goal: '0.50 M 설탕물 500 mL를 만들 설탕의 질량을 구해요.',
    req: ['0.50 M 설탕물 500 mL를 만들어요.'],
    facts: ['설탕의 몰질량은 342 g/mol이에요.', '몰 농도(M) = 용질의 몰 수 ÷ 용액의 부피(L)', '목표는 0.50 M 설탕물 500 mL예요.'],
    system: sys('농도 다이얼', ['끓는점 오름 시럽', '설탕물 농도차에 따른 증기 압력 내림']),
    inputs: [num('g', '설탕 질량', 'g', 0, 1000)],
    ans: { g: 85.5 },
    check: function (v) {
      var g = parseNum(v.g), c = g / 342 / 0.5;
      return [row('지금 농도 ' + fmt(c, 3) + ' M (설탕 84에서 87 g이면 통과)', within(g, 84, 87), g < 84 ? '너무 묽어요. 설탕을 더 넣어요.' : '너무 진해요. 설탕을 줄여요.')];
    },
    explain: '정답: 85.5 g. 0.50 M · 0.5 L = 0.25 mol이고, 0.25 · 342 = 85.5 g이에요. 84에서 87 g이면 통과예요.' },

  { id: 2, title: '끓는점 분석',
    goal: '설탕물 A와 B의 끓는점을 각각 구해요.',
    req: ['설탕물 A의 끓는점을 구해요.', '설탕물 B의 끓는점을 구해요.'],
    facts: ['끓는점 오름 ΔTb = Kb · m, Kb = 0.52 ℃·kg/mol', '설탕은 비전해질이라 녹아도 입자가 갈라지지 않아요.', '물의 끓는점은 100℃예요.', '설탕물 A는 0.5 mol/kg, 설탕물 B는 1.0 mol/kg이에요.'],
    system: sys('끓는점 설정기', ['끓는점 오름 시럽', '끊는점 계산기']),
    inputs: [num('a', '설탕물 A의 끓는점', '℃', 0, 200), num('b', '설탕물 B의 끓는점', '℃', 0, 200)],
    ans: { a: 100.26, b: 100.52 },
    check: function (v) {
      var a = parseNum(v.a), b = parseNum(v.b);
      function h(x, lo) { return x < 50 ? '올라간 온도만 적은 것 같아요. 물의 끓는점 100℃에 더해요.' : (x < lo ? '덜 올랐어요. ΔTb = 0.52 · m을 다시 계산해요.' : '너무 많이 올랐어요. ΔTb = 0.52 · m을 다시 계산해요.'); }
      return [
        row('설탕물 A ' + fmt(a, 3) + '℃ (목표 100.25에서 100.27)', within(a, 100.25, 100.27), h(a, 100.25)),
        row('설탕물 B ' + fmt(b, 3) + '℃ (목표 100.51에서 100.53)', within(b, 100.51, 100.53), h(b, 100.51))];
    },
    explain: '정답: A 100.26℃, B 100.52℃. 설탕은 비전해질이라 ΔTb = 0.52 · m이에요. A는 0.52 · 0.5 = 0.26, B는 0.52 · 1.0 = 0.52만큼 올라가요. 물의 끓는점 100℃에 더해요.' },

  { id: 3, title: '증기압 분석',
    goal: '같은 온도의 물, 묽은 설탕물, 진한 설탕물을 증기압이 큰 순서로 놓고, 증기압과 끓는점의 관계를 골라요.',
    req: ['증기압이 큰 순서대로 놓아요.', '증기압이 낮을수록 끓는점이 어떤지 골라요.'],
    facts: ['설탕이 많이 녹을수록 물 표면에서 날아오르는 물 분자가 줄어요.', '액체는 증기압이 바깥 압력과 같아지면 끓어요.'],
    system: sys('증기압 비교기', ['물과 설탕물의 증기 압력 비교', '설탕물 농도차에 따른 증기 압력 내림']),
    inputs: [pick('o1', '증기압이 가장 큰 것', THREE), pick('o2', '두 번째', THREE), pick('o3', '가장 작은 것', THREE), pick('k', '증기압이 낮을수록 끓는점은?', [['hi', '높다'], ['lo', '낮다']])],
    ans: { o1: 'w', o2: 'd', o3: 'c', k: 'hi' },
    check: function (v) {
      var ok = v.o1 === 'w' && v.o2 === 'd' && v.o3 === 'c';
      return [
        row('증기압이 큰 순서: ' + NTH[v.o1] + ', ' + NTH[v.o2] + ', ' + NTH[v.o3], ok, dup3(v) ? '같은 것을 두 번 골랐어요. 세 가지를 한 번씩 골라요.' : '설탕이 많이 녹을수록 증기압이 더 내려가요.'),
        row('증기압이 낮을수록 끓는점은 ' + (v.k === 'hi' ? '높다' : '낮다'), v.k === 'hi', '증기압이 낮으면 바깥 압력과 같아지기까지 더 높은 온도가 필요해요.')];
    },
    explain: '정답: 물, 묽은 설탕물, 진한 설탕물 순이고, 증기압이 낮을수록 끓는점은 높아요. 설탕이 많이 녹을수록 물 표면에서 날아오르는 분자가 줄어서 증기압이 더 내려가요. 증기압이 낮으면 바깥 압력과 같아지는 데 더 높은 온도가 필요해서 끓는점이 올라가요.' },

  { id: 4, title: '삼투 현상',
    goal: 'U자관의 반투막을 사이에 두고 물이 어느 쪽으로 움직이는지, 어느 쪽 수면이 높아지는지 골라요.',
    req: ['물이 이동하는 방향을 골라요.', '수면이 높아지는 쪽을 골라요.'],
    facts: ['U자관 왼쪽은 0.1 M 설탕물, 오른쪽은 0.5 M 설탕물이에요.', '가운데 반투막은 물만 지나가고 설탕은 지나가지 못해요.'],
    system: sys('삼투 관찰기', ['삼투 현상 실험', '삼투압']),
    inputs: [pick('d', '물이 이동하는 방향', [['lr', '왼쪽에서 오른쪽으로'], ['rl', '오른쪽에서 왼쪽으로'], ['no', '움직이지 않아요']]), pick('s', '수면이 높아지는 쪽', [['l', '왼쪽'], ['r', '오른쪽']])],
    ans: { d: 'lr', s: 'r' },
    check: function (v) {
      var D = { lr: '왼쪽에서 오른쪽으로', rl: '오른쪽에서 왼쪽으로', no: '움직이지 않아요' }, S = { l: '왼쪽', r: '오른쪽' };
      return [
        row('물 이동 방향: ' + D[v.d], v.d === 'lr', v.d === 'no' ? '두 쪽의 농도가 달라서 물이 움직여요.' : '반투막은 물만 지나가요. 물이 어느 농도 쪽으로 가는지 다시 생각해 봐요.'),
        row('수면이 높아지는 쪽: ' + S[v.s], v.s === 'r', '물이 들어오는 쪽의 수면이 올라가요.')];
    },
    explain: '정답: 물은 왼쪽에서 오른쪽으로 이동하고, 오른쪽 수면이 높아져요. 반투막은 물만 지나가게 해서, 묽은 쪽(0.1 M)의 물이 진한 쪽(0.5 M)으로 가요. 물이 들어온 오른쪽 수면이 올라가요.' }
];

// ---------- 파트 4. 화학 공정 플랜트 ----------
var EV4 = [
  { id: 'cold', ko: '한파', line: '한파가 와서 어는점 목표가 -7.4℃로 내려갔어요. 소금 비용 한도는 130 g 그대로예요.' },
  { id: 'poison', ko: '촉매 피독', line: '촉매가 피독되어 백금 효율이 떨어졌어요. 정화율 기준을 맞추려면 백금만으로는 부족해요.' },
  { id: 'cyl', ko: '실린더 교체', line: '가스 실린더를 바꿨어요. 아르곤 3 mol과 이산화탄소 1 mol이 들어 있어요.' },
  { id: 'purity', ko: '원료 순도 저하', line: '원료 소금의 순도가 90%로 떨어졌어요. 같은 효과를 내려면 소금이 1/0.9배 더 필요해요.' }];
// 본 가동은 라인 셋(용액, 정화, 가스) 중 의뢰가 요구하는 2개나 3개만 돌려요. 켠 라인의 입력만 받아요
var LINES = [['l1', '용액 라인'], ['l2', '정화 라인'], ['l3', '가스 라인']];
var LINE_SETS = [['l1', 'l2'], ['l1', 'l3'], ['l2', 'l3'], ['l1', 'l2', 'l3']];
function linesOf(cx) { return cx && cx.lines ? cx.lines : ['l1', 'l2', 'l3']; }
function lineNames(ks) { return LINES.filter(function (l) { return ks.indexOf(l[0]) >= 0; }).map(function (l) { return l[1]; }).join(', '); }
function onFn(k) { return function (v) { return v[k] === 'on'; }; }
function needHeat(ev, cx) { return !!(ev && ev.id === 'poison') || !has(cx, PLAT); }
function finInputs(ev, cx) {
  var id = ev ? ev.id : '', fr = [[0.7, '0.7'], [0.8, '0.8'], [0.9, '0.9']], plat = has(cx, PLAT), tg = function (k) { return pick(k, LINES.filter(function (l) { return l[0] === k; })[0][1] + ' 가동', [['on', '켜요'], ['off', '꺼요']], { rr: 1 }); };
  if (id === 'cyl') fr = [[0.7, '0.7'], [0.75, '0.75'], [0.8, '0.8'], [0.9, '0.9']];
  var ins = [tg('l1'), num('g', '제설액 소금 질량', 'g', 0, 300), tg('l2'),
    pick('p', '정화 라인 촉매', plat ? [['yes', '백금 있음'], ['no', '백금 없음']] : [['yes', '백금 있음', '챕터 2 보상이 없어요'], ['no', '백금 없음']])];
  if (needHeat(ev, cx)) ins.push(pick('h', '예열', [['on', '켬'], ['off', '끔']]));
  ins.push(tg('l3'), pick('x', '가스 라인 아르곤 몰분율', fr));
  ins[1].when = onFn('l1'); ins[3].when = onFn('l2'); if (ins.length === 7) { ins[4].when = onFn('l2'); ins[6].when = onFn('l3'); } else ins[5].when = onFn('l3');
  return ins;
}
function finFacts(id, need) { // 공식과 주어진 값만. 켜야 하는 라인의 것만 보여요
  var f = [];
  if (need.indexOf('l1') >= 0) f.push('어는점 = -1.86 · 2 · (' + (id === 'purity' ? '녹은 순수한 소금 g' : 'g') + ' ÷ 58.5), 물 1 kg 기준이에요.', '목표 어는점은 ' + (id === 'cold' ? '-7.4' : '-3.7') + '℃ 이하이고, 소금 비용 한도는 130 g이에요.');
  if (id === 'purity' && need.indexOf('l1') >= 0) f.push('넣는 소금의 90%만 순수한 소금이에요.');
  if (need.indexOf('l3') >= 0) f.push('몰분율 = 아르곤 mol ÷ 전체 mol', id === 'cyl' ? '새 실린더에는 아르곤 3 mol, 이산화탄소 1 mol이 들어 있어요.' : '보호 가스는 아르곤 4 mol, 이산화탄소 1 mol이에요.');
  return f.length ? f : ['정화 라인은 촉매와 온도로 정화율이 정해져요.'];
}
function finAns(ev, cx) {
  var id = ev ? ev.id : '', need = linesOf(cx), a = {}, k;
  for (k = 1; k <= 3; k++) a['l' + k] = need.indexOf('l' + k) >= 0 ? 'on' : 'off';
  if (a.l1 === 'on') a.g = id === 'cold' ? 120 : (id === 'purity' ? 70 : 60);
  if (a.l2 === 'on') { a.p = has(cx, PLAT) ? 'yes' : 'no'; if (needHeat(ev, cx)) a.h = 'on'; }
  if (a.l3 === 'on') a.x = id === 'cyl' ? 0.75 : 0.8;
  return a;
}
var FIN_LO = { cold: 117 }, FIN_TG = { cold: -7.4 };
var Q4 = [
  { id: 1, title: '시럽 농축',
    goal: '물 1 kg에 설탕을 녹여, 끓는점이 목표가 되는 설탕의 질량을 구해요.',
    req: ['끓는점을 100.26℃로 맞춰요.', '너무 많이 넣으면 시럽이 타요.'],
    facts: ['물은 1 kg이고, 설탕의 몰질량은 342 g/mol이에요.', '끓는점 오름 ΔTb = Kb · m, Kb = 0.52 ℃·kg/mol', '물의 끓는점은 100℃, 목표 끓는점은 100.26℃예요.'],
    system: sys('끓는점 설정기', ['끓는점 오름 시럽', '끊는점 계산기', '설탕물 농도차에 따른 증기 압력 내림']),
    inputs: [num('g', '설탕 질량', 'g', 0, 1000)],
    ans: { g: 171 },
    check: function (v) {
      var g = parseNum(v.g), bp = 100 + 0.52 * (g / 342);
      return [row('끓는점 ' + fmt(bp, 3) + '℃ (설탕 162에서 180 g이면 통과)', within(g, 162, 180), g < 162 ? '끓는점이 덜 올랐어요. 설탕을 더 넣어요.' : '시럽이 타요. 설탕을 줄여요.')];
    },
    explain: '정답: 171 g. ΔTb = 100.26 - 100 = 0.26℃이고 ΔTb = 0.52 · m이니 m = 0.5 mol/kg이에요. 물 1 kg에 0.5 mol이면 0.5 · 342 = 171 g이에요. 162에서 180 g이면 통과예요.' },

  { id: 2, title: '증류탑 순서 맞추기',
    goal: '아세톤, 에탄올, 물을 증류탑에서 먼저 나오는 순서대로 놓아요.',
    req: ['먼저 나오는 순서대로 놓아요.'],
    facts: ['먼저 나오는 물질은 분자끼리 끌어당기는 힘이 약해서 낮은 온도에서 끓는 물질이에요.', '물은 분자 하나가 수소 결합을 여러 개 만들 수 있어요. 에탄올은 수소 결합을 하고, 아세톤은 분자끼리 수소 결합을 하지 않아요.'],
    system: sys('분자 끌림 분석기', ['분자 끌림', '수소링크']),
    inputs: [pick('o1', '가장 먼저 나오는 것', [['a', '아세톤'], ['e', '에탄올'], ['h', '물']]), pick('o2', '두 번째', [['a', '아세톤'], ['e', '에탄올'], ['h', '물']]), pick('o3', '가장 늦게 나오는 것', [['a', '아세톤'], ['e', '에탄올'], ['h', '물']])],
    ans: { o1: 'a', o2: 'e', o3: 'h' },
    check: function (v) {
      return [row('나오는 순서: ' + NTH[v.o1] + ', ' + NTH[v.o2] + ', ' + NTH[v.o3], v.o1 === 'a' && v.o2 === 'e' && v.o3 === 'h', dup3(v) ? '같은 것을 두 번 골랐어요. 세 가지를 한 번씩 골라요.' : '분자끼리 끌어당기는 힘이 약한 것부터 나와요. 수소 결합이 많을수록 늦게 나와요.')];
    },
    explain: '정답: 아세톤, 에탄올, 물. 아세톤(약 56℃)은 분자끼리 수소 결합을 못 해서 끌어당기는 힘이 가장 약해요. 에탄올(약 78℃)은 수소 결합을 하고, 물(100℃)은 수소 결합이 가장 많아서 가장 늦게 나와요.' },

  { id: 3, title: '제설액 설계',
    goal: '물 1 kg에 소금(NaCl)을 녹여, 어는점이 목표 이하가 되면서 비용 한도를 넘지 않는 소금의 질량을 구해요.',
    req: ['어는점을 -3.7℃ 이하로 낮추되 소금 비용 한도 130 g을 넘지 않아요.'],
    facts: ['어는점 내림 ΔTf = Kf · m, Kf = 1.86 ℃·kg/mol', 'NaCl은 물에서 입자 2개로 갈라져요(2배).', '물은 1 kg이고, NaCl의 몰질량은 58.5 g/mol이에요.', '어는점 = -1.86 · 2 · (g ÷ 58.5)', '목표 어는점은 -3.7℃ 이하이고, 비용 한도는 소금 130 g이에요.'],
    system: sys('제설액 설계기', ['소금제설사', '삼투압']),
    inputs: [num('g', '소금 질량', 'g', 0, 300)],
    ans: { g: 60 },
    check: function (v) {
      var g = parseNum(v.g), f = -1.86 * 2 * g / 58.5;
      return [
        row('어는점 ' + fmt(f, 2) + '℃ (목표 -3.7℃ 이하, 소금 59 g 이상이면 통과)', g >= 59 - 1e-9, '어는점이 아직 목표보다 높아요. 소금을 더 넣어요.'),
        row('소금 ' + fmt(g, 1) + ' g (비용 한도 130 g 이하)', g <= 130 + 1e-9, '비용 한도를 넘었어요. 소금을 줄여요.')];
    },
    explain: '정답 예: 60 g. 어는점 = -1.86 · 2 · (g ÷ 58.5)예요. 약 58.2 g이면 -3.7℃에 닿고, 여유를 두어 59 g 이상을 기준으로 해요. 비용 한도는 130 g이에요. 60 g이면 -3.82℃예요.' },

  { id: 4, title: '속도식 찾기',
    goal: '실험표를 보고 NO₂와 CO의 반응 차수를 구하고, 차수를 반응식 계수로 정할 수 있는지 골라요.',
    req: ['NO₂의 차수와 CO의 차수를 구해요.', '차수를 반응식 계수로 정할 수 있는지 골라요.'],
    facts: ['실험 1: [NO₂] 0.1 M, [CO] 0.1 M, 상대 속도 1', '실험 2: [NO₂] 0.2 M, [CO] 0.1 M, 상대 속도 4', '실험 3: [NO₂] 0.1 M, [CO] 0.2 M, 상대 속도 1', '속도 = k · [NO₂]^m · [CO]^n일 때 m과 n이 차수예요.'],
    system: sys('반응 차수 판별기', ['반응 차수 판별', '농도와 반응 속도 관계 실험']),
    inputs: [num('a', 'NO₂의 차수', '차', 0, 5), num('b', 'CO의 차수', '차', 0, 5), pick('c', '차수는 반응식 계수로 정할 수 있나요?', YN)],
    ans: { a: 2, b: 0, c: 'no' },
    check: function (v) {
      var a = parseNum(v.a), b = parseNum(v.b);
      return [
        row('NO₂ 차수 ' + fmt(a, 2), eq(a, 2), '[CO]는 그대로 두고 [NO₂]만 2배로 한 실험 1과 2를 비교해요. 속도가 몇 배가 됐나요?'),
        row('CO 차수 ' + fmt(b, 2), eq(b, 0), '[NO₂]는 그대로 두고 [CO]만 2배로 한 실험 1과 3을 비교해요.'),
        row('계수로 정할 수 있나요? ' + (v.c === 'yes' ? '예' : '아니오'), v.c === 'no', '차수는 실험으로 구해요. 실험 3에서 CO를 늘려도 속도가 그대로였어요.')];
    },
    explain: '정답: NO₂ 2차, CO 0차, 아니오. 실험 1과 2에서 [NO₂]가 2배일 때 속도가 4배라서 2차예요. 실험 1과 3에서 [CO]가 2배여도 속도가 그대로라서 0차예요. 반응식에서 CO의 계수는 1이지만 차수는 0이라서, 차수는 계수로 정할 수 없고 실험으로 구해요.' },

  { id: 5, title: '촉매 변환기',
    goal: '시동 직후 저온에서도 배기가스가 잘 정화되도록, 활성화 에너지와 촉매의 효과를 골라요.',
    req: ['활성화 에너지를 낮추는 것을 골라요.', '촉매를 쓸 때 생성물의 최종 양을 골라요.'],
    facts: ['시동 직후에는 배기가스가 차가워서 반응이 느려요.', '활성화 에너지는 반응이 시작되려면 넘어야 하는 에너지 언덕이에요.'],
    system: sys('촉매 변환기', ['촉매와 유효충돌', '볼츠만 부스터']),
    inputs: [pick('a', '(가) 활성화 에너지를 낮추는 것은?', [['heat', '예열 온도 올리기'], ['cat', '백금 촉매 모듈'], ['both', '둘 다']]), pick('b', '(나) 촉매를 쓰면 생성물의 최종 양은?', [['more', '늘어요'], ['less', '줄어요'], ['same', '그대로']])],
    ans: { a: 'cat', b: 'same' },
    check: function (v) {
      var A = { heat: '예열 온도 올리기', cat: '백금 촉매 모듈', both: '둘 다' }, B = { more: '늘어요', less: '줄어요', same: '그대로' };
      return [
        row('(가) ' + A[v.a], v.a === 'cat', '예열은 분자의 에너지를 높일 뿐이에요. 에너지 언덕 자체를 낮추는 것은 둘 중 하나예요.'),
        row('(나) ' + B[v.b], v.b === 'same', '촉매는 정반응과 역반응을 똑같이 빠르게 해요. 최종 양이 달라질까요?')];
    },
    explain: '정답: (가) 백금 촉매 모듈, (나) 그대로. 예열은 분자의 에너지를 높여 유효충돌을 늘릴 뿐 활성화 에너지는 그대로예요. 촉매는 활성화 에너지를 낮춰 반응을 빠르게 하지만, 정반응과 역반응을 똑같이 빠르게 해서 최종 양은 바꾸지 않아요.' },

  { id: 6, title: '농도 타이머',
    goal: '용액이 뿌옇게 되는 시간이 목표 20초가 되도록 염산의 농도를 정해요.',
    req: ['뿌옇게 되는 시간을 20초로 맞춰요.'],
    facts: ['염산 0.5 M에서 용액이 뿌옇게 되는 데 60초가 걸려요.', '시간은 염산 농도에 반비례해요.', '시간 · 농도는 일정해요(60 · 0.5).', '목표 시간은 20초예요.'],
    system: sys('앙금 타이머', ['앙금 생성 반응 속도', '농도와 반응 속도 관계 실험']),
    inputs: [num('c', '염산 농도', 'M', 0.01, 10)],
    ans: { c: 1.5 },
    check: function (v) {
      var c = parseNum(v.c), t = 30 / c;
      return [row('뿌옇게 되는 시간 ' + fmt(t, 1) + '초 (염산 1.45에서 1.55 M이면 통과)', within(c, 1.45, 1.55), c < 1.45 ? '아직 느려요. 염산을 더 진하게 해요.' : '너무 빨라요. 염산을 묽게 해요.')];
    },
    explain: '정답: 1.5 M. 시간이 농도에 반비례하니 시간 · 농도 = 60 · 0.5 = 30이에요. 목표 20초이면 농도 = 30 ÷ 20 = 1.5 M이에요. 1.45에서 1.55 M이면 통과예요.' },

  { id: 7, title: '보호 가스 혼합',
    goal: '아르곤과 이산화탄소를 섞은 보호 가스에서 각 기체의 부분 압력을 구해요.',
    req: ['아르곤의 부분 압력을 구해요.', '이산화탄소의 부분 압력을 구해요.'],
    facts: ['아르곤 4 mol, 이산화탄소 1 mol이 섞여 있고, 전체 압력은 5 atm이에요.', '몰분율 = 그 기체의 mol ÷ 전체 mol', '부분 압력 = 몰분율 · 전체 압력'],
    system: sys('혼합 기체 분석기', ['혼합 기체 부분압력 분석기', '압축 마스터']),
    inputs: [num('a', '아르곤의 부분 압력', 'atm', 0, 20), num('b', '이산화탄소의 부분 압력', 'atm', 0, 20)],
    ans: { a: 4, b: 1 },
    check: function (v) {
      var a = parseNum(v.a), b = parseNum(v.b);
      return [
        row('아르곤 ' + fmt(a, 2) + ' atm (목표 3.9에서 4.1)', within(a, 3.9, 4.1), '몰분율에 전체 압력을 곱해요. 아르곤은 전체 5 mol 중 몇 mol인가요?'),
        row('이산화탄소 ' + fmt(b, 2) + ' atm (목표 0.9에서 1.1)', within(b, 0.9, 1.1), '몰분율에 전체 압력을 곱해요. 이산화탄소는 전체 5 mol 중 몇 mol인가요?')];
    },
    explain: '정답: 아르곤 4 atm, 이산화탄소 1 atm. 전체는 5 mol이고, 아르곤의 몰분율은 4 ÷ 5 = 0.8이라서 0.8 · 5 = 4 atm이에요. 이산화탄소는 1 ÷ 5 = 0.2이라서 0.2 · 5 = 1 atm이에요. 부분 압력을 모두 더하면 전체 압력 5 atm이 돼요.' },

  { id: 8, title: '공정 본 가동', final: true, lines: true,
    goal: '용액, 정화, 가스 세 라인 중 이번 의뢰가 요구하는 라인을 골라 켜고, 조건을 정해서 공정을 본 가동해요. 켠 라인이 모두 기준을 넘어야 해요.',
    req: ['이번 의뢰는 용액 라인, 정화 라인, 가스 라인을 모두 돌려요. 필요 없는 라인은 꺼요.', '용액 라인: 어는점이 목표 -3.7℃ 이하이고 소금이 130 g 이하여야 해요.', '정화 라인: 정화율이 기준을 넘어야 해요.', '가스 라인: 보호 가스에 알맞은 아르곤 몰분율을 골라요.'],
    facts: finFacts('', ['l1', 'l2', 'l3']),
    inputs: finInputs(null),
    ans: finAns(null),
    variant: function (ev, cx) {
      var id = ev ? ev.id : '', need = linesOf(cx), o = { inputs: finInputs(ev, cx), ans: finAns(ev, cx) }, r = [];
      var tg = id === 'cold' ? '-7.4' : '-3.7';
      r.push('이번 의뢰는 ' + lineNames(need) + '을 돌려요. 필요 없는 라인은 꺼요.');
      if (need.indexOf('l1') >= 0) r.push('용액 라인: ' + (id === 'purity' ? '순도 90%를 따져서 ' : '') + '어는점이 목표 ' + tg + '℃ 이하이고 소금이 130 g 이하여야 해요.');
      if (need.indexOf('l2') >= 0) r.push('정화 라인: 정화율이 기준을 넘어야 해요.');
      if (need.indexOf('l3') >= 0) r.push(id === 'cyl' ? '가스 라인: 새 실린더(아르곤 3 mol, 이산화탄소 1 mol)에 맞는 아르곤 몰분율을 골라요.' : '가스 라인: 보호 가스에 알맞은 아르곤 몰분율을 골라요.');
      o.req = r;
      o.facts = finFacts(id, need);
      return o;
    },
    check: function (v, ev, cx) {
      var id = ev ? ev.id : '', need = linesOf(cx), on = LINES.map(function (l) { return l[0]; }).filter(function (k) { return v[k] === 'on'; });
      var miss = need.some(function (k) { return on.indexOf(k) < 0; }), extra = on.some(function (k) { return need.indexOf(k) < 0; });
      var rows = [row('가동 라인: ' + (on.length ? lineNames(on) : '없음'), !miss && !extra, miss ? '의뢰가 요구한 라인이 꺼져 있어요. 의뢰 내용을 다시 읽어요.' : '이번 의뢰에 필요 없는 라인이 켜져 있어요. 요구한 라인만 돌려요.')];
      if (on.indexOf('l1') >= 0 && need.indexOf('l1') >= 0) {
        var g = parseNum(v.g), eff = g * (id === 'purity' ? 0.9 : 1), lo = FIN_LO[id] || 59, tg = FIN_TG[id] || -3.7;
        rows.push(row('용액 라인: 어는점 ' + fmt(-1.86 * 2 * eff / 58.5, 2) + '℃ (목표 ' + tg + '℃ 이하), 소금 ' + fmt(g, 1) + ' g (한도 130 g)', eff >= lo - 1e-9 && g <= 130 + 1e-9, g > 130 ? '소금 비용 한도 130 g을 넘었어요.' : (id === 'purity' ? '어는점이 아직 목표보다 높아요. 순도가 90%라서 넣은 소금이 다 순수하지 않아요.' : '어는점이 아직 목표보다 높아요. 소금을 더 넣어요.')));
      }
      if (on.indexOf('l2') >= 0 && need.indexOf('l2') >= 0) {
        var plat = has(cx, PLAT), heat = needHeat(ev, cx), pOk = heat ? ((!plat || v.p === 'yes') && v.h === 'on') : v.p === 'yes';
        rows.push(row('정화 라인: 백금 ' + (v.p === 'yes' ? '있음' : '없음') + (heat ? ', 예열 ' + (v.h === 'on' ? '켬' : '끔') : ''), pOk, !plat ? '백금 촉매 모듈이 없어요. 다른 방법으로 정화율을 올려야 해요.' : (v.p !== 'yes' ? '백금이 없으면 정화율이 기준에 못 미쳐요.' : '촉매가 피독돼서 효율이 떨어졌어요. 다른 조건도 함께 살펴봐요.')));
      }
      if (on.indexOf('l3') >= 0 && need.indexOf('l3') >= 0) {
        var x = Number(v.x), xOk = id === 'cyl' ? eq(x, 0.75) : within(x, 0.75, 0.85);
        rows.push(row('가스 라인: 아르곤 몰분율 ' + fmt(x, 2) + ' (목표 ' + (id === 'cyl' ? '0.75' : '0.75에서 0.85') + ')', xOk, id === 'cyl' ? '새 실린더는 아르곤 3 mol, 이산화탄소 1 mol이에요. 몰분율을 다시 계산해요.' : '아르곤 4 mol, 이산화탄소 1 mol이면 몰분율이 몇인지 계산해 봐요.'));
      }
      return rows;
    },
    explain: function (ev, cx) {
      var id = ev ? ev.id : '', a = finAns(ev, cx), need = linesOf(cx), p = [];
      if (a.l1 === 'on') p.push('용액 라인은 소금 ' + a.g + ' g(어는점 = -1.86 · 2 · (순수한 소금 g ÷ 58.5)이고, 목표는 ' + (FIN_TG[id] || -3.7) + '℃ 이하에 소금 130 g 이하예요. ' + (id === 'cold' ? '순수한 소금은 약 116.4 g이면 -7.4℃에 닿고, 여유를 두어 117 g 이상을 기준으로 해요' : '순수한 소금은 약 58.2 g이면 -3.7℃에 닿고, 여유를 두어 59 g 이상을 기준으로 해요') + (id === 'purity' ? '(순도 90%라서 넣는 소금은 약 66 g 이상)' : '') + ')');
      if (a.l2 === 'on') p.push('정화 라인은 ' + (a.p === 'yes' ? '백금 있음' : '백금 없음') + (a.h ? ', 예열 켬' : '') + '(' + (!has(cx, PLAT) ? '백금 촉매 모듈이 없어서 예열로 정화율을 올려요' : (a.h ? '촉매가 피독돼서 백금과 예열을 함께 써요' : '백금 촉매가 필요해요')) + ')');
      if (a.l3 === 'on') p.push('가스 라인은 아르곤 몰분율 ' + a.x + '(' + (id === 'cyl' ? '3 ÷ 4 = 0.75' : '4 ÷ 5 = 0.8 근처') + '여야 해요)');
      return '정답 예: 이번 의뢰는 ' + lineNames(need) + '만 켜요. ' + p.join('. ') + '.';
    } }
];

// ---------- 시제품 만들기 전 미리보기. 판정(check)이 이미 계산하는 값만 같은 식으로 보여 주고, 통과와 미달은 말하지 않아요 ----------
// 돌려주는 값: { m: 그림에 쓰는 값, line: 한 줄 글(없으면 빈 글), nums: 그 글에 든 수치 글자들 }
function decayTime(T) { return 80 / Math.pow(2, (T - 20) / 10); }
function sugarConc(g) { return g / 342 / 0.5; }
function syrupBp(g) { return 100 + 0.52 * (g / 342); }
function saltFp(g) { return -1.86 * 2 * g / 58.5; }
function clotTime(c) { return 30 / c; }
function pk(v, k) { return v && v[k] != null ? String(v[k]) : ''; }
function nm(v, k) { return v && v[k] != null ? parseNum(v[k]) : NaN; }
function ok(n) { return !isNaN(n); }
function mk(m, parts) { // parts: [[글, 수치 글자]...]
  return { m: m, line: parts.map(function (p) { return p[0]; }).join(', '), nums: parts.map(function (p) { return p[1]; }) };
}
var LIVE = {
  'p2.1': function (v) {
    var a = nm(v, 'a'), b = nm(v, 'b'), c = nm(v, 'c'), p = [];
    if (ok(a)) p.push(['평균 소모 속도 ' + fmt(a, 4) + ' M/분', fmt(a, 4)]);
    if (ok(b)) p.push(['반응 속도 ' + fmt(b, 4) + ' M/분', fmt(b, 4)]);
    if (ok(c)) p.push(['어림한 20분 농도 ' + fmt(c, 3) + ' M', fmt(c, 3)]);
    return mk({ a: ok(a) ? a : null }, p);
  },
  'p2.2': function (v) {
    var T = pk(v, 't') === '' ? NaN : Number(v.t);
    return mk({ T: ok(T) ? T : null }, ok(T) ? [['분해 시간 ' + fmt(decayTime(T), 2) + '분', fmt(decayTime(T), 2)]] : []);
  },
  'p2.3': function (v) { return mk({ a: pk(v, 'a'), b: pk(v, 'b') }, []); },
  'p2.4': function (v) {
    var a = pk(v, 'a'), tt = pk(v, 't'), T = tt === '' ? 20 : Number(tt), ad = a || 'none', s = shelfOf(ad, T), both = !!(a && tt);
    return mk({ hl: s / 3, ready: both }, both ? [['유통기한 ' + fmt(s, 1) + '개월', fmt(s, 1)]] : []);
  },
  'p2.5': function (v) {
    var t = nm(v, 't');
    return mk({ t: ok(t) && t >= 0 && t <= 10 ? t : null, d: pk(v, 'd') }, ok(t) ? [['평형 도달 시각 ' + fmt(t, 2) + '분', fmt(t, 2)]] : []);
  },
  'p2.6': function (v) { return mk({ a: pk(v, 'a'), b: pk(v, 'b'), k: pk(v, 'k') }, []); },
  'p2.7': function (v) {
    var T = pk(v, 't') === '' ? NaN : Number(v.t);
    return mk({ T: ok(T) ? T : null, c: pk(v, 'c') }, []);
  },
  'p2.8': function (v, ev) {
    var p = pk(v, 'p'), t = pk(v, 't');
    return mk({ p: p ? Number(p) : 0, T: t ? Number(t) : null, c: pk(v, 'c'), s: pk(v, 's') }, []);
  },
  'p3.1': function (v) {
    var g = nm(v, 'g');
    return mk({ g: ok(g) ? g : 0, c: ok(g) ? sugarConc(g) : 0 }, ok(g) ? [['지금 농도 ' + fmt(sugarConc(g), 3) + ' M', fmt(sugarConc(g), 3)]] : []);
  },
  'p3.2': function (v) {
    var a = nm(v, 'a'), b = nm(v, 'b'), p = [];
    if (ok(a)) p.push(['설탕물 A ' + fmt(a, 3) + '℃', fmt(a, 3)]);
    if (ok(b)) p.push(['설탕물 B ' + fmt(b, 3) + '℃', fmt(b, 3)]);
    return mk({ a: ok(a) ? a : null, b: ok(b) ? b : null }, p);
  },
  'p3.3': function (v) { return mk({ o: [pk(v, 'o1'), pk(v, 'o2'), pk(v, 'o3')], k: pk(v, 'k') }, []); },
  'p3.4': function (v) { return mk({ d: pk(v, 'd'), s: pk(v, 's') }, []); },
  'p4.1': function (v) {
    var g = nm(v, 'g');
    return mk({ g: ok(g) ? g : 0, bp: ok(g) ? syrupBp(g) : 100 }, ok(g) ? [['끓는점 ' + fmt(syrupBp(g), 3) + '℃', fmt(syrupBp(g), 3)]] : []);
  },
  'p4.2': function (v) { return mk({ o: [pk(v, 'o1'), pk(v, 'o2'), pk(v, 'o3')] }, []); },
  'p4.3': function (v) {
    var g = nm(v, 'g');
    return mk({ g: ok(g) ? g : 0, f: ok(g) ? saltFp(g) : 0 }, ok(g) ? [['어는점 ' + fmt(saltFp(g), 2) + '℃', fmt(saltFp(g), 2)]] : []);
  },
  'p4.4': function (v) {
    var a = nm(v, 'a'), b = nm(v, 'b'), p = [];
    if (ok(a)) p.push(['NO₂ 차수 ' + fmt(a, 2), fmt(a, 2)]);
    if (ok(b)) p.push(['CO 차수 ' + fmt(b, 2), fmt(b, 2)]);
    return mk({ a: ok(a) && a >= 0 && a <= 5 ? a : null, b: ok(b) && b >= 0 && b <= 5 ? b : null }, p);
  },
  'p4.5': function (v) { return mk({ a: pk(v, 'a'), b: pk(v, 'b') }, []); },
  'p4.6': function (v) {
    var c = nm(v, 'c'), good = ok(c) && c > 0;
    return mk({ c: good ? c : 0, t: good ? clotTime(c) : null }, good ? [['뿌옇게 되는 시간 ' + fmt(clotTime(c), 1) + '초', fmt(clotTime(c), 1)]] : []);
  },
  'p4.7': function (v) {
    var a = nm(v, 'a'), b = nm(v, 'b'), p = [];
    if (ok(a)) p.push(['아르곤 ' + fmt(a, 2) + ' atm', fmt(a, 2)]);
    if (ok(b)) p.push(['이산화탄소 ' + fmt(b, 2) + ' atm', fmt(b, 2)]);
    return mk({ a: ok(a) ? a : 0, b: ok(b) ? b : 0 }, p);
  },
  'p4.8': function (v, ev) {
    var g = nm(v, 'g'), eff = ok(g) ? g * (ev && ev.id === 'purity' ? 0.9 : 1) : 0, x = pk(v, 'x');
    var on = pk(v, 'l1') === 'on' && ok(g);
    return mk({ g: ok(g) ? g : 0, f: saltFp(eff), p: pk(v, 'p'), h: pk(v, 'h'), x: x === '' ? null : Number(x), l1: pk(v, 'l1'), l2: pk(v, 'l2'), l3: pk(v, 'l3') }, on ? [['용액 라인: 어는점 ' + fmt(saltFp(eff), 2) + '℃', fmt(saltFp(eff), 2)]] : []);
  }
};
function live(pid, qid, v, ev) { var f = LIVE[pid + '.' + qid]; return f ? f(v || {}, ev || null) : null; }

// ---------- 파트 목록 ----------
var PARTS = [
  { id: 'p2', name: '반응 속도와 화학 평형', sub: '빠르게 만들까, 많이 만들까, 미션 8개에 도전하세요', blurb: '반응 속도와 화학 평형으로 과산화 수소와 암모니아를 만들어요.',
    brief: '소독용 과산화 수소와 산업용 암모니아를 만드는 의뢰예요. 먼저 과산화 수소가 얼마나 빨리 분해되는지 재고 조절해요. 다음으로 암모니아 플랜트에서 평형을 읽고, 빠르게 만들까 많이 만들까를 정해 마지막에 플랜트를 본 가동해요.',
    quests: Q2, events: EV2,
    chapters: [{ n: 1, name: '반응 속도 연구동 (과산화 수소)', from: 0, to: 3, reward: { item: IRON, need: 2, line: '촉매 스위치가 철 촉매로 진화했어요. 미션 7과 8에서 철 촉매를 쓸 수 있어요.' } },
               { n: 2, name: '화학 평형 플랜트 (암모니아)', from: 4, to: 7 }] },
  { id: 'p3', name: '용액 제조 연구소', sub: '용액의 성질을 풀어 보는 미션 4개에 도전하세요', blurb: '설탕물로 농도, 끓는점, 증기압, 삼투 현상을 알아봐요.',
    brief: '한 연구소 안에서 설탕물을 만들고 분석하는 의뢰예요. 정해진 농도로 설탕물을 만들고, 끓는점과 증기압을 따져 보고, 마지막으로 반투막을 사이에 둔 삼투 현상을 관찰해요.',
    quests: Q3, events: null, chapters: null },
  { id: 'p4', name: '화학 공정 플랜트', sub: '용액, 반응 속도, 기체, 미션 8개에 도전하세요', blurb: '용액, 반응 속도, 기체를 모두 써서 공정을 본 가동해요.',
    brief: '용액, 반응 속도, 기체를 모두 쓰는 화학 공정 플랜트 의뢰예요. 용액 공정동과 반응 속도 연구동을 거쳐, 기체 분석과 공정 본 가동까지 세 챕터를 풀어요.',
    quests: Q4, events: EV4,
    chapters: [{ n: 1, name: '용액 공정동', from: 0, to: 2, reward: { item: '증류 순서표', line: '증류 순서표를 얻었고, 챕터 3 본 가동에서 분리기로 써요.' } },
               { n: 2, name: '반응 속도 연구동', from: 3, to: 5, reward: { item: PLAT, need: 4, line: '백금 촉매 모듈을 얻었어요. 챕터 3 본 가동의 정화 라인에서 백금을 쓸 수 있어요.' } },
               { n: 3, name: '기체 분석 및 본 가동', from: 6, to: 7 }] }
];
function partById(id) { return PARTS.filter(function (p) { return p.id === id; })[0] || null; }
function chapterAt(part, i) { return (part.chapters || []).filter(function (c) { return i >= c.from && i <= c.to; })[0] || null; }
function ptsPer(part) { return Math.round(100 / part.quests.length); }

// ---------- 퀘스트 보기(이벤트로 바뀐 입력과 요구 조건을 합친 것), 판정 ----------
function view(q, ev, cx) {
  var o = {}, k, x = q.variant ? q.variant(ev || null, cx) : null;
  for (k in q) o[k] = q[k];
  if (x) for (k in x) o[k] = x[k];
  o.explain = typeof q.explain === 'function' ? q.explain(ev || null, cx) : q.explain;
  return o;
}
function inputError(w, values) {
  for (var i = 0; i < w.inputs.length; i++) {
    var inp = w.inputs[i], v = values ? values[inp.key] : undefined;
    if (inp.when && !inp.when(values || {})) continue;
    if (inp.type === 'choice') {
      if (!inp.options.some(function (o) { return !o[2] && String(o[0]) === String(v); })) return '하나를 골라 주세요.'; // o[2] 가 있으면 잠긴 선택지예요
    } else {
      var n = parseNum(v);
      if (isNaN(n)) return '쉼표 없이 숫자로 적어 주세요.';
      if (n < inp.min || n > inp.max) return inp.min + '에서 ' + inp.max + ' 사이의 숫자로 적어 주세요.';
    }
  }
  return '';
}
function evalQ(q, values, ev, cx) {
  var w = view(q, ev, cx), bad = inputError(w, values);
  if (bad) return { invalid: true, msg: bad, pass: false, rows: [] };
  var rows = w.check(values, ev || null, cx);
  return { invalid: false, pass: rows.every(function (r) { return r.ok; }), rows: rows, after: w.after || '' };
}

// ---------- 진행 상태 ----------
var TRIES_M = 2;
function newRun(part, rnd) {
  var r = { part: part, idx: 0, tries: 0, pts: [], settled: false, over: null, ev: null, lines: null, items: [], rnd: rnd || Math.random };
  enter(r);
  return r;
}
function cur(run) { return run.part.quests[run.idx]; }
function cxOf(run) { return { items: run.items, lines: run.lines }; }
function enter(run) { // 미션을 열 때: 최종 미션이면 이벤트를 하나 무작위로 고르고, 이벤트가 있는 중간 미션은 절반 확률로 걸려요. 본 가동 의뢰가 요구하는 라인도 여기서 정해요
  var q = cur(run), ev = run.part.events;
  run.ev = q.final && ev && ev.length ? ev[Math.min(ev.length - 1, Math.floor(run.rnd() * ev.length))] : (!q.final && q.evs && run.rnd() < 0.5 ? q.evs[0] : null);
  run.lines = q.lines ? LINE_SETS[Math.min(LINE_SETS.length - 1, Math.floor(run.rnd() * LINE_SETS.length))].slice() : null;
}
function setEvent(run, id) { // 최종 미션은 파트 이벤트 중에서, 이벤트가 있는 중간 미션은 그 미션의 이벤트나 'none'(없음)을 지정해요
  var q = cur(run), pool = q.final ? (run.part.events || []) : (q.evs || []), e = pool.filter(function (x) { return x.id === id; })[0];
  if (!e && id === 'none' && !q.final && q.evs) e = { id: 'none' };
  if (!e) return null;
  run.ev = e.id === 'none' ? null : e; run.tries = 0; run.settled = false; run.over = null; return e;
}
function setLines(run, ks) { // 최종 미션의 요구 라인을 2개나 3개로 지정해요
  var q = cur(run), ok = !!q.lines && ks && ks.length >= 2 && ks.length <= 3 && ks.every(function (k, i) { return /^l[1-3]$/.test(k) && ks.indexOf(k) === i; });
  if (!ok) return null;
  run.lines = ks.slice().sort(); run.tries = 0; run.settled = false; run.over = null; return run.lines;
}
function scoreOf(run) { var s = 0, n = run.part.quests.length; for (var i = 0; i < n; i++) if (run.pts[i] > 0) s++; return Math.round(s * 100 / n); } // pts 는 통과 1, 미달 0
function submit(run, values) {
  if (run.over || run.settled) return { invalid: true, msg: '이미 끝난 미션이에요.', pass: false, rows: [] };
  var q = cur(run), e = evalQ(q, values, run.ev, cxOf(run));
  if (e.invalid) return e;
  run.tries++;
  var out = { invalid: false, pass: e.pass, rows: e.rows, tries: run.tries, retry: false };
  if (e.pass) { run.pts[run.idx] = 1; run.settled = true; out.pts = run.pts[run.idx]; if (e.after) out.after = e.after; }
  else if (run.tries < TRIES_M) out.retry = true;
  else { run.pts[run.idx] = 0; run.settled = true; out.pts = 0; out.explain = view(q, run.ev, cxOf(run)).explain; }
  return out;
}
// 끝난 미션에서 다음으로. 돌려주는 값: {over, reward}. reward 는 방금 끝낸 챕터의 보상(없으면 null)
function next(run) {
  if (!run.settled || run.over) return null;
  var ch = chapterAt(run.part, run.idx), rw = null;
  if (ch && ch.to === run.idx && ch.reward && run.idx + 1 < run.part.quests.length && (ch.reward.need == null || run.pts[ch.reward.need] > 0)) { run.items.push(ch.reward.item); rw = ch; } // need: 보상을 받으려면 통과해야 하는 미션 번호(0부터)
  if (run.idx + 1 >= run.part.quests.length) { run.over = finish(run); return { over: true, reward: null }; }
  run.idx++; run.tries = 0; run.settled = false; enter(run);
  return { over: false, reward: rw };
}
function jumpTo(run, i) { run.idx = Math.max(0, Math.min(run.part.quests.length - 1, i)); run.tries = 0; run.settled = false; run.over = null; enter(run); }

// ---------- 점수, 등급 (B 이상 승인) ----------
var GRADES_M = [
  { g: 'S', min: 90, range: '90점 이상', ok: true, line: '거의 모든 미션을 통과했어요. 의뢰한 곳이 결과를 승인했어요.' },
  { g: 'A', min: 80, range: '80점에서 89점', ok: true, line: '잘했어요. 작은 보완만 하면 돼요. 승인이에요.' },
  { g: 'B', min: 60, range: '60점에서 79점', ok: true, line: '기준선 60점을 넘었어요. 약점은 있지만 승인이에요.' },
  { g: 'C', min: 40, range: '40점에서 59점', ok: false, line: '아직 기준선에 못 미쳐요. 불승인이에요. 해설을 복습하고 다시 도전해요.' },
  { g: 'D', min: 20, range: '20점에서 39점', ok: false, line: '기준을 많이 놓쳤어요. 불승인이에요. 계산 과정을 다시 살펴보고 도전해요.' },
  { g: 'F', min: 0, range: '0점에서 19점', ok: false, line: '거의 통과하지 못했어요. 불승인이에요. 미션마다 해설을 읽고 다시 해 봐요.' }];
var DISCLAIMER_M = '이 결과는 게임 속 평가예요. 실제 공정의 안전이나 효율을 뜻하지 않아요.';
function gradeOf(score) { for (var i = 0; i < GRADES_M.length; i++) if (score >= GRADES_M[i].min) return GRADES_M[i]; return GRADES_M[GRADES_M.length - 1]; }
function finish(run) { var s = scoreOf(run), g = gradeOf(s); return { score: s, grade: g.g, approved: g.ok, line: g.line, title: g.ok ? '승인' : '불승인' }; }

return { parts: PARTS, partById: partById, chapterAt: chapterAt, ptsPer: ptsPer, view: view, inputError: inputError, evalQ: evalQ, newRun: newRun, cur: cur, cx: cxOf, enter: enter, setEvent: setEvent, setLines: setLines,
  submit: submit, next: next, jumpTo: jumpTo, scoreOf: scoreOf, gradeOf: gradeOf, finish: finish, GRADES: GRADES_M, DISCLAIMER: DISCLAIMER_M, SHELF_TARGET: SHELF_TARGET, shelfOf: shelfOf,
  plantScore: plantScore, plantGoal: plantGoal,
  live: live, decayTime: decayTime, sugarConc: sugarConc, syrupBp: syrupBp, saltFp: saltFp, clotTime: clotTime };
})();
// ===================== ENGINE END =====================
