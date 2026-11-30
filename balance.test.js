// node balance.test.js [_engine.js]: 엔진만 읽어 렌더링 없이 퀘스트 판정, 경계값, 점수와 등급, 잠금을 검증
const fs = require('fs'), path = require('path');
const code = fs.readFileSync(process.argv[2] || path.join(__dirname, '_engine.js'), 'utf8');
const E = new Function(code + '; return {K,QUESTS,COMMISSIONS,EVOS,GRADES,DISCLAIMER,isLocked,evalQuest,inputError,parseNum,newRun,curQuest,submitRun,nextRun,jumpTo,scoreOf,gradeOf,finish,osmOf,concOf,rxTime,pressOf,freezeOf};')();
let fails = 0;
const ok = (name, cond, info) => { if (!cond) { fails++; console.log('FAIL ' + name + (info ? '  ' + info : '')); } else console.log('PASS ' + name); };
const Q = n => E.QUESTS[n - 1];
const passes = (n, v) => E.evalQuest(Q(n), v).pass;
const bad = (n, v) => E.evalQuest(Q(n), v).invalid;

// 구조: 퀘스트 10개, 시스템 2~4개 진화형, 진화형마다 케미몬 2~3개, 도감 이름만 사용
ok('퀘스트 10개', E.QUESTS.length === 10 && E.QUESTS.every((q, i) => q.id === i + 1));
ok('시스템 구조(진화형 2~4개, 케미몬 2~3개)', E.QUESTS.every(q => q.system.name && q.system.evos.length >= 2 && q.system.evos.length <= 4 && q.system.evos.every(e => e.mons.length >= 2 && e.mons.length <= 3)));
ok('진화형 이름과 케미몬이 도감 표와 같음', E.QUESTS.every(q => q.system.evos.every(e => E.EVOS[e.name] && e.mons.join('|') === E.EVOS[e.name].join('|'))));
ok('시스템 이름 10개 표와 같음', E.QUESTS.map(q => q.system.name).join('|') === '등장 수액 설계기|농도 다이얼|촉매 스위치|에너지 언덕 가속기|분해 속도계|유통기한 타이머|산소 생산 라인|산소 생산·저장|끓는점 설정기|삼투 방출 펌프');
ok('진화형 묶음 표와 같음', E.QUESTS.map(q => q.system.evos.map(e => e.name).join('+')).join('/') === [
  '삼투압+삼투 현상 실험+소금제설사', '끓는점 오름 시럽+설탕물 농도차에 따른 증기 압력 내림', '정촉매와 반응속도 실험+부촉매와 반응속도 실험',
  '에너지언덕+촉매와 유효충돌+볼츠만 부스터', '정촉매와 반응속도 실험+오산화 이질소 분해 반응의 반감기', '오산화 이질소 분해 반응의 반감기+볼츠만 부스터',
  '산소 생성 슬라임+열수 생성자', '산소 생성 슬라임+압축 마스터+빵빵몬', '물과 설탕물의 증기 압력 비교+끊는점 계산기+소금제설사', '삼투 현상 실험+삼투압+압축 마스터'].join('/'));
ok('퀘스트 필드 완비', E.QUESTS.every(q => q.title && q.goal && q.req.length && q.inputs.length && typeof q.check === 'function' && q.explain && q.ans));

// 정답은 모두 통과, 정답 입력 형식(문자열)도 통과
E.QUESTS.forEach(q => {
  ok('퀘스트 ' + q.id + ' 정답 통과', E.evalQuest(q, q.ans).pass);
  const s = {}; Object.keys(q.ans).forEach(k => s[k] = String(q.ans[k]));
  ok('퀘스트 ' + q.id + ' 정답(문자열) 통과', E.evalQuest(q, s).pass);
});

