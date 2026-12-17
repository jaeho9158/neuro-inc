// node check-copy.js : 문구 규칙 검사 (출시-기준.md 4번). 위반이 없으면 OK, 있으면 종료 코드 1.
// 규칙 1) 깨진 글자  2) 격식체 "니다"  3) 한글이 든 문자열이나 HTML 글 속의 코드와 약어
// 한계: 줄 단위 정규식이라 줄 사이로 이어진 문자열은 못 잡는다. 틀 검사기이지 구문 분석기가 아니다.
const fs = require('fs'), path = require('path');
const FILES = ['_head.html', '_engine.js', '_ui.js'];
const BANNED = /[—–▶◀→←↑↓×✔✖①②③④⑤−]/;
const BANNED_G = new RegExp(BANNED.source, 'g');
const HANGUL = /[가-힣]/;
const TOKENS = [[/\b(RP|ARIA|DSMB|EVOLVE)\b/, '약어'], [/\b[ABC][1-7]\b/, '노드 코드'], [/\bX[1-5]\b/, '조합 코드']];
const STR = /'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`/g;
// 예외: 화살표(→)는 앞뒤에 상태 기호가 붙은 화학식이 있는 반응식(예: CO(g) → C(s))에서만 허용해요. 코드의 function(s) 같은 글자나 다른 글의 화살표는 그대로 막아요
const FL = /[A-Z][A-Za-z₀-₉0-9]*\((?:g|s|l|aq)\)\s*$/, FR = /^\s*[0-9½]*\s*[A-Z][A-Za-z₀-₉0-9]*\((?:g|s|l|aq)\)/;
function arrowOk(ch, i, str) { return FL.test(str.slice(0, i)) && FR.test(str.slice(i + 1)) ? '' : ch; }
if (process.argv[2] === '--selftest') {
  const T = [['2CO(g) + O₂(g) → 2CO₂(g)', true], ['CO(g) → C(s) + ½O₂(g)', true], ['function(s) → x', false], ['$(s) → 1', false], ['A → B', false], ['CO(g) → 값', false], ['처음 → 끝', false]];
  const bad = T.filter(t => (t[0].replace(/→/g, arrowOk).indexOf('→') < 0) !== t[1]);
  console.log(bad.length ? 'SELFTEST FAIL ' + bad.map(t => t[0]).join(' | ') : 'SELFTEST OK'); process.exit(bad.length ? 1 : 0);
}
let bad = 0;
const out = (f, n, rule, s) => { bad++; console.log(f + ':' + n + ': ' + rule + ': ' + s.trim().slice(0, 90)); };
for (const f of FILES) {
  const lines = fs.readFileSync(path.join(__dirname, f), 'utf8').split(/\r?\n/);
  let inNodes = false;
  lines.forEach((ln, i) => {
    const n = i + 1;
    if (f === '_engine.js') { if (/^var NODES = \[/.test(ln)) inNodes = true; else if (inNodes && /^\];/.test(ln)) inNodes = false; }
    // 예외: 상태 기호 (g) (s) (l) (aq)가 든 반응식 줄에서만 화살표(→)를 허용해요(파트 4 쉬운 버전 반응식). 다른 줄의 화살표는 그대로 막아요
    const m = ln.replace(/→/g, arrowOk).replace(/ × /g, ' ').match(BANNED_G); // 띄어 쓴 곱셈 기호( × )는 공식 글에서 허용해요(파트 3 농도 공식) if (m) out(f, n, '깨진 글자 ' + m.join(''), ln);
    if (ln.indexOf('니다') >= 0) out(f, n, '격식체 니다', ln.slice(Math.max(0, ln.indexOf('니다') - 20)));
    if (inNodes) return;
    const segs = (ln.match(STR) || []).slice();
    if (f === '_head.html') (ln.match(/>[^<>]+</g) || []).forEach(s => segs.push(s));
    const seen = new Set();
    segs.forEach(s => { if (!HANGUL.test(s)) return; TOKENS.forEach(t => { const x = s.match(t[0]); if (x && !seen.has(x[0])) { seen.add(x[0]); out(f, n, t[1] + ' ' + x[0], s); } }); });
  });
}
if (bad) { console.log('\n위반 ' + bad + '건'); process.exit(1); }
console.log('OK');
