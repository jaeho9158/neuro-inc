// ===================== ENGINE (의뢰형 구조: 의뢰 데이터, 퀘스트 판정 함수, 점수와 등급. 브라우저 없이 node 로 돌아요) =====================
var K = { QUESTS: 10, PTS: 10, PASS_LINE: 60, TRIES: 2 };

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
    explain: '정답 예: 9 g. 9 ÷ 58.5 = 0.154 mol이고, 입자가 2배로 갈라지니 2 · 0.154 · 1000 = 308 mOsm/L예요. 약 7.9 g에서 9.06 g 사이면 270에서 310 안에 들어요.' },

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

// ==========================================================================================
// 파트 데이터 (네 파트는 모두 같은 자격이에요. 파트마다 퀘스트 10개를 채우면 열려요)
//  - id: 저장 기록에 쓰는 이름(바꾸지 마세요)   - name: 카드에 보이는 이름   - blurb: 카드의 한 줄 설명
//  - brief: 브리핑 한 단락   - quests: 퀘스트 목록. 비어 있으면 잠겨서 "준비 중이에요"가 떠요
//  퀘스트 한 개의 형식은 위 QUESTS 의 첫 항목을 보고, 채우는 순서는 파트-양식.md 를 따라요.
// ==========================================================================================
var COMMISSIONS = [
  { id: 'alz', name: '알츠하이머 치료제', blurb: '기억을 지키는 약을 만드는 열 단계예요.',
    brief: '알츠하이머병은 뇌에 쌓인 단백질 때문에 기억과 판단이 서서히 무너지는 병이에요. 이번 의뢰는 치료제를 만드는 열 단계를 하나씩 풀어서, 모의 임상 심사를 통과하는 약을 완성하는 일이에요.',
    quests: QUESTS },
  { id: 'part2', name: '파트 2', blurb: '팀원이 의뢰와 퀘스트를 채우는 중이에요.', brief: '', quests: [] },
  { id: 'part3', name: '파트 3', blurb: '팀원이 의뢰와 퀘스트를 채우는 중이에요.', brief: '', quests: [] },
  { id: 'part4', name: '파트 4', blurb: '팀원이 의뢰와 퀘스트를 채우는 중이에요.', brief: '', quests: [] }
];
function isLocked(c) { return !c.quests || c.quests.length === 0; }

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

// ---------- 진행 상태 ----------
function newRun(c) {
  if (!c || isLocked(c)) return null;
  return { comm: c, idx: 0, tries: 0, pts: [], settled: false, over: null };
}
function curQuest(run) { return run.comm.quests[run.idx]; }
function scoreOf(run) { var s = 0; for (var i = 0; i < run.comm.quests.length; i++) s += run.pts[i] || 0; return s; }
// 시제품 제출. 통과면 10점, 첫 미달이면 한 번 더, 두 번째 미달이면 0점과 해설
function submitRun(run, values) {
  if (run.over || run.settled) return { invalid: true, msg: '이미 끝난 퀘스트예요.', pass: false, rows: [] };
  var q = curQuest(run), e = evalQuest(q, values);
  if (e.invalid) return e;
  run.tries++;
  var out = { invalid: false, pass: e.pass, rows: e.rows, tries: run.tries, retry: false };
  if (e.pass) { run.pts[run.idx] = K.PTS; run.settled = true; out.pts = K.PTS; }
  else if (run.tries < K.TRIES) out.retry = true;
  else { run.pts[run.idx] = 0; run.settled = true; out.pts = 0; out.explain = q.explain; }
  return out;
}
// 끝난 퀘스트에서 다음으로. 마지막이었으면 심사 결과를 만들고 true
function nextRun(run) {
  if (!run.settled || run.over) return false;
  if (run.idx + 1 >= run.comm.quests.length) { run.over = finish(run); return true; }
  run.idx++; run.tries = 0; run.settled = false; return false;
}
function jumpTo(run, i) { run.idx = Math.max(0, Math.min(run.comm.quests.length - 1, i)); run.tries = 0; run.settled = false; run.over = null; }

// ---------- 점수, 등급, 엔딩 ----------
var GRADES = [
  { g: 'S', min: 100, range: '100점', ok: true, line: '모든 기준을 통과했어요. 심사위원회가 이 치료제의 임상 시험 진입을 승인했어요.' },
  { g: 'A', min: 80, range: '80점에서 90점', ok: true, line: '거의 모든 기준을 통과했어요. 작은 보완만 하면 임상 시험에 들어가요. 승인이에요.' },
  { g: 'B', min: 60, range: '60점에서 70점', ok: true, line: '기준선 60점을 넘었어요. 약점은 있지만 임상 시험 진입을 승인해요.' },
  { g: 'C', min: 40, range: '40점에서 50점', ok: false, line: '아직 기준선에 못 미쳐요. 임상 시험 진입은 불승인이에요. 해설을 복습하고 다시 도전해요.' },
  { g: 'D', min: 20, range: '20점에서 30점', ok: false, line: '품질 기준을 많이 놓쳤어요. 불승인이에요. 계산 과정을 다시 살펴보고 도전해요.' },
  { g: 'F', min: 0, range: '0점에서 10점', ok: false, line: '거의 통과하지 못했어요. 불승인이에요. 퀘스트마다 해설을 읽고 처음부터 다시 해 봐요.' }
];
var DISCLAIMER = '이 결과는 게임 속 품질 심사예요. 실제 치료 효과나 안전성을 뜻하지 않아요.';
function gradeOf(score) {
  for (var i = 0; i < GRADES.length; i++) if (score >= GRADES[i].min) return GRADES[i];
  return GRADES[GRADES.length - 1];
}
function finish(run) {
  var s = scoreOf(run), g = gradeOf(s);
  return { score: s, grade: g.g, approved: g.ok, line: g.line, title: g.ok ? '임상 진입 승인' : '임상 진입 불승인' };
}
// ===================== ENGINE END =====================