// 1번 삼투압: 270, 310 통과, 269 미달 해당 질량
const m270 = 270 * 58.5 / 2000, m310 = 310 * 58.5 / 2000;
ok('1번 9 g 은 308 mOsm/L', Math.abs(E.osmOf(9) - 307.69) < .01);
ok('1번 270 mOsm/L 질량 통과', passes(1, { g: m270 }), E.osmOf(m270).toFixed(6));
ok('1번 310 mOsm/L 질량 통과', passes(1, { g: m310 }), E.osmOf(m310).toFixed(6));
ok('1번 269 mOsm/L 질량 미달', !passes(1, { g: 269 * 58.5 / 2000 }));
ok('1번 311 mOsm/L 질량 미달', !passes(1, { g: 311 * 58.5 / 2000 }));
ok('1번 슬라이더 7.9 통과 7.8 미달 9.0 통과 9.1 미달', passes(1, { g: '7.9' }) && !passes(1, { g: '7.8' }) && passes(1, { g: '9.0' }) && !passes(1, { g: '9.1' }));
ok('1번 대표 오답 0.9 g 미달', !passes(1, { g: 0.9 }));
// 2번 농도
ok('2번 240 250 260 통과', passes(2, { v: 240 }) && passes(2, { v: 250 }) && passes(2, { v: 260 }));
ok('2번 239 261 미달', !passes(2, { v: 239 }) && !passes(2, { v: 261 }));
ok('2번 대표 오답 50 mL 미달(농도 1 M)', !passes(2, { v: 50 }));
ok('2번 250 mL 는 0.20 M', Math.abs(E.concOf(250) - 0.2) < 1e-12);
// 3번 촉매: 둘 다 맞아야
ok('3번 정촉매+부촉매 통과', passes(3, { a: 'pos', b: 'neg' }));
['pos', 'neg', 'none'].forEach(a => ['pos', 'neg', 'none'].forEach(b => { if (!(a === 'pos' && b === 'neg')) ok('3번 ' + a + '/' + b + ' 미달', !passes(3, { a, b })); }));
ok('3번 반만 맞으면 한 줄만 미달', E.evalQuest(Q(3), { a: 'pos', b: 'pos' }).rows.filter(r => !r.ok).length === 1);
// 4번 반응 속도: 규칙대로 계산(20/40/60/80 x 촉매 있음/없음)
const t4 = (t, c) => E.rxTime(t, c === 'yes');
ok('4번 시간표', t4(20, 'no') === 80 && t4(20, 'yes') === 20 && t4(40, 'no') === 20 && t4(40, 'yes') === 5 && t4(60, 'no') === 5 && t4(60, 'yes') === 1.25 && t4(80, 'no') === 1.25 && t4(80, 'yes') === 0.3125);
const want4 = { '20/no': 0, '20/yes': 0, '40/no': 0, '40/yes': 1, '60/no': 1, '60/yes': 1, '80/no': 0, '80/yes': 0 };
Object.keys(want4).forEach(k => { const [t, c] = k.split('/'); ok('4번 ' + k + (want4[k] ? ' 통과' : ' 미달'), passes(4, { t: +t, c }) === !!want4[k]); });
ok('4번 80도는 시간이 짧아도 온도 줄에서 미달', E.evalQuest(Q(4), { t: 80, c: 'no' }).rows.map(r => r.ok).join() === 'true,false');
ok('4번 20도 촉매 없음은 시간 줄에서 미달', E.evalQuest(Q(4), { t: 20, c: 'no' }).rows.map(r => r.ok).join() === 'false,true');
// 5번 평균 속도 0.048~0.052
ok('5번 경계 0.048 0.05 0.052 통과', passes(5, { r: '0.048' }) && passes(5, { r: '0.05' }) && passes(5, { r: '0.052' }));
ok('5번 0.047 0.053 미달', !passes(5, { r: '0.047' }) && !passes(5, { r: '0.053' }));
ok('5번 대표 오답 0.5 와 0.025 미달', !passes(5, { r: '0.5' }) && !passes(5, { r: '0.025' }));
// 6번 유통기한 정확히 18
ok('6번 18 통과', passes(6, { m: '18' }) && passes(6, { m: '18.0' }));
ok('6번 17 19 12 24 미달', [17, 19, 12, 24].every(x => !passes(6, { m: String(x) })));
// 7번 산소 31~33
ok('7번 31 32 33 통과', passes(7, { m: 31 }) && passes(7, { m: 32 }) && passes(7, { m: 33 }));
ok('7번 30.9 33.1 미달', !passes(7, { m: 30.9 }) && !passes(7, { m: 33.1 }));
ok('7번 대표 오답 64 와 34 미달', !passes(7, { m: 64 }) && !passes(7, { m: 34 }));
// 8번 용기
ok('8번 압력 5.13 3.21 2.57 2.14', [5, 8, 10, 12].map(L => E.pressOf(L).toFixed(2)).join() === '5.13,3.21,2.57,2.14');
ok('8번 10 L 만 통과', passes(8, { v: 10 }) && [5, 8, 12].every(L => !passes(8, { v: L })));
ok('8번 12 L 는 안전 줄 통과, 가장 작은 줄 미달', E.evalQuest(Q(8), { v: 12 }).rows.map(r => r.ok).join() === 'true,false');
ok('8번 5 L 8 L 는 안전 줄 미달', [5, 8].every(L => !E.evalQuest(Q(8), { v: L }).rows[0].ok));
// 9번 포도당 몰랄 농도 0.95~1.20
ok('9번 경계 1.0 1.05 1.2 통과', passes(9, { m: '1.0' }) && passes(9, { m: '1.00' }) && passes(9, { m: '1.05' }) && passes(9, { m: '1.2' }));
ok('9번 0.95 0.9 1.25 2 미달', !passes(9, { m: '0.95' }) && !passes(9, { m: '0.99' }) && !passes(9, { m: '0.9' }) && !passes(9, { m: '1.25' }) && !passes(9, { m: '2' }));
ok('9번 1.0 몰랄은 어는점 -1.86', Math.abs(E.freezeOf(1) + 1.86) < 1e-12);
ok('9번 너무 진하면 점도 줄 미달', E.evalQuest(Q(9), { m: '1.5' }).rows.map(r => r.ok).join() === 'true,false');
// 10번 삼투 펌프
ok('10번 600 만 통과', passes(10, { c: 600 }) && !passes(10, { c: 150 }) && !passes(10, { c: 290 }));

