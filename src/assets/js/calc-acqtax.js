// 취득세 웹 계산기 화면 — 계산은 전부 https://calc.boolint.com/acqtax.js (정본 ~/server/calc-kr, 앱과 패리티)
// 여기서는 입력을 넘기고 결과를 그리기만 한다. 세율·산식을 이 파일에 적지 말 것
// 주소로 받는 값(# 뒤): #object=house|etc&reason=buy|inherit|gift|build&qty=1|2|3|4|corp&jojung=1&low=1&area=over&price=만원
//   qty 는 매매 = 산 뒤 주택 수, 상속 = 상속 뒤 주택 수, 증여 = 증여자의 주택 수
(function () {
  const { $, num, won, manText, read, bind, copyButton, link } = window.CalcUI;
  const form = $('calc-form');
  const A = window.Calc && window.Calc.acqtax;
  if (!A) { $('calc-error').hidden = false; return; }

  const REASON = { buy: '매매', inherit: '상속', gift: '증여', build: '원시' };
  const REASON_NAME = { buy: '매매', inherit: '상속', gift: '증여', build: '신축' };
  const PRICE_NAME = { buy: '매매가', inherit: '상속받는 가액', gift: '증여받는 가액', build: '신축 비용' };
  const QTY = {
    buy: { legend: '산 뒤의 주택 수', items: { 1: '1주택', 2: '2주택', 3: '3주택', 4: '4주택 이상', corp: '법인' } },
    inherit: { legend: '상속받은 뒤의 주택 수', items: { 1: '1주택', 2: '2주택 이상' } },
    gift: { legend: '주는 사람의 주택 수', items: { 1: '1주택', 2: '2주택 이상' } }
  };
  const pct = r => +r.toFixed(3) + '%';

  function houseRate(reason, qty, jojung, over, won, low) {
    const corp = qty === 'corp', n = corp ? 1 : +qty;
    return A.houseRate(REASON[reason], reason === 'gift' ? n : 1, reason === 'gift' ? 1 : n, jojung, corp, over, won, !!low);
  }

  // 세율표의 숫자를 엔진 값으로 맞춘다(HTML 에 적힌 값은 검색엔진용 사본) — data-h="취득원인,주택 수,조정,금액(만원)[,끝 금액]"
  const rows = [...document.querySelectorAll('[data-h]')].map(tr => {
    const [reason, qty, jojung, from, to] = tr.dataset.h.split(',');
    const at = (over, p) => houseRate(reason, qty, jojung === '1', over, p * 10000);
    const text = over => pct(A.total(at(over, +from))) + (to ? ' ~ ' + pct(A.total(at(over, +to))) : '');
    tr.children[1].textContent = text(false);
    tr.children[2].textContent = text(true);
    return { tr, object: 'house', reason, chi: at(false, +from).chi, slide: !!to };
  }).concat([...document.querySelectorAll('[data-e]')].map(tr => {
    tr.children[1].textContent = pct(A.total(A.etcRate(REASON[tr.dataset.e])));
    return { tr, object: 'etc', reason: tr.dataset.e };
  }));

  // 취득원인마다 주택 수 선택지가 다르다
  let shown = '';
  function drawQty(reason, want) {
    if (shown === reason) return;
    shown = reason;
    const q = QTY[reason];
    $('qty-field').hidden = !q;
    if (!q) return;
    $('qty-legend').textContent = q.legend;
    const pick = want && Object.hasOwn(q.items, want) ? want : '1';
    const keys = Object.keys(q.items);
    $('qty-seg').replaceChildren(...keys.map(k => {
      const label = document.createElement('label'), input = document.createElement('input'), span = document.createElement('span');
      Object.assign(input, { type: 'radio', name: 'qty', value: k, checked: k === pick });
      span.textContent = q.items[k];
      label.append(input, span);
      return label;
    }));
    $('qty-seg').classList.toggle('seg--wrap', keys.length > 3);
  }

  let copyText = '';
  function render() {
    const house = form.object.value === 'house', reason = form.reason.value, price = num(form.price);
    drawQty(house ? reason : 'none');
    const qty = house && QTY[reason] ? form.elements.qty.value : '1';
    // 조정대상지역은 세율이 갈리는 조건에서만 묻는다
    const askJojung = house && ((reason === 'buy' && (qty === '2' || qty === '3')) || (reason === 'gift' && qty === '2'));
    const jojung = askJojung && form.jojung.value === '1', over = form.area.value === 'over';
    // 중과 제외 주택은 중과되는 조건에서만 묻는다(기준은 공시가격 — 매매가로 거르지 않는다)
    const askLow = house && reason === 'buy' && price > 0 && houseRate(reason, qty, jojung, over, price * 10000).chi !== houseRate(reason, '1', false, over, price * 10000).chi;
    const low = askLow && form.low.value === '1';
    $('low-field').hidden = !askLow;
    $('jojung-field').hidden = !askJojung;
    $('area-field').hidden = !house;
    $('etc-hint').hidden = house;
    const hint = !house ? '' : reason === 'buy' && qty === '2' ? '이사하느라 잠깐 2주택이 되고 3년(두 집 모두 조정대상지역이면 2년) 안에 먼저 살던 집을 팔 예정이면 1주택을 고르세요(일시적 2주택).'
      : reason === 'inherit' && qty === '1' ? '집이 없던 가구가 상속으로 1주택이 되는 경우입니다.' : '';
    $('qty-hint').textContent = hint;
    $('qty-hint').hidden = !hint;
    $('price-label').textContent = PRICE_NAME[reason];
    read('price-read', price, '만 원 단위로 넣으세요. 9억 원이면 90,000');

    // 매매면 중개보수 계산기로 금액을 넘긴다
    const buy = reason === 'buy';
    $('next').hidden = !buy;
    link('brokerage', buy && price ? { object: house ? 'house' : 'etc', trade: 'sale', price } : null);
    $('next-say').textContent = price ? manText(price) + ' 그대로 이어서 계산합니다' : '부동산을 살 때 함께 드는 비용입니다';

    // 증여면 증여세 계산기로 금액을 넘긴다
    const gift = reason === 'gift';
    $('next-gift').hidden = !gift;
    link('gifttax', gift && price ? Object.assign({ object: form.object.value, price }, house && over ? { area: 'over' } : {}, jojung ? { jojung: 1, qty: 2 } : {}) : null);
    $('next-gift-say').textContent = price ? manText(price) + ' 그대로 이어서 계산합니다' : '증여받을 때 취득세와 따로 내는 세금입니다';

    const ok = price > 0, p = price * 10000;
    $('r-fee').classList.toggle('is-empty', !ok);
    $('r-copy').disabled = !ok;
    if (!ok) {
      $('r-fee').textContent = '0원';
      $('r-say').textContent = '금액을 넣으면 바로 계산됩니다.';
      ['r-chi', 'r-ji', 'r-nong', 'r-rate'].forEach(id => { $(id).textContent = '-'; });
      rows.forEach(x => x.tr.classList.remove('is-on'));
      return;
    }
    const r = house ? houseRate(reason, qty, jojung, over, p, low) : A.etcRate(REASON[reason]);
    const tax = A.amount(r, p), rate = A.total(r);
    const line = v => won(v * p / 100) + ' (' + pct(v) + ')';
    // 6억 초과 9억 이하의 미끄러지는 구간인가 — 양 끝 줄과 세율이 같을 수 있어 금액으로 가른다(표시용)
    const slide = house && buy && r.chi <= 3 && price > 60000 && price <= 90000;
    const heavy = house && r.chi >= 8;
    $('r-fee').textContent = won(tax);
    $('r-rate').textContent = pct(rate);
    $('r-chi').textContent = line(r.chi);
    $('r-ji').textContent = line(r.ji);
    $('r-nong').textContent = r.nong ? line(r.nong) : '없음';
    $('r-say').textContent = low ? '중과하지 않는 집이라 1주택과 같은 세율입니다.'
      : heavy ? '중과세율 ' + pct(r.chi) + '가 적용됐습니다.'
      : slide ? '6억 원 초과 9억 원 이하는 금액에 따라 세율이 조금씩 오릅니다.'
      : house && buy && price <= 10000 && +qty >= 2 ? '1억 원 이하라 중과하지 않은 세율입니다. 정비구역의 집은 중과될 수 있습니다.'
      : '취득세에 지방교육세와 농어촌특별세를 더한 금액입니다.';
    rows.forEach(x => x.tr.classList.toggle('is-on', x.object === form.object.value && x.reason === reason &&
      (x.object === 'etc' || (slide ? x.slide : !x.slide && x.chi === r.chi))));

    const q = new URLSearchParams({ object: form.object.value, reason, price });
    if (house) {
      if (QTY[reason]) q.set('qty', qty);
      if (jojung) q.set('jojung', 1);
      if (low) q.set('low', 1);
      if (over) q.set('area', 'over');
    }
    const cond = house ? [QTY[reason] && QTY[reason].legend + ' ' + QTY[reason].items[qty], askJojung && (jojung ? '조정대상지역' : '조정대상지역 아님'), low && '중과 제외 주택',
      '전용 85제곱미터 ' + (over ? '초과' : '이하')].filter(Boolean).join(' / ') : '';
    copyText = ['[취득세 계산]', (house ? '주택 ' : '오피스텔·상가·토지 ') + REASON_NAME[reason], PRICE_NAME[reason] + ' ' + manText(price), cond,
      '취득세 ' + line(r.chi), '지방교육세 ' + line(r.ji), r.nong ? '농어촌특별세 ' + line(r.nong) : '', '합계 ' + won(tax) + ' (' + pct(rate) + ')']
      .filter(Boolean).concat('', location.origin + location.pathname + '#' + q).join('\n');
  }

  const q = new URLSearchParams(location.hash.slice(1));
  if (['house', 'etc'].includes(q.get('object'))) form.object.value = q.get('object');
  if (Object.hasOwn(REASON, q.get('reason'))) form.reason.value = q.get('reason');
  if (q.get('low') === '1') form.low.value = '1';
  if (q.get('jojung') === '1') form.jojung.value = '1';
  if (q.get('area') === 'over') form.area.value = 'over';
  if (/^\d+$/.test(q.get('price'))) form.price.value = q.get('price');
  if (form.object.value === 'house') drawQty(form.reason.value, q.get('qty'));
  bind(form, [form.price], render);
  copyButton($('r-copy'), () => copyText);
  render();
})();
