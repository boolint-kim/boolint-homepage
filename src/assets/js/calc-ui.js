// 웹 계산기 화면 공용 — 금액 입력칸, 읽어 주기, 결과 복사, 다른 계산기로 금액 넘기기
// 계산식·세율은 여기 두지 말 것(정본 ~/server/calc-kr). 페이지 JS 보다 먼저 불러야 한다
// 금액은 늘 # 뒤로 넘긴다 — 서버로 가지 않는다("서버로 보내지 않습니다" 문구와 짝. ? 로 바꾸지 말 것)
(function () {
  const $ = id => document.getElementById(id);
  const digits = s => String(s || '').replace(/\D/g, '');
  const num = el => parseInt(digits(el.value), 10) || 0;
  const comma = n => n.toLocaleString('ko-KR');
  const won = d => comma(Math.round(d)) + '원';
  // 만원 → "3억 4,000만 원"
  function manText(m) {
    if (!m) return '';
    const e = Math.floor(m / 10000), r = m % 10000;
    return (e ? comma(e) + '억' : '') + (e && r ? ' ' : '') + (r ? comma(r) + '만' : '') + ' 원';
  }
  // 입력칸 아래 줄 — 비어 있으면 단위 안내, 넣으면 읽어 준 금액
  function read(id, v, hint) {
    $(id).textContent = manText(v) || hint;
    $(id).classList.toggle('is-hint', !v);
  }
  // 입력 중 쉼표 — 커서는 "뒤에 남은 숫자 개수" 로 되돌린다
  function format(el) {
    const after = digits(el.value.slice(el.selectionStart)).length;
    const d = digits(el.value).replace(/^0+(?=\d)/, '').slice(0, +el.dataset.max);
    el.value = d ? comma(+d) : '';
    let pos = el.value.length, seen = 0;
    while (pos > 0 && seen < after) { pos--; if (/\d/.test(el.value[pos])) seen++; }
    if (document.activeElement === el) el.setSelectionRange(pos, pos);
  }
  // 폼 연결 — 금액칸은 쉼표를 넣고 다시 그린다. Enter 는 키보드만 내린다
  function bind(form, moneyInputs, render) {
    moneyInputs.forEach(el => { format(el); el.addEventListener('input', () => { format(el); render(); }); });
    form.addEventListener('change', render);
    form.addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });
  }
  function copyButton(btn, getText) {
    const label = btn.textContent;
    let timer;
    btn.addEventListener('click', async () => {
      let done = true;
      try { await navigator.clipboard.writeText(getText()); } catch (e) { done = false; }
      btn.textContent = done ? '복사했습니다' : '복사하지 못했습니다';
      clearTimeout(timer);
      timer = setTimeout(() => { btn.textContent = label; }, 1800);
    });
  }
  // 다른 계산기로 가는 링크(탭 + 결과 아래 제안)에 값을 붙인다. params 가 없으면 빈 화면으로 연다
  function link(key, params) {
    document.querySelectorAll('[data-calc="' + key + '"]').forEach(a => {
      a.href = a.getAttribute('href').split('#')[0] + (params ? '#' + new URLSearchParams(params) : '');
    });
  }
  window.CalcUI = { $, num, comma, won, manText, read, bind, copyButton, link };
})();