// 입력 검사: 쉼표, 빈 값, 글자, 범위 밖, 선택 안 함은 시도로 세지 않음
ok('입력 검사: 쉼표 빈 값 글자 음수', bad(5, { r: '0,05' }) && bad(5, { r: '' }) && bad(5, { r: 'abc' }) && bad(5, { r: '-1' }) && bad(2, { v: '1,000' }));
ok('입력 검사: 소수 .5 와 0.05 허용', !bad(5, { r: '.05' }) && !bad(5, { r: '0.05' }));
ok('입력 검사: 선택 안 함과 없는 보기', bad(3, { a: 'pos' }) && bad(8, { v: 7 }) && bad(4, { t: 40 }));
ok('parseNum 형식', E.parseNum('1e3') !== E.parseNum('1e3') && E.parseNum(' 3.5 ') === 3.5 && isNaN(E.parseNum(null)));

// 진행: 통과 10점, 첫 미달은 한 번 더, 두 번째 미달은 0점과 해설, 잘못된 입력은 시도로 안 셈
{
  const c = E.COMMISSIONS[0], run = E.newRun(c);
  let r = E.submitRun(run, { g: '' });
  ok('진행: 빈 입력은 시도로 안 셈', r.invalid && run.tries === 0 && !run.settled);
  r = E.submitRun(run, { g: 1 });
  ok('진행: 첫 미달은 다시 하기', !r.pass && r.retry && run.tries === 1 && !run.settled && r.explain === undefined);
  r = E.submitRun(run, { g: 9 });
  ok('진행: 고쳐서 통과해도 10점', r.pass && r.pts === 10 && run.pts[0] === 10 && run.settled);
  ok('진행: 끝난 퀘스트에는 더 못 냄', E.submitRun(run, { g: 9 }).invalid);
  ok('진행: 다음으로', E.nextRun(run) === false && run.idx === 1 && run.tries === 0 && !run.settled);
  E.submitRun(run, { v: 10 }); r = E.submitRun(run, { v: 11 });
  ok('진행: 두 번째 미달은 0점과 해설', !r.pass && !r.retry && r.pts === 0 && run.pts[1] === 0 && run.settled && r.explain.length > 20);
  ok('진행: 첫 시도 통과도 10점', (() => { E.nextRun(run); const x = E.submitRun(run, Q(3).ans); return x.pass && x.pts === 10 && run.pts[2] === 10; })());
  ok('진행: 점수 합', E.scoreOf(run) === 20);
  E.jumpTo(run, 9); ok('진행: 이동', run.idx === 9 && run.tries === 0 && !run.settled);
  E.submitRun(run, Q(10).ans); const fin = E.nextRun(run);
  ok('진행: 마지막 다음은 심사 결과', fin === true && run.over && run.over.score === 30 && run.over.grade === 'D');
}

