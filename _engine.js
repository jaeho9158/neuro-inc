
// ===================== ENGINE (렌더러와 분리, 헤드리스 테스트 대상) =====================
var K = {
  WEEKS_PER_SEC: 0.33, TOTAL_WEEKS: 156, SHUTTLE_BONUS: 4.5, ANTIBODY_POLARITY: 3.0,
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
  ch:[{l:'우리 데이터를 조기 공개',d:'경쟁사 진척 -12. 데이터가 약하면 역풍'},{l:'안전성 데이터 보강',d:'신뢰도 +5, 경쟁은 그대로'},{l:'연구비 증액·가속',d:'연구점수 +40, 26주간 부작용 위험 1.25배'}],
  best:function(st){return st.cognition>=85?0:(st.trust<70?1:2);},
  why:function(st,b){return b===0?'인지 기능이 잘 유지되고 있어 데이터가 강해요. 먼저 공개하면 유리해요.':b===1?'신뢰도가 낮을 때 서두르면 안전성 우려가 커져요. 안전성 근거부터 쌓으세요.':'데이터도 신뢰도도 어중간하면 자원을 늘려 속도를 내는 편이 나아요.';},
  act:function(st,i){
   if(i===0){if(st.cognition>=85){st.rival=Math.max(0,st.rival-12);st.trust+=3;return '선점에 성공해 경쟁사 진척을 늦췄어요.';}st.trust-=10;return '데이터가 약해 역풍을 맞았어요.';}
   if(i===1){st.trust+=5;return '안전성 근거를 보강했어요.';}
   st.rp+=40;st.ariaBuff={mul:1.25,until:st.week+26};return '자원을 늘렸지만 26주간 부작용 위험이 올라가요.';}},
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
    else st.over={win:false,why:'156주가 끝났지만 목표(인지 기능 50% 이상, 아밀로이드 20 미만)에 못 미쳤어요'};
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
  '끊는점 계산기': ['증기 압력 내림', '끓는점', '설탕(설탕물)'],   // 끊는점은 도감 표기 그대로
  '식염수 삼투기': ['삼투 현상', '염화나트륨', '반투막'],
  '평균 속도 측정기': ['평균 반응 속도', '초기 농도', '반응속도'],
  '남은 양 타이머': ['반감기', '초기 농도', '온도'],
  '기체 압력 계산기': ['기체 상수', '양(mol)', '압력'],
  '액체 압력 전달기': ['부피', '압력', '물']   // 펌프는 액체 약을 밀어내서 기체용 압축 마스터 대신 써요
};
function sys(name, evoNames, links) {
  return { name: name, links: links || null, evos: evoNames.map(function (n) { return { name: n, mons: EVOS[n].slice() }; }) };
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
    system: sys('등장 수액 설계기', ['삼투압', '삼투 현상 실험', '소금제설사', '식염수 삼투기']),
    inputs: [{ key: 'g', type: 'slider', label: 'NaCl 질량', unit: 'g', min: 0, max: 20, step: 0.1, def: 5 }],
    ans: { g: 9 },
    check: function (v) {
      var o = osmOf(parseNum(v.g));
      return [row('삼투 농도 ' + fmt(o, 1) + ' mOsm/L (목표 270에서 310)', within(o, 270, 310), o < 270 ? '농도가 낮아요. 소금을 더 녹여요.' : '농도가 높아요. 소금을 줄여요.')];
    },
    explain: '정답 예: 9 g. 9 ÷ 58.5 = 0.154 mol이고, 입자가 2배로 갈라지니 2 · 0.154 · 1000 = 308 mOsm/L예요. 약 7.9 g에서 9.07 g 사이면 270에서 310 안에 들어요.' },

  { id: 2, title: '원액 농도 맞추기',
    goal: '약물 원료 0.050 mol을 녹여 목표 농도 0.20 M 원액을 만들어요. 최종 부피를 정해요.',
    req: ['원료를 다 녹여서 목표 농도 0.20 M가 되는 최종 부피를 정해요.'],
    facts: ['몰 농도(M) = 용질의 몰 수 ÷ 용액의 부피(L)', '원료는 0.050 mol, 목표 농도는 0.20 M이에요.'],
    system: sys('농도 다이얼', ['끓는점 오름 시럽', '설탕물 농도차에 따른 증기 압력 내림']),
    inputs: [{ key: 'v', type: 'num', label: '최종 부피', unit: 'mL', min: 1, max: 5000 }],
    ans: { v: 250 },
    check: function (v) {
      var x = parseNum(v.v), c = concOf(x);
      return [row('지금 농도 ' + c.toFixed(2) + ' M (목표 0.20 M)', within(x, 240, 260), x < 240 ? '너무 진해요. 부피를 늘려요.' : '너무 묽어요. 부피를 줄여요.')];
    },
    explain: '정답: 250 mL. 0.20 M = 0.050 mol ÷ 부피(L)이니, 부피 = 0.050 ÷ 0.20 = 0.25 L, 즉 250 mL예요.' },

  { id: 3, title: '합성 촉매 고르기',
    goal: '두 가지 상황에 알맞은 촉매를 골라요.',
    req: ['상황 1과 상황 2를 모두 맞혀야 통과해요.'],
    facts: ['정촉매는 반응을 빠르게 해요.', '부촉매는 반응을 느리게 해요.'],
    system: sys('촉매 종류에 따른 반응 속도 비교', ['정촉매와 반응속도 실험', '부촉매와 반응속도 실험']),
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
    system: sys('활성화 에너지 조절 반응 가속기', ['에너지언덕', '촉매와 유효충돌', '볼츠만 부스터']),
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
    goal: '그래프를 보고, 0분에서 10분까지 약 성분이 줄어드는 평균 속도를 구해요.',
    req: ['평균 소모 속도를 M/분 단위 숫자로 적어요(쉼표 없이, 소수 가능).'],
    facts: ['평균 속도 = 농도 변화 ÷ 걸린 시간', '그래프: 0분 1.0 M, 10분 0.5 M, 20분 0.25 M'],
    graph: [[0, 1.0], [10, 0.5], [20, 0.25]],
    system: sys('분해 속도계', ['오산화 이질소 분해 반응의 반감기', '평균 속도 측정기']),
    inputs: [{ key: 'r', type: 'num', label: '평균 소모 속도(0분에서 10분)', unit: 'M/분', min: 0, max: 100 }],
    ans: { r: 0.05 },
    check: function (v) {
      var x = parseNum(v.r);
      return [row('평균 소모 속도 ' + fmt(x, 4) + ' M/분', within(x, 0.048, 0.052), x > 0.052 ? '너무 커요. 농도가 줄어든 양을 시간으로 나눴는지 봐요.' : '너무 작아요. 0분과 10분의 농도 차이를 다시 봐요.')];
    },
    explain: '정답: 0.05 M/분. 0분에서 10분 사이에 농도가 1.0 M에서 0.5 M로 0.5 M 줄었어요. 평균 속도 = 0.5 ÷ 10 = 0.05 M/분이에요.' },

  { id: 6, title: '유통기한 정하기',
    goal: '약이 허용 농도 밑으로 내려가기 전에 팔 수 있는 유통기한을 개월 수로 정해요.',
    req: ['유통기한이 정확히 맞아야 통과해요.'],
    facts: ['반감기는 6개월이에요. 반감기마다 농도가 절반이 돼요.', '처음 농도의 1/8이 될 때가 최소 허용이에요.'],
    system: sys('유통기한 타이머', ['오산화 이질소 분해 반응의 반감기', '볼츠만 부스터', '남은 양 타이머']),
    inputs: [{ key: 'm', type: 'num', label: '유통기한', unit: '개월', min: 0, max: 600 }],
    ans: { m: 18 },
    check: function (v) {
      var x = parseNum(v.m);
      return [row('유통기한 ' + fmt(x, 2) + '개월 (정확한 값이 목표)', Math.abs(x - 18) < 1e-9, x < 18 ? '정확한 시점이 아니에요. 반감기가 몇 번 지나야 1/8이 될까요?' : '그때는 이미 1/8보다 낮아요. 반감기 횟수를 다시 세어 봐요.')];
    },
    explain: '정답: 18개월. 1/8 = (1/2)³이라 반감기가 3번 지나면 1/8이에요. 6개월 · 3 = 18개월이에요.' },

  { id: 7, title: '공정 산소 만들기',
    goal: '순수한 H₂O₂ 68 g을 분해할 때 생기는 산소의 질량을 구해요.',
    req: ['다 분해됐을 때 생기는 산소의 질량(g)을 구해요.'],
    facts: ['반응식: 2H₂O₂(aq) → 2H₂O(l) + O₂(g)', 'H₂O₂ 몰질량 34 g/mol, O₂ 몰질량 32 g/mol'],
    system: sys('열-산소 순환 반응로', ['열수 생성자', '산소 생성 슬라임']),
    inputs: [{ key: 'm', type: 'num', label: '생기는 산소의 질량', unit: 'g', min: 0, max: 1000 }],
    ans: { m: 32 },
    check: function (v) {
      var x = parseNum(v.m);
      return [row('산소 ' + fmt(x, 2) + ' g', within(x, 31, 33), x > 33 ? '너무 많아요. 반응식의 계수 비를 다시 봐요.' : '너무 적어요. H₂O₂가 몇 mol인지부터 구해요.')];
    },
    explain: '정답: 32 g. H₂O₂ 68 g은 68 ÷ 34 = 2 mol이에요. 2 mol이 분해되면 O₂는 1 mol 생겨요. O₂ 1 mol은 32 g이에요.' },

  { id: 8, title: '산소 용기 고르기',
    goal: '산소 1 mol을 담을 용기를 골라요. 안전하면서 가장 작은 용기여야 해요.',
    req: ['용기 안 압력이 3.0 기압 이하여야 해요.', '안전한 용기 중 가장 작은 것을 골라요.'],
    rules: ['압력 P = nRT ÷ V로 구해요. 용기가 작을수록 압력이 높아져요.', '안전하다는 건 보관 최고 온도에서 압력이 한계를 넘지 않는다는 뜻이에요.'],
    facts: ['산소 n = 1 mol', '보관 최고 온도 40℃ = 313 K', 'R = 0.082 atm·L/(mol·K), 압력 한계 3.0 기압'],
    system: sys('산소 생산·저장 시스템', ['산소 생성 슬라임', '압축 마스터', '빵빵몬', '기체 압력 계산기']),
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
    goal: '운반 용액의 어는점이 -1.86℃ 이하가 되도록, 녹이는 설탕의 몰랄 농도를 정해요.',
    req: ['운반 용액의 어는점이 -1.86℃ 이하가 되게 해요. 너무 진하면 점도 문제가 생겨요.'],
    facts: ['어는점 내림 ΔTf = Kf · m (비전해질)', '물의 Kf는 1.86 ℃·kg/mol이에요.', '설탕은 비전해질이라 녹아도 입자가 갈라지지 않아요.'],
    system: sys('증기압력 기반 끓는점 설정기', ['물과 설탕물의 증기 압력 비교', '끊는점 계산기', '소금제설사']),
    inputs: [{ key: 'm', type: 'slider', label: '설탕 몰랄 농도', unit: 'mol/kg', min: 0, max: 3, step: 0.05, def: 0.5 }],
    ans: { m: 1.0 },
    check: function (v) {
      var m = parseNum(v.m);
      return [
        row('어는점 ' + fmt(freezeOf(m), 2) + '℃ (목표 -1.86℃ 이하)', m >= 1.0 - 1e-9, '어는점이 덜 내려가요. 농도를 더 올려요.'),
        row('점도가 너무 높지 않아요', m <= 1.20 + 1e-9, '너무 진해서 점도가 높아요. 농도를 줄여요.')];
    },
    explain: '정답: 1.0 mol/kg. ΔTf = 1.86 · m이므로 어는점을 -1.86℃로 만들려면 m = 1.86 ÷ 1.86 = 1.0이에요. 1.00에서 1.20 사이가 통과이고, 더 낮으면 어는점이 충분히 안 내려가고 더 진하면 점도 문제로 미달이에요.' },

  { id: 10, title: '뇌 전달 펌프',
    goal: '바깥 농도가 290 mOsm/L일 때, 물이 펌프 안으로 들어와 약을 밀어내도록 펌프 안 용액의 농도를 골라요.',
    req: ['물이 펌프 안으로 들어오는 농도를 골라요.'],
    facts: ['삼투: 물은 묽은 쪽에서 진한 쪽으로 반투막을 지나가요.', '펌프 바깥 농도는 290 mOsm/L이에요.'],
    system: sys('삼투 방출 펌프', ['삼투 현상 실험', '삼투압', '압축 마스터'], ['삼투 현상 실험, 결과가 원인이 된다, 압축 마스터. 들어온 물이 펌프 안을 채워 압력이 커지고 그 압력이 약을 밀어내요.']),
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
function numMsg(v) { // 숫자 칸 오류: 비었는지, 음수인지, 쉼표인지, 글자인지 알려 줘요
  var s = String(v == null ? '' : v).trim();
  return s === '' ? '숫자를 적어 주세요.' : (/^-/.test(s) ? '음수는 적지 않아요.' : (/,/.test(s) ? '쉼표 없이 적어 주세요.' : '숫자만 적어 주세요.'));
}
function inputError(q, values) {
  for (var i = 0; i < q.inputs.length; i++) {
    var inp = q.inputs[i], v = values ? values[inp.key] : undefined;
    if (inp.type === 'choice') {
      if (!inp.options.some(function (o) { return String(o[0]) === String(v); })) return '하나를 골라 주세요.';
    } else {
      var n = parseNum(v);
      if (isNaN(n)) return numMsg(v);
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

var MAP={A7:1,B1:2,B2:3,B3:4,B4:5,C6:6,B5:7,A2:8,C7:9,A3:10},TRIES=1; // 계획서: 틀리면 바로 해설을 보여 줘요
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
var YN = [['yes', '예'], ['no', '아니오']];
var DIRS = [['fwd', '정반응 쪽'], ['rev', '역반응 쪽'], ['same', '이동 없음']];
var P2_C = [1, 0.5, 0.25, 0.125, 0.0625];                                                       // 미션 1: 0, 10, 20, 30, 40분의 H₂O₂ 농도(M)
var P2_IV = [['0:10', '0분에서 10분'], ['10:20', '10분에서 20분'], ['20:30', '20분에서 30분'], ['30:40', '30분에서 40분']];
function p2Iv(k) { var i = ['0:10', '10:20', '20:30', '30:40'].indexOf(k); return i < 0 ? NaN : (P2_C[i] - P2_C[i + 1]) / 10; } // 고른 구간의 평균 소모 속도(M/분). 반응 속도는 이것의 1/2
function p2Sim3(v) { // 미션 3 동시 가동: 고른 스위치대로 산소 거품 양과 1년 뒤 농도. 고른 조건의 결과만 돌려줘요
  return v && P3_HALF[v.a] && P3_HALF[v.b] ? { a: p3Info(v.a), b: p3Info(v.b) } : null;
}
function p5Leftover(f) { // 미션 5: 원료 N₂ : H₂ 에서 반응하고 남는 원료(총 원료 대비 %). 계수비 1 : 3이면 남지 않아요
  var x = String(f || '').split(':'), n = Number(x[0]), h = Number(x[1]);
  if (!(n > 0 && h > 0)) return null;
  if (h < 3 * n) return { who: 'N₂', pct: Math.round((n - h / 3) / (n + h) * 100) };
  if (h > 3 * n) return { who: 'H₂', pct: Math.round((h - 3 * n) / (n + h) * 100) };
  return { who: '', pct: 0 };
}
var P5_BASE = [[[0, 10], [2, 8.67], [4, 7.33], [6, 6], [8, 6], [10, 6]], [[0, 0], [2, 2], [4, 4], [6, 6], [8, 6], [10, 6]]];
var P5_N2 = [[[10.5, 8.2], [12, 7.6], [14, 7.2], [16, 7.2]], [[10.5, 6], [12, 6.6], [14, 7.2], [16, 7.2]]]; // N₂를 10분에 추가한 뒤: 정반응 속도가 잠깐 커졌다가 새 평형으로
function p5Graph(v, cx) { // 원료 밸브를 고르기 전에는 그래프가 없어요(null). 1 : 3이 아니면 남는 원료가 그래프에 보여요. N₂ 추가 버튼을 누른 뒤에는 그 뒤의 변화까지 보여요
  var f = v && v.f != null ? String(v.f) : '';
  if (!f) return null;
  var n2 = !!(cx && cx.sim && cx.sim.n2), lo = p5Leftover(f);
  var g = { xmax: n2 ? 16 : 10, xstep: n2 ? 2 : 1, ymax: 10, ystep: 2, xl: '시간(분)', yl: '반응 속도(상대값)', lab: false, series: [
    { name: '정반응 속도', color: '#3da5ff', pts: P5_BASE[0].concat(n2 ? P5_N2[0] : []) },
    { name: '역반응 속도', color: '#ffb454', pts: P5_BASE[1].concat(n2 ? P5_N2[1] : []) }] };
  if (lo && lo.pct > 0) g.series.push({ name: '남는 원료 ' + lo.who + ' ' + lo.pct + '%', color: '#ff7a7a', pts: [[0, lo.pct / 10], [g.xmax, lo.pct / 10]] });
  if (n2) g.marks = [{ x: 10, label: 'N₂ 추가' }];
  return g;
}

// ---------- 파트 2. CHEMICAL FACTORY: 반응 속도와 화학 평형 (시스템 4개, 미션 8개). 계획서에 없는 표(압력별 비율, 온도별 비율과 도달 시간, 본 가동 계수)는 아래 숫자로 만들었고 balance.test.js 가 최적 조건을 검산해요 ----------
var P2_PS = [50, 100, 150, 200, 250, 300], P2_TS = [250, 300, 350, 400, 425, 450, 500, 550, 600];
var P2_R425 = { 50: 0.10, 100: 0.17, 150: 0.23, 200: 0.28, 250: 0.30, 300: 0.32 };                                   // 425℃에서 압력별 NH₃ 비율
var P2_R200 = { 250: 0.80, 300: 0.66, 350: 0.47, 400: 0.34, 425: 0.28, 450: 0.21, 500: 0.14, 550: 0.09, 600: 0.055 }; // 200기압에서 온도별 평형 NH₃ 비율(발열 반응이라 온도가 오르면 줄어요)
var P2_TFE = { 250: 24, 300: 8, 350: 3, 400: 0.95, 425: 0.75, 450: 0.72, 500: 0.6, 550: 0.5, 600: 0.4 };               // 철 촉매를 넣었을 때 평형 도달 시간(시간)
var P2_TNO = { 250: 600, 300: 200, 350: 60, 400: 20, 425: 8, 450: 4, 500: 1.5, 550: 0.7, 600: 0.5 };                 // 철 촉매 없이 도달 시간(시간). 온도에 더 민감해요
var P2_FEED = { '1:1': 1 / 3, '1:2': 2 / 3, '1:3': 1, '1:4': 3 / 4 };                                                // 원료 이용률(N₂ : H₂ 가 계수비 1 : 3에 가까울수록 커요)
var P2_BAND = 0.95;                                                                                                  // 미션 7: 가장 큰 시간당 생산량의 95% 이상이면 통과(400℃와 425℃가 둘 다 들어와요)
var P2_PASS8 = 0.7;                                                                                                  // 미션 8: 이벤트 상황의 최고 점수의 70% 이상
function p2Hot(T) { return 4 * Math.pow(2, (T - 20) / 10); }                                    // 미션 2: 에너지 언덕을 넘는 입자 수(100개 중). 10℃ 오를 때마다 2배
function p2Remain(T) { return Math.pow(0.5, 10 / (40 / Math.pow(2, (T - 20) / 10))); }           // 미션 2: 10분 뒤 남은 농도(원액 1 M). 20℃ 반감기 40분, 10℃ 오를 때마다 절반
function p2Lowest() { for (var i = 20; i <= 60; i += 10) if (p2Remain(i) <= 0.25 + 1e-9) return i; return null; }
var P3_HALF = { pos: 3, none: 6, neg: 12 };                                                      // 미션 3: 25℃ 반감기(개월). 미션 4의 6개월, 12개월과 같은 값
var P3_GAS = { pos: 2, none: 1, neg: 0.5 };                                                      // 산소 거품 상대량(반감기에 반비례)
function p3Info(x) { return { gas: P3_GAS[x], left: Math.pow(0.5, 12 / P3_HALF[x]) }; }          // 1년(12개월) 뒤 남은 농도(M, 처음 1 M)
function p4Shelf(c, add, heat) { return (add === 'neg' ? 12 : 6) / (heat ? 2 : 1) * Math.log(Math.round(c * 10) / 3) / Math.LN2; } // 유통기한(개월) = 반감기 · 0.30 M까지의 반감기 횟수
function p4Best(heat) { var b = 0; [0.6, 0.9, 1.2].forEach(function (c) { ['none', 'neg'].forEach(function (a) { b = Math.max(b, p4Shelf(c, a, heat)); }); }); return b; }
function p6Net(P, s) { return 1000 * P2_R425[P] * (s === 'on' ? 1.5 : 1) - 0.0035 * P * P; }   // 미션 6: 순 생산 점수
function p6Best() { var b = -1e9; P2_PS.forEach(function (P) { ['on', 'off'].forEach(function (s) { b = Math.max(b, p6Net(P, s)); }); }); return b; }
function p7Ratio(T) { return P2_R200[T]; }
function p7Time(T, c) { return c === 'yes' ? P2_TFE[T] : P2_TNO[T]; }
function p7Rate(T, c) { return p7Ratio(T) * 100 / p7Time(T, c); }                                // 시간당 생산량 = 평형 비율(%) ÷ 도달 시간(시간)
function p7Best() { var b = 0; P2_TS.forEach(function (T) { ['yes', 'no'].forEach(function (c) { b = Math.max(b, p7Rate(T, c)); }); }); return b; }
function p8Eq(P, T) { return Math.min(0.95, P2_R425[P] * P2_R200[T] / P2_R200[425]); }          // 압력과 온도에 따른 평형 비율(미션 6의 압력 모양에 미션 7의 온도 배수를 곱해요)
function p8Calc(v, ev) {                                                                          // 미션 8: 미션 6과 7의 모형을 합친 시간당 생산 점수
  var P = Number(v.p), T = Number(v.t), r = p8Eq(P, T), t = p7Time(T, v.c), u = P2_FEED[v.f], sp = P2_TFE[425] / t,
    prod = 1000 * r * (v.s === 'on' ? 1.5 : 1) * u * sp, cost = 0.0035 * P * P * (ev && ev.id === 'power' ? 1.5 : 1);
  return { r: r, t: t, u: u, prod: prod, cost: cost, score: prod - cost };
}
function p8Combos(ev) {
  var o = [], i, j, k, l, m, cs = ev && ev.id === 'iron' ? ['no'] : ['yes', 'no'], ss = ev && ev.id === 'cooler' ? ['off'] : ['on', 'off'], fs = ['1:1', '1:2', '1:3', '1:4'];
  for (i = 0; i < P2_PS.length; i++) for (j = 0; j < P2_TS.length; j++) for (k = 0; k < cs.length; k++) for (l = 0; l < ss.length; l++) for (m = 0; m < fs.length; m++) o.push({ p: P2_PS[i], t: P2_TS[j], c: cs[k], s: ss[l], f: fs[m] });
  return o;
}
function p8Best(ev) { var best = null, bs = -1e9; p8Combos(ev).forEach(function (v) { var x = p8Calc(v, ev).score; if (x > bs + 1e-9) { bs = x; best = v; } }); return { v: best, score: bs }; }
var P8_Q = { // 이벤트마다 개념 문항 하나. a 가 정답이 아니게 섞어 둬요(정답 글자는 ans)
  power: { label: '압력을 올리면?', ans: 'b', options: [['a', '이동 없이 설비 비용만 늘어요'], ['b', 'NH₃가 늘고 비용도 늘어요'], ['c', 'NH₃가 줄고 비용은 늘어요']],
    why: '압력을 높이면 기체 분자 수가 적은 정반응 쪽으로 평형이 이동해서 NH₃ 비율이 커지지만, 설비 비용도 함께 늘어요.' },
  cooler: { label: '냉각 분리로 NH₃를 꺼내면?', ans: 'c', options: [['a', '역반응 쪽으로 이동해요'], ['b', '평형은 이동하지 않아요'], ['c', '정반응 쪽으로 이동해요']],
    why: '생성물인 NH₃를 꺼내면 줄어든 NH₃를 채우는 정반응 쪽으로 평형이 이동해요. 냉각기가 고장 나면 이 효과를 쓸 수 없어요.' },
  iron: { label: '철 촉매가 없으면?', ans: 'b', options: [['a', '속도도 느려지고 비율도 줄어요'], ['b', '속도만 느려지고 비율은 그대로예요'], ['c', '속도는 그대로고 비율만 줄어요']],
    why: '촉매는 정반응과 역반응의 속도를 똑같이 바꿔서 도달 시간만 달라지고 평형 비율은 그대로예요.' } };
function p8Inputs(ev) {
  var id = ev ? ev.id : '', gq = P8_Q[id];
  return [pick('p', '압력 (기압)', P2_PS.map(function (p) { return [p, String(p)]; })), pick('t', '온도 (℃)', P2_TS.map(function (t) { return [t, String(t)]; })),
    pick('c', '철 촉매', id === 'iron' ? [['no', '빼요']] : [['yes', '넣어요'], ['no', '빼요']]),
    pick('s', '냉각 분리', id === 'cooler' ? [['off', '꺼요']] : [['on', '켜요'], ['off', '꺼요']]),
    pick('f', '원료 비율 (N₂ : H₂)', [['1:1', '1 : 1'], ['1:2', '1 : 2'], ['1:3', '1 : 3'], ['1:4', '1 : 4']]),
    pick('e', '온도를 올리면 속도와 NH₃ 비율은?', [['a', '속도 빨라지고 비율 줄어요'], ['b', '속도도 비율도 늘어요'], ['c', '속도 느려지고 비율 늘어요']])].concat(gq ? [pick('g', gq.label, gq.options)] : []);
}
function p8Ans(ev) { var b = p8Best(ev).v, o = { p: b.p, t: b.t, c: b.c, s: b.s, f: b.f, e: 'a' }; if (ev && P8_Q[ev.id]) o.g = P8_Q[ev.id].ans; return o; }
var DIRN = { fwd: '정반응 쪽', rev: '역반응 쪽', same: '이동 없음' };
var EV2 = [
  { id: 'power', ko: '전기 요금 인상', line: '전기 요금이 올라서 설비 비용이 1.5배가 됐어요.' },
  { id: 'cooler', ko: '냉각기 고장', line: '냉각기가 고장 나서 이번 가동에는 냉각 분리를 쓸 수 없어요.' },
  { id: 'iron', ko: '철 촉매 품절', line: '철 촉매가 품절이라 이번 가동에는 철 촉매를 쓸 수 없어요.' }];
var EV_HEAT = { id: 'heat', ko: '여름 폭염', line: '여름 폭염으로 창고가 35℃가 됐어요. 반감기가 절반이 돼서 다시 설계해야 해요.' };
var Q2 = [
  { id: 1, title: '과산화수소 분해 속도 측정',
    goal: '창고에 보관 중인 소독약(H₂O₂)이 분해되고 있어요. 농도 그래프에서 구간을 골라 속도를 구해요. 품질 보고서에 넣을 구간의 속도를 구해요.',
    req: ['(가) 구간을 골라요. 보고서에 쓸 구간이어야 해요.', '(나) 고른 구간의 평균 소모 속도를 구해요.', '(다) 같은 구간의 반응 속도를 구해요.', '(라) 0분에서 10분 구간의 속도가 앞으로도 이어진다고 보고 20분의 농도를 어림해요.', '(마) 실제 20분 농도가 어림값보다 큰지 작은지 비교해요.', '(바) 농도가 줄수록 반응 속도가 어떻게 달라지는지 골라요.'],
    facts: ['반응식: 2H₂O₂(aq) → 2H₂O(l) + O₂(g)', '평균 소모 속도 = 줄어든 농도 ÷ 걸린 시간', '반응 속도 = 소모 속도 ÷ 반응식의 계수', 'H₂O₂의 계수는 2예요.'],
    graph: { xmax: 40, xstep: 10, ymax: 1, ystep: 0.2, xl: '시간(분)', yl: '농도(M)', lab: true, series: [{ name: 'H₂O₂ 농도', color: '#3da5ff', pts: [[0, 1], [10, 0.5], [20, 0.25], [30, 0.125], [40, 0.0625]] }] },
    inputs: [pick('iv', '(가) 구간 선택', P2_IV), num('a', '(나) 평균 소모 속도', 'M/분', 0, 100), num('b', '(다) 반응 속도', 'M/분', 0, 100), num('c', '(라) 어림한 20분 농도', 'M', 0, 1),
      pick('e', '(마) 실제 20분 농도는 어림값보다?', [['big', '커요'], ['same', '같아요'], ['small', '작아요']]), pick('d', '(바) 농도가 줄수록 반응 속도는?', [['slow', '느려져요'], ['same', '그대로예요'], ['fast', '빨라져요']])],
    ans: { iv: '0:10', a: 0.05, b: 0.025, c: 0, e: 'big', d: 'slow' },
    after: '앞 구간(0분에서 10분)의 평균 소모 속도가 그대로 이어진다고 하면, 20분의 농도는 0.50 - 0.05 · 10 = 0 M로 어림해요. 실제 20분 농도는 0.25 M이에요. 농도가 줄수록 반응 속도가 느려지기 때문이에요.',
    check: function (v) {
      var a = parseNum(v.a), b = parseNum(v.b), c = parseNum(v.c), x = p2Iv(v.iv), ivl = { '0:10': '0분에서 10분', '10:20': '10분에서 20분', '20:30': '20분에서 30분', '30:40': '30분에서 40분' }[v.iv];
      return [
        row('(가) 구간 ' + ivl, v.iv === '0:10', '품질 보고서에는 반응을 시작한 처음 10분의 속도가 필요해요.'),
        row('(나) ' + ivl + ' 평균 소모 속도 ' + fmt(a, 4) + ' M/분', within(a, x * 0.98, x * 1.02), a > x * 1.02 ? '너무 커요. 줄어든 농도를 걸린 시간으로 나눴는지 봐요.' : '너무 작아요. 고른 구간의 처음과 끝 농도 차이를 다시 봐요.'),
        row('(다) ' + ivl + ' 반응 속도 ' + fmt(b, 4) + ' M/분', within(b, x / 2 * 0.96, x / 2 * 1.04), b > x / 2 * 1.04 ? '너무 커요. 소모 속도를 반응식의 계수로 나눴는지 봐요.' : '너무 작아요. 소모 속도를 계수 2로 나눈 값이에요.'),
        row('(라) 어림한 20분 농도 ' + fmt(c, 3) + ' M', within(c, 0, 0.01), '앞 구간의 평균 소모 속도가 10분 더 이어지면 10분의 농도에서 얼마가 줄어드는지 계산해 봐요.'),
        row('(마) 실제 20분 농도는 어림값보다 ' + { big: '커요', same: '같아요', small: '작아요' }[v.e], v.e === 'big', '그래프에서 20분의 실제 농도를 읽어서 어림한 값과 비교해 봐요.'),
        row('(바) 농도가 줄수록 반응 속도는 ' + { slow: '느려져요', same: '그대로예요', fast: '빨라져요' }[v.d], v.d === 'slow', '그래프에서 10분마다 줄어드는 농도의 양이 시간이 갈수록 어떻게 되는지 봐요.')];
    },
    explain: '정답: (가) 0분에서 10분 구간, (나) 0.05 M/분, (다) 0.025 M/분, (라) 어림한 20분 농도 0 M, (마) 실제 값이 더 커요, (바) 느려져요. 0분에서 10분 사이에 농도가 1.00 M에서 0.50 M로 0.50 M 줄었어요. 평균 소모 속도 = 0.50 ÷ 10 = 0.05 M/분이에요. H₂O₂의 계수가 2라서 반응 속도 = 0.05 ÷ 2 = 0.025 M/분이에요. 다음 10분 동안은 0.25 M만 줄어서 속도가 절반으로 느려져요. 농도가 줄수록 반응 속도가 느려져요.' },

  { id: 2, title: '온도와 유효 충돌 분석',
    goal: '첨가제 없이 10분 안에 원액의 3/4 이상을 분해해야 해요. 온도 다이얼을 돌려 에너지 언덕을 넘는 입자 수와 10분 뒤 남은 농도를 확인해요.',
    req: ['10분 뒤 남은 농도가 원액의 1/4 이하여야 해요.', '목표를 채우는 가장 낮은 온도를 골라요.', '온도를 올리면 활성화 에너지와 언덕을 넘는 입자 수가 어떻게 되는지 골라요.'],
    rules: ['20℃에서 반감기는 40분이에요.', '온도가 10℃ 오르면 반응 속도가 약 2배가 돼요(게임 규칙).', '원액의 농도는 1 M이에요.'],
    inputs: [pick('t', '온도 다이얼 (℃)', [[20, '20'], [30, '30'], [40, '40'], [50, '50'], [60, '60']]),
      pick('q', '온도를 올리면?', [['a', '활성화 에너지가 낮아져요'], ['b', '활성화 에너지는 그대로이고 넘는 입자가 늘어요'], ['c', '활성화 에너지가 높아져요']])],
    ans: { t: 50, q: 'b' },
    check: function (v) {
      var T = Number(v.t), rm = p2Remain(T), low = p2Lowest();
      return [
        row('10분 뒤 남은 농도 ' + fmt(rm, 3) + ' M (원액 1 M, 1/4 이하가 목표)', rm <= 0.25 + 1e-9, '아직 많이 남았어요. 온도를 올리면 속도가 어떻게 되는지 봐요.'),
        row('온도 ' + T + '℃ (목표를 채우는 가장 낮은 온도)', T === low, T > low ? '더 낮은 온도로도 목표를 채워요. 한 칸씩 내려 봐요.' : '목표를 채우는 온도 가운데 가장 낮은 온도여야 해요.'),
        row('온도를 올리면: ' + { a: '활성화 에너지가 낮아져요', b: '활성화 에너지는 그대로이고 넘는 입자가 늘어요', c: '활성화 에너지가 높아져요' }[v.q], v.q === 'b', '활성화 에너지는 반응마다 정해진 에너지 언덕의 높이예요. 온도가 바꾸는 것은 입자들의 에너지 분포예요.')];
    },
    explain: '정답: 50℃, 활성화 에너지는 그대로이고 넘는 입자가 늘어요. 3/4이 분해되면 1/4이 남아요. 반감기가 2번 지나야 하니 10분 안에 2번이면 반감기가 5분 이하여야 해요. 20℃ 40분, 30℃ 20분, 40℃ 10분, 50℃ 5분이라서 가장 낮은 온도는 50℃예요. 온도가 올라도 활성화 에너지(언덕의 높이)는 그대로예요. 대신 언덕을 넘을 만큼의 에너지를 가진 입자 수가 늘어서 유효 충돌이 많아지고 반응이 빨라져요.' },

  { id: 3, title: '촉매에 따른 반응 속도 비교',
    goal: '산소 발생기 의뢰와 약국 소독약 의뢰가 동시에 들어왔어요. 의뢰 카드마다 촉매 스위치를 골라서 동시에 가동해요.',
    req: ['산소 발생기 의뢰와 약국 소독약 의뢰에 알맞은 촉매 스위치를 골라요.', '촉매가 반응이 끝난 뒤에 어떻게 되는지 골라요.'],
    facts: ['(가) 산소 발생기 의뢰: 과산화수소를 빨리 분해해서 산소를 얻어야 해요.', '(나) 약국 소독약 의뢰: 과산화수소를 천천히 분해시켜서 오래 보관해야 해요.', '정촉매는 활성화 에너지가 낮은 경로를 열어 반응을 빠르게 하고, 부촉매는 반응을 느리게 해요.', '정촉매는 KI예요.', '그림의 에너지 그래프에서 촉매를 쓰기 전과 후의 경로를 비교해요.'],
    inputs: [pick('a', '(가) 산소 발생기 의뢰', [['pos', '정촉매 (KI)'], ['none', '없음'], ['neg', '부촉매']]), pick('b', '(나) 약국 소독약 의뢰', [['pos', '정촉매 (KI)'], ['none', '없음'], ['neg', '부촉매']]),
      pick('c', '촉매는 반응이 끝난 뒤', [['gone', '다 써서 없어져요'], ['stay', '그대로 남아요'], ['half', '절반만 남아요']])],
    ans: { a: 'pos', b: 'neg', c: 'stay' },
    simBtn: { label: '동시 가동', need: function (v) { return v.a && v.b ? '' : '의뢰 카드 두 개의 촉매 스위치를 모두 골라요.'; }, make: function (v) { return { a: String(v.a), b: String(v.b) }; } },
    after: '정촉매는 활성화 에너지가 낮은 경로로 반응을 빠르게 하고, 부촉매는 반응을 느리게 해요. 어느 쪽이든 반응물과 생성물의 에너지 차이(반응 엔탈피)는 그대로예요.',
    check: function (v) {
      var N = { pos: '정촉매', none: '촉매 없음', neg: '부촉매' }, ia = p3Info(v.a), ib = p3Info(v.b);
      return [
        row('(가) ' + N[v.a] + ': 산소 거품 ' + ia.gas + '배, 1년 뒤 남은 농도 ' + fmt(ia.left, 2) + ' M', v.a === 'pos', v.a === 'neg' ? '부촉매는 분해를 늦춰요. 이 의뢰는 산소를 빨리 얻는 일이 중요해요.' : '아무것도 넣지 않으면 분해가 느려요. 이 의뢰는 산소를 빨리 얻는 일이 중요해요.'),
        row('(나) ' + N[v.b] + ': 산소 거품 ' + ib.gas + '배, 1년 뒤 남은 농도 ' + fmt(ib.left, 2) + ' M', v.b === 'neg', v.b === 'pos' ? '정촉매는 분해를 빠르게 해서 소독약이 금방 상해요. 이 의뢰는 보관 기간이 중요해요.' : '아무것도 넣지 않으면 보관 중에 꽤 분해돼요. 이 의뢰는 보관 기간이 중요해요.'),
        row('촉매는 반응이 끝난 뒤 ' + { gone: '다 써서 없어져요', stay: '그대로 남아요', half: '절반만 남아요' }[v.c], v.c === 'stay', '촉매는 반응 경로만 바꿔 주고 반응물처럼 소모되지 않아요.')];
    },
    explain: '정답: (가) 정촉매(KI), (나) 부촉매, 촉매는 그대로 남아요. 정촉매는 활성화 에너지가 낮은 경로를 열어 H₂O₂를 빨리 분해해서 산소를 금방 얻어요. 소독약은 오래 보관해야 하니 분해를 늦추는 부촉매를 넣어요. 촉매는 반응 경로만 바꿀 뿐 반응이 끝난 뒤에도 그대로 남고, 반응 엔탈피도 바뀌지 않아요.' },

  { id: 4, title: '반감기로 유통기한 설계', evs: [EV_HEAT],
    goal: '소독약을 25℃에서 24개월 이상 보관할 수 있게 포장해야 해요. 처음 농도와 첨가제를 정하고, 예상 유통기한을 계산해서 적어요.',
    req: ['유통기한이 24개월 이상이 되도록 처음 농도와 첨가제를 골라요.', '고른 설계의 예상 유통기한을 계산해서 적어요. 계산한 값과 실제 값의 오차는 10% 이내여야 해요.'],
    facts: ['보관 온도는 25℃예요. 첨가제가 없을 때 반감기는 6개월이에요.', '부촉매를 넣으면 반감기는 12개월이에요.', '최소 허용 농도는 0.30 M이고, 출하 상한은 1.2 M이에요.', '반감기가 지날 때마다 농도가 절반이 돼요.', '유통기한은 농도가 최소 허용 농도까지 줄어드는 데 걸리는 시간이에요.'],
    inputs: [pick('c', '처음 농도 (M)', [[0.6, '0.6'], [0.9, '0.9'], [1.2, '1.2']]), pick('a', '첨가제', [['none', '없음'], ['neg', '부촉매']]), num('e', '예상 유통기한', '개월', 0, 200)],
    ans: { c: 1.2, a: 'neg', e: 24 },
    variant: function (ev) {
      if (!ev) return {};
      return { goal: '소독약을 35℃ 폭염 창고에 보관해야 해요. 처음 농도와 첨가제를 정하고, 예상 유통기한을 계산해서 적어요.',
        req: ['폭염 보관에서 고를 수 있는 가장 오래 가는 설계를 골라요.', '고른 설계의 예상 유통기한을 계산해서 적어요. 계산한 값과 실제 값의 오차는 10% 이내여야 해요.'],
        facts: ['폭염으로 35℃에 보관해요. 반감기가 절반이 돼요.', '첨가제가 없을 때 반감기는 3개월, 부촉매를 넣으면 6개월이에요.', '최소 허용 농도는 0.30 M이고, 출하 상한은 1.2 M이에요.', '반감기가 지날 때마다 농도가 절반이 돼요.', '유통기한은 농도가 최소 허용 농도까지 줄어드는 데 걸리는 시간이에요.'],
        ans: { c: 1.2, a: 'neg', e: 12 },
        after: '폭염에서는 어떤 설계도 24개월에 못 미쳐요. 가장 긴 설계(부촉매, 1.2 M)가 12개월이에요. 이 상황의 최선을 골라 유통기한을 정확히 예측했어요.' };
    },
    after: '유통기한 = 반감기 · 반감기 횟수예요. 1.2 M에서 0.6 M, 0.3 M로 반감기가 2번 지나서 12 · 2 = 24개월이에요. 반감기는 처음 농도와 관계없어요.',
    check: function (v, ev) {
      var heat = !!ev, c = Number(v.c), s = p4Shelf(c, v.a, heat), e = parseNum(v.e), err = Math.abs(e - s) / s * 100, nm = { none: '첨가제 없음', neg: '부촉매' }[v.a], best = p4Best(heat);
      var ok1 = heat ? s >= best - 1e-9 : s >= 24 - 1e-9, ok2 = err <= 10 + 1e-9, all = ok1 && ok2, des = nm + ', ' + c + ' M';
      // 둘 다 맞을 때만 실제 유통기한과 오차 숫자를 보여 줘요. 한쪽이라도 틀리면 숫자를 숨겨서 고쳐 낼 때 베끼지 못하게 해요
      var r1 = row(all ? '유통기한 ' + fmt(s, 1) + '개월 (' + des + (heat ? '). 24개월 목표에는 못 미쳐요. 이 보관 조건에서 가장 길어요' : ', 목표 24개월 이상)')
        : '고른 설계: ' + des + (ok1 ? (heat ? '. 이 보관 조건에서 가장 오래 가는 설계예요' : '. 유통기한 목표 24개월 이상을 채워요') : (heat ? '. 이 보관 조건에서 가장 오래 가는 설계가 아니에요' : '. 유통기한 목표 24개월 이상에 못 미쳐요')), ok1,
        heat ? '더 오래 가는 설계가 있어요. 처음 농도와 첨가제를 다시 비교해요.' : '목표에 못 미쳐요. 반감기를 늘리거나 처음 농도를 높여 반감기 횟수를 늘려 봐요.');
      var r2 = row(all ? '예상 ' + fmt(e, 1) + '개월, 실제와의 오차 ' + fmt(err, 1) + '% (10% 이내)' : '예상 ' + fmt(e, 1) + '개월' + (ok2 ? '은 실제와 10% 이내예요' : '은 실제와 10% 넘게 달라요'), ok2,
        (e < s ? '실제보다 짧게 예상했어요. ' : '실제보다 길게 예상했어요. ') + '0.30 M까지 반감기가 몇 번 지나는지 다시 세어 봐요.');
      return [r1, r2];
    },
    explain: function (ev) {
      var tail = ' 반감기마다 농도가 절반이 되고 반감기는 처음 농도와 관계없어요. 처음 농도 0.9 M는 0.30 M까지 반감기가 1.6번쯤 지나요.';
      if (ev) return '정답 예: 부촉매, 1.2 M, 예상 유통기한 12개월. 폭염에서는 반감기가 절반이라 부촉매 6개월, 첨가제 없음 3개월이에요. 1.2 M에서 0.3 M까지 2번이라 가장 긴 설계가 6 · 2 = 12개월이고, 어떤 설계도 24개월에 못 미쳐요.' + tail;
      return '정답: 부촉매와 처음 농도 1.2 M, 예상 유통기한 24개월. 부촉매의 반감기는 12개월이고, 1.2 M에서 0.6 M, 0.3 M로 반감기가 2번 지나서 12 · 2 = 24개월이에요. 첨가제 없이 1.2 M는 6 · 2 = 12개월이에요.' + tail;
    } },

  { id: 5, title: '동적 평형 찾기', liveAny: true,
    goal: '비료 공장의 반응기를 처음 가동해요. 원료 밸브로 N₂와 H₂를 넣고, 정반응과 역반응의 속도 그래프를 보면서 평형에 도달하는 순간을 기록해요.',
    req: ['반응식의 계수비에 맞게 원료 밸브를 열어요. 밸브를 고르면 속도 그래프가 나타나요.', '시각 슬라이더로 표시선을 두 속도 그래프가 만나는 곳에 옮기고, 평형 선언 버튼으로 확정해요.', 'N₂를 더 넣으면 평형이 어느 쪽으로 이동할지 예측해서 골라요. N₂ 추가 버튼을 누르면 그 뒤의 그래프를 볼 수 있어요.', '평형에서 반응이 어떻게 되는지 골라요.'],
    facts: ['N₂ + 3H₂ ⇌ 2NH₃', '평형은 정반응 속도와 역반응 속도가 같아진 상태예요.', '그래프에서 두 선이 처음 만나는 시각을 읽어요.', '정반응은 줄어드는 선, 역반응은 늘어나는 선이에요.'],
    graph: { xmax: 10, xstep: 1, ymax: 10, ystep: 2, xl: '시간(분)', yl: '반응 속도(상대값)', lab: false, series: [
      { name: '정반응 속도', color: '#3da5ff', pts: P5_BASE[0] },
      { name: '역반응 속도', color: '#ffb454', pts: P5_BASE[1] }] },
    gf: p5Graph, gph: '원료 밸브를 고르면 속도 그래프가 나타나요.',
    simBtn: { label: 'N₂ 추가', need: function (v) { return !v.f ? '먼저 원료 밸브를 골라요.' : (!v.d ? '먼저 N₂를 더 넣으면 평형이 어느 쪽으로 이동할지 골라요.' : ''); }, make: function (v) { return { n2: true, d: String(v.d) }; } }, // N₂ 추가를 누르면 그때 고른 예측이 잠겨요
    inputs: [pick('f', '원료 밸브 (N₂ : H₂)', [['1:1', '1 : 1'], ['1:2', '1 : 2'], ['1:3', '1 : 3'], ['1:4', '1 : 4'], ['2:3', '2 : 3']], { rr: 1 }),
      { key: 't', type: 'slide', label: '평형 도달 시각', unit: '분', min: 0, max: 10, step: 0.5, decl: '평형 선언', need: '시각 슬라이더를 옮기고 평형 선언 버튼을 눌러 주세요.' }, pick('d', 'N₂를 더 넣으면 평형은?', DIRS, { lockOnSim: true }), pick('k', '평형에서 반응은?', [['stop', '멈춰요'], ['go', '두 방향으로 같은 속도로 계속돼요'], ['fwd', '정반응만 계속돼요']])],
    ans: { f: '1:3', t: 6, d: 'fwd', k: 'go' },
    check: function (v, ev, cx) {
      var t = parseNum(v.t), fn = v.f.split(':'), d = cx && cx.sim && cx.sim.d ? cx.sim.d : v.d; // 예측은 N₂ 추가를 누른 때 고른 값으로 판정해요
      return [
        row('원료 N₂ : H₂ = ' + fn[0] + ' : ' + fn[1], v.f === '1:3', '반응식의 계수비와 비교해 봐요. 계수비와 다르면 반응하고 남는 원료가 그래프에 보여요.'),
        row('평형 선언 시각 ' + fmt(t, 2) + '분', within(t, 5.5, 6.5), t < 5.5 ? '아직 두 속도가 달라요. 두 선이 만나는 곳을 다시 봐요.' : '이미 만난 뒤예요. 두 선이 처음 만나는 곳을 봐요.'),
        row('N₂를 더 넣으면: ' + DIRN[d], d === 'fwd', d === 'same' ? '농도가 바뀌면 평형은 움직여요.' : 'N₂는 반응물이에요. 늘어난 반응물을 줄이는 쪽은 어느 쪽일까요?'),
        row('평형에서 반응은 ' + { stop: '멈춰요', go: '두 방향으로 같은 속도로 계속돼요', fwd: '정반응만 계속돼요' }[v.k], v.k === 'go', '그래프에서 평형 뒤에도 두 선이 0이 되는지 봐요.')];
    },
    explain: '정답: 원료 1 : 3, 6분, 정반응 쪽, 두 방향으로 같은 속도로 계속돼요. N₂ + 3H₂ ⇌ 2NH₃의 계수비 N₂ : H₂ : NH₃ = 1 : 3 : 2에 맞춰 1 : 3으로 넣어요. 두 속도 그래프가 6분에 만나고 그 뒤로 같아요. 그때가 평형이에요. 평형에서도 정반응과 역반응이 같은 속도로 계속되는 동적 평형이라 반응이 멈추지 않아요. N₂는 반응물이라서, 더 넣으면 N₂를 줄이는 정반응 쪽으로 평형이 이동해요.' },

  { id: 6, title: '압력에 따른 평형 이동',
    goal: '암모니아 생산량을 늘려야 해요. 온도 425℃와 철 촉매는 고정이에요. 반응기 부피를 바꿔 압력을 정하고, 냉각 분리를 켜거나 꺼서 시험 가동으로 비교해요.',
    req: ['생산량과 설비 비용의 균형이 가장 좋은 압력과 냉각 분리 조건을 정해요.', '시험 가동을 3번까지 돌려 비교해요.', '분자 수가 같은 반응(H₂ + I₂ ⇌ 2HI)에서 압력을 바꾸면 평형이 어떻게 되는지 골라요.'],
    facts: ['N₂ + 3H₂ ⇌ 2NH₃', 'H₂ + I₂ ⇌ 2HI', '반응기 부피를 줄이면 압력이 올라가요.', '순 생산 점수 = 1000 · NH₃ 비율(냉각 분리를 켜면 · 1.5) - 0.0035 · 압력²', '압력은 50기압에서 300기압까지 50기압 간격으로 골라요.'],
    inputs: [pick('p', '반응기 압력 (기압)', P2_PS.map(function (p) { return [p, String(p)]; })), pick('s', '냉각 분리', [['on', '켜요'], ['off', '꺼요']]), pick('h', 'H₂ + I₂ ⇌ 2HI에서 압력을 높이면?', DIRS)],
    ans: { p: 200, s: 'on', h: 'same' },
    trialKeys: ['p', 's'],
    trial: function (v) {
      var P = Number(v.p), on = v.s === 'on', R = P2_R425[P], prod = 1000 * R * (on ? 1.5 : 1), cost = 0.0035 * P * P;
      return { head: P + '기압, 냉각 분리 ' + (on ? '켬' : '끔'), body: 'NH₃ 비율 ' + fmt(R * 100, 0) + '%, 생산량 ' + fmt(prod, 1) + ', 설비 비용 ' + fmt(cost, 2) + ', 순 생산 점수 ' + fmt(prod - cost, 1) };
    },
    check: function (v) {
      var P = Number(v.p), on = v.s === 'on', R = P2_R425[P], prod = 1000 * R * (on ? 1.5 : 1), cost = 0.0035 * P * P, net = p6Net(P, v.s);
      return [
        row('NH₃ 비율 ' + fmt(R * 100, 0) + '%, 생산량 ' + fmt(prod, 1) + ', 설비 비용 ' + fmt(cost, 2) + ', 순 생산 점수 ' + fmt(net, 1) + ' (고를 수 있는 조합 중 가장 커야 해요)', net >= p6Best() - 1e-9, v.s === 'off' ? '더 큰 조합이 있어요. 냉각 분리를 켜면 생산량이 어떻게 되는지 시험 가동으로 봐요.' : '더 큰 조합이 있어요. 압력을 올릴 때 늘어나는 생산량과 설비 비용을 같이 비교해 봐요.'),
        row('H₂ + I₂ ⇌ 2HI: ' + DIRN[v.h], v.h === 'same', '양쪽의 기체 분자 수를 세어 비교해 봐요.')];
    },
    explain: '정답: 200기압, 냉각 분리 켬, 이동 없음. N₂ + 3H₂ ⇌ 2NH₃는 왼쪽 기체가 4 mol, 오른쪽이 2 mol이라서 압력을 높이면 분자 수가 적은 정반응 쪽으로 평형이 이동해요. 그래서 압력이 높을수록 NH₃ 비율이 커져요. 하지만 설비 비용은 압력²에 비례해서 커져요. 냉각 분리를 켜고 압력별로 순 생산 점수를 구하면 50기압 141, 100기압 220, 150기압 266, 200기압 280, 250기압 231, 300기압 165라서 200기압이 가장 커요. H₂ + I₂ ⇌ 2HI는 양쪽이 모두 2 mol이라서 압력을 바꿔도 평형이 이동하지 않아요.' },

  { id: 7, title: '온도 딜레마 해결', liveAny: true,
    goal: '수율과 속도 중 무엇을 우선할지 정해야 해요. 압력 200기압과 냉각 분리는 고정이에요. 온도와 철 촉매를 바꾸며 시간-NH₃ 그래프의 평형 비율과 도달 시간을 비교해요.',
    req: ['시간당 생산량이 가장 큰 조합의 95% 이상이 되는 온도와 철 촉매 조건을 골라요.', '철 촉매가 평형 비율을 바꾸는지 골라요.'],
    rules: ['암모니아 합성은 발열 반응이에요(ΔH = -92 kJ).', '압력 200기압과 냉각 분리는 고정이에요.'],
    facts: ['시간당 생산량 = 평형 NH₃ 비율(%) ÷ 도달 시간(시간)', '그래프는 고른 온도와 철 촉매 조건에서 NH₃ 비율이 시간에 따라 변하는 모습이에요. 가로 눈금은 10배씩 커져요.', '온도는 250℃에서 600℃까지 골라요.'],
    inputs: [pick('t', '온도 (℃)', P2_TS.map(function (t) { return [t, String(t)]; })), pick('c', '철 촉매', [['yes', '넣어요'], ['no', '빼요']]), pick('k', '철 촉매는 평형 NH₃ 비율을 바꾸나요?', YN)],
    ans: { t: 425, c: 'yes', k: 'no' },
    check: function (v) {
      var T = Number(v.t), r = p7Ratio(T), t = p7Time(T, v.c), x = p7Rate(T, v.c), best = p7Best();
      return [
        row('평형 비율 ' + fmt(r * 100, 1) + '%, 도달 시간 ' + fmt(t, 2) + '시간, 시간당 생산량 ' + fmt(x, 1) + ' (가장 큰 조합의 95% 이상이 목표)', x >= best * P2_BAND - 1e-9, v.c === 'no' ? '철 촉매가 도달 시간에 어떤 영향을 주는지 다시 따져 봐요. 온도별 평형 비율과 도달 시간도 비교해요.' : '더 큰 조합이 있어요. 온도를 바꾸면 비율과 시간이 반대로 움직이는지 비교해 봐요.'),
        row('철 촉매가 평형 비율을 바꾸나요? ' + (v.k === 'yes' ? '예' : '아니오'), v.k === 'no', '촉매는 정반응과 역반응을 똑같이 빠르게 하는지 생각해 봐요.')];
    },
    explain: '정답: 400℃나 425℃에서 철 촉매를 넣고, 철 촉매는 평형 비율을 바꾸지 않아요(아니오). 발열 반응이라 온도를 낮추면 평형 비율은 오르지만 도달 시간이 길어져요. 온도를 높이면 빨라지지만 비율이 줄어요. 철 촉매를 넣고 시간당 생산량을 구하면 400℃ 35.8, 425℃ 37.3, 450℃ 29.2로, 400℃와 425℃가 가장 커요. 철 촉매는 도달 시간만 줄이고 평형 비율은 그대로예요. 실제 공장도 약 400℃에서 450℃를 써요.' },

  { id: 8, title: '암모니아 플랜트 본 가동', final: true, needTrial: true,
    goal: '정기 심사 전 마지막 대량 생산이에요. 이벤트를 확인하고 압력, 온도, 철 촉매, 냉각 분리, 원료 비율을 정해요. 시험 가동을 3번까지 돌려 비교한 뒤 제출해요.',
    req: ['시험 가동을 한 번 이상, 3번까지 돌려 비교해요. 시험 가동 중 가장 높은 점수가 이벤트 상황에서 가능한 최고 점수의 70% 이상이어야 해요.', '선택한 조건이 속도와 평형에 주는 영향을 골라요.', '이벤트 상황에 맞는 개념 문항을 풀어요.'],
    facts: ['미션 6과 7의 모형을 합쳐서 써요. 시간당 생산 점수 = 생산량 - 설비 비용', '생산량 = 1000 · 평형 NH₃ 비율 · (냉각 분리를 켜면 1.5) · 원료 이용률 · 속도 배수', '설비 비용 = 0.0035 · 압력²', '속도 배수 = 0.75 ÷ 도달 시간(시간). 도달 시간이 짧을수록 커요.', '원료 이용률은 반응식의 계수비에 가까울수록 커요.', '압력은 50기압에서 300기압, 온도는 250℃에서 600℃ 안에서 골라요.'],
    inputs: p8Inputs(null),
    ans: p8Ans(null),
    variant: function (ev) { return { inputs: p8Inputs(ev), ans: p8Ans(ev) }; }, // 이벤트 안내는 왼쪽 위 이벤트 상자에 있어요(사실 글에 또 쓰지 않아요)
    trialKeys: ['p', 't', 'c', 's', 'f'],
    trial: function (v, ev) {
      var c = p8Calc(v, ev), fn = v.f.split(':');
      return { v: Object.assign({}, v), score: c.score, head: v.p + '기압, ' + v.t + '℃, 철 촉매 ' + (v.c === 'yes' ? '넣음' : '뺌') + ', 냉각 분리 ' + (v.s === 'on' ? '켬' : '끔') + ', 원료 ' + fn[0] + ' : ' + fn[1],
        body: '평형 NH₃ 비율 ' + fmt(c.r * 100, 1) + '%, 도달 시간 ' + fmt(c.t, 2) + '시간, 원료 이용률 ' + fmt(c.u * 100, 0) + '%, 생산량 ' + fmt(c.prod, 1) + ', 설비 비용 ' + fmt(c.cost, 2) + ', 시간당 생산 점수 ' + fmt(c.score, 1) };
    },
    check: function (v, ev, cx) { // 시험 가동 기록 중 가장 높은 점수로 평가해요(기록이 없으면 지금 입력으로)
      var tr = cx && cx.trials && cx.trials.length ? cx.trials : null, bt = null, i, c, line, top = p8Best(ev).score, okS;
      if (tr) for (i = 0; i < tr.length; i++) if (!bt || tr[i].score > bt.score) bt = tr[i];
      c = bt ? { score: bt.score } : p8Calc(v, ev); okS = c.score >= top * P2_PASS8 - 1e-9;
      line = bt ? '시험 가동 최고 기록: ' + bt.head + ', 시간당 생산 점수 ' + fmt(c.score, 1) : '시간당 생산 점수 ' + fmt(c.score, 1);
      return [
        row(line + (okS ? ' (통과선 ' + fmt(top * P2_PASS8, 1) + ' 이상)' : ' (이벤트 상황의 최고 점수의 70% 이상이 목표)'), okS, '점수가 모자라요. 생산량을 늘리거나(온도, 압력, 냉각 분리, 원료 비율) 설비 비용을 줄이는 방법을 시험 가동으로 비교해요.'),
        row('온도를 올리면: ' + { a: '속도 빨라지고 비율 줄어요', b: '속도도 비율도 늘어요', c: '속도 느려지고 비율 늘어요' }[v.e], v.e === 'a', '발열 반응이에요. 온도를 올리면 속도와 평형 비율이 각각 어떻게 되는지 미션 7을 떠올려 봐요.')].concat(ev && P8_Q[ev.id] ? [
        row(P8_Q[ev.id].label + ' ' + P8_Q[ev.id].options.filter(function (o) { return o[0] === v.g; })[0][1], v.g === P8_Q[ev.id].ans, '이벤트 상황을 다시 읽고, 바뀐 조건이 속도와 평형에 어떤 영향을 주는지 따져 봐요.')] : []);
    },
    explain: function (ev) {
      var a = p8Ans(ev), b = p8Best(ev), id = ev ? ev.id : '', why = { power: '전기 요금이 올라 압력 비용이 커져서 압력을 낮춘 150기압쯤이 가장 좋아요.', cooler: '냉각 분리를 쓸 수 없으면 압력을 올려도 생산량 증가가 작아서 150기압쯤이 가장 좋아요.', iron: '철 촉매가 없으면 속도가 느려서 500℃ 이상의 높은 온도가 필요해요. 높은 온도에서는 평형 비율이 낮아서 압력의 효과도 작으니 100기압쯤이 가장 좋아요.' }[id] || '';
      return '정답 예: ' + a.p + '기압, ' + a.t + '℃, 철 촉매 ' + (a.c === 'yes' ? '넣음' : '뺌') + ', 냉각 분리 ' + (a.s === 'on' ? '켬' : '끔') + ', 원료 ' + a.f.replace(':', ' : ') + '이면 시간당 생산 점수가 ' + fmt(b.score, 1) + '이에요(이 점수의 70% 이상이면 통과). ' + why + ' 온도를 올리면 반응은 빨라지지만 발열 반응이라 평형 비율은 줄어요. 철 촉매는 도달 시간만 줄이고 평형 비율은 바꾸지 않아요.' + (P8_Q[id] ? ' ' + P8_Q[id].why : '');
    } }
];

// ---------- 파트 3. 완벽한 용액 제조 연구소 (연구실을 걸어 다니며 장소 5곳의 미션을 차례로 풀어요. 화면은 _ui.js 의 연구실, 판정과 점수는 여기서 해요) ----------
var LAB_PTS = [5, 20, 25, 25, 25];
var LAB_PLACES = ['접수대', '농도 계산실', '용액 제조실', '삼투압 검사실', '최종 품질 검사실'];
var NACL_M = 58.5, GOAL_PCT = 0.9, GOAL_ML = 1000, GOAL_G = 9, OSM_LO = 270, OSM_HI = 310, SOL_ML_PER_G = 0.3;
function pctWv(g, ml) { return g / ml * 100; }                         // 질량/부피 퍼센트 농도(%)
function labVol(g, V, how) { return how === 'wf' ? V + SOL_ML_PER_G * g : V; } // 눈금선까지 물을 먼저 붓고 녹이면 용액 부피가 늘어요
function molarOf(g, ml) { return Math.round(g / NACL_M / (ml / 1000) * 1000) / 1000; } // M, 소수 셋째 자리
function osmOf(g, ml) { return Math.round(molarOf(g, ml) * 2000); }    // mOsm/L, NaCl 은 이온 2개
function rowx(label, ok, hint, t, i, r) { var o = row(label, ok, hint); o.t = t; o.i = i; o.r = r; return o; }
function cmpTxt(x, goal, tol, what) { return Math.abs(x - goal) <= tol ? what + ' 목표와 같아요' : (x < goal ? what + ' 목표보다 낮아요' : what + ' 목표보다 높아요'); }
function madeOf(cx) { return cx && cx.data && cx.data.made ? cx.data.made : null; }
var SOLVENT = { water: '물', ethanol: '에탄올', oil: '식용유' }, MAT = { nacl: 'NaCl (염화 나트륨)', sugar: '설탕', glucose: '포도당' };
var Q3 = [
  { id: 1, title: '의뢰서 확인', goal: '접수대의 의뢰서를 열어 내용을 읽고 의뢰를 수락해요.',
    req: ['의뢰서의 내용을 확인해요.'],
    doc: ['의뢰 내용: NaCl 용액 제조', '목표 농도: 0.9% (w/v)', '최종 용액 부피: 1 L', '필요한 용질 양을 계산하고 목표에 맞는 용액을 만들어요.'],
    facts: ['의뢰서를 눌러 내용을 읽으면 의뢰 수락 버튼이 켜져요.'],
    inputs: [pick('a', '의뢰', [['yes', '의뢰 수락']])],
    ans: { a: 'yes' },
    check: function (v) { return [rowx('의뢰서 확인', v.a === 'yes', '의뢰서를 먼저 확인해요.', '의뢰 수락', v.a === 'yes' ? '수락' : '아직', v.a === 'yes' ? '확인했어요' : '확인이 필요해요')]; } },

  { id: 2, title: '용질 양 계산', goal: '목표 농도의 용액을 만들기 위해 필요한 NaCl의 질량을 계산해요.',
    req: ['NaCl을 골라요.', '용액 부피를 mL로 적어요.', '목표 농도가 되는 NaCl의 질량을 적어요.'],
    facts: ['농도(%) = 용질의 질량(g) ÷ 용액의 부피(mL) × 100', '목표 농도는 0.9%이고, 최종 용액 부피는 1 L예요.'],
    inputs: [pick('m', '재료', [['nacl', 'NaCl (염화 나트륨)'], ['sugar', '설탕'], ['glucose', '포도당']]), num('V', '용액 부피', 'mL', 1, 5000), num('g', 'NaCl 질량', 'g', 0, 1000)],
    ans: { m: 'nacl', V: 1000, g: 9 },
    how: '필요한 질량(g) = 목표 농도(%) × 용액 부피(mL) ÷ 100 이에요. 입력한 질량으로 만든 농도를 목표와 비교해 봐요.',
    check: function (v) {
      var V = parseNum(v.V), g = parseNum(v.g), c = pctWv(g, V);
      return [
        rowx('재료: ' + MAT[v.m], v.m === 'nacl', '의뢰서에 적힌 용질을 골라요.', 'NaCl', MAT[v.m], v.m === 'nacl' ? '알맞은 재료예요' : '의뢰와 다른 재료예요'),
        rowx('용액 부피 ' + fmt(V, 1) + ' mL', eq(V, GOAL_ML), 'mL 단위로 적었는지, 의뢰서의 최종 용액 부피와 같은지 봐요.', '1,000 mL', fmt(V, 1) + ' mL', eq(V, GOAL_ML) ? '목표와 같아요' : cmpTxt(V, GOAL_ML, 0, '부피가')),
        rowx('농도 ' + fmt(c, 3) + '%', within(c, 0.89, 0.91), c < 0.89 ? '농도가 목표보다 낮아요. NaCl을 더 넣어야 해요.' : '농도가 목표보다 높아요. NaCl을 줄여야 해요.', '0.9%', fmt(c, 3) + '%', cmpTxt(c, GOAL_PCT, 0.01, '농도가'))];
    } },

  { id: 3, title: '용액 제조', goal: '용질을 녹여 최종 용액 부피를 맞추고, 목표 농도의 NaCl 용액을 만들어요.',
    req: ['용매로 물을 써요.', '목표 농도와 최종 용액 부피에 맞게 용액을 만들어요.'],
    facts: ['질량/부피 퍼센트 농도(%) = 용질의 질량(g) ÷ 용액의 부피(mL) × 100', '농도 조절 다이얼은 눈금선의 부피(mL)를 정해요.', '목표는 0.9% NaCl 용액이에요.'],
    inputs: [pick('s', '용매', [['water', '물'], ['ethanol', '에탄올'], ['oil', '식용유']]), num('g', '제조대에 놓을 NaCl 질량', 'g', 0, 1000),
      pick('how', '제조 방법', [['wf', '눈금선까지 물을 먼저 붓고, 그 물에 NaCl을 녹여요'], ['fill', 'NaCl을 먼저 녹이고, 눈금선까지 물을 더해요']]), num('V', '농도 조절 다이얼 (눈금선 부피)', 'mL', 100, 3000)],
    ans: { s: 'water', g: 9, how: 'fill', V: 1000 },
    how: '농도는 용질의 질량을 용액 전체의 부피로 나눠요. 물에 NaCl을 녹이면 용액 부피가 물의 부피보다 커져서, 이 게임에서는 NaCl 1 g당 0.3 mL가 늘어난다고 봐요. 그래서 물을 먼저 눈금선까지 채우면 용액이 목표 부피보다 커지고 농도가 낮아져요. NaCl을 먼저 녹이고 눈금선까지 물을 더하면 용액 부피가 눈금선과 같아져요.',
    check: function (v) {
      var g = parseNum(v.g), V = parseNum(v.V), vol = labVol(g, V, v.how), c = pctWv(g, vol);
      return [
        rowx('용매: ' + SOLVENT[v.s], v.s === 'water', '이 의뢰는 NaCl 용액이라 용매가 물이어야 해요.', '물', SOLVENT[v.s], v.s === 'water' ? '알맞은 용매예요' : 'NaCl 용액의 용매가 아니에요'),
        rowx('NaCl ' + fmt(g, 2) + ' g', within(g, GOAL_G - 0.05, GOAL_G + 0.05), g < GOAL_G ? '용질이 모자라요.' : '용질이 너무 많아요.', '계산실에서 구한 질량', fmt(g, 2) + ' g', cmpTxt(g, GOAL_G, 0.05, '질량이')),
        rowx('제조 방법', v.how === 'fill', '물 부피와 용액 부피는 달라요. 녹인 뒤 용액 전체의 부피가 목표가 되어야 해요.', '녹인 뒤 용액 부피가 1 L', v.how === 'fill' ? 'NaCl을 먼저 녹이고 물을 더함' : '물을 먼저 붓고 NaCl을 녹임', v.how === 'fill' ? '용액 부피가 눈금선과 같아요' : '용액 부피가 눈금선보다 커졌어요'),
        rowx('최종 용액 부피 ' + fmt(vol, 1) + ' mL', eq(vol, GOAL_ML), '최종 용액 부피가 목표와 달라요.', '1,000 mL', fmt(vol, 1) + ' mL', cmpTxt(vol, GOAL_ML, 1e-9, '부피가')),
        rowx('농도 ' + fmt(c, 4) + '%', within(c, 0.898, 0.902), c < 0.898 ? '농도가 목표보다 낮아요.' : '농도가 목표보다 높아요.', '0.9%', fmt(c, 4) + '%', cmpTxt(c, GOAL_PCT, 0.002, '농도가'))];
    } },

  { id: 4, title: '삼투 농도 확인', goal: '만든 용액의 삼투 농도를 측정하고, 허용 범위와 비교해 적합한지 판정해요.',
    req: ['용액 넣기 버튼으로 만든 용액을 측정기에 넣어요.', '측정 버튼을 눌러 삼투 농도를 읽어요.', '허용 범위와 비교해 적합 여부를 골라요.'],
    facts: ['삼투 농도는 녹아 있는 모든 용질 입자의 몰 농도예요.', '1 Osm/L = 1,000 mOsm/L', '허용 범위는 270 mOsm/L 이상 310 mOsm/L 이하예요.'],
    inputs: [pick('j', '판정', [['ok', '적합'], ['no', '부적합']])],
    ans: { j: 'ok' },
    how: 'NaCl은 물에서 Na+와 Cl- 이온 2개로 나뉘어서 입자 수가 2배예요. 측정한 몰 농도에 2를 곱하면 Osm/L이고, 1000을 곱하면 mOsm/L예요.',
    check: function (v, ev, cx) {
      var mm = madeOf(cx) || { g: GOAL_G, vol: GOAL_ML }, M = molarOf(mm.g, mm.vol), T = osmOf(mm.g, mm.vol), inR = T >= OSM_LO && T <= OSM_HI;
      return [
        rowx('판정: ' + (v.j === 'ok' ? '적합' : '부적합'), (v.j === 'ok') === inR, '측정한 값을 허용 범위 270 mOsm/L에서 310 mOsm/L와 비교해 봐요.', '270에서 310 mOsm/L 안이면 적합', v.j === 'ok' ? '적합' : '부적합', '삼투 농도 ' + T + ' mOsm/L는 허용 범위 270에서 310 mOsm/L ' + (inR ? '안이에요. 적합이 맞아요' : '밖이에요. 부적합이 맞아요'))];
    } },

  { id: 5, title: '최종 품질 검사', goal: '앞에서 만든 용액의 값이 목표에 모두 맞는지 확인하고 최종 승인해요.',
    req: ['검사 항목마다 목표와 결과를 비교해요.', '모두 적합하면 최종 승인을 눌러요.'],
    facts: ['검사 결과 칸은 앞 단계에서 실제로 만든 값이에요.'],
    inputs: [pick('a', '최종 승인', [['yes', '최종 승인']])],
    ans: { a: 'yes' },
    how: '부족한 항목이 있으면 그 항목의 단계를 다시 해요.',
    check: function (v, ev, cx) {
      var mm = madeOf(cx), no = '앞 단계를 먼저 끝내요.';
      if (!mm) return ['NaCl 질량', '최종 용액 부피', '질량/부피 퍼센트 농도', '삼투 농도'].map(function (l) { return rowx(l, false, no, '', '없어요', '검사할 값이 없어요'); });
      var c = pctWv(mm.g, mm.vol), T = osmOf(mm.g, mm.vol), st = function (k, l) { var r = rowx(l, false, '', '', '', ''); r.redo = k; return r; };
      var rs = [rowx('NaCl 질량', within(mm.g, GOAL_G - 0.05, GOAL_G + 0.05), '용액 제조실에서 다시 만들어요.', '9 g', fmt(mm.g, 2) + ' g', within(mm.g, GOAL_G - 0.05, GOAL_G + 0.05) ? '적합' : '부적합'),
        rowx('최종 용액 부피', eq(mm.vol, GOAL_ML), '용액 제조실에서 다시 만들어요.', '1 L', fmt(mm.vol / 1000, 3) + ' L', eq(mm.vol, GOAL_ML) ? '적합' : '부적합'),
        rowx('질량/부피 퍼센트 농도', within(c, 0.898, 0.902), '용액 제조실에서 다시 만들어요.', '0.9%', fmt(c, 4) + '%', within(c, 0.898, 0.902) ? '적합' : '부적합'),
        rowx('삼투 농도', T >= OSM_LO && T <= OSM_HI, '삼투압 검사실에서 다시 확인해요.', '270~310 mOsm/L', '약 ' + T + ' mOsm/L', T >= OSM_LO && T <= OSM_HI ? '적합' : '부적합')];
      rs[0].redo = rs[1].redo = rs[2].redo = 2; rs[3].redo = 3;
      return rs;
    } }
];
function labNew() { return { done: [false, false, false, false, false], tries: [0, 0, 0, 0, 0], miss: [0, 0, 0, 0, 0], data: {}, loaded: false, measured: false, over: null }; }
// 연구 포인트: 장소를 통과해야만 받고(보상), 다음 장소는 포인트가 모자라면 안 열려요. 점수와는 따로예요
var LAB_RP = [5, 10, 15, 15, 0], LAB_NEED = [0, 5, 15, 30, 45];
function labRP(s) { var t = 0; s.done.forEach(function (d, i) { if (d) t += LAB_RP[i]; }); return t; }
function labCan(s, i) { for (var j = 0; j < i; j++) if (!s.done[j]) return false; return labRP(s) >= LAB_NEED[i]; }
var LAB_PEN = 5;
function labLeft(s, i) { return Math.max(0, LAB_PTS[i] - LAB_PEN * s.miss[i]); } // 그 장소에서 지금 받을 수 있는 점수: 틀린 제출마다 5점씩 깎여요
function labScore(s) { var t = 0; s.done.forEach(function (d, i) { if (d) t += labLeft(s, i); }); return t; }
var LAB_GRADES = [
  { g: 'S', min: 100, range: '100점', ok: true, res: '완벽한 연구 성공', line: '모든 단계를 통과했어요. 의뢰한 용액이 모든 검사에 적합해요.' },
  { g: 'A', min: 80, range: '80점에서 99점', ok: true, res: '우수한 연구 성공', line: '우수해요. 작은 보완만 하면 돼요.' },
  { g: 'B', min: 60, range: '60점에서 79점', ok: true, res: '연구 승인', line: '기준선 60점을 넘었어요. 연구를 승인해요.' },
  { g: 'C', min: 40, range: '40점에서 59점', ok: false, res: '보완 필요', line: '아직 보완이 필요해요. 해설을 보고 다시 도전해요.' },
  { g: 'D', min: 20, range: '20점에서 39점', ok: false, res: '연구 미흡', line: '연구가 미흡해요. 계산 과정을 다시 살펴봐요.' },
  { g: 'F', min: 0, range: '0점에서 19점', ok: false, res: '연구 실패', line: '연구를 끝내지 못했어요. 처음부터 천천히 다시 해 봐요.' }];
function labGradeOf(score) { for (var i = 0; i < LAB_GRADES.length; i++) if (score >= LAB_GRADES[i].min) return LAB_GRADES[i]; return LAB_GRADES[LAB_GRADES.length - 1]; }
function labFinish(s) { var sc = labScore(s), g = labGradeOf(sc); return { score: sc, grade: g.g, approved: g.ok, success: sc >= 60, title: g.res, line: g.line }; }
function labLoad(s) { var m = madeOf(s); if (!m) return null; s.loaded = true; return { g: m.g, vol: m.vol }; } // 만든 용액을 검사 장치에 넣어요. 넣어야 측정이 켜져요
function labMeasure(s) { var m = madeOf(s); if (!m || !s.loaded) return null; s.measured = true; return { molar: molarOf(m.g, m.vol), osm: osmOf(m.g, m.vol) }; } // 측정기가 몰 농도와 삼투 농도를 읽어 줘요
function labRecord(s, i, v) {
  var g = parseNum(v.g), V = parseNum(v.V);
  if (i === 1) s.data.calc = { g: g, V: V };
  if (i === 2) { var vol = labVol(g, V, v.how); s.data.made = { g: g, V: V, how: v.how, vol: vol, pct: pctWv(g, vol), molar: molarOf(g, vol) }; s.loaded = false; s.measured = false; }
}
// 한 단계를 제출해요. 틀려도 끝나지 않고 몇 번이든 다시 해요(틀린 제출마다 그 단계 점수 5점 감점). 최종 검사에서 부족한 항목이 있으면 그 단계부터 다시 열어요
function labSubmit(s, i, v) {
  if (i < 0 || i > 4 || !labCan(s, i)) return { invalid: true, msg: '앞 단계를 먼저 끝내요.', pass: false, rows: [] };
  if (s.done[i]) return { invalid: true, msg: '이미 끝난 단계예요.', pass: false, rows: [] };
  if (i === 3 && !s.measured) return { invalid: true, msg: s.loaded ? '먼저 측정 버튼을 눌러요.' : '먼저 용액 넣기 버튼을 눌러요.', pass: false, rows: [] };
  var q = Q3[i], e = evalQ(q, v, null, s);
  if (e.invalid) return e;
  s.tries[i]++;
  var out = { invalid: false, pass: e.pass, rows: e.rows, tries: s.tries[i], pts: 0, how: q.how, redo: -1, pen: 0, left: 0 };
  if (!e.pass) { out.pen = Math.min(LAB_PEN, labLeft(s, i)); s.miss[i]++; }
  out.left = labLeft(s, i);
  if (e.pass) { s.done[i] = true; labRecord(s, i, v); out.pts = out.left; out.rp = LAB_RP[i]; out.how = ''; if (s.done.every(Boolean)) s.over = labFinish(s); }
  else if (i === 4) { var bad = e.rows.filter(function (r) { return !r.ok && r.redo != null; }).map(function (r) { return r.redo; }); if (bad.length) { out.redo = Math.min.apply(null, bad); for (var j = out.redo; j < 5; j++) s.done[j] = false; s.over = null; } }
  return out;
}
function labLive(v) { // 다이얼을 돌릴 때 보이는 지금 농도. 3단계 입력에서만 써요
  var g = v && v.g != null ? parseNum(v.g) : NaN, V = v && v.V != null ? parseNum(v.V) : NaN, how = v && v.how != null ? String(v.how) : '';
  if (isNaN(g) || isNaN(V) || !how) return { vol: isNaN(V) ? null : V, pct: null, line: '' };
  var vol = labVol(g, V, how), c = pctWv(g, vol);
  return { vol: vol, pct: c, line: '지금 용액 ' + fmt(vol, 1) + ' mL, 농도 ' + fmt(c, 4) + '%' };
}

// ---------- 파트 4. CATALYST: CHEMICAL PLANT (CO의 산화 반응을 쓰는 교육용 정화 공정 모형. 시스템 4개, 미션 8개) ----------
var R_GAS = 0.082, TANK_V = 24.6, TANK_C = 27, CO_TANK = 2.0, SUP_LO = 1.5, SUP_HI = 3.0;  // 기체 상수 atm·L/(mol·K)
var MIX = { co: 3.0, o2: 1.5, n2: 1.5, P: 3.0 };                                            // 혼합 기체 원료(몰수, 전체 압력 atm)
var HESS = { c_co2: 394, c_co: 111 };                                                        // 방출 열량 kJ (C + O2, C + 1/2 O2)
var EA = { no: 200, cat: 120 }, DH_CO = HESS.c_co2 - HESS.c_co;                              // 활성화 에너지 kJ, CO 1 mol 의 방출 열량 283 kJ
var T0 = 300, MAXT = 330, CAT_HALF = { a: 20, b: 10 }, GOAL_REMAIN = 10, RUN_S = 40;        // K, 안전 온도 K, 촉매별 반감기 초, 목표 남은 비율 %, 운전 시간 초
function gasP(n, tc, V) { return n * R_GAS * (tc + 273) / V; }
function xCO() { return MIX.co / (MIX.co + MIX.o2 + MIX.n2); }
function rate7b(c, T) { return c / 0.2 * Math.pow(2, (T - T0) / 10); }                       // 기준(0.20 M, 300 K)의 몇 배
function halfOf(cat, T) { return CAT_HALF[cat] / Math.pow(2, (T - T0) / 10); }
function remainOf(cat, T) { return 100 * Math.pow(0.5, RUN_S / halfOf(cat, T)); }
var C7 = [['c1', '농도 0.60 M, 300 K', 0.6, 300], ['c2', '농도 0.20 M, 320 K', 0.2, 320], ['c3', '농도 0.60 M, 320 K', 0.6, 320], ['c4', '농도 0.60 M, 340 K', 0.6, 340], ['c5', '농도 0.20 M, 340 K', 0.2, 340]];
function c7(k) { return C7.filter(function (x) { return x[0] === k; })[0]; }
var Q4 = [
  { id: 1, title: '기체의 상태와 압력 분석',
    goal: '저장 탱크에 들어 있는 CO의 압력을 계산하고, 공급 라인에 보낼 수 있는지 판별해요.',
    req: ['탱크 안 기체의 압력을 계산해요.', '공급 상태를 판별해요.'],
    facts: ['이상 기체 방정식 PV = nRT', '기체 상수 R = 0.082 atm·L/(mol·K), 절대 온도 T(K) = 섭씨 온도 + 273', '탱크: CO 2.0 mol, 부피 24.6 L, 온도 27℃', '공급 라인은 압력이 1.5 atm 이상 3.0 atm 이하일 때 받을 수 있어요.'],
    inputs: [num('p', '탱크 안 압력', 'atm', 0, 1000), pick('s', '공급 상태', [['low', '낮아서 공급 불가'], ['ok', '범위 안이라 공급 가능'], ['high', '높아서 공급 불가']])],
    ans: { p: 2.0, s: 'ok' },
    check: function (v) {
      var P = gasP(CO_TANK, TANK_C, TANK_V), p = parseNum(v.p), S = { low: '낮아서 공급할 수 없어요', ok: '범위 안이라 공급할 수 있어요', high: '높아서 공급할 수 없어요' };
      return [
        row('압력 ' + fmt(p, 3) + ' atm', within(p, P - 0.05, P + 0.05), p < P - 0.05 ? '너무 작아요. 온도를 켈빈으로 바꿨는지, 식을 PV = nRT로 풀었는지 봐요.' : '너무 커요. 압력은 nRT를 부피로 나눈 값이에요.'),
        row('공급 상태: ' + S[v.s], v.s === 'ok', '계산한 압력을 공급 라인이 받는 범위와 비교해 봐요.')];
    },
    explain: '정답: 2.0 atm이고 공급할 수 있어요. T = 27 + 273 = 300 K이고, P = nRT ÷ V = 2.0 · 0.082 · 300 ÷ 24.6 = 2.0 atm이에요. 1.5 atm에서 3.0 atm 사이라서 공급 라인이 받을 수 있어요.' },

  { id: 2, title: '혼합 기체의 조성 분석',
    goal: '여러 기체가 섞인 원료에서 CO와 O₂의 몰분율과 부분 압력을 구해요.',
    req: ['CO의 몰분율을 구해요.', 'CO의 부분 압력을 구해요.', 'O₂의 부분 압력을 구해요.'],
    facts: ['원료 기체: CO 3.0 mol, O₂ 1.5 mol, N₂ 1.5 mol', '전체 압력은 3.0 atm이에요.', '몰분율 X = 그 기체의 몰수 ÷ 전체 몰수', '부분 압력 P = X · P(전체)'],
    inputs: [num('x', 'CO의 몰분율', '', 0, 1), num('a', 'CO의 부분 압력', 'atm', 0, 100), num('b', 'O₂의 부분 압력', 'atm', 0, 100)],
    ans: { x: 0.5, a: 1.5, b: 0.75 },
    check: function (v) {
      var x = parseNum(v.x), a = parseNum(v.a), b = parseNum(v.b), n = MIX.co + MIX.o2 + MIX.n2, X = xCO();
      return [
        row('CO 몰분율 ' + fmt(x, 3), within(x, X - 0.005, X + 0.005), x > X + 0.005 ? '너무 커요. 분모는 모든 기체의 몰수를 더한 값이에요.' : '너무 작아요. 분자는 CO의 몰수예요.'),
        row('CO 부분 압력 ' + fmt(a, 3) + ' atm', within(a, MIX.P * X - 0.02, MIX.P * X + 0.02), a > MIX.P * X + 0.02 ? '너무 커요. 몰분율에 전체 압력을 곱해요.' : '너무 작아요. 부분 압력은 몰분율에 전체 압력을 곱한 값이에요.'),
        row('O₂ 부분 압력 ' + fmt(b, 3) + ' atm', within(b, MIX.P * MIX.o2 / n - 0.01, MIX.P * MIX.o2 / n + 0.01), b > MIX.P * MIX.o2 / n + 0.01 ? '너무 커요. O₂의 몰분율부터 구해요.' : '너무 작아요. O₂의 몰수를 전체 몰수로 나눈 몰분율을 먼저 구해요.')];
    },
    explain: '정답: X(CO) = 0.5, P(CO) = 1.5 atm, P(O₂) = 0.75 atm. 전체 몰수는 3.0 + 1.5 + 1.5 = 6.0 mol이에요. X(CO) = 3.0 ÷ 6.0 = 0.5이고, P(CO) = 0.5 · 3.0 = 1.5 atm이에요. X(O₂) = 1.5 ÷ 6.0 = 0.25이니 P(O₂) = 0.25 · 3.0 = 0.75 atm이에요.' },

  { id: 3, title: '반응물의 양적 관계 설정',
    goal: '반응식의 계수비로 반응에 필요한 O₂의 양과 생기는 CO₂의 양을 구하고, 계산한 양대로 원료 공급을 설정해요.',
    req: ['CO를 모두 반응시키는 데 필요한 O₂의 양을 구해요.', '생기는 CO₂의 양을 구해요.', 'O₂가 모자랄 때 반응하는 CO의 양을 구해요.', '원료 설정 단계예요. 공급 밸브를 CO 3.0 mol에 맞는 O₂ 양으로 설정해요.'],
    facts: ['반응식: 2CO(g) + O₂(g) → 2CO₂(g)', '계수비 CO : O₂ : CO₂ = 2 : 1 : 2', '공급하는 CO는 3.0 mol이에요.', '질문 (다)에서는 O₂를 1.0 mol만 공급해요.'],
    inputs: [num('a', '(가) CO 3.0 mol에 필요한 O₂', 'mol', 0, 100), num('b', '(나) 생기는 CO₂', 'mol', 0, 100), num('c', '(다) O₂ 1.0 mol로 반응하는 CO', 'mol', 0, 100),
      pick('d', '(라) O₂ 공급 밸브 설정', [[0.5, '0.5 mol'], [1.0, '1.0 mol'], [1.5, '1.5 mol'], [2.0, '2.0 mol'], [3.0, '3.0 mol']])],
    ans: { a: 1.5, b: 3.0, c: 2.0, d: 1.5 },
    check: function (v) {
      var a = parseNum(v.a), b = parseNum(v.b), c = parseNum(v.c), W = MIX.co;
      return [
        row('(가) 필요한 O₂ ' + fmt(a, 3) + ' mol', within(a, W / 2 - 0.05, W / 2 + 0.05), a > W / 2 + 0.05 ? '너무 많아요. CO 2 mol에 O₂ 1 mol이 필요해요.' : '너무 적어요. 계수비에서 CO와 O₂의 비를 다시 봐요.'),
        row('(나) 생기는 CO₂ ' + fmt(b, 3) + ' mol', within(b, W - 0.05, W + 0.05), b > W + 0.05 ? '너무 많아요. CO와 CO₂의 계수를 비교해 봐요.' : '너무 적어요. CO와 CO₂의 계수를 비교해 봐요.'),
        row('(다) 반응하는 CO ' + fmt(c, 3) + ' mol', within(c, 1.95, 2.05), c > 2.05 ? '너무 많아요. O₂ 1 mol이 CO 몇 mol과 반응하는지 봐요.' : '너무 적어요. O₂ 1 mol이 CO 몇 mol과 반응하는지 봐요.'),
        row('(라) O₂ 공급 밸브 ' + fmt(Number(v.d), 1) + ' mol', eq(Number(v.d), W / 2), Number(v.d) > W / 2 ? 'O₂가 남아요. CO 3.0 mol과 계수비 2 : 1로 맞춰 설정해요.' : 'O₂가 모자라서 CO가 남아요. CO 3.0 mol과 계수비 2 : 1로 맞춰 설정해요.')];
    },
    explain: '정답: (가) 1.5 mol, (나) 3.0 mol, (다) 2.0 mol, (라) 공급 밸브 1.5 mol. 2CO(g) + O₂(g) → 2CO₂(g)에서 CO : O₂ : CO₂ = 2 : 1 : 2예요. CO 3.0 mol에는 O₂ 1.5 mol이 필요하고 CO₂ 3.0 mol이 생겨요. O₂ 1.0 mol이면 CO 2.0 mol만 반응해요. 공급 밸브도 계수비에 맞춰 O₂ 1.5 mol로 설정해요. 미션 2의 원료(CO 3.0 mol, O₂ 1.5 mol)는 계수비에 꼭 맞아요.' },

  { id: 4, title: '반응 엔탈피와 에너지 변화 분석',
    goal: '헤스 법칙으로 CO가 산소와 반응할 때 나오는 열을 구하고, 반응 경로를 비교해요.',
    req: ['CO가 산소와 반응할 때 열이 나오는지 흡수되는지 골라요.', 'CO 1 mol이 반응할 때의 열량을 구해요.', 'CO 3.0 mol이 반응할 때의 열량을 구해요.', '두 반응 경로의 엔탈피 변화를 비교해요.'],
    facts: ['반응 (1): C(s) + O₂(g) → CO₂(g), ΔH = -394 kJ', '반응 (2): C(s) + ½O₂(g) → CO(g), ΔH = -111 kJ', '구할 반응: CO(g) + ½O₂(g) → CO₂(g)', '헤스 법칙: 처음 상태와 나중 상태가 같으면 반응 경로가 달라도 엔탈피 변화의 합은 같아요.', '경로 가: C에서 CO₂로 곧바로, 경로 나: C에서 CO를 거쳐 CO₂로'],
    inputs: [pick('a', 'CO(g) + ½O₂(g) → CO₂(g) 는', [['exo', '열을 내는 발열 반응'], ['endo', '열을 흡수하는 흡열 반응']]), num('b', 'CO 1 mol이 반응할 때 나오는 열량', 'kJ', 0, 5000), num('c', 'CO 3.0 mol이 반응할 때 나오는 열량', 'kJ', 0, 10000),
      pick('d', '경로 가와 경로 나의 총 엔탈피 변화는?', [['same', '같아요'], ['dir', '경로 가가 더 커요'], ['via', '경로 나가 더 커요']])],
    ans: { a: 'exo', b: 283, c: 849, d: 'same' },
    check: function (v) {
      var b = parseNum(v.b), c = parseNum(v.c), D = { same: '같아요', dir: '경로 가가 더 커요', via: '경로 나가 더 커요' };
      return [
        row('CO의 산화: ' + (v.a === 'exo' ? '발열' : '흡열'), v.a === 'exo', 'ΔH의 부호를 봐요. 음수이면 열이 나와요.'),
        row('CO 1 mol ' + fmt(b, 1) + ' kJ', within(b, DH_CO - 1, DH_CO + 1), b > DH_CO + 1 ? '너무 커요. 반응 (1)에서 반응 (2)를 빼 봐요.' : '너무 작아요. 반응 (1)에서 반응 (2)를 빼 봐요.'),
        row('CO 3.0 mol ' + fmt(c, 1) + ' kJ', within(c, DH_CO * MIX.co - 3, DH_CO * MIX.co + 3), c > DH_CO * MIX.co + 3 ? '너무 커요. 1 mol의 열량에 몰수를 곱해요.' : '너무 작아요. 1 mol의 열량에 몰수를 곱해요.'),
        row('경로 비교: ' + D[v.d], v.d === 'same', '헤스 법칙을 다시 읽어 봐요. 처음과 나중이 같으면 어떨까요?')];
    },
    explain: '정답: 발열, 283 kJ, 849 kJ, 같아요. CO(g) + ½O₂(g) → CO₂(g)는 반응 (1)에서 반응 (2)를 뺀 것이라서 ΔH = -394 - (-111) = -283 kJ이에요. 음수이니 열이 나오는 발열 반응이고, CO 3.0 mol이면 283 · 3.0 = 849 kJ이에요. 2CO(g) + O₂(g) → 2CO₂(g)로 쓰면 ΔH = -566 kJ이에요. 경로 나의 합은 -111 + (-283) = -394 kJ이라서 경로 가와 같아요.' },

  { id: 5, title: '활성화 에너지와 유효 충돌 분석',
    goal: '촉매를 쓰기 전과 후의 에너지 그래프를 비교해서 촉매가 하는 일을 구분해요.',
    req: ['촉매를 쓰면 반응이 지나는 길이 어떻게 되는지 골라요.', '활성화 에너지가 줄어든 크기를 구해요.', '반응 엔탈피의 변화를 골라요.', '유효 충돌 수의 변화를 골라요.'],
    facts: ['CO(g) + ½O₂(g) → CO₂(g) 반응의 에너지 그래프예요.', '촉매 없이 활성화 에너지는 200 kJ, 촉매를 쓰면 120 kJ이에요.', '유효 충돌은 활성화 에너지 이상의 에너지로 알맞은 방향에서 부딪히는 충돌이에요.'],
    inputs: [pick('a', '촉매를 쓰면 반응이 지나는 길은?', [['new', '더 낮은 새 경로가 생겨요'], ['same', '같은 경로 그대로예요']]), num('b', '활성화 에너지가 줄어든 크기', 'kJ', 0, 1000),
      pick('c', '촉매를 쓰면 반응 엔탈피 ΔH는?', [['less', '더 작아져요'], ['same', '그대로예요'], ['more', '더 커져요']]), pick('d', '같은 온도에서 유효 충돌 수는?', [['up', '늘어요'], ['down', '줄어요'], ['same', '그대로예요']])],
    ans: { a: 'new', b: 80, c: 'same', d: 'up' },
    check: function (v) {
      var b = parseNum(v.b), N = { new: '새로운 경로가 생겨요', same: '같은 경로예요' }, C = { less: '더 작아져요', same: '그대로예요', more: '더 커져요' }, Dn = { up: '늘어요', down: '줄어요', same: '그대로예요' };
      return [
        row('반응 경로: ' + N[v.a], v.a === 'new', '촉매는 다른 길로 반응이 일어나게 해요.'),
        row('줄어든 크기 ' + fmt(b, 1) + ' kJ', within(b, EA.no - EA.cat - 1, EA.no - EA.cat + 1), b > EA.no - EA.cat + 1 ? '너무 커요. 그래프의 두 언덕 높이를 다시 읽어요.' : '너무 작아요. 두 활성화 에너지의 차이를 구해요.'),
        row('반응 엔탈피: ' + C[v.c], v.c === 'same', '처음과 나중 물질의 에너지 차이가 촉매 때문에 달라질까요?'),
        row('유효 충돌 수: ' + Dn[v.d], v.d === 'up', '언덕이 낮아지면 그 언덕을 넘는 분자가 어떻게 될까요?')];
    },
    explain: '정답: 새로운 경로, 80 kJ, 그대로, 늘어요. 촉매는 활성화 에너지가 더 낮은 새로운 반응 경로를 제공해요. 200 - 120 = 80 kJ이 줄어요. 처음과 나중 물질은 그대로라서 반응 엔탈피(ΔH = -283 kJ)는 변하지 않아요. 언덕이 낮아지면 활성화 에너지 이상의 에너지를 가진 분자가 늘어서 같은 온도에서도 유효 충돌이 늘어요.' },

  { id: 6, title: '촉매에 따른 반응 속도 비교',
    goal: '두 촉매 조건의 농도 자료로 반응 속도를 비교하고, 초기 속도 자료로 반응 속도식의 차수를 찾아요.',
    req: ['촉매 가의 반응 속도를 구해요.', '촉매 나의 반응 속도를 구해요.', '반응 속도식 속도 = k[CO]ᵐ[O₂]ⁿ의 차수 m과 n을 구해요.'],
    facts: ['반응식: 2CO(g) + O₂(g) → 2CO₂(g)', '반응 속도 = CO의 소모 속도 ÷ CO의 계수, 평균 소모 속도 = 농도 변화 ÷ 걸린 시간', '그래프: 시간에 따른 CO 농도예요. 0초부터 20초까지의 평균을 써요.', '초기 속도 자료(촉매 나, 상대값)', '실험 1: [CO] 0.20 M, [O₂] 0.20 M, 속도 1', '실험 2: [CO] 0.40 M, [O₂] 0.20 M, 속도 2', '실험 3: [CO] 0.40 M, [O₂] 0.40 M, 속도 2'],
    graph: { xmax: 40, xstep: 20, ymax: 1, ystep: 0.2, xl: '시간(초)', yl: 'CO 농도(M)', lab: true, series: [{ name: '촉매 가', color: '#3da5ff', pts: [[0, 0.8], [20, 0.4], [40, 0.2]] }, { name: '촉매 나', color: '#ffb454', pts: [[0, 0.8], [20, 0.2], [40, 0.05]] }] },
    inputs: [num('a', '촉매 가의 반응 속도', 'M/초', 0, 100), num('b', '촉매 나의 반응 속도', 'M/초', 0, 100), num('m', 'CO의 차수 m', '', 0, 5), num('n', 'O₂의 차수 n', '', 0, 5)],
    ans: { a: 0.01, b: 0.015, m: 1, n: 0 },
    after: '같은 시간에 촉매 나는 CO가 더 많이 줄어요. 촉매 조건이 달라도 속도식의 차수는 CO에 대해 1차, O₂에 대해 0차로 같아요.',
    check: function (v) {
      var a = parseNum(v.a), b = parseNum(v.b), m = parseNum(v.m), n = parseNum(v.n);
      return [
        row('촉매 가 ' + fmt(a, 4) + ' M/초', within(a, 0.0095, 0.0105), a > 0.0105 ? '너무 커요. 소모 속도를 CO의 계수로 나눴는지 봐요.' : '너무 작아요. 0초와 20초의 농도 차이를 걸린 시간으로 나눠요.'),
        row('촉매 나 ' + fmt(b, 4) + ' M/초', within(b, 0.0145, 0.0155), b > 0.0155 ? '너무 커요. 소모 속도를 CO의 계수로 나눴는지 봐요.' : '너무 작아요. 0초와 20초의 농도 차이를 걸린 시간으로 나눠요.'),
        row('CO의 차수 ' + fmt(m, 2), eq(m, 1), '실험 1과 2는 O₂ 농도가 같아요. CO 농도가 2배일 때 속도가 몇 배인지 봐요.'),
        row('O₂의 차수 ' + fmt(n, 2), eq(n, 0), '실험 2와 3은 CO 농도가 같아요. O₂ 농도가 2배일 때 속도가 변했는지 봐요.')];
    },
    explain: '정답: 촉매 가 0.01 M/초, 촉매 나 0.015 M/초, m = 1, n = 0. 촉매 가는 0.8에서 0.4로 0.4 M이 20초에 줄어서 소모 속도 0.02, 계수 2로 나누면 0.01 M/초예요. 촉매 나는 0.8에서 0.2로 0.6 M이 줄어서 0.03, 계수 2로 나누면 0.015 M/초예요. 실험 1과 2에서 CO가 2배일 때 속도가 2배라서 m = 1이고, 실험 2와 3에서 O₂가 2배여도 속도가 같아서 n = 0이에요.' },

  { id: 7, title: '온도·농도에 따른 반응 속도 분석',
    goal: '농도와 온도가 반응 속도에 주는 영향을 비교하고, 원인을 유효 충돌로 설명해 알맞은 조건을 골라요.',
    req: ['농도를 바꿀 때 속도가 몇 배가 되는지 구해요.', '온도를 바꿀 때 속도가 몇 배가 되는지 구해요.', '온도의 영향을 유효 충돌로 설명하는 말을 골라요.', '속도 목표를 넘으면서 안전 온도를 지키는 조건을 골라요.'],
    facts: ['속도 = k[CO]예요(CO에 대해 1차).', '기준 조건은 CO 농도 0.20 M, 온도 300 K이고, 이때 속도를 1배로 해요.', '온도가 10 K 오를 때마다 속도가 2배가 돼요.', '속도 목표는 기준의 10배 이상이고, 반응기의 안전 온도는 330 K 이하예요.'],
    inputs: [num('a', '농도를 0.20 M에서 0.60 M로 올리면 속도는', '배', 0, 1000), num('b', '온도를 300 K에서 320 K로 올리면 속도는', '배', 0, 1000),
      pick('c', '온도를 올리면 빨라지는 이유는?', [['e', '활성화 에너지 이상의 분자가 늘어요'], ['h', '활성화 에너지가 낮아져요'], ['d', '반응 엔탈피가 커져요']]),
      pick('k', '운전 조건', C7.map(function (x) { return [x[0], x[1]]; }))],
    ans: { a: 3, b: 4, c: 'e', k: 'c3' },
    check: function (v) {
      var a = parseNum(v.a), b = parseNum(v.b), x = c7(v.k), r = rate7b(x[2], x[3]);
      return [
        row('농도 변화 ' + fmt(a, 2) + '배', within(a, 2.95, 3.05), '속도는 CO 농도에 비례해요. 농도가 몇 배가 됐는지 봐요.'),
        row('온도 변화 ' + fmt(b, 2) + '배', within(b, 3.95, 4.05), '10 K마다 2배라는 규칙을 몇 번 적용하는지 세어 봐요.'),
        row('온도의 영향: ' + { e: '유효 충돌이 늘어요', h: '활성화 에너지가 낮아져요', d: '반응 엔탈피가 커져요' }[v.c], v.c === 'e', '온도만 올릴 때 활성화 에너지와 반응 엔탈피가 바뀌는지 생각해 봐요.'),
        row('고른 조건이 속도 목표(10배 이상)를 ' + (r >= 10 - 1e-9 ? '채워요' : '못 채워요'), r >= 10 - 1e-9, '속도 목표에 못 미쳐요. 농도와 온도를 함께 따져 봐요.'),
        row('온도 ' + x[3] + ' K (안전 온도 이하)', x[3] <= MAXT, '반응기가 너무 뜨거워요. 안전 온도를 넘지 않게 골라요.')];
    },
    explain: '정답: 3배, 4배, 유효 충돌이 늘어요, 농도 0.60 M과 320 K. 속도가 CO 농도에 비례하니 농도가 3배이면 3배예요. 온도가 20 K 오르면 2배가 두 번이라 4배예요. 온도가 오르면 활성화 에너지 이상의 에너지를 가진 분자가 늘어서 유효 충돌이 늘어요. 농도 0.60 M과 320 K이면 3 · 4 = 12배라서 10배 이상이고 안전 온도 330 K 이하예요. 340 K 조건은 빠르지만 안전 온도를 넘어요.' },

  { id: 8, title: '최종 반응 조건 결정 및 공정 평가',
    goal: '지금까지의 결과로 촉매와 반응 조건을 정하고, 반감기 자료로 반응이 얼마나 진행되는지 확인해 공정을 완성해요.',
    req: ['40초 뒤 남는 CO의 비율이 목표 이하가 되는 촉매와 온도를 골라요.', '반응기의 안전 온도를 지켜요.', '생산량을 위해 처음 CO 농도를 충분히 높여요.', '선택한 조건에서 40초 뒤 남는 CO의 비율을 구하고, 농도가 반감기에 주는 영향을 골라요.'],
    facts: ['CO 농도가 처음 값의 절반이 되는 시간을 반감기라고 해요. 이 반응은 CO에 대해 1차예요.', '그래프: 300 K에서 처음 CO 농도 0.80 M의 시간에 따른 변화예요.', '온도가 10 K 오를 때마다 속도가 2배가 되어 반감기는 절반이 돼요.', '남는 비율(%) = 100 · (1/2)^(시간 ÷ 반감기)', '목표는 40초 뒤 남는 CO가 10% 이하이고, 반응기 안전 온도는 330 K 이하예요.', '생산량을 위해 처음 CO 농도는 0.80 M 이상이어야 해요.'],
    graph: { xmax: 40, xstep: 10, ymax: 1, ystep: 0.2, xl: '시간(초)', yl: 'CO 농도(M), 300 K', lab: true, series: [{ name: '촉매 가', color: '#3da5ff', pts: [[0, 0.8], [20, 0.4], [40, 0.2]] }, { name: '촉매 나', color: '#ffb454', pts: [[0, 0.8], [10, 0.4], [20, 0.2], [30, 0.1], [40, 0.05]] }] },
    inputs: [pick('c', '촉매', [['a', '촉매 가'], ['b', '촉매 나']]), pick('t', '온도', [[300, '300 K'], [310, '310 K'], [320, '320 K'], [330, '330 K'], [340, '340 K']]), pick('x', '처음 CO 농도', [[0.4, '0.40 M'], [0.8, '0.80 M']]),
      num('p', '40초 뒤 남는 CO의 비율', '%', 0, 100), pick('h', '처음 농도를 높이면 반감기는?', [['up', '길어져요'], ['down', '짧아져요'], ['same', '그대로예요']])],
    ans: { c: 'b', t: 300, x: 0.8, p: 6.25, h: 'same' },
    check: function (v) {
      var T = Number(v.t), x = Number(v.x), r = remainOf(v.c, T), p = parseNum(v.p);
      return [
        row('고른 조건이 남는 비율 목표(10% 이하)를 ' + (r <= GOAL_REMAIN + 1e-9 ? '채워요' : '못 채워요'), r <= GOAL_REMAIN + 1e-9, '목표에 못 미쳐요. 반감기를 줄이는 방법을 찾아봐요.'),
        row('온도 ' + T + ' K (안전 온도 이하)', T <= MAXT, '반응기가 너무 뜨거워요.'),
        row('처음 농도 ' + fmt(x, 2) + ' M', x >= 0.8 - 1e-9, '생산량이 모자라요. 처음 농도를 높여야 해요.'),
        row('계산한 남는 비율 ' + fmt(p, 2) + '%', within(p, r - 0.3, r + 0.3), '선택한 조건의 반감기가 몇 초인지, 40초에 반감기가 몇 번 지나는지 세어 봐요.'),
        row('농도와 반감기: ' + { up: '길어져요', down: '짧아져요', same: '그대로예요' }[v.h], v.h === 'same', '1차 반응에서 반감기가 농도에 따라 달라지는지 그래프의 시간 간격을 봐요.')];
    },
    explain: '정답 예: 촉매 나, 300 K, 처음 농도 0.80 M, 남는 비율 6.25%, 반감기는 그대로예요. 300 K에서 촉매 나의 반감기는 10초라서 40초에 4번 지나고, 100 · (1/2)^4 = 6.25%가 남아요(10% 이하). 촉매 가는 반감기가 20초라서 300 K에서는 25%가 남아 목표에 못 미쳐요. 촉매 가도 310 K에서 330 K까지는 반감기가 10초 이하가 되어 통과해요. 1차 반응의 반감기는 처음 농도와 상관없어요. 340 K는 안전 온도를 넘어요.' }
];

// ---------- 시제품 만들기 전 미리보기. 판정(check)이 이미 계산하는 값만 같은 식으로 보여 주고, 통과와 미달은 말하지 않아요 ----------
// 돌려주는 값: { m: 그림에 쓰는 값, line: 한 줄 글(없으면 빈 글), nums: 그 글에 든 수치 글자들 }
function pk(v, k) { return v && v[k] != null ? String(v[k]) : ''; }
function nm(v, k) { return v && v[k] != null ? parseNum(v[k]) : NaN; }
function ok(n) { return !isNaN(n); }
function mk(m, parts) { // parts: [[글, 수치 글자]...]
  return { m: m, line: parts.map(function (p) { return p[0]; }).join(', '), nums: parts.map(function (p) { return p[1]; }) };
}
var LIVE = {
  'p2.1': function (v) { return mk({ a: nm(v, 'a'), b: nm(v, 'b'), iv: pk(v, 'iv') }, []); },
  'p2.2': function (v) {
    var T = pk(v, 't') === '' ? NaN : Number(v.t);
    return mk({ T: ok(T) ? T : null }, ok(T) ? [['10분 뒤 남은 농도 ' + fmt(p2Remain(T), 3) + ' M', fmt(p2Remain(T), 3)]] : []);
  },
  'p2.3': function (v) { return mk({ a: pk(v, 'a'), b: pk(v, 'b') }, []); },
  'p2.4': function (v) { return mk({ c: pk(v, 'c') === '' ? null : Number(v.c), a: pk(v, 'a') }, []); },
  'p2.5': function (v) { // 표시선은 슬라이더를 움직이는 대로(t_d), 선언한 뒤에는 선언한 시각(t)이에요
    var d = nm(v, 't_d'), t = nm(v, 't'), x = ok(t) ? t : d, dec = ok(t);
    return mk({ t: ok(x) && x >= 0 && x <= 10 ? x : null, dec: dec, d: pk(v, 'd') }, ok(x) ? [[(dec ? '평형 선언 ' : '표시선 ') + fmt(x, 2) + '분', fmt(x, 2)]] : []);
  },
  'p2.6': function (v) { return mk({ p: pk(v, 'p') === '' ? null : Number(v.p), s: pk(v, 's'), h: pk(v, 'h') }, []); },
  'p2.7': function (v) {
    var T = pk(v, 't') === '' ? NaN : Number(v.t), c = pk(v, 'c'), p = [];
    if (ok(T)) p.push(['평형 비율 ' + fmt(p7Ratio(T) * 100, 1) + '%', fmt(p7Ratio(T) * 100, 1)]);
    if (ok(T) && c) p.push(['도달 시간 ' + fmt(p7Time(T, c), 2) + '시간', fmt(p7Time(T, c), 2)]);
    return mk({ T: ok(T) ? T : null, c: c }, p);
  },
  'p2.8': function (v) {
    var p = pk(v, 'p'), t = pk(v, 't'), f = pk(v, 'f');
    return mk({ p: p ? Number(p) : 0, T: t ? Number(t) : null, c: pk(v, 'c'), s: pk(v, 's'), f: f }, []);
  },
  'p4.1': function (v) { return mk({ p: nm(v, 'p'), s: pk(v, 's') }, []); },
  'p4.2': function (v) { return mk({ x: nm(v, 'x'), a: nm(v, 'a'), b: nm(v, 'b') }, []); },
  'p4.3': function (v) { return mk({ a: nm(v, 'a'), b: nm(v, 'b'), c: nm(v, 'c'), d: nm(v, 'd') }, []); },
  'p4.4': function (v) { return mk({ a: pk(v, 'a'), b: nm(v, 'b'), c: nm(v, 'c'), d: pk(v, 'd') }, []); },
  'p4.5': function (v) { return mk({ a: pk(v, 'a'), b: nm(v, 'b'), c: pk(v, 'c'), d: pk(v, 'd') }, []); },
  'p4.6': function (v) { return mk({ a: nm(v, 'a'), b: nm(v, 'b'), m: nm(v, 'm'), n: nm(v, 'n') }, []); },
  'p4.7': function (v) { return mk({ a: nm(v, 'a'), b: nm(v, 'b'), c: pk(v, 'c'), k: pk(v, 'k') }, []); },
  'p4.8': function (v) { return mk({ c: pk(v, 'c'), t: pk(v, 't') === '' ? null : Number(v.t), x: pk(v, 'x') === '' ? null : Number(v.x), h: pk(v, 'h') }, []); }
};
for (var qi = 1; qi <= 8; qi++) LIVE['p2e.' + qi] = function (v) { return mk(Object.assign({}, v), []); }; // 쉬운 버전 그림은 입력값을 그대로 받아 움직여요
LIVE['p4e.1'] = function (v) { return mk({ pa: nm(v, 'pa'), pb: nm(v, 'pb'), pc: nm(v, 'pc') }, []); };
LIVE['p4e.2'] = LIVE['p4.2']; LIVE['p4e.3'] = LIVE['p4.3']; LIVE['p4e.5'] = LIVE['p4.5']; LIVE['p4e.6'] = LIVE['p4.6'];
LIVE['p4e.4'] = function (v) { return mk({ a: pk(v, 'a'), d: pk(v, 'd') }, []); };
LIVE['p4e.7'] = function (v) { return mk({ a: nm(v, 'a'), b: nm(v, 'b'), k: pk(v, 'k') }, []); };
LIVE['p4e.8'] = function (v) { return mk({ c: pk(v, 'c'), x: pk(v, 'x') === '' ? null : Number(v.x) }, []); };
function live(pid, qid, v, ev) { var f = LIVE[pid + '.' + qid]; return f ? f(v || {}, ev || null) : null; }

// ---------- 파트 2 쉬운 버전 (id p2e). 계획서-파트2-쉬운버전.md 그대로: 시스템 4개, 미션 8개, 계산 없음, 힌트 카드, 무제한 재도전(점수를 깎지 않아요). 어려운 버전(p2)은 건드리지 않아요 ----------
var P2E = {
  CNT: { c: 2, n: 3, w: 6, h: 9 }, TN: { c: '차가움', n: '보통', w: '따뜻', h: '뜨거움' }, GOALN: 6,   // 미션 2: 온도별로 언덕을 넘는 공 수, 목표 6개
  BUB: { a: [3, 2, 1, 1], b: [8, 5, 3, 2], c: [5, 3, 2, 1] }, BN: { a: '가 병', b: '나 병', c: '다 병' },  // 미션 1: 10초마다 거품 게이지 칸 수(10칸 중). 나, 다, 가 순서로 빨라요
  SP: [1, 3, 6, 8, 10], YD: [10, 8, 6, 3, 1], GREEN: 5, TL: ['250도', '350도', '400~450도', '500도', '600도'],   // 미션 7: 5칸 슬라이더의 속도와 생산량 게이지(10칸 중), 5칸 이상이 초록
  PUSH: [3, 5, 7, 9, 10], GOALP: 7,                                                                    // 미션 6: 피스톤을 누른 횟수별 제품 게이지 칸, 목표 7칸
  EQ: { tick: 0.8, p: [0, 2, 4, 5, 6, 6, 6, 6, 6, 6], f: [8, 6, 5, 4, 3, 3, 3, 3, 3, 3], r: [0, 1, 2, 3, 3, 3, 3, 3, 3, 3], eqAt: 4, win: 3 },  // 미션 5: 제품 공 수, 정반응과 역반응 속도(개/초). 4번째 칸(3.2초)부터 숫자가 멈추고 3초 안에 눌러요
  left: function (amt, hp, cool, ff) {                                                                 // 미션 4: 빨리 감기 횟수(ff)에 따른 남은 양(칸). 12개월까지 한 번, 24개월까지 두 번. 12개월 뒤 폭염이 오고 시원한 창고를 안 쓰면 반감기가 절반이에요
    var h = hp === 'neg' ? 12 : 6, m = ff >= 2 ? 24 : (ff >= 1 ? 12 : 0), x = (Number(amt) || 0) * Math.pow(0.5, Math.min(m, 12) / h);
    if (m > 12) x *= Math.pow(0.5, 12 / (cool ? h : h / 2));
    return x;
  },
  at: function (amt, hp, cool, t) { var h = hp === 'neg' ? 12 : 6, a = Number(amt) || 0; return t <= 12 ? a * Math.pow(0.5, t / h) : a * Math.pow(0.5, 12 / h) * Math.pow(0.5, (t - 12) / (cool ? h : h / 2)); },
  stars: function (v) {                                                                                // 미션 8: 별 3개. 생산량, 속도, 비용
    var tY = { low: 3, mid: 2, high: 0 }[v.t], pY = { n: 0, h: 1, x: 2 }[v.p], pC = { n: 0, h: 1, x: 4 }[v.p], tS = { low: 0, mid: 2, high: 3 }[v.t], fe = v.c === 'fe', on = v.s === 'on';
    return { prod: tY + pY + (on ? 2 : 0) >= 5, speed: tS + (fe ? 2 : 0) >= 4, cost: pC + (fe ? 1 : 0) + (on ? 1 : 0) <= 3 };
  },
  fmt: function (x) { return x < 1 ? '1칸 미만' : (Math.round(x * 10) / 10) + '칸'; }
};
function p2eN(v, k) { return Number(v && v[k]) || 0; }
function p2ePl(v, k) { return String(v && v[k] != null ? v[k] : '').split(','); }
var Q2E = [
  { id: 1, title: '거품 경주', hint: '같은 시간 동안 거품이 많이 생기면 빠른 반응이야!',
    goal: '소독약 병 3개 중 어느 병이 가장 빨리 분해되는지 알아내야 해요.',
    req: ['시작 버튼을 누르면 병 3개에서 10초 동안 거품이 올라와요.', '거품 게이지를 보고 빠른 순서대로 병 카드를 놓아요.', '30초를 더 지켜보고, 거품이 점점 많아지는지 줄어드는지 골라요.'],
    inputs: [{ key: 'go', type: 'act', label: '시작 (10초 동안 거품 보기)', l2: '다시 보기' },
      { key: 'ord', type: 'place', label: '빠른 순서대로 병 카드를 놓아요', slots: ['가장 빠른 병', '두 번째', '가장 느린 병'], cards: [['a', '가 병'], ['b', '나 병'], ['c', '다 병']], when: function (v) { return p2eN(v, 'go') > 0; } },
      { key: 'more', type: 'act', label: '30초 더 지켜보기', when: function (v) { return p2eN(v, 'go') > 0; } },
      pick('tr', '거품이 점점 어떻게 되나요?', [['up', '점점 많아져요'], ['same', '계속 그대로예요'], ['down', '점점 줄어들어요']], { when: function (v) { return p2eN(v, 'more') > 0; } })],
    ans: { go: 1, ord: 'b,c,a', more: 1, tr: 'down' },
    check: function (v) {
      var o = p2ePl(v, 'ord'), nm = o.map(function (k) { return P2E.BN[k]; }).join(', ');
      return [row('시작 버튼으로 10초 동안 거품 보기', p2eN(v, 'go') > 0, '먼저 시작 버튼을 눌러서 거품을 지켜봐요.'),
        row('빠른 순서: ' + nm, o.join() === 'b,c,a', '거품이 많이 생긴 병이 더 빨리 분해돼요. 거품 게이지 칸 수를 다시 비교해 봐요.'),
        row('30초 더 지켜보기', p2eN(v, 'more') > 0, '30초 더 지켜보기 버튼을 눌러서 거품이 어떻게 변하는지 봐요.'),
        row('거품의 변화: ' + { up: '점점 많아져요', same: '계속 그대로예요', down: '점점 줄어들어요' }[v.tr], v.tr === 'down', '남은 소독약이 줄어들면 거품도 줄어들어요. 10초마다 막대가 어떻게 변하는지 봐요.')];
    },
    after: '거품(산소)이 많이 생긴 나 병이 가장 빠르고, 다 병과 가 병이 그다음이에요. 시간이 지나 남은 소독약이 줄어들수록 거품도 줄어들어요.' },
  { id: 2, title: '따뜻한 방 실험', hint: '따뜻하면 공이 신나서 언덕을 더 많이 넘어!',
    goal: '10초 안에 공 6개를 언덕 너머로 보내야 분해가 끝나요.',
    req: ['온도 버튼을 골라요. 차가움, 보통, 따뜻, 뜨거움이 있어요.', '언덕을 넘는 공의 개수를 자동으로 세어 줘요.', '목표를 채우는 가장 낮은 온도를 찾아요.'],
    inputs: [pick('t', '온도', [['c', '차가움'], ['n', '보통'], ['w', '따뜻'], ['h', '뜨거움']], { rec: 'tried' })],
    ans: { t: 'w' },
    check: function (v) {
      var n = P2E.CNT[v.t];
      return [row('고른 온도 ' + P2E.TN[v.t] + ': 넘은 공 ' + n + '개', v.t === 'w', n < P2E.GOALN ? '공이 6개에 못 미쳐요. 더 따뜻한 온도를 골라 봐요.' : '공 6개는 넘었지만 더 낮은 온도로도 돼요. 가장 낮은 온도를 찾아요.')];
    },
    star: function (v) { return v.t === 'w'; },
    after: '언덕 높이는 그대로예요. 따뜻하면 언덕을 넘을 만큼 힘센 공이 많아져요. 가장 낮은 온도로 성공해서 전기를 아낀 보너스로 별 1개를 받았어요.' },
  { id: 3, title: '빠르게 도우미, 느리게 도우미', hint: '빠르게 도우미는 언덕을 낮추고, 느리게 도우미는 언덕을 높여. 도우미는 일이 끝나도 그대로 남아!',
    goal: '"빨리 거품 내 주세요"(산소 발생기) 주문과 "오래 보관하게 해 주세요"(약국 소독약) 주문이 동시에 들어왔어요.',
    req: ['도우미 카드(빠르게, 없음, 느리게)를 주문 카드에 놓아요.', '언덕 그림이 낮아지거나 높아지는 것을 봐요.', '가동 버튼을 누르고 거품 양으로 결과를 확인해요.'],
    inputs: [{ key: 'ord', type: 'place', label: '도우미 카드를 주문 카드에 놓아요', reuse: true, slots: ['(가) 빨리 거품 내 주세요', '(나) 오래 보관하게 해 주세요'], cards: [['pos', '빠르게 도우미'], ['none', '도우미 없음'], ['neg', '느리게 도우미']] },
      { key: 'run', type: 'act', label: '가동 (거품 양 확인)', when: function (v) { return p2ePl(v, 'ord').every(function (x) { return x === 'pos' || x === 'none' || x === 'neg'; }) && p2ePl(v, 'ord').length === 2; } },
      pick('q', '도우미는 반응이 끝나면 사라져요. 맞을까요?', [['o', 'O (맞아요)'], ['x', 'X (아니에요)']], { when: function (v) { return p2eN(v, 'run') > 0; } })],
    ans: { ord: 'pos,neg', run: 1, rs: 'pos,neg', q: 'x' },
    check: function (v) {
      var o = p2ePl(v, 'ord'), N = { pos: '빠르게 도우미', none: '도우미 없음', neg: '느리게 도우미' };
      return [row('(가) 산소 발생기: ' + N[o[0]], o[0] === 'pos', '산소를 빨리 만들려면 언덕을 낮춰 주는 빠르게 도우미가 필요해요.'),
        row('(나) 약국 소독약: ' + N[o[1]], o[1] === 'neg', '오래 보관하려면 반응을 늦추는 느리게 도우미가 필요해요.'),
        row('가동해서 거품 양 확인', p2eN(v, 'run') > 0 && v.rs === v.ord, '가동 버튼을 눌러서 지금 카드의 거품 양을 확인해 봐요.'),
        row('O X 퀴즈: ' + (v.q === 'x' ? 'X' : 'O'), v.q === 'x', '도우미는 일이 끝나도 그대로 남아 있어요.')];
    },
    after: '산소 발생기에는 언덕을 낮추는 빠르게 도우미(정촉매), 소독약에는 언덕을 높이는 느리게 도우미(부촉매)를 써요. 도우미는 반응이 끝나도 사라지지 않고 그대로 남아요.' },
  { id: 4, title: '절반 타이머 유통기한', hint: '타이머가 한 번 울릴 때마다 남은 양이 딱 절반이 돼!',
    goal: '소독약이 24개월 뒤에도 2칸 이상 남아 있어야 출하할 수 있어요.',
    req: ['처음 양을 골라요. 4칸이나 8칸이에요.', '도우미를 골라요. 없으면 6개월마다 절반, 느리게 도우미면 12개월마다 절반이에요.', '빨리 감기를 누르면 달력이 넘어가면서 게이지가 줄어요. 여름 폭염으로 타이머가 2배 빨라지면 시원한 창고 버튼으로 다시 맞춰요.'],
    inputs: [pick('amt', '처음 양', [[4, '4칸'], [8, '8칸']], { rr: true, lk: function (v) { return p2eN(v, 'ff') > 0; } }),
      pick('hp', '도우미', [['none', '없음 (6개월마다 절반)'], ['neg', '느리게 도우미 (12개월마다 절반)']], { rr: true, lk: function (v) { return p2eN(v, 'ff') > 0; } }),
      { key: 'ff', type: 'act', label: '빨리 감기', l2: '이어서 빨리 감기', dis: function (v) { return p2eN(v, 'ff') >= 2; }, when: function (v) { return !!v.amt && !!v.hp; } },
      { key: 'cool', type: 'act', label: '시원한 창고', when: function (v) { return p2eN(v, 'ff') === 1 && !p2eN(v, 'cool'); } },
      { key: 'again', type: 'act', label: '처음부터 다시 감기', when: function (v) { return p2eN(v, 'ff') > 0; } }],
    ans: { amt: 8, hp: 'neg', ff: 2, cool: 1, cl: 1 },
    check: function (v) {
      var r = P2E.left(v.amt, v.hp, p2eN(v, 'cl') > 0, p2eN(v, 'ff')), rc = P2E.left(v.amt, v.hp, true, 2), hot = p2eN(v, 'cl') === 0 && rc >= 2 - 1e-9; // cl: 두 번째 빨리 감기를 누를 때 시원한 창고를 이미 눌렀는지
      return [row('빨리 감기로 24개월까지 가기', p2eN(v, 'ff') >= 2, '빨리 감기를 두 번 눌러서 24개월까지 가 봐요.'),
        row('24개월 뒤 남은 양 ' + P2E.fmt(r) + ' (2칸 이상 필요)', r >= 2 - 1e-9, hot ? '여름 폭염으로 타이머가 2배 빨라졌어요. 시원한 창고 버튼을 눌러 다시 맞춰요.' : '24개월 뒤 2칸이 안 남아요. 처음 양을 늘리거나 절반이 되는 시간을 늘려 봐요.')];
    },
    after: '8칸과 느리게 도우미를 고르면 12개월 뒤 4칸, 24개월 뒤 2칸이 남아요. 타이머가 울릴 때마다 남은 양이 딱 절반이 돼요. 폭염에는 시원한 창고로 타이머를 다시 맞춰요.' },
  { id: 5, title: '왔다 갔다 균형 찾기', hint: '공은 계속 왔다 갔다 해. 그런데 양쪽 개수가 더 이상 안 변하면 그게 균형(평형)이야!',
    goal: '비료 공장 반응기를 처음 켰어요. 균형이 되는 순간을 찾아야 해요.',
    req: ['레시피대로 공을 넣어요. 파란 공 N₂와 흰 공 H₂를 골라요.', '공이 원료 방과 제품 방을 오가는 것을 봐요. 양쪽 개수가 숫자로 나와요.', '개수가 멈춘 순간에 균형 버튼을 눌러요.'],
    inputs: [pick('n', '파란 공 N₂', [[1, '1개'], [2, '2개'], [3, '3개']], { rr: true }), pick('h', '흰 공 H₂', [[1, '1개'], [2, '2개'], [3, '3개'], [4, '4개']], { rr: true }),
      { key: 'go', type: 'act', label: '반응기 켜기', l2: '반응기 다시 켜기', when: function (v) { return !!v.n && !!v.h; } },
      { key: 'eq', type: 'act', big: true, label: '균형!', when: function (v) { return p2eN(v, 'go') > 0; } },
      pick('q', '균형이 되면 반응이 멈춘 걸까요?', [['o', 'O (멈췄어요)'], ['x', 'X (안 멈췄어요)']], { when: function (v) { return p2eN(v, 'eq') > 0; } })],
    ans: { n: 1, h: 3, go: 1, eq: 1, bt: 4, q: 'x' },
    check: function (v) {
      var bt = Number(v.bt), a = P2E.EQ.eqAt * P2E.EQ.tick, rec = Number(v.n) === 1 && Number(v.h) === 3;
      return [row('레시피: N₂ ' + v.n + '개, H₂ ' + v.h + '개', rec, 'N₂ + 3H₂ ⇌ 2NH₃ 이니까 파란 공 1개에 흰 공 3개가 필요해요.'),
        row('균형 버튼을 누른 순간', p2eN(v, 'eq') > 0 && bt >= a - 1e-9 && bt <= a + P2E.EQ.win + 1e-9,
          p2eN(v, 'eq') === 0 ? '반응기를 켜고 개수가 멈춘 순간에 균형 버튼을 눌러요.' : (bt < a ? '아직 개수가 변하고 있어요. 숫자가 멈출 때까지 기다려요.' : '너무 늦게 눌렀어요. 반응기를 다시 켜고 숫자가 멈추는 순간에 눌러요.')),
        row('O X 퀴즈: ' + (v.q === 'x' ? 'X' : 'O'), v.q === 'x', '균형이어도 공은 계속 움직여요. 양쪽으로 가는 빠르기가 같아졌을 뿐이에요.')];
    },
    after: 'N₂ + 3H₂ ⇌ 2NH₃ 예요. 균형이 되어도 공은 계속 움직여요. 양쪽으로 가는 빠르기가 같아졌을 뿐이에요.' },
  { id: 6, title: '꾹 누르면 어디로?', hint: '꾹 누르면 좁아서 답답해! 그래서 공 개수가 적은 쪽으로 움직여.',
    goal: '비료(암모니아)를 더 많이 만들어야 해요.',
    req: ['피스톤을 꾹 눌러 압력을 올려요.', '왼쪽(공 4개)과 오른쪽(공 2개) 중 어느 쪽이 늘어나는지 봐요.', '반응 카드 2장 중 눌러도 그대로인 반응을 골라요.'],
    inputs: [{ key: 'press', type: 'act', label: '피스톤 꾹 누르기' }, { key: 'rel', type: 'act', label: '피스톤 풀기', when: function (v) { return p2eN(v, 'press') > 0; } },
      pick('c', '눌러도 그대로인 반응은?', [['nh', 'N₂ + 3H₂ ⇌ 2NH₃ (공 4개에서 2개로)'], ['hi', 'H₂ + I₂ ⇌ 2HI (공 2개에서 2개로)']], { when: function (v) { return p2eN(v, 'press') > 0; } })],
    ans: { press: 2, c: 'hi' },
    check: function (v) {
      var p = Math.min(4, p2eN(v, 'press')), g = P2E.PUSH[p];
      return [row('제품 게이지 ' + g + '칸 (목표 ' + P2E.GOALP + '칸)', g >= P2E.GOALP, '피스톤을 더 눌러서 제품 게이지를 목표선까지 채워요.'),
        row('눌러도 그대로인 반응: ' + (v.c === 'hi' ? 'H₂ + I₂ ⇌ 2HI' : 'N₂ + 3H₂ ⇌ 2NH₃'), v.c === 'hi', '눌러도 그대로인 반응은 양쪽의 공 개수가 같은 반응이에요.')];
    },
    after: '누르면 공이 적은 오른쪽(암모니아)이 늘어나요. HI는 양쪽 공 수가 같아서 눌러도 변하지 않아요.' },
  { id: 7, title: '빠르게? 많이? 온도 고르기', hint: '뜨거우면 빨라져. 그런데 암모니아는 열을 내는 반응이라 뜨거우면 덜 생겨. 중간을 찾아!',
    goal: '암모니아를 빠르게도 만들고 많이도 만들어야 해요.',
    req: ['온도 슬라이더를 움직여요. 5칸이에요.', '속도 게이지와 생산량 게이지를 함께 봐요.', '두 게이지가 모두 초록색이 되는 칸을 찾아요.'],
    inputs: [{ key: 'T', type: 'rng', label: '온도 슬라이더', min: 1, max: 5, ticks: P2E.TL, need: '슬라이더를 움직여서 온도를 골라 주세요.' }],
    ans: { T: 3 },
    check: function (v) {
      var i = Number(v.T) - 1, s = P2E.SP[i], y = P2E.YD[i];
      return [row('속도 게이지 ' + (s >= P2E.GREEN ? '초록' : '초록 아님'), s >= P2E.GREEN, '너무 낮은 온도라 반응이 느려요. 온도를 올려 봐요.'),
        row('생산량 게이지 ' + (y >= P2E.GREEN ? '초록' : '초록 아님'), y >= P2E.GREEN, '너무 뜨거워서 암모니아가 적게 생겨요. 온도를 내려 봐요.')];
    },
    after: '온도가 낮으면 많이 생기지만 너무 느리고, 높으면 빠르지만 적게 생겨요. 그래서 가운데 칸(약 400도에서 450도)이 답이에요.' },
  { id: 8, title: '비료 공장 본 가동', hint: '만든 암모니아를 빼내면 빈자리를 채우려고 더 만들어져! 지금까지 모은 카드를 다 써 봐.',
    goal: '첫 대량 주문이 들어왔어요. 별 3개를 받아야 계약에 성공해요.',
    req: ['다이얼 4개를 골라요. 온도, 압력, 도우미, 빼내기예요.', '가동한 뒤 생산량 별, 속도 별, 비용 별을 확인해요.', '빠진 별을 보고 다이얼을 다시 맞춰요.'],
    inputs: [pick('t', '온도', [['low', '낮음'], ['mid', '중간'], ['high', '높음']], { rr: true }), pick('p', '압력', [['n', '보통'], ['h', '높음'], ['x', '아주 높음']], { rr: true }), pick('c', '도우미', [['no', '없음'], ['fe', '철 촉매']], { rr: true }), pick('s', '빼내기', [['off', '끔'], ['on', '켬']], { rr: true }),
      { key: 'run', type: 'act', label: '가동 (별 확인)', when: function (v) { return !!v.t && !!v.p && !!v.c && !!v.s; } }],
    ans: { t: 'mid', p: 'h', c: 'fe', s: 'on', run: 1, rs: 'mid|h|fe|on' },
    check: function (v) {
      var s = P2E.stars(v);
      return [row('가동해서 별 확인', p2eN(v, 'run') > 0 && v.rs === [v.t, v.p, v.c, v.s].join('|'), '가동 버튼을 눌러서 지금 다이얼의 별을 확인해 봐요.'),
        row(s.prod ? '생산량 별을 받았어요' : '생산량 별이 없어요', s.prod, '온도는 낮을수록, 압력은 높을수록 많이 만들어지고, 빼내기를 켜면 더 만들어져요.'),
        row(s.speed ? '속도 별을 받았어요' : '속도 별이 없어요', s.speed, '온도를 올리고 철 촉매를 넣으면 더 빨라져요.'),
        row(s.cost ? '비용 별을 받았어요' : '비용 별이 없어요', s.cost, '압력을 너무 높이면 설비 비용이 많이 들어요.')];
    },
    after: '중간 온도, 높은 압력, 철 촉매, 빼내기 켬이 답이에요. 압력을 아주 높게 하면 비용 별이 빠져요. 별 3개로 계약에 성공했어요.' }
];
P2E.pl = function (v, k, n) { var p = String(v && v[k] != null ? v[k] : '').split(','); return p.length === n && p.every(function (x) { return x && x !== '_'; }); };
Q2E[0].need = function (v) { if (!p2eN(v, 'go')) return { m: '시작 버튼을 눌러 거품을 지켜봐요.', k: 'go' }; if (!P2E.pl(v, 'ord', 3)) return { m: '병 카드를 순서대로 놓아요.', k: 'ord' }; if (!p2eN(v, 'more')) return { m: '30초 더 지켜보기 버튼을 눌러요.', k: 'more' }; if (!v.tr) return { m: '거품이 어떻게 변하는지 골라요.', k: 'tr' }; return null; };
Q2E[1].need = function (v) { return v.t ? null : { m: '온도 버튼을 골라요.', k: 't' }; };
Q2E[2].need = function (v) { if (!P2E.pl(v, 'ord', 2)) return { m: '도우미 카드를 두 주문 카드에 놓아요.', k: 'ord' }; if (!(p2eN(v, 'run') > 0 && v.rs === v.ord)) return { m: '가동 버튼을 눌러 거품 양을 확인해요.', k: 'run' }; if (!v.q) return { m: 'O X 퀴즈에 답해요.', k: 'q' }; return null; };
Q2E[3].need = function (v) { if (!v.amt) return { m: '처음 양을 골라요.', k: 'amt' }; if (!v.hp) return { m: '도우미를 골라요.', k: 'hp' }; if (p2eN(v, 'ff') < 1) return { m: '빨리 감기를 눌러요.', k: 'ff' }; if (p2eN(v, 'ff') < 2) return { m: '이어서 빨리 감기를 눌러요.', k: 'ff' }; return null; };
Q2E[3].hl = function (v) { var n = Q2E[3].need(v); return n && n.k === 'ff' && p2eN(v, 'ff') === 1 && !p2eN(v, 'cool') ? 'cool' : (n ? n.k : null); };
Q2E[4].need = function (v) { if (!v.n) return { m: '파란 공 N₂ 개수를 골라요.', k: 'n' }; if (!v.h) return { m: '흰 공 H₂ 개수를 골라요.', k: 'h' }; if (!p2eN(v, 'go')) return { m: '반응기 켜기를 눌러요.', k: 'go' }; if (!p2eN(v, 'eq')) return { m: '개수가 멈춘 순간에 균형! 버튼을 눌러요.', k: 'eq' }; if (!v.q) return { m: 'O X 퀴즈에 답해요.', k: 'q' }; return null; };
Q2E[5].need = function (v) { if (p2eN(v, 'press') < 1) return { m: '피스톤 꾹 누르기를 눌러요.', k: 'press' }; if (!v.c) return { m: '눌러도 그대로인 반응을 골라요.', k: 'c' }; return null; };
Q2E[6].need = function (v) { return v.T ? null : { m: '슬라이더를 움직여 온도를 골라요.', k: 'T' }; };
Q2E[7].need = function (v) { var d = [['t', '온도'], ['p', '압력'], ['c', '도우미'], ['s', '빼내기']].filter(function (x) { return !v[x[0]]; })[0]; if (d) return { m: '다이얼 ' + d[1] + ((d[1].charCodeAt(d[1].length - 1) - 0xAC00) % 28 ? '을' : '를') + ' 골라요.', k: d[0] }; if (!(p2eN(v, 'run') > 0 && v.rs === [v.t, v.p, v.c, v.s].join('|'))) return { m: '가동 버튼을 눌러 별을 확인해요.', k: 'run' }; return null; };
var P2E_PART = { id: 'p2e', easy: true, name: 'CHEMICAL FACTORY: 반응 속도와 화학 평형 (쉬운 버전)', short: '반응 속도와 화학 평형 (쉬운 버전)', sub: '보고, 누르고, 맞혀라! 계산 없이 푸는 화학 공장', blurb: '거품, 게이지, 공의 움직임을 눈으로 보고 버튼을 골라 공장 주문을 해결해요.',
  brief: '당신은 견습 공장 도우미예요. 시나리오는 소독약(과산화수소) 공장에서 시작해 비료(암모니아) 공장까지 이어지고, 난이도는 쉬움이에요. 거품, 게이지, 공의 움직임을 눈으로 보고 버튼을 골라 공장 주문을 해결해요. 시스템 4개를 거치며 시스템마다 미션 2개를 풀어요.',
  flow: '거품 빠르기 비교, 온도로 빠르게, 도우미로 빠르게나 느리게, 절반 타이머, 왔다 갔다 균형, 누르면 균형 이동, 딱 맞는 조건 찾기',
  easyRules: ['계산 없음: 숫자 대신 거품 수, 게이지 칸, 별점으로 비교해요.', '힌트 카드: 미션을 시작할 때 규칙을 한 줄로 보여 줘요.', '무제한 재도전: 틀려도 점수를 깎지 않고, 왜 틀렸는지 한 줄로 알려 줘요.'],
  quests: Q2E, events: null,
  chapters: [{ n: 1, name: '반응 속도 관찰 시스템 (반응 속도)', from: 0, to: 1 }, { n: 2, name: '도우미 연구 시스템 (촉매와 반감기)', from: 2, to: 3 }, { n: 3, name: '균형 관찰 시스템 (화학 평형)', from: 4, to: 5 }, { n: 4, name: '공장 운영 시스템 (평형과 반응 속도)', from: 6, to: 7 }] };
Q2E.forEach(function (q) { q.explain = q.after; });

// ---------- 파트 4 쉬운 버전 (id p4e). 계획서-파트4-쉬운버전.md 그대로: 온도 300 K 고정, 반응식은 화살표와 상태 기호, 농도는 mM, 계산기 없이 한 줄 암산. 문제 카드는 목표, 주어진 값과 공식, 풀이 순서 3칸이에요. 어려운 버전(p4)은 건드리지 않아요 ----------
var P4E = {
  RT: 24.6, CASES: [['a', '(가) 현재 압력', 2.0], ['b', '(나) CO 1.0 mol을 반응기로 보내고 탱크에 남은 CO(1.0 mol)의 압력', 1.0], ['c', '(다) CO 2.0 mol을 더 채운 뒤(총 4.0 mol) 압력', 4.0]],   // 미션 1: 온도와 부피가 일정해서 몰수가 곧 atm 값이에요
  judge: function (P) { return P < SUP_LO - 1e-9 ? 'low' : (P > SUP_HI + 1e-9 ? 'high' : 'ok'); },
  JN: { low: '낮아서 공급할 수 없어요', ok: '범위 안이라 공급할 수 있어요', high: '높아서 공급할 수 없어요' },
  C7: [['ga60', '촉매 가, 처음 CO 60 mM', 1, 60], ['ga80', '촉매 가, 처음 CO 80 mM', 1, 80], ['nb20', '촉매 나, 처음 CO 20 mM', 2, 20], ['nb60', '촉매 나, 처음 CO 60 mM', 2, 60], ['nb80', '촉매 나, 처음 CO 80 mM', 2, 80]],   // 미션 7: 촉매 배수, 농도(mM). 속도 배수 = 촉매 배수 · 농도 ÷ 20
  rate: function (k) { var x = P4E.C7.filter(function (y) { return y[0] === k; })[0]; return x ? x[2] * x[3] / 20 : NaN; },
  HALF: { a: 20, b: 10 }, remain: function (c) { return 100 * Math.pow(0.5, 40 / P4E.HALF[c]); }               // 미션 8: 40초 뒤 남는 CO(%)
};
function p4eIn(n, k, l, u, mn, mx, ex) { var o = num(k, l, u, mn, mx); o.ex = ex; return o; }
function p4eY(k, l) { return pick(k, l, [['up', '빨라져요'], ['no', '그대로예요'], ['dn', '느려져요']]); }
function p4eSec(o, t) { o.sec = t; return o; }
function p4eNs(o) { o.noSign = '나오는 열량은 부호 없이 적어요.'; return o; }
var Q4E = [
  { id: 1, title: '탱크 압력과 공급 가능 여부',
    goal: '저장 탱크의 CO 압력을 구하고, 공급 라인(1.5 atm 이상 3.0 atm 이하)에 보낼 수 있는지 판단해요.',
    facts: ['탱크 CO 2.0 mol, 부피 24.6 L, 온도 27 ℃(300 K)예요. 온도와 부피는 항상 일정해요.', '탱크 압력이 곧 공급 라인에 걸리는 압력이에요.', 'PV = nRT, R = 0.082 atm·L/(mol·K)', 'T = 27 + 273 = 300 K, RT = 0.082 · 300 = 24.6 L·atm/mol', '(가)(나)(다)는 각각 처음 상태 CO 2.0 mol에서 따로 계산해요.'],
    req: ['P = nRT ÷ V = n · 24.6 ÷ 24.6 = n(atm)이에요.', '구한 압력이 1.5 atm 이상 3.0 atm 이하인지 비교해요.'],
    inputs: [p4eIn(0, 'pa', '(가) 현재 압력', 'atm', 0, 100, '1.5'), pick('sa', '(가) 공급 판단', [['low', '낮아서 공급 불가'], ['ok', '범위 안, 공급 가능'], ['high', '높아서 공급 불가']]),
      p4eIn(0, 'pb', '(나) CO 1.0 mol을 반응기로 보내고 탱크에 남은 CO(1.0 mol)의 압력', 'atm', 0, 100, '1.5'), pick('sb', '(나) 공급 판단', [['low', '낮아서 공급 불가'], ['ok', '범위 안, 공급 가능'], ['high', '높아서 공급 불가']]),
      p4eIn(0, 'pc', '(다) CO 2.0 mol을 더 채운 뒤(총 4.0 mol) 압력', 'atm', 0, 100, '1.5'), pick('sc', '(다) 공급 판단', [['low', '낮아서 공급 불가'], ['ok', '범위 안, 공급 가능'], ['high', '높아서 공급 불가']])],
    ans: { pa: 2.0, sa: 'ok', pb: 1.0, sb: 'low', pc: 4.0, sc: 'high' },
    check: function (v) {
      var o = [];
      P4E.CASES.forEach(function (c) {
        var k = c[0], P = c[2], p = parseNum(v['p' + k]), s = v['s' + k], t = c[1].slice(0, 3);
        o.push(row(t + ' 압력 ' + fmt(p, 3) + ' atm', within(p, P - 0.05, P + 0.05), p < P - 0.05 ? '온도를 켈빈(300 K)으로 바꿨는지 봐요. RT는 24.6이에요.' : '압력 = 몰수 · 24.6 ÷ 24.6이에요. 그 상태의 몰수를 다시 세어 봐요.'));
        o.push(row(t + ' 공급 판단: ' + P4E.JN[s], s === P4E.judge(P), '1.5 atm 이상 3.0 atm 이하인지 비교해 봐요.'));
      });
      return o;
    },
    after: '정답: (가) 2.0 atm으로 범위 안이라 공급 가능, (나) 1.0 atm으로 낮아서 공급 불가, (다) 4.0 atm으로 높아서 공급 불가예요.\n이유: 온도와 부피가 같으면 압력은 몰수에 비례해요. 이 탱크는 1.0 mol당 1.0 atm이에요. P = nRT/V에서 RT/V가 일정하기 때문이에요.\n흔한 오답: T를 27로 두고 계산하는 것이에요. 켈빈(300 K)으로 바꿔요.' },
  { id: 2, title: '혼합 기체의 조성',
    goal: '혼합 기체에서 CO의 몰분율과 CO, N₂의 부분 압력을 구해요.',
    facts: ['CO 3.0 mol과 N₂ 3.0 mol이 혼합 탱크에 들어 있어요. N₂는 반응하지 않는 기체이고, 두 기체 사이에 화학 반응은 일어나지 않는다고 가정해요.', '전체 압력은 3.0 atm이에요.', '몰분율 = 그 기체의 몰수 ÷ 전체 몰수', '부분 압력 = 몰분율 · 전체 압력'],
    req: ['전체 몰수 = 3.0 + 3.0 = 6.0 mol이에요.', 'CO의 몰분율 = 3.0 ÷ 6.0이에요.', 'CO와 N₂의 부분 압력 = 몰분율 · 전체 압력이에요.'],
    inputs: [p4eIn(0, 'x', 'CO의 몰분율', '', 0, 1, '0.2'), p4eIn(0, 'a', 'CO의 부분 압력', 'atm', 0, 100, '2.5'), p4eIn(0, 'b', 'N₂의 부분 압력', 'atm', 0, 100, '2.5')],
    ans: { x: 0.5, a: 1.5, b: 1.5 },
    check: function (v) {
      var x = parseNum(v.x), a = parseNum(v.a), b = parseNum(v.b);
      return [row('CO 몰분율 ' + fmt(x, 3), within(x, 0.495, 0.505), (x > 0.9 ? '분모는 CO만의 몰수가 아니에요. 모든 기체의 몰수를 더해요.' : '분자는 CO의 몰수, 분모는 모든 기체의 몰수예요.')),
        row('CO 부분 압력 ' + fmt(a, 3) + ' atm', within(a, 1.48, 1.52), '부분 압력은 몰분율에 전체 압력 3.0 atm을 곱해요.'),
        row('N₂ 부분 압력 ' + fmt(b, 3) + ' atm', within(b, 1.48, 1.52), 'N₂의 몰수 3.0을 전체 몰수 6.0으로 나눈 몰분율에 전체 압력을 곱해요.')];
    },
    after: '정답: CO의 몰분율 0.5, CO의 부분 압력 1.5 atm, N₂의 부분 압력 1.5 atm이에요.\n이유: 각 기체의 부분 압력은 몰분율과 전체 압력의 곱이에요. 부분 압력을 더하면 전체 압력이 돼서 1.5 + 1.5 = 3.0 atm이에요.\n흔한 오답: 전체 몰수가 아닌 CO의 몰수만으로 몰분율을 계산하는 것이에요.' },
  { id: 3, title: '반응물의 양적 관계',
    goal: '반응식의 계수비로 필요한 O₂, 생기는 CO₂, O₂가 부족할 때 반응하는 CO를 구하고 밸브를 설정해요.',
    facts: ['반응식: 2CO(g) + O₂(g) → 2CO₂(g)', '계수비 = 몰수비이니 CO : O₂ : CO₂ = 2 : 1 : 2예요.', '한계 반응물은 먼저 다 쓰여서 생성량을 정하는 반응물이에요.', '반응은 한계 반응물이 모두 쓰일 때까지 완전히 일어난다고 가정해요.', '공급하는 CO는 3.0 mol이에요. (다)에서만 O₂를 1.0 mol 공급해요.'],
    req: ['(가) CO 3.0 mol에 필요한 O₂를 구해요.', '(나) 생기는 CO₂를 구해요.', '(다) O₂ 1.0 mol로 반응하는 CO를 구해요.', '(라) 계산한 양대로 O₂ 공급 밸브를 설정해요.'],
    inputs: [p4eIn(0, 'a', '(가) CO 3.0 mol에 필요한 O₂', 'mol', 0, 100, '2.5'), p4eIn(0, 'b', '(나) 생기는 CO₂', 'mol', 0, 100, '2.5'), p4eIn(0, 'c', '(다) O₂ 1.0 mol로 반응하는 CO', 'mol', 0, 100, '2.5'),
      pick('d', '(라) O₂ 공급 밸브', [[0.5, '0.5 mol'], [1.0, '1.0 mol'], [1.5, '1.5 mol'], [2.0, '2.0 mol'], [3.0, '3.0 mol']])],
    ans: { a: 1.5, b: 3.0, c: 2.0, d: 1.5 },
    check: function (v) {
      var a = parseNum(v.a), b = parseNum(v.b), c = parseNum(v.c), d = Number(v.d);
      return [row('(가) 필요한 O₂ ' + fmt(a, 3) + ' mol', within(a, 1.45, 1.55), '계수비 CO : O₂ = 2 : 1로 O₂의 몰수를 구해요.'),
        row('(나) 생기는 CO₂ ' + fmt(b, 3) + ' mol', within(b, 2.95, 3.05), '계수비 CO : CO₂로 구해요.'),
        row('(다) 반응하는 CO ' + fmt(c, 3) + ' mol', within(c, 1.95, 2.05), 'O₂가 먼저 다 쓰여요. 계수비 CO : O₂ = 2 : 1로 계산해요.'),
        row('(라) O₂ 공급 밸브 ' + fmt(d, 1) + ' mol', eq(d, 1.5), 'CO 3.0 mol과 계수비 2 : 1로 맞춰 설정해요.')];
    },
    after: '정답: (가) 1.5 mol, (나) 3.0 mol, (다) 2.0 mol(CO 1.0 mol 남음), (라) 1.5 mol이에요.\n이유: (다)에서는 O₂가 먼저 다 쓰이므로 O₂가 한계 반응물이에요.\n흔한 오답: (다)에서 CO 3.0 mol이 모두 반응한다고 쓰는 것이에요.' },
  { id: 4, title: '반응 엔탈피와 헤스 법칙',
    goal: 'CO가 산소와 반응할 때 열이 나오는지 알아내고, CO 1 mol과 2.0 mol의 열량을 구하고, 두 경로를 비교해요.',
    facts: ['같은 온도, 일정한 압력에서 반응하고, C(s)는 흑연이에요. CO는 O₂가 충분해서 모두 반응해요.', 'ΔH는 반응식의 계수 기준 kJ예요. ΔH < 0이면 열을 내는 발열 반응, ΔH > 0이면 열을 흡수하는 흡열 반응이에요.', '(1) C(s) + O₂(g) → CO₂(g)  ΔH₁ = -394 kJ', '(2) C(s) + ½O₂(g) → CO(g)  ΔH₂ = -111 kJ', '구할 반응 (3) CO(g) + ½O₂(g) → CO₂(g)  ΔH₃ = ?', '헤스 법칙: 처음 물질과 나중 물질이 같으면 반응 경로가 달라도 ΔH의 합은 같아요.'],
    req: ['(2)를 거꾸로 쓰면 CO(g) → C(s) + ½O₂(g)이고 ΔH = +111 kJ이에요.', '이것을 (1)과 더하면 (3)이 돼요. ΔH₃ = -394 + 111 = -283 kJ이에요.', '"나오는 열량"은 부호 없이 쓰고, 몰수만큼 곱해요.'],
    inputs: [pick('a', 'CO(g) + ½O₂(g) → CO₂(g)는?', [['exo', '열을 내는 발열 반응'], ['endo', '열을 흡수하는 흡열 반응']]), p4eNs(p4eIn(0, 'b', 'CO 1 mol이 반응할 때 나오는 열량', 'kJ', 0, 5000, '100')), p4eNs(p4eIn(0, 'c', 'CO 2.0 mol이 반응할 때 나오는 열량', 'kJ', 0, 10000, '100')),
      pick('d', '경로 가와 경로 나의 ΔH 합은?', [['same', '같아요'], ['dir', '경로 가가 더 커요'], ['via', '경로 나가 더 커요']])],
    ans: { a: 'exo', b: 283, c: 566, d: 'same' },
    check: function (v) {
      var b = parseNum(v.b), c = parseNum(v.c);
      return [row('CO의 산화: ' + (v.a === 'exo' ? '발열' : '흡열'), v.a === 'exo', 'ΔH₃의 부호를 봐요. 음수이면 열이 나와요.'),
        row('CO 1 mol ' + fmt(b, 1) + ' kJ', within(b, 282, 284), Math.abs(b - 394) < 2 ? '394 kJ는 반응 (1)의 값이에요. CO에서 CO₂로 가는 값은 (1)에서 (2)를 뺀 값이에요.' : '(2)를 거꾸로 쓴 +111 kJ을 (1)의 -394 kJ에 더해요.'),
        row('CO 2.0 mol ' + fmt(c, 1) + ' kJ', within(c, 564, 568), '1 mol의 열량에 몰수 2.0을 곱해요.'),
        row('두 경로의 ΔH 합: ' + { same: '같아요', dir: '경로 가가 더 커요', via: '경로 나가 더 커요' }[v.d], v.d === 'same', '헤스 법칙을 다시 읽어 봐요. 처음과 나중 물질이 같으면 어떨까요?')];
    },
    after: '정답: 발열, 283 kJ, 566 kJ, 같아요.\n이유: ΔH = -283 kJ는 부호가 있는 값이고, 나오는 열량은 부호 없이 283 kJ이에요. 2CO(g) + O₂(g) → 2CO₂(g)로 쓰면 ΔH = -566 kJ이에요. 경로 나의 합은 -111 + (-283) = -394 kJ이라서 경로 가와 같아요.\n흔한 오답: 394 kJ는 반응 (1)의 값을 그대로 쓴 것이에요. CO에서 CO₂로 가는 값은 (1)에서 (2)를 뺀 값이에요.' },
  { id: 5, title: '촉매의 역할',
    goal: '촉매를 쓰기 전과 후의 에너지 그래프를 비교해서 촉매가 하는 일을 구분해요.',
    facts: ['CO(g) + ½O₂(g) → CO₂(g)의 에너지 그래프예요. 반응물과 생성물의 높이 차이는 ΔH = -283 kJ이에요.', '활성화 에너지(Ea)는 촉매 없이 200 kJ, 촉매를 쓰면 120 kJ이에요.', '활성화 에너지(Ea): 반응이 일어나려면 넘어야 하는 에너지 장벽의 높이예요.', '유효 충돌: 에너지가 Ea 이상이고 방향이 맞아 실제 반응으로 이어지는 충돌이에요.'],
    req: ['그래프에서 봉우리 높이(Ea)를 읽어요.', '시작과 끝 높이의 차이(ΔH)를 따로 읽어요.', '촉매를 쓰기 전과 후를 비교해요.'],
    inputs: [pick('a', '촉매를 쓰면 반응이 지나는 길은?', [['new', 'Ea가 더 낮은 새 경로가 생겨요'], ['same', '같은 경로 그대로예요']]), p4eIn(0, 'b', 'Ea가 줄어든 크기', 'kJ', 0, 1000, '50'),
      pick('c', '촉매를 쓰면 반응 엔탈피 ΔH는?', [['less', '더 작아져요'], ['same', '그대로예요'], ['more', '더 커져요']]),
      pick('d', '같은 온도에서 유효 충돌은?', [['up', 'Ea 이상인 분자 비율이 늘어 유효 충돌이 늘어요'], ['down', '유효 충돌이 줄어요'], ['same', '유효 충돌이 그대로예요']])],
    ans: { a: 'new', b: 80, c: 'same', d: 'up' },
    check: function (v) {
      var b = parseNum(v.b);
      return [row('반응 경로: ' + (v.a === 'new' ? '새 경로가 생겨요' : '같은 경로예요'), v.a === 'new', '촉매는 Ea가 더 낮은 다른 길로 반응이 일어나게 해요.'),
        row('Ea가 줄어든 크기 ' + fmt(b, 1) + ' kJ', within(b, 79, 81), '두 봉우리 높이(Ea)의 차이를 구해요.'),
        row('반응 엔탈피: ' + { less: '더 작아져요', same: '그대로예요', more: '더 커져요' }[v.c], v.c === 'same', '촉매는 길만 바꿔요. 시작과 끝의 에너지 차이는 변할까요?'),
        row('유효 충돌: ' + { up: '늘어요', down: '줄어요', same: '그대로예요' }[v.d], v.d === 'up', '봉우리가 낮아지면 Ea 이상인 분자 비율이 어떻게 될까요?')];
    },
    after: '정답: 새 경로, 80 kJ, 그대로(-283 kJ), 유효 충돌이 늘어요.\n이유: 촉매는 길만 바꾸므로 시작과 끝의 에너지 차이(ΔH)는 변하지 않아요. 역반응의 Ea도 같은 80 kJ 낮아지고(483 kJ에서 403 kJ), 평형 위치는 바뀌지 않아요. 충돌 횟수는 같지만 Ea 이상인 분자 비율이 늘어요.\n흔한 오답: ΔH가 작아진다고 고르는 것이에요. 이 미션은 방향만 묻고 속도 배수는 계산하지 않아요.' },
  { id: 6, title: '촉매에 따른 반응 속도와 차수',
    goal: '두 촉매의 반응 속도를 비교하고, 속도식 v = k[CO]ᵐ[O₂]ⁿ의 차수 m과 n을 구해요.',
    facts: ['가상의 실험 자료이고, 온도는 300 K로 고정이에요.', '농도 그래프 실험은 처음 CO 80 mM, 처음 O₂ 100 mM이에요(CO를 모두 쓰고도 O₂가 남아요).', '반응 속도는 0초에서 20초까지의 평균으로 구해요.', '두 촉매는 같은 속도식을 따른다고 가정해요.', '반응식: 2CO(g) + O₂(g) → 2CO₂(g)', '반응 속도 = (CO 농도 감소 ÷ 걸린 시간) ÷ CO의 계수 2', '반응 차수: 속도가 농도에 얼마나 민감한지 나타내는 지수예요. 반응식의 계수가 아니라 실험으로 정해요.', '농도 그래프(0초, 20초, 40초): 촉매 가 80, 40, 20 mM / 촉매 나 80, 20, 5 mM', '처음 속도 실험(촉매 나): 실험 1은 [CO] 20 mM, [O₂] 40 mM, 속도 1 / 실험 2는 [CO] 40 mM, [O₂] 40 mM, 속도 2 / 실험 3은 [CO] 40 mM, [O₂] 80 mM, 속도 2'],
    req: ['0초에서 20초 평균 속도: 촉매 가를 사용했을 때 (80 - 40) ÷ 20 ÷ 2, 촉매 나를 사용했을 때 (80 - 20) ÷ 20 ÷ 2예요.', '실험 1과 2: [CO]가 2배일 때 속도는 몇 배인지 봐요.', '실험 2와 3: [O₂]가 2배일 때 속도가 변했는지 봐요.'],
    graph: { xmax: 40, xstep: 20, ymax: 100, ystep: 20, xl: '시간(초), 가상의 실험 자료', yl: 'CO 농도(mM)', lab: true, series: [{ name: '촉매 가', color: '#3da5ff', lo: -9, pts: [[0, 80], [20, 40], [40, 20]] }, { name: '촉매 나', color: '#ffb454', lo: 18, nolab: [0], pts: [[0, 80], [20, 20], [40, 5]] }] },
    inputs: [p4eIn(0, 'a', '촉매 가의 반응 속도', 'mM/초', 0, 100, '0.5'), p4eIn(0, 'b', '촉매 나의 반응 속도', 'mM/초', 0, 100, '0.5'), p4eIn(0, 'm', 'CO의 차수 m', '', 0, 5, '2'), p4eIn(0, 'n', 'O₂의 차수 n', '', 0, 5, '2'),
      pick('k', '추가 문항: 같은 농도에서 처음 속도(k)는 나가 가의 몇 배일까요? (반감기는 가 20초, 나 10초예요)', [['1', '1배'], ['1.5', '1.5배'], ['2', '2배'], ['4', '4배']])],
    ans: { a: 1, b: 1.5, m: 1, n: 0, k: '2' },
    check: function (v) {
      var a = parseNum(v.a), b = parseNum(v.b), m = parseNum(v.m), n = parseNum(v.n);
      return [row('촉매 가 ' + fmt(a, 3) + ' mM/초', within(a, 0.95, 1.05), '농도 감소 ÷ 걸린 시간을 구한 뒤 계수 2로 한 번 더 나눠요.'),
        row('촉매 나 ' + fmt(b, 3) + ' mM/초', within(b, 1.45, 1.55), '농도 감소 ÷ 걸린 시간을 구한 뒤 계수 2로 한 번 더 나눠요.'),
        row('CO의 차수 ' + fmt(m, 2), eq(m, 1), '실험 1과 2는 O₂ 농도가 같아요. CO가 2배일 때 속도가 몇 배인지 봐요.'),
        row('O₂의 차수 ' + fmt(n, 2), eq(n, 0), '실험 2와 3은 CO 농도가 같아요. O₂가 2배일 때 속도가 변했는지 봐요.'),
        row('추가 문항: 나는 가의 ' + v.k + '배', v.k === '2', '반감기가 짧을수록 k가 커요. 가 20초와 나 10초를 비교해 봐요.')];
    },
    after: '정답: 촉매 가 1 mM/초, 촉매 나 1.5 mM/초, m = 1(1차), n = 0(0차), k는 나가 가의 2배예요.\n이유: 두 촉매는 같은 속도식(CO 1차, O₂ 0차)을 따른다고 가정했고, 달라지는 것은 속도 상수 k예요(실제로는 촉매가 바뀌면 차수가 바뀔 수도 있어 실험으로 확인해야 해요). 평균 속도는 구간에 따라 달라지므로 촉매 비교는 반감기로 해요(평균 속도 비는 1.5배, k 비는 2배).\n흔한 오답: 평균 속도에서 계수 2로 나누는 것을 빠뜨리거나, 차수를 반응식 계수(2, 1)로 쓰는 것이에요.' },
  { id: 7, title: '속도에 영향을 주는 요인',
    goal: '농도, 촉매, 온도가 속도에 주는 영향을 구분해요.',
    facts: ['속도 = k[CO]예요(CO에 대해 1차). 기준은 촉매 가, [CO] 20 mM, 300 K의 처음 속도이고 1배로 해요.', '속도 상수 k: 농도와 무관하고 온도와 촉매에 따라 달라지는 값이에요.', '계산은 300 K에서만 해요. 온도는 계산하지 않고 영향만 골라요.'],
    req: ['계산 문항은 농도 배수와 촉매 배수로 정해요.', '온도 영향 문항 6개는 계산 없이 골라요.', '원인 구분 문항 2개를 골라요.'],
    inputs: [p4eSec(p4eIn(0, 'a', '[CO]를 20 mM에서 60 mM로 올리면 처음 속도는', '배', 0, 1000, '2.5'), '계산 문항 (300 K 고정)'), p4eIn(0, 'b', '같은 농도에서 촉매 가를 나로 바꾸면 처음 속도는', '배', 0, 1000, '1.5'),
      p4eSec(p4eY('t1', '온도 영향 1. 온도를 올리면 속도는?'), '온도 영향 선택 문항 (계산 없음)'), pick('t2', '온도 영향 2. 온도를 올리면 활성화 에너지는?', [['lo', '낮아져요'], ['no', '그대로예요'], ['hi', '높아져요']]),
      pick('t3', '온도 영향 3. 온도를 올리면 반응물과 생성물의 에너지 차이(ΔH)는?', [['hi', '커져요'], ['no', '그대로예요'], ['lo', '작아져요']]),
      pick('t4', '온도 영향 4. 온도를 올리면 빨라지는 이유는?', [['ea', 'Ea가 낮아져요'], ['ec', '에너지가 Ea 이상인 분자 비율이 늘어 유효 충돌이 늘어요'], ['dh', 'ΔH가 커져요']]),
      p4eY('t5', '온도 영향 5. 발열 반응이라도 온도를 올리면 속도는?'), pick('t6', '온도 영향 6. 속도 상수 k는 무엇에 따라 달라지나요?', [['c', '농도'], ['tc', '온도와 촉매'], ['ct', '농도와 온도']]),
      p4eSec(pick('r1', '원인 구분: 농도를 높이면', [['n', '단위 부피당 분자 수가 늘어 충돌 횟수가 늘어요'], ['e', 'Ea가 낮아져 유효 충돌 비율이 늘어요'], ['k', '속도 상수 k가 커져요']]), '원인 구분 문항'),
      pick('r2', '원인 구분: 촉매를 쓰면', [['n', '단위 부피당 분자 수가 늘어 충돌 횟수가 늘어요'], ['e', 'Ea가 낮아져 유효 충돌 비율이 늘어요'], ['k', '농도가 높아져요']])],
    ans: { a: 3, b: 2, t1: 'up', t2: 'no', t3: 'no', t4: 'ec', t5: 'up', t6: 'tc', r1: 'n', r2: 'e' },
    check: function (v) {
      var a = parseNum(v.a), b = parseNum(v.b), T = ['up', 'no', 'no', 'ec', 'up', 'tc'], H = ['온도를 올리면 분자의 에너지가 어떻게 되는지 생각해 봐요.', 'Ea를 바꾸는 것이 온도인지 촉매인지 미션 5를 떠올려 봐요.', '미션 4와 5에서 ΔH가 무엇으로 정해졌는지 떠올려 봐요.', '봉우리(Ea)와 ΔH가 그대로인데 속도가 달라지는 이유를 분자의 에너지 분포로 생각해 봐요.', '속도(빠르기)와 발열 여부는 서로 다른 문제예요.', '속도 상수 k의 뜻을 주어진 값에서 다시 읽어 봐요.'],
        L = ['빨라져요', '그대로예요', '그대로예요', '유효 충돌이 늘어요', '빨라져요', '온도와 촉매'], o = [row('농도 20에서 60 mM: ' + fmt(a, 2) + '배', within(a, 2.95, 3.05), '속도는 CO 농도에 비례해요. 20 mM의 몇 배인지 봐요.'), row('촉매 가에서 나: ' + fmt(b, 2) + '배', within(b, 1.95, 2.05), '같은 농도에서는 속도가 k에 비례해요. 미션 6에서 비교한 두 촉매의 k를 떠올려 봐요.')];
      var lab = function (k, val) { var q = Q4E[6].inputs.filter(function (z) { return z.key === k; })[0], p = q && q.options.filter(function (z) { return String(z[0]) === String(val); })[0]; return p ? p[1] : '고르지 않았어요'; };
      T.forEach(function (x, i) { o.push(row('온도 영향 ' + (i + 1) + ': ' + lab('t' + (i + 1), v['t' + (i + 1)]), v['t' + (i + 1)] === x, H[i])); });
      o.push(row('농도를 높이면: ' + lab('r1', v.r1), v.r1 === 'n', '농도가 바꾸는 것이 분자 수인지 Ea인지 생각해 봐요.'));
      o.push(row('촉매를 쓰면: ' + lab('r2', v.r2), v.r2 === 'e', '촉매가 바꾸는 것이 무엇이었는지 미션 5를 떠올려 봐요.'));
      return o;
    },
    after: '정답: 3배, 2배, 온도 영향은 빨라져요, 그대로, 그대로, 유효 충돌이 늘어요, 빨라져요, 온도와 촉매예요. 원인 구분은 충돌 횟수가 늘어요, Ea가 낮아져 유효 충돌 비율이 늘어요예요.\n이유: 속도는 CO 농도에 비례하고(1차), 같은 농도에서 촉매 나는 k가 2배예요. 온도를 올려도 Ea는 그대로예요(Ea를 낮추는 것은 촉매예요).\n흔한 오답: 농도를 높이면 k가 커진다고 고르는 것이에요. k는 그대로이고 속도가 농도에 비례해 커져요.' },
  { id: 8, title: '최종 조건 결정',
    goal: '40초 뒤 남는 CO가 10 % 이하이면서 처음 [CO]가 충분히 높은 조건을 고르고, 남는 비율을 구해요.',
    facts: ['가상의 실험 자료이고 300 K로 고정이에요. 선택지에 온도 선택은 없어요. 1차 반응이라고 가정해요.', '반감기: 농도가 처음의 절반이 되는 시간이에요. 1차 반응은 반감기가 처음 농도와 무관해요.', '300 K 반감기: 촉매 가 20초, 촉매 나 10초', '남는 비율은 반으로 나누기로 구해요. 반감기 횟수 = 시간 ÷ 반감기예요.', '목표: 40초 뒤 남는 비율 10 % 이하, 처음 [CO] 80 mM 이상(생산량 조건, 80 mM ≈ 2 atm이라 공급 가능)'],
    req: ['40초 동안 반감기가 몇 번 지나는지 세요.', '100에서 시작해 그 횟수만큼 반으로 나눠요.', '촉매와 처음 농도를 골라요.'],
    inputs: [p4eSec(pick('c', '촉매', [['a', '촉매 가'], ['b', '촉매 나']]), '선택지 (온도 선택지는 없어요)'), pick('x', '처음 [CO]', [['40', '40 mM'], ['80', '80 mM']]), p4eIn(0, 'p', '고른 촉매로 40초 뒤 남는 CO의 비율', '%', 0, 100, '6.25'),
      p4eSec(pick('g', '보강 문항: 촉매 가로 목표를 채우려면 몇 초가 필요할까요?', [['40', '40초 (25 %)'], ['60', '60초 (12.5 %)'], ['80', '80초 (6.25 %)']]), '보강 문항'),
      p4eSec(pick('h1', '온도 영향 1. 온도를 300 K보다 올리면 반감기는?', [['sh', '짧아져요'], ['no', '그대로예요'], ['lo', '길어져요']]), '온도 영향 선택 문항 (계산 없음)'), pick('h2', '온도 영향 2. 그때 40초 뒤 남는 CO의 비율은?', [['dn', '줄어요'], ['no', '그대로예요'], ['up', '늘어요']]),
      pick('h3', '온도 영향 3. 안전 때문에 온도를 못 올릴 때 속도를 높이는 방법은?', [['cat', '더 효과적인 촉매 사용'], ['low', '처음 농도 낮추기'], ['time', '운전 시간 줄이기']]), pick('h4', '온도 영향 4. 처음 농도를 높이면 반감기는?', [['sh', '짧아져요'], ['no', '그대로예요'], ['lo', '길어져요']])],
    ans: { c: 'b', x: '80', p: 6.25, g: '80', h1: 'sh', h2: 'dn', h3: 'cat', h4: 'no' },
    check: function (v) {
      var r = P4E.remain(v.c), p = parseNum(v.p), ok = r <= 10 + 1e-9;
      return [row('고른 조건이 남는 비율 목표(10 % 이하)를 ' + (ok ? '채워요' : '못 채워요'), ok, '40초 동안 반감기가 몇 번 지나는지 세어 봐요.'),
        row('처음 [CO] ' + v.x + ' mM', Number(v.x) >= 80, '생산량을 위해 처음 농도는 80 mM 이상이어야 해요.'),
        row('남는 비율 ' + fmt(p, 3) + ' %', within(p, r * 0.96, r * 1.12), p > 0 && p < r / 20 ? '단위가 %예요. 0.0625가 아니라 6.25처럼 적어요.' : '100에서 시작해 반으로 나누기를 그 횟수만큼 이어 가요.'),
        row('보강 문항: ' + v.g + '초', v.g === '80', '10 % 이하가 되는 첫 선택지를 찾아요. 촉매 가는 20초마다 반으로 줄어요.'),
        row('온도 영향 1: ' + { sh: '짧아져요', no: '그대로예요', lo: '길어져요' }[v.h1], v.h1 === 'sh', '온도가 k에 주는 영향을 떠올려 봐요. k가 커지면 반감기는 어떻게 될까요?'),
        row('온도 영향 2: ' + { dn: '줄어요', no: '그대로예요', up: '늘어요' }[v.h2], v.h2 === 'dn', '반감기가 바뀌면 40초 동안 반으로 나누는 횟수는 어떻게 될까요?'),
        row('온도 영향 3: ' + { cat: '더 효과적인 촉매 사용', low: '처음 농도 낮추기', time: '운전 시간 줄이기' }[v.h3], v.h3 === 'cat', 'Ea를 낮추는 것이 무엇이었는지 떠올려 봐요.'),
        row('온도 영향 4: ' + { sh: '짧아져요', no: '그대로예요', lo: '길어져요' }[v.h4], v.h4 === 'no', '주어진 값의 반감기 설명을 다시 읽어 봐요.')];
    },
    after: '정답: 촉매 나, 80 mM, 6.25 %예요. 보강 문항은 80초예요.\n이유: 40 ÷ 10 = 4번 반으로 나눠요. 100, 50, 25, 12.5, 6.25(%)예요. 촉매 가는 40 ÷ 20 = 2번이라 25 %로 미달이에요. 촉매 가로 10 % 이하가 되려면 정확히는 약 66초가 필요하고, 보강 문항의 80초가 그 뒤의 첫 선택지예요. 처음 농도를 40 mM에서 80 mM로 올려도 남는 비율은 같지만 반응한 양은 37.5 mM에서 75 mM로 2배가 돼요.\n흔한 오답: 6.25 대신 0.0625를 입력하는 것이에요. 단위가 %예요.' }
];
Q4E.forEach(function (q) { q.explain = q.after; });
var P4E_PART = { id: 'p4e', easy: true, card: true, name: 'CATALYST: CHEMICAL PLANT (쉬운 버전)', short: '화학 공정 플랜트 (쉬운 버전)', sub: '한 줄 암산으로 촉매 반응 공정을 완성해요', blurb: '일산화 탄소를 이산화 탄소로 바꾸는 정화 공정을 계산기 없이 시스템 4개로 완성해요.',
  brief: '당신은 신입 화학공정 엔지니어예요. 시나리오는 표준 화학 생산라인, 난이도는 쉬움이에요. 일산화 탄소(CO)를 이산화 탄소(CO₂)로 바꾸는 교육용 정화 공정을 만드는 의뢰예요. 기체의 성질, 반응의 양적 관계와 에너지, 촉매와 반응 속도, 반응 속도 최적화의 시스템 4개를 거치며 시스템마다 미션 2개를 풀어요.',
  flow: '기체의 압력과 조성, 반응물의 양과 에너지, 촉매의 작용 원리, 반응 속도 분석, 최적 조건 결정',
  easyRules: ['온도는 300 K(27 ℃)로 고정이에요. 반응식은 화살표와 상태 기호로 쓰고, 농도는 mM(1 mM = 0.001 M)로 써요.', '모든 계산은 계산기 없이 한 줄 암산으로 나와요.', '문제 카드는 목표, 주어진 값과 공식, 풀이 순서 3칸이에요.', '틀려도 점수를 깎지 않고, 왜 틀렸는지 한 줄로 알려 줘요.'],
  dLine: '기준을 많이 놓쳤어요. 불승인이에요. 문제 카드의 풀이 순서를 다시 읽고 도전해요.',
  quests: Q4E, events: null,
  chapters: [{ n: 1, name: '기체의 성질', from: 0, to: 1 }, { n: 2, name: '반응의 양적 관계와 에너지', from: 2, to: 3 }, { n: 3, name: '촉매와 반응 속도', from: 4, to: 5 }, { n: 4, name: '반응 속도 최적화', from: 6, to: 7 }] };

// ---------- 파트 목록 ----------
var PARTS = [
  { id: 'p2', name: 'CHEMICAL FACTORY: 반응 속도와 화학 평형', short: '반응 속도와 화학 평형', sub: '빠르게 만들까, 많이 만들까? 교과 개념으로 속도와 수율을 모두 잡아요!', blurb: '과산화수소의 분해 속도와 암모니아 합성의 평형을 시스템 4개로 풀어요.',
    brief: '당신은 신입 화학공정 엔지니어예요. 시나리오는 소독용 과산화수소 라인에서 시작해 암모니아 플랜트까지 이어지고, 난이도는 보통이에요. 과산화수소와 암모니아 생산 의뢰를 받아 반응 속도와 평형 원리로 생산 조건을 정하고 최적의 품질을 달성해요. 반응 속도 분석, 촉매 연구, 평형 분석, 공정 최적화의 시스템 4개를 거치며 시스템마다 미션 2개를 풀어요.',
    flow: '반응 속도 측정, 온도·촉매로 속도 조절, 동적 평형 이해, 평형 이동, 속도와 수율의 균형, 최적 조건 결정',
    quests: Q2, events: EV2,
    chapters: [{ n: 1, name: '반응 속도 분석 시스템 (반응 속도)', from: 0, to: 1 }, { n: 2, name: '촉매 연구 시스템 (촉매와 반감기)', from: 2, to: 3 }, { n: 3, name: '평형 분석 시스템 (화학 평형)', from: 4, to: 5 }, { n: 4, name: '공정 최적화 시스템 (화학 평형과 반응 속도)', from: 6, to: 7 }] },
  { id: 'p3', lab: true, name: '완벽한 용액 제조 연구소', short: '용액 제조 연구소', sub: '연구실 맵 3개를 걸어 다니며 장소 5곳의 미션에 도전하세요', blurb: '0.9% NaCl 용액을 계산하고 만들고 검사해서 의뢰를 완성해요.',
    brief: '0.9% NaCl 용액 1 L를 만드는 의뢰가 들어왔어요. 연구실 맵 3개를 걸어 다니며 접수대, 농도 계산실, 용액 제조실, 삼투압 검사실, 최종 품질 검사실을 차례로 거쳐요. 방향키나 WASD로 걷고 E 키나 터치로 장소의 미션을 열어요. 문으로 다음 맵에 가요.',
    quests: Q3, events: null, chapters: null },
  { id: 'p4', name: 'CATALYST: CHEMICAL PLANT', short: '화학 공정 플랜트', sub: '교과 개념으로 촉매 반응 공정을 완성해요', blurb: '일산화 탄소를 이산화 탄소로 바꾸는 정화 공정을 시스템 4개로 완성해요.',
    brief: '당신은 신입 화학공정 엔지니어예요. 시나리오는 표준 화학 생산라인, 난이도는 보통이에요. 일산화 탄소(CO)를 이산화 탄소(CO₂)로 바꾸는 교육용 정화 공정을 만드는 의뢰예요. 주제는 촉매를 활용한 화학 반응 공정 최적화예요. 물질 분석, 화학 반응 설계, 촉매 연구, 반응 최적화의 시스템 4개를 거치며 시스템마다 미션 2개를 풀어요.',
    flow: '물질의 상태와 성질 파악, 반응물의 양과 에너지 분석, 촉매의 작용 원리 이해, 반응 속도 분석, 최적 조건 결정',
    quests: Q4, events: null,
    chapters: [{ n: 1, name: '물질 분석 시스템 (물질의 세 가지 상태)', from: 0, to: 1 }, { n: 2, name: '화학 반응 설계 시스템 (화학 변화의 자발성 및 에너지)', from: 2, to: 3 }, { n: 3, name: '촉매 연구 시스템 (반응 속도)', from: 4, to: 5 }, { n: 4, name: '반응 최적화 시스템 (반응 속도 및 용액의 성질)', from: 6, to: 7 }] }
];
function partById(id) { return PARTS.concat([P2E_PART, P4E_PART]).filter(function (p) { return p.id === id; })[0] || null; } // 쉬운 버전(p2e)은 파트 목록(PARTS)에 안 넣고 여기서만 찾아요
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
function numMsg(v) { // 숫자 칸 오류: 비었는지, 음수인지, 쉼표인지, 글자인지 알려 줘요
  var s = String(v == null ? '' : v).trim();
  return s === '' ? '숫자를 적어 주세요.' : (/^-/.test(s) ? '음수는 적지 않아요.' : (/,/.test(s) ? '쉼표 없이 적어 주세요.' : '숫자만 적어 주세요.'));
}
function inputError(w, values) {
  for (var i = 0; i < w.inputs.length; i++) {
    var inp = w.inputs[i], v = values ? values[inp.key] : undefined;
    if (inp.when && !inp.when(values || {})) continue;
    if (inp.noSign && /^\s*-/.test(String(v == null ? '' : v))) return inp.noSign; // 부호 없이 적는 칸
    if (inp.type === 'act') continue; // 누르는 버튼은 값이 아니라 눌렀는지만 판정이 봐요
    if (inp.type === 'place') { // 카드 놓기: 칸마다 카드가 하나씩 있어야 해요(reuse 가 없으면 같은 카드를 두 번 못 놓아요)
      var ps = String(v == null ? '' : v).split(',');
      if (ps.length !== inp.slots.length || ps.some(function (x, k) { return !inp.cards.some(function (c) { return c[0] === x; }) || (!inp.reuse && ps.indexOf(x) !== k); })) return '카드를 모두 놓아 주세요.';
      continue;
    }
    if (inp.type === 'rng') { var rn = parseNum(v); if (isNaN(rn) || rn < inp.min || rn > inp.max) return inp.need || '값을 골라 주세요.'; continue; }
    if (inp.type === 'slide') { // 슬라이더는 선언(확정)한 값만 받아요
      var sn = parseNum(v);
      if (isNaN(sn)) return inp.need || '값을 확정해 주세요.';
      if (sn < inp.min || sn > inp.max) return inp.min + '에서 ' + inp.max + ' 사이로 골라 주세요.';
      continue;
    }
    if (inp.type === 'choice') {
      if (!inp.options.some(function (o) { return !o[2] && String(o[0]) === String(v); })) return '하나를 골라 주세요.'; // o[2] 가 있으면 잠긴 선택지예요
    } else {
      var n = parseNum(v);
      if (isNaN(n)) return numMsg(v);
      if (n < inp.min || n > inp.max) return inp.min + '에서 ' + inp.max + ' 사이의 숫자로 적어 주세요.';
    }
  }
  return '';
}
function evalQ(q, values, ev, cx) {
  var w = view(q, ev, cx), nd = w.need && w.need(values), bad;
  if (nd) return { invalid: true, msg: '남은 단계: ' + nd.m, pass: false, rows: [] }; // 쉬운 버전: 아직 안 한 단계가 있으면 다음 단계만 알려 줘요
  bad = inputError(w, values);
  if (bad) return { invalid: true, msg: bad, pass: false, rows: [] };
  if (w.needTrial && cx && cx.trials && !cx.trials.length) return { invalid: true, msg: '시험 가동을 한 번 이상 돌려 본 뒤에 시제품을 만들 수 있어요.', pass: false, rows: [] }; // 형식 오류라 미달로 안 세요
  var rows = w.check(values, ev || null, cx);
  return { invalid: false, pass: rows.every(function (r) { return r.ok; }), rows: rows, after: typeof w.after === 'function' ? w.after(values) : (w.after || '') };
}

// ---------- 진행 상태 ----------
var TRIES_M = 2;
function newRun(part, rnd) {
  var r = { part: part, idx: 0, tries: 0, pts: [], settled: false, over: null, ev: null, lines: null, items: [], trialN: 0, trialLog: [], sim: null, rnd: rnd || Math.random };
  enter(r);
  return r;
}
function cur(run) { return run.part.quests[run.idx]; }
function cxOf(run) { return { items: run.items, lines: run.lines, trials: run.trialLog, sim: run.sim }; }
function enter(run) { run.trialN = 0; run.trialLog = []; run.sim = null; // 미션을 열 때: 최종 미션이면 이벤트를 하나 무작위로 고르고, 이벤트가 있는 중간 미션은 절반 확률로 걸려요. 본 가동 의뢰가 요구하는 라인도 여기서 정해요
  var q = cur(run), ev = run.part.events;
  run.ev = q.final && ev && ev.length ? ev[Math.min(ev.length - 1, Math.floor(run.rnd() * ev.length))] : null;
  run.evPend = !q.final && q.evs && run.rnd() < 0.5 ? q.evs[0] : null; // 중간 미션 이벤트: 먼저 보통 조건으로 설계하고, 통과하면 이벤트가 닥쳐서 다시 설계해요
  run.lines = q.lines ? LINE_SETS[Math.min(LINE_SETS.length - 1, Math.floor(run.rnd() * LINE_SETS.length))].slice() : null;
}
function setEvent(run, id) { // 최종 미션은 파트 이벤트 중에서, 이벤트가 있는 중간 미션은 그 미션의 이벤트나 'none'(없음)을 지정해요
  var q = cur(run), pool = q.final ? (run.part.events || []) : (q.evs || []), e = pool.filter(function (x) { return x.id === id; })[0];
  if (!e && id === 'none' && !q.final && q.evs) e = { id: 'none' };
  if (!e) return null;
  run.ev = e.id === 'none' ? null : e; run.evPend = null; run.trialN = 0; run.trialLog = []; run.tries = 0; run.settled = false; run.over = null; return e;
}
function setLines(run, ks) { // 최종 미션의 요구 라인을 2개나 3개로 지정해요
  var q = cur(run), ok = !!q.lines && ks && ks.length >= 2 && ks.length <= 3 && ks.every(function (k, i) { return /^l[1-3]$/.test(k) && ks.indexOf(k) === i; });
  if (!ok) return null;
  run.lines = ks.slice().sort(); run.tries = 0; run.settled = false; run.over = null; return run.lines;
}
// 시뮬레이션 버튼(미션 3 동시 가동, 미션 5 N₂ 추가): 고른 입력의 결과만 보여 주고 판정에는 안 써요. 필요한 입력이 비면 오류예요
function simRun(run, values) {
  var q = cur(run);
  if (!q.simBtn) return { invalid: true, msg: '이 미션에는 이 버튼이 없어요.' };
  if (run.over || run.settled) return { invalid: true, msg: '이미 끝난 미션이에요.' };
  var bad = q.simBtn.need(values || {});
  if (bad) return { invalid: true, msg: bad };
  run.sim = q.simBtn.make(values);
  return { invalid: false, sim: run.sim };
}
var TRIALS = 3; // 시험 가동 횟수(미션 6과 8). 제출 횟수(tries)와 따로 세요
function trialRun(run, values) {
  var q = cur(run);
  if (!q.trial) return { invalid: true, msg: '이 미션에는 시험 가동이 없어요.' };
  if (run.over || run.settled) return { invalid: true, msg: '이미 끝난 미션이에요.' };
  if (run.trialN >= TRIALS) return { invalid: true, msg: '시험 가동은 ' + TRIALS + '번까지예요.' };
  var w = view(q, run.ev, cxOf(run)), sub = { inputs: w.inputs.filter(function (i) { return q.trialKeys.indexOf(i.key) >= 0; }) }, bad = inputError(sub, values);
  if (bad) return { invalid: true, msg: bad };
  run.trialN++;
  var e = q.trial(values, run.ev); run.trialLog.push(e);
  return { invalid: false, n: run.trialN, left: TRIALS - run.trialN, entry: e, log: run.trialLog.slice() };
}
function scoreOf(run) { var s = 0, n = run.part.quests.length; for (var i = 0; i < n; i++) if (run.pts[i] > 0) s++; return Math.round(s * 100 / n); } // pts 는 통과 1, 미달 0
function submit(run, values) {
  if (run.over || run.settled) return { invalid: true, msg: '이미 끝난 미션이에요.', pass: false, rows: [] };
  var q = cur(run), e = evalQ(q, values, run.ev, cxOf(run));
  if (e.invalid) return e;
  if (e.pass && run.evPend && !run.ev) { // 보통 조건 설계를 통과하면 이벤트가 닥쳐요. 점수와 제출 횟수는 아직 아니고, 이벤트 조건으로 다시 설계해요
    run.ev = run.evPend; run.evPend = null; run.trialN = 0; run.sim = null;
    return { invalid: false, pass: false, rows: e.rows, tries: run.tries, retry: true, event: run.ev };
  }
  run.tries++;
  var out = { invalid: false, pass: e.pass, rows: e.rows, tries: run.tries, retry: false };
  if (e.pass) { run.pts[run.idx] = 1; run.settled = true; out.pts = run.pts[run.idx]; if (e.after) out.after = e.after; if (q.star && q.star(values)) { run.stars = (run.stars || 0) + 1; out.star = true; } } // 보너스 별은 점수가 아니라 표시만 해요
  else if (run.part.easy) out.retry = true; // 쉬운 버전: 틀려도 점수를 깎지 않고 몇 번이든 다시 해요
  else if (run.tries < TRIES_M) { out.retry = true; run.trialN = 0; run.sim = null; } // 첫 미달 뒤 다시 고칠 때 시험 가동을 새로 3번 돌릴 수 있어요(기록은 그대로)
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
function finish(run) { var s = scoreOf(run), g = gradeOf(s); return { score: s, grade: g.g, approved: g.ok, line: s === 100 ? '모든 미션을 통과했어요. 의뢰한 곳이 결과를 승인했어요.' : run.part.easy && g.g === 'D' ? (run.part.dLine || '기준을 많이 놓쳤어요. 불승인이에요. 힌트 카드를 다시 읽고 도전해요.') : g.line, title: g.ok ? '승인' : '불승인' }; }

return { parts: PARTS, partById: partById, chapterAt: chapterAt, ptsPer: ptsPer, view: view, inputError: inputError, evalQ: evalQ, newRun: newRun, cur: cur, cx: cxOf, enter: enter, setEvent: setEvent, setLines: setLines,
  submit: submit, next: next, jumpTo: jumpTo, scoreOf: scoreOf, gradeOf: gradeOf, finish: finish, GRADES: GRADES_M, DISCLAIMER: DISCLAIMER_M, trialRun: trialRun, TRIALS: TRIALS,
  live: live,
  simRun: simRun, p2sim3: p2Sim3,
  p2e: P2E, p4e: P4E,
  p2: { IV: P2_IV, iv: p2Iv, leftover: p5Leftover, P8Q: P8_Q, PS: P2_PS, TS: P2_TS, R425: P2_R425, R200: P2_R200, TFE: P2_TFE, TNO: P2_TNO, FEED: P2_FEED, BAND: P2_BAND, PASS8: P2_PASS8, hot: p2Hot, remain: p2Remain, lowest: p2Lowest, p3Info: p3Info, shelf: p4Shelf, shelfBest: p4Best, p6Net: p6Net, p6Best: p6Best, ratio: p7Ratio, time: p7Time, rate: p7Rate, rateBest: p7Best, p8Eq: p8Eq, p8Calc: p8Calc, p8Best: p8Best, p8Combos: p8Combos, p8Ans: p8Ans, EV: EV2, EV_HEAT: EV_HEAT },
  lab: { DISCLAIMER: '이 결과는 게임 속 평가예요. 실제 의료용 용액의 안전성을 판정하는 것은 아니에요.', RP: LAB_RP, NEED: LAB_NEED, rp: labRP, PTS: LAB_PTS, PEN: LAB_PEN, left: labLeft, PLACES: LAB_PLACES, GRADES: LAB_GRADES, quests: Q3, newState: labNew, can: labCan, submit: labSubmit, load: labLoad, measure: labMeasure, score: labScore, gradeOf: labGradeOf, finish: labFinish, live: labLive, vol: labVol, pct: pctWv, molar: molarOf, osm: osmOf },
  p4: { gasP: gasP, xCO: xCO, rate7: rate7b, remainOf: remainOf, halfOf: halfOf, DH_CO: DH_CO } };
})();
// ===================== ENGINE END =====================
