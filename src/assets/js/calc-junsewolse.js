// 전월세 웹 계산기 화면 — 계산은 전부 https://calc.boolint.com/junsewolse.js (정본 ~/server/calc-kr, 앱과 패리티)
// 여기서는 입력을 넘기고 결과를 그리기만 한다. 산식·기준금리를 이 파일에 적지 말 것(기준금리는 엔진의 loadRates 가 받는다)
// 주소로 받는 값(# 뒤): #to=wolse&price=전세 만원&deposit=만원&rate=% · #to=junse&deposit=만원&rent=만원&rate=%
(function () {
  const { $, num, won, manText, read, bind, copyButton, link } = window.CalcUI;
  const form = $('calc-form');
  const J = window.Calc && window.Calc.junsewolse;
  if (!J) { $('calc-error').hidden = false; return; }

  const pct = v => +v.toFixed(2) + '%';
  const man = w => manText(Math.round(w / 10000));
  // 받기 전에는 번들값으로 먼저 그리고, 받으면 바꾼다
  let law = J.pickRates(null);
  law.houseCap = law.baseRate + law.houseSpread;
  let rateTouched = false;

  function cell(rows, body, on) {
    body.replaceChildren(...rows.map((r, i) => {
      const tr = document.createElement('tr');
      r.forEach(t => { const td = document.createElement('td'); td.textContent = t; tr.append(td); });
      tr.classList.toggle('is-on', i === on);
      return tr;
    }));
  }
  // 보증금별 월세 — 줄이 12개를 넘지 않는 가장 촘촘한 단위(그래도 넘으면 띄엄띄엄)
  function drawWolse(junse, rate, deposit) {
    const steps = [10000000, 50000000].map(s => J.deposits(junse, s));
    let list = steps.find(l => l.length <= 12) || steps[1];
    const skip = Math.ceil(list.length / 12);
    list = list.filter((d, i) => (i + 1) % skip === 0);
    $('t-wolse-cap').textContent = '전세 ' + man(junse) + '을 전환율 ' + pct(rate) + '로 바꿀 때';
    cell(list.map(d => [man(d), won(J.wolse(junse, rate, d))]), $('t-wolse'), list.indexOf(deposit));
  }
  function drawJunse(deposit, rent, rate) {
    const list = Array.from({ length: 11 }, (x, i) => 3 + i * 0.5);
    $('t-junse-cap').textContent = '보증금 ' + man(deposit) + ', 월세 ' + man(rent) + '을 전세로 바꿀 때';
    cell(list.map(r => [pct(r), man(J.junse(deposit, rent, r))]), $('t-junse'), list.indexOf(rate));
  }

  let copyText = '';
  function render() {
    const toWolse = form.to.value === 'wolse';
    const price = num(form.price), deposit = num(form.deposit), rent = num(form.rent), rate = parseFloat(form.rate.value) || 0;
    $('price-field').hidden = !toWolse;
    $('rent-field').hidden = toWolse;
    $('deposit-label').textContent = toWolse ? '월세로 바꾼 뒤의 보증금' : '지금 보증금';
    read('price-read', price, '만 원 단위로 넣으세요. 3억 원이면 30,000');
    read('deposit-read', deposit, '만 원 단위로 넣으세요. 1억 원이면 10,000');
    read('rent-read', rent, '만 원 단위로 넣으세요. 100만 원이면 100');
    $('rate-hint').textContent = toWolse ? '주택의 법정 상한은 ' + pct(law.houseCap) + '입니다(기준금리 ' + pct(law.baseRate) + ' + ' + pct(law.houseSpread) + ', ' + law.asOf + ' 기준).'
      : '서로 정한 비율을 넣으세요. 처음 값은 전세를 월세로 바꿀 때의 법정 상한입니다.';

    $('r-cap').textContent = toWolse ? '매달 낼 월세' : '바꾼 전세금';
    $('r-part-row').hidden = !toWolse;
    $('r-deposit-row').hidden = toWolse;
    const P = price * 10000, D = deposit * 10000, R = rent * 10000;
    const ok = rate > 0 && (toWolse ? price > 0 && deposit < price : deposit > 0 && rent > 0);
    const result = !ok ? 0 : toWolse ? J.wolse(P, rate, D) : J.junse(D, R, rate);

    drawWolse(ok && toWolse ? P : 300000000, ok && toWolse ? rate : law.houseCap, ok && toWolse ? D : -1);
    drawJunse(ok && !toWolse ? D : 50000000, ok && !toWolse ? R : 1000000, ok && !toWolse ? rate : -1);

    // 중개보수로 넘길 때는 만 원 단위로 반올림한다
    const m = Math.round(result / 10000);
    link('brokerage', !ok ? null : toWolse ? { object: 'house', trade: 'wolse', price: deposit, rent: m } : { object: 'house', trade: 'jeonse', price: m });
    $('next-say').textContent = !ok ? '전세와 월세 계약에 드는 비용입니다'
      : toWolse ? '보증금 ' + (manText(deposit) || '없음') + ', 월세 ' + (manText(m) || '1만 원 미만') + '으로 계산합니다' : '전세 ' + manText(m) + '으로 계산합니다';

    const over = ok && toWolse && rate > law.houseCap + 1e-9;
    $('r-legal-row').hidden = !over;
    $('r-fee').classList.toggle('is-empty', !ok);
    $('r-copy').disabled = !ok;
    if (!ok) {
      $('r-fee').textContent = '0원';
      $('r-say').textContent = toWolse && price && deposit >= price ? '보증금은 전세금보다 적어야 합니다.'
        : !toWolse && rent && !deposit ? '보증금도 넣어 주세요.'
        : (toWolse ? price : deposit && rent) && !rate ? '전환율을 넣어 주세요.' : '금액을 넣으면 바로 계산됩니다.';
      ['r-part', 'r-deposit', 'r-year', 'r-rate'].forEach(id => { $(id).textContent = '-'; });
      return;
    }
    // 전세금은 만 원까지만 읽는다(앱도 만 원 단위로 보여 준다)
    const shown = toWolse ? won(result) : man(result);
    $('r-fee').textContent = shown;
    $('r-say').textContent = over ? '전환율이 주택의 법정 상한 ' + pct(law.houseCap) + '보다 높습니다.'
      : toWolse ? (deposit ? '보증금 ' + manText(deposit) + '에 내는 월세입니다.' : '보증금 없이 전부 월세로 바꾼 금액입니다.')
      : '전환율이 낮을수록 전세금이 커집니다.';
    $('r-part').textContent = man(P - D);
    $('r-deposit').textContent = manText(deposit);
    $('r-year').textContent = won((toWolse ? result : R) * 12);
    $('r-rate').textContent = pct(rate);
    if (over) $('r-legal').textContent = won(J.wolse(P, law.houseCap, D));

    const q = new URLSearchParams(toWolse ? { to: 'wolse', price, deposit, rate } : { to: 'junse', deposit, rent, rate });
    copyText = (toWolse
      ? ['[전세를 월세로]', '전세 ' + manText(price), '보증금 ' + (manText(deposit) || '없음'), '전환율 ' + pct(rate), '월세 ' + shown]
      : ['[월세를 전세로]', '보증금 ' + manText(deposit) + ' / 월세 ' + manText(rent), '전환율 ' + pct(rate), '전세 ' + shown])
      .concat('', location.origin + location.pathname + '#' + q).join('\n');
  }

  // 법정 기준 숫자 — 본문의 사본을 엔진 값으로 맞추고, 손대지 않은 전환율 칸도 바꾼다
  function applyLaw() {
    const text = { cap: pct(law.houseCap), base: pct(law.baseRate), spread: pct(law.houseSpread), asof: law.asOf, rent: won(J.wolse(300000000, law.houseCap, 100000000)) };
    document.querySelectorAll('[data-f]').forEach(el => { el.textContent = text[el.dataset.f]; });
    if (!rateTouched) form.rate.value = +law.houseCap.toFixed(2);
    render();
  }

  // 전환율 칸 — 숫자와 소수점 하나, 소수 둘째 자리까지
  function cleanRate() {
    const hit = form.rate.value.replace(/,/g, '.').replace(/[^\d.]/g, '').match(/^\d{0,2}(\.\d{0,2})?/);
    if (hit[0] !== form.rate.value) form.rate.value = hit[0];
  }

  const q = new URLSearchParams(location.hash.slice(1));
  if (['wolse', 'junse'].includes(q.get('to'))) form.to.value = q.get('to');
  ['price', 'deposit', 'rent'].forEach(k => { if (/^\d+$/.test(q.get(k))) form[k].value = q.get(k) === '0' ? '' : q.get(k); });
  if (/^\d{1,2}(\.\d{1,2})?$/.test(q.get('rate'))) { form.rate.value = q.get('rate'); rateTouched = true; }
  form.rate.addEventListener('input', () => { rateTouched = true; cleanRate(); render(); });
  bind(form, [form.price, form.deposit, form.rent], render);
  copyButton($('r-copy'), () => copyText);
  applyLaw();
  J.loadRates().then(r => { law = r; applyLaw(); });
})();