// 점수 -> 등급 -> 엔딩 표 전부
const TBL = { 100: ['S', true], 90: ['A', true], 80: ['A', true], 70: ['B', true], 60: ['B', true], 50: ['C', false], 40: ['C', false], 30: ['D', false], 20: ['D', false], 10: ['F', false], 0: ['F', false] };
Object.keys(TBL).forEach(s => {
  const g = E.gradeOf(+s), want = TBL[s];
  ok('등급 ' + s + '점은 ' + want[0] + (want[1] ? ' 승인' : ' 불승인'), g.g === want[0] && g.ok === want[1]);
  const run = E.newRun(E.COMMISSIONS[0]); for (let i = 0; i < 10; i++) run.pts[i] = i < s / 10 ? 10 : 0;
  const o = E.finish(run);
  ok('심사 ' + s + '점 결과', o.score === +s && o.grade === want[0] && o.approved === want[1] && o.title === (want[1] ? '임상 진입 승인' : '임상 진입 불승인'));
});
ok('엔딩 문장 6줄이 서로 다르고 해요체', E.GRADES.length === 6 && new Set(E.GRADES.map(g => g.line)).size === 6 && E.GRADES.every(g => /(요|예요|이에요)\.$/.test(g.line)));
ok('승인 기준선 60점', E.K.PASS_LINE === 60 && E.gradeOf(60).ok && !E.gradeOf(50).ok);
ok('면책 문장', /게임 속 품질 심사/.test(E.DISCLAIMER));

// 파트 4개: 알츠하이머는 열림, 나머지 셋은 자리만 있고 잠김
ok('파트 4개', E.COMMISSIONS.length === 4 && E.COMMISSIONS.map(c => c.id).join() === 'alz,part2,part3,part4');
ok('알츠하이머 파트는 열림', !E.isLocked(E.COMMISSIONS[0]) && E.COMMISSIONS[0].quests.length === 10);
ok('나머지 파트는 잠김과 안내문', E.COMMISSIONS.slice(1).every((c, i) => E.isLocked(c) && c.quests.length === 0 && c.name === '파트 ' + (i + 2) && c.blurb === '팀원이 의뢰와 퀘스트를 채우는 중이에요.'));
ok('잠긴 파트는 진행을 못 만듦', E.COMMISSIONS.slice(1).every(c => E.newRun(c) === null));
ok('퀘스트를 채우면 같은 흐름으로 열림', (() => { const c = { id: 'x', name: 'x', quests: [E.QUESTS[0]] }; const run = E.newRun(c); E.submitRun(run, { g: 9 }); return !E.isLocked(c) && run && E.nextRun(run) === true && run.over.score === 10; })());

console.log(fails ? '\n' + fails + ' FAILED' : '\nALL PASS'); process.exit(fails ? 1 : 0);
