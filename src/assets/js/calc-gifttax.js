// 증여세 웹 계산기 화면 — 계산은 전부 https://calc.boolint.com/gifttax.js (정본 ~/server/calc-kr, 앱과 패리티)
// 여기서는 입력을 넘기고 결과를 그리기만 한다. 세율·공제액·중과 기준을 이 파일에 적지 말 것
// 주소로 받는 값(# 뒤): #from=spouse|parent|grand|child|kin|other&object=cash|house|etc&price=만원&prior=만원&minor=1&marriage=1&area=over&jojung=1&std=under&qty=2
(function () {
  const { $, num, won, manText, read, bind, copyButton, link } = window.CalcUI;
  const form = $('calc-form');
  const G = window.Calc && window.Calc.gifttax;
  if (!G) { $('calc-error').hidden = false; return; }

  const PRESENTER = { spouse: 'SPOUSE', parent: 'ANCESTOR', grand: 'ANCESTOR', child: 'DESCENDANT', kin: 'RELATIVE', other: 'ETC' };
  const FROM_NAME = { spouse: '배우자', parent: '부모', grand: '조부모', child: '자녀·손주', kin: '친족', other: '그 외' };
  const OBJECT_NAME = { cash: '현금·주식', house: '주택', etc: '오피스텔·상가·토지' };
  const PRIOR_MIN = 1000;   // 만원 — 10년 합산은 앞서 받은 금액이 이 이상일 때만(상증법 47조 2항, 앱에서는 입력 안내문)
  const pct = r => +r.toFixed(3) + '%';
  const man = w => manText(Math.round(w / 10000));

  // 표의 숫자를 엔진 값으로 맞춘다(HTML 에 적힌 값은 검색엔진용 사본)
  const rateRows = [...document.querySelectorAll('[data-b]')].map(tr => {
    const base = +tr.dataset.b * 10000, r = G.giftTax({ presenter: 'ETC', giftAmount: base });
    tr.children[1].textContent = pct(r.taxRate * 100);
    tr.children[2].textContent = man(base * r.taxRate - r.calc34) || '없음';
    return { tr, rate: r.taxRate };
  });
  const deductRows = [...document.querySelectorAll('[data-d]')].map(tr => {
    const [presenter, minor] = tr.dataset.d.split(',');
    tr.children[1].textContent = man(G.giftTax({ presenter, giftAmount: 0, minor: !!minor }).deduction) || '없음';
    return { tr, key: tr.dataset.d };
  });
  const SAMPLE = 1000000000;
  const acqRows = [...document.querySelectorAll('[data-a]')].map(tr => {
    const kind = tr.dataset.a;
    [false, true].forEach((over, i) => {
      const r = kind === 'etc' ? G.giftAcqEtc(SAMPLE) : G.giftAcqHouse(SAMPLE, 2, kind === 'heavy', over, 0, 0, true);
      tr.children[i + 1].textContent = pct(r.total);
    });
    return { tr, kind };
  });

  let copyText = '';
  function render() {
    const from = form.from.value, object = form.object.value, presenter = PRESENTER[from];
    const price = num(form.price), prior = num(form.prior), p = price * 10000;
    const house = object === 'house', estate = object !== 'cash';
    const elder = presenter === 'ANCESTOR', family = elder || from === 'spouse' || from === 'child';
    const minor = elder && form.minor.value === '1', marriage = elder && form.marriage.value === '1';
    const over = form.area.value === 'over', jojung = house && form.jojung.value === '1';
    const acqHouse = (qty, jo, std) => G.giftAcqHouse(p, qty, jo, over, 0, std, family);
    // 공시가격과 주택 수는 취득세가 갈리는 조건에서만 묻는다
    const askStd = jojung && acqHouse(2, true, 0).chi !== acqHouse(2, false, 0).chi;
    const stdUnder = askStd && form.std.value === 'under';
    const askQty = askStd && !stdUnder && family;
    const qty = askQty ? +form.qty.value : 1;
    $('minor-field').hidden = $('marriage-field').hidden = !elder;
    $('area-field').hidden = $('jojung-field').hidden = !house;
    $('std-field').hidden = !askStd;
    $('qty-field').hidden = !askQty;
    $('estate-hint').hidden = !estate;
    $('from-hint').textContent = from === 'grand' ? '부모를 건너뛰고 받으면 증여세에 할증이 붙습니다.' : '시부모·장인·장모, 형제자매, 삼촌·이모는 친족입니다.';
    read('price-read', price, '만 원 단위로 넣으세요. 1억 5,000만 원이면 15,000');
    read('prior-read', prior, '');
    $('prior-read').hidden = !prior;
    const usePrior = prior >= PRIOR_MIN ? prior * 10000 : 0;
    $('prior-hint').textContent = prior && !usePrior ? '1,000만 원보다 적으면 합치지 않으므로 계산에 넣지 않았습니다.'
      : elder ? '부모끼리, 조부모끼리는 같은 사람으로 봅니다.' : '';

    const ok = price > 0;
    $('r-cap').textContent = estate ? '받는 사람이 낼 증여세와 취득세' : '받는 사람이 낼 증여세';
    $('r-fee').classList.toggle('is-empty', !ok);
    $('r-copy').disabled = !ok;
    $('r-acq-row').hidden = !estate;
    if (!ok) {
      link('acqtax', null);
      $('r-fee').textContent = '0원';
      $('r-say').textContent = '금액을 넣으면 바로 계산됩니다.';
      ['r-deduct', 'r-base', 'r-rate', 'r-voluntary', 'r-gift', 'r-acq'].forEach(id => { $(id).textContent = '-'; });
      $('r-extra-row').hidden = $('r-credit-row').hidden = true;
      rateRows.concat(deductRows, acqRows).forEach(x => x.tr.classList.remove('is-on'));
      return;
    }

    const who = { presenter, minor, grandSon: from === 'grand' };
    // 그때 낸 세금은 묻지 않고, 앞서 받은 금액만으로 계산한 산출세액으로 본다(앱의 수증자 비교와 같은 방식)
    const before = usePrior ? G.giftTax({ ...who, giftAmount: usePrior }) : null;
    // 혼인·출산 공제의 한도는 엔진이 자른다
    const input = { ...who, giftAmount: p, marriageBirth: marriage ? Infinity : 0, alreadyGift: usePrior, alreadyPaid: before && !before.stop ? before.calc34 : 0 };
    const r = G.giftTax(input);
    const extra = r.calc34 - G.giftTax({ ...input, grandSon: false }).calc34;
    const acq = !estate ? null : house ? acqHouse(qty, jojung, stdUnder ? 1 : 0) : G.giftAcqEtc(p);
    const heavy = house && acq.chi !== acqHouse(1, false, 0).chi;
    const gift = Math.round(r.finalTax), acqTax = acq ? Math.round(acq.tax) : 0;

    $('r-fee').textContent = won(gift + acqTax);
    $('r-say').textContent = heavy ? '취득세 중과세율 ' + pct(acq.chi) + '가 적용됐습니다.'
      : r.taxableBase === 0 ? '공제 안에서 받아 증여세가 없습니다.'
      : r.stop ? '과세표준이 50만 원보다 적어 증여세가 없습니다.'
      : '기한 안에 신고할 때 내는 금액입니다.';
    $('r-deduct').textContent = won(p + usePrior - r.taxableBase);
    $('r-base').textContent = won(r.taxableBase);
    $('r-rate').textContent = r.stop ? '-' : pct(r.taxRate * 100);
    $('r-extra-row').hidden = r.stop || !extra;
    $('r-extra').textContent = '+' + won(extra);
    $('r-credit-row').hidden = r.stop || !r.priorCredit;
    $('r-credit').textContent = '-' + won(r.priorCredit);
    $('r-voluntary').textContent = r.stop ? '-' : '-' + won(r.voluntary);
    $('r-gift').textContent = won(gift);
    $('r-acq').textContent = acq ? won(acqTax) + ' (' + pct(acq.total) + ')' : '-';
    rateRows.forEach(x => x.tr.classList.toggle('is-on', !r.stop && x.rate === r.taxRate));
    deductRows.forEach(x => x.tr.classList.toggle('is-on', x.key === presenter + (minor ? ',minor' : '')));
    acqRows.forEach(x => x.tr.classList.toggle('is-on', estate && x.kind === (house ? (heavy ? 'heavy' : 'house') : 'etc')));

    // 취득세 계산기로 넘길 때는 중과 여부가 같게 나오는 조건으로 바꿔 넘긴다(그쪽은 관계와 공시가격을 묻지 않는다)
    const toAcq = { object, reason: 'gift', price };
    if (house) Object.assign(toAcq, { qty: heavy ? 2 : 1 }, heavy ? { jojung: 1 } : {}, over ? { area: 'over' } : {});
    link('acqtax', estate ? toAcq : null);

    const q = new URLSearchParams({ from, object, price });
    if (prior) q.set('prior', prior);
    if (minor) q.set('minor', 1);
    if (marriage) q.set('marriage', 1);
    if (house && over) q.set('area', 'over');
    if (jojung) q.set('jojung', 1);
    if (stdUnder) q.set('std', 'under');
    if (qty === 2) q.set('qty', 2);
    const cond = [minor && '받는 사람 미성년자', marriage && '혼인·출산 공제', house && '전용 85제곱미터 ' + (over ? '초과' : '이하'),
      house && (jojung ? '조정대상지역' : '조정대상지역 아님'), askStd && '공시가격 3억 원 ' + (stdUnder ? '미만' : '이상'),
      askQty && '주는 사람 ' + (qty === 2 ? '2주택 이상' : '1주택')].filter(Boolean).join(' / ');
    copyText = ['[증여세 계산]', '주는 사람 ' + FROM_NAME[from], OBJECT_NAME[object] + ' ' + manText(price), cond,
      usePrior && '10년 안에 받은 금액 ' + manText(prior), '과세표준 ' + won(r.taxableBase), '증여세 ' + won(gift),
      acq && '취득세 ' + $('r-acq').textContent, acq && '합계 ' + won(gift + acqTax)]
      .filter(Boolean).concat('', location.origin + location.pathname + '#' + q).join('\n');
  }

  const q = new URLSearchParams(location.hash.slice(1));
  if (Object.hasOwn(PRESENTER, q.get('from'))) form.from.value = q.get('from');
  if (Object.hasOwn(OBJECT_NAME, q.get('object'))) form.object.value = q.get('object');
  ['minor', 'marriage', 'jojung'].forEach(k => { if (q.get(k) === '1') form[k].value = '1'; });
  if (q.get('area') === 'over') form.area.value = 'over';
  if (q.get('std') === 'under') form.std.value = 'under';
  if (q.get('qty') === '2') form.qty.value = '2';
  ['price', 'prior'].forEach(k => { if (/^\d+$/.test(q.get(k))) form[k].value = q.get(k); });
  bind(form, [form.price, form.prior], render);
  copyButton($('r-copy'), () => copyText);
  render();
})();
