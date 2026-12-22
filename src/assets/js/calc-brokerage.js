// 중개보수 웹 계산기 화면 — 계산은 전부 https://calc.boolint.com/brokerage.js (정본 ~/server/calc-kr, 앱과 패리티)
// 여기서는 입력을 넘기고 결과를 그리기만 한다. 요율·구간·환산식을 이 파일에 적지 말 것
// 주소로 값을 받는다(# 뒤라 서버로 가지 않는다 — 화면의 "서버로 보내지 않습니다" 문구와 짝. ? 로 바꾸지 말 것): #object=house|office|etc&trade=sale|jeonse|wolse&price=만원&rent=만원&vat=0
(function () {
  const $ = id => document.getElementById(id);
  const form = $('calc-form');
  const B = window.Calc && window.Calc.brokerage;
  if (!B) { $('calc-error').hidden = false; return; }

  const OBJECT = { house: '주택', office: '오피스텔', etc: '그외' };
  const OBJECT_NAME = { house: '주택', office: '주거용 오피스텔', etc: '그 외(토지·상가 등)' };
  const TRADE = { sale: '매매', jeonse: '전세', wolse: '월세' };
  const PRICE_NAME = { sale: '매매가', jeonse: '전세 보증금', wolse: '보증금' };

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
  // 요율표 한 줄의 구간 글 — [물건, 거래, 하한, 상한, ‰, 한도]
  function rangeText(r) {
    if (r[2] === 0 && r[3] === -1) return '금액 구간 없음';
    if (r[2] === 0) return manText(r[3]) + ' 미만';
    if (r[3] === -1) return manText(r[2]) + ' 이상';
    return manText(r[2]) + ' 이상 ~ ' + manText(r[3]) + ' 미만';
  }
  const limitText = r => +r[5] ? manText(+r[5]) : '없음';
  const pctText = r => +r[4] / 10 + '%';

  // 요율표의 글자를 엔진 값으로 맞춘다(HTML 에 적힌 값은 검색엔진용 사본)
  const rows = [...document.querySelectorAll('[data-rate]')];
  rows.forEach(tr => {
    const r = B.RATES[+tr.dataset.rate], td = tr.children;
    td[0].textContent = r[0] === '주택' ? rangeText(r) : (r[0] === '오피스텔' ? '주거용 오피스텔 ' : '그 외(토지·상가 등) ') + r[1];
    td[1].textContent = pctText(r);
    td[2].textContent = limitText(r);
  });

  // 입력칸 아래 줄 — 비어 있으면 단위 안내, 넣으면 읽어 준 금액
  function read(id, v, hint) {
    $(id).textContent = manText(v) || hint;
    $(id).classList.toggle('is-hint', !v);
  }

  let copyText = '';
  function render() {
    const o = form.object.value, t = form.trade.value, vat = form.vat.value === '10';
    const rentOn = t === 'wolse';
    const p1 = num(form.price), p2 = rentOn ? num(form.rent) : 0;
    $('price-label').textContent = PRICE_NAME[t];
    $('rent-field').hidden = !rentOn;
    $('office-hint').hidden = o !== 'office';
    read('price-read', p1, '만 원 단위로 넣으세요. 9억 원이면 90,000');
    read('rent-read', p2, '만 원 단위로 넣으세요. 50만 원이면 50');

    const ok = p1 + p2 > 0;
    const r = ok ? B.item(OBJECT[o], TRADE[t], p1, p2) : null;
    const fee = ok ? B.fee(OBJECT[o], TRADE[t], p1, p2) : 0;
    rows.forEach(tr => tr.classList.toggle('is-on', !!r && B.RATES[+tr.dataset.rate] === r));
    $('r-fee').textContent = won(fee);
    $('r-fee').classList.toggle('is-empty', !ok);
    $('r-copy').disabled = !ok;
    $('r-convert-row').hidden = !(ok && rentOn);
    $('r-vat-row').hidden = $('r-total-row').hidden = !vat;
    if (!ok) {
      $('r-say').textContent = '금액을 넣으면 바로 계산됩니다.';
      ['r-range', 'r-rate', 'r-limit', 'r-vat', 'r-total'].forEach(id => { $(id).textContent = '-'; });
      return;
    }
    const conv = B.convert(p1, p2);
    const capped = +r[5] > 0 && conv * 10 * +r[4] > +r[5] * 10000;   // 표시용 — 금액 자체는 엔진이 한도까지 자른 값
    $('r-say').textContent = capped ? '한도액이 적용된 금액입니다.' : o === 'etc' ? '이 금액 안에서 중개사와 협의해 정합니다.' : '이 금액을 넘겨 받을 수 없습니다. 이 안에서 협의합니다.';
    $('r-convert').textContent = manText(conv);
    $('r-range').textContent = rangeText(r);
    $('r-rate').textContent = pctText(r);
    $('r-limit').textContent = limitText(r);
    // 앱(FeeActivity)과 같은 식: 부가세 = 보수 × 0.1, 합계 = 보수 × 1.1
    $('r-vat').textContent = won(fee * 0.1);
    $('r-total').textContent = won(fee * (1 + 0.1));

    const q = new URLSearchParams({ object: o, trade: t, price: p1 });
    if (rentOn) q.set('rent', p2);
    if (!vat) q.set('vat', 0);
    copyText = ['[중개보수 계산]', OBJECT_NAME[o] + ' ' + TRADE[t],
      PRICE_NAME[t] + ' ' + (manText(p1) || '0원') + (rentOn ? ' / 월세 ' + (manText(p2) || '0원') : ''),
      '상한요율 ' + pctText(r) + (capped ? ' (한도액 ' + limitText(r) + ')' : ''),
      '중개보수 상한 ' + won(fee)].concat(vat ? ['부가세 10% 포함 ' + won(fee * (1 + 0.1))] : [])
      .concat('', location.origin + location.pathname + '#' + q).join('\n');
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

  const q = new URLSearchParams(location.hash.slice(1));
  if (Object.hasOwn(OBJECT, q.get('object'))) form.object.value = q.get('object');
  if (Object.hasOwn(TRADE, q.get('trade'))) form.trade.value = q.get('trade');
  if (q.get('vat') === '0') form.vat.value = '0';
  if (/^\d+$/.test(q.get('price'))) form.price.value = q.get('price');
  if (/^\d+$/.test(q.get('rent'))) form.rent.value = q.get('rent');
  [form.price, form.rent].forEach(el => { format(el); el.addEventListener('input', () => { format(el); render(); }); });
  form.addEventListener('change', render);
  form.addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });

  const copyBtn = $('r-copy'), copyLabel = copyBtn.textContent;
  let timer;
  copyBtn.addEventListener('click', async () => {
    let done = true;
    try { await navigator.clipboard.writeText(copyText); } catch (e) { done = false; }
    copyBtn.textContent = done ? '복사했습니다' : '복사하지 못했습니다';
    clearTimeout(timer);
    timer = setTimeout(() => { copyBtn.textContent = copyLabel; }, 1800);
  });
  render();
})();
