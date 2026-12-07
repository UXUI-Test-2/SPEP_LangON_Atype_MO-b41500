(() => {
  'use strict';
  const W = 360, H = 780;
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) Object.assign(e.style, css); return e; };
  const px = (x, y, w, h) => ({ left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });

  // ── 화면 정의 ───────────────────────────────────────────
  const CTA = [20, 670, 320, 56];
  const intro = (n, next, after) => ({
    name: `소개 ${n}/7`, group: '온보딩 소개', kind: 'video', src: `media/intro${n}.mp4`,
    auto: next ? { to: next, after } : null, hot: [{ r: CTA, go: 'q1', label: '시작하기' }],
  });

  const SCREENS = {
    splash: { name: '스플래시', group: '온보딩 소개', kind: 'video', src: 'media/splash.mp4', auto: { to: 'intro1', after: 3.5 } },
    intro1: intro(1, 'intro2', 5.7),
    intro2: intro(2, 'intro3', 5.2),
    intro3: intro(3, 'intro4', 7.6),
    intro4: intro(4, 'intro5', 7.2),
    intro5: intro(5, 'intro6', 10.0),
    intro6: intro(6, 'intro7', 3.2),
    intro7: intro(7, null),
    q1: { name: 'Q1 · 목적', group: '온보딩 설문', kind: 'q1' },
    q2: { name: 'Q2 · 상황 (최대 2개)', group: '온보딩 설문', kind: 'q2' },
    q3: { name: 'Q3 · 대화 (최대 3개)', group: '온보딩 설문', kind: 'q3' },
    q4: { name: 'Q4 · 톤', group: '온보딩 설문', kind: 'q4' },
    loading: { name: '코스 추천 생성 로딩', group: '코스 추천 · 가입', kind: 'video', src: 'media/loading.mp4', auto: { to: 'b08', after: 5.7 } },
    b08: { name: '추천 코스', group: '코스 추천 · 가입', kind: 'img', src: 'img/b08.png', hot: [{ r: [24, 692, 312, 56], go: 'b09', label: '이 코스로 시작하기' }] },
    b09: { name: '회원가입 수단 선택', group: '코스 추천 · 가입', kind: 'img', src: 'img/b09.png', hot: [
      { r: [14, 48, 24, 24], go: 'b08', label: '뒤로' }, { r: [24, 344, 312, 52], go: 'b10', label: '구글로 시작하기' },
      { r: [24, 406, 312, 52], go: 'b10', label: 'Apple로 시작하기' }, { r: [0, 508, 360, 28], go: 'b10', label: '이메일로 시작하기' }] },
    b10: { name: '약관 동의', group: '코스 추천 · 가입', kind: 'b10' },
    f11: { name: '5-1 샘플 체험 안내', group: '샘플 체험', kind: 'img', src: 'img/f11.png', hot: [{ r: [24, 682, 312, 56], go: 'f12', label: '시작하기' }] },
    f12: { name: '5-2 가이드챗', group: '샘플 체험', kind: 'img', src: 'img/f12.png', hot: [{ r: [16, 64, 36, 36], go: 'f11', label: '뒤로' }, { r: [16, 700, 328, 56], go: 'f13', label: '다음' }] },
    f13: { name: '5-3 플래시카드', group: '샘플 체험', kind: 'img', src: 'img/f13.png', hot: [{ r: [16, 64, 36, 36], go: 'f12', label: '뒤로' }, { r: [16, 700, 328, 56], go: 'f14', label: '다음' }] },
    f14: { name: '5-4 센텐스빌딩', group: '샘플 체험', kind: 'img', src: 'img/f14.png', hot: [{ r: [16, 64, 36, 36], go: 'f13', label: '뒤로' }, { r: [16, 700, 328, 56], go: 'f15', label: '다음' }] },
    f15: { name: '5-5 리프레이징', group: '샘플 체험', kind: 'img', src: 'img/f15.png', hot: [{ r: [16, 64, 36, 36], go: 'f14', label: '뒤로' }, { r: [16, 700, 328, 56], go: 'f16', label: '다음' }] },
    f16: { name: '5-6 학습 요약', group: '샘플 체험', kind: 'img', src: 'img/f16.png', hot: [{ r: [16, 64, 36, 36], go: 'f15', label: '뒤로' }, { r: [16, 700, 328, 56], go: 'done', label: '완료하기' }] },
    done: { name: '샘플 체험 요약 완료', group: '샘플 체험', kind: 'video', src: 'media/done.mp4', hot: [
      { r: [16, 648, 328, 56], go: 'f18', label: '다음 레슨 시작하기' }, { r: [16, 716, 328, 48], go: 'f20', label: '오늘은 여기까지' }] },
    f18: { name: '6-2 요금제 선택', group: '구독 · 앱 진입', kind: 'img', src: 'img/f18.png', hot: [{ r: [308, 54, 36, 36], go: 'f20', label: '닫기' }, { r: [16, 628, 328, 56], go: 'f19', label: '구독하기' }] },
    f19: { name: '6-3 결제 완료', group: '구독 · 앱 진입', kind: 'img', src: 'img/f19.png', hot: [{ r: [16, 670, 328, 56], go: 'f20', label: '이어서 학습하기' }] },
    f20: { name: '앱 진입 · LEARN 메인', group: '구독 · 앱 진입', kind: 'img', src: 'img/f20.png', hot: [] },
  };
  const ORDER = Object.keys(SCREENS);

  // ── 공통 ────────────────────────────────────────────────
  const screensEl = $('#screens'), phone = $('#phone');
  let current = null, curEl = null, timer = null, token = 0;
  const cache = {};            // id -> element (video 재사용)

  function fit() {
    const wide = innerWidth > 900;
    const s = wide ? Math.min((innerHeight - 70) / (H + 16), 1.25) : Math.min(innerWidth / W, innerHeight / H);
    document.documentElement.style.setProperty('--s', s.toFixed(4));
    if (!wide) phone.style.marginBottom = '0';
    else phone.style.marginBottom = '';
  }
  addEventListener('resize', fit); fit();

  function hot(parent, r, go, label, fn) {
    const b = el('button', 'hot', px(...r)); b.type = 'button'; b.setAttribute('aria-label', label || '');
    b.addEventListener('click', (e) => { e.stopPropagation(); fn ? fn(b) : go && navigate(go); });
    parent.appendChild(b); return b;
  }
  function img(parent, src, cls, css) { const i = el('img', cls, css); i.src = src; i.alt = ''; i.draggable = false; parent.appendChild(i); return i; }

  // ── 화면 빌더 ───────────────────────────────────────────
  function build(id) {
    const d = SCREENS[id]; const root = el('section', 'screen'); root.dataset.id = id;
    if (d.kind === 'video') {
      const v = el('video'); v.src = d.src; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', ''); v.disablePictureInPicture = true;
      root.appendChild(v); root._video = v;
    } else if (d.kind === 'img') { img(root, d.src, 'bg'); }
    (d.hot || []).forEach((h) => hot(root, h.r, h.go, h.label));
    if (d.kind === 'q1') buildQ1(root);
    if (d.kind === 'q2') buildQ2(root);
    if (d.kind === 'q3') buildQ3(root);
    if (d.kind === 'q4') buildQ4(root);
    if (d.kind === 'b10') buildB10(root);
    return root;
  }

  const back = (root, to) => hot(root, [14, 48, 24, 24], to, '뒤로');
  const nextBtn = (root, rect, to, label) => hot(root, rect, to, label);

  function buildQ1(root) {
    const bg = img(root, 'img/q1.png', 'bg'); const on = img(root, 'img/btn_next_on.png', 'ov', { ...px(16, 684, 328, 72), display: 'none' });
    for (let k = 0; k < 5; k++) hot(root, [24, 252 + 70 * k, 312, 60], null, '선택지 ' + (k + 1), () => { bg.src = `img/q1_${k}.png`; on.style.display = 'block'; });
    back(root, 'intro1'); nextBtn(root, [24, 692, 312, 56], 'q2', '다음');
    root._reset = () => { bg.src = 'img/q1.png'; on.style.display = 'none'; };
  }
  function buildQ2(root) {
    img(root, 'img/q2.png', 'bg'); const sel = new Set();
    const rows = [0, 1, 2, 3, 4].map((k) => img(root, `img/q2_row${k}.png`, 'ov', { ...px(16, 240 + 76 * k, 328, 82), display: 'none' }));
    const badge = el('div', 'badge'); badge.textContent = '0 / 2'; root.appendChild(badge);
    const on = img(root, 'img/btn_next_on.png', 'ov', { ...px(16, 684, 328, 72), display: 'none' });
    const paint = () => { rows.forEach((r, k) => { r.style.display = sel.has(k) ? 'block' : 'none'; }); badge.textContent = sel.size + ' / 2'; on.style.display = sel.size ? 'block' : 'none'; };
    for (let k = 0; k < 5; k++) hot(root, [24, 248 + 76 * k, 312, 66], null, '선택지 ' + (k + 1), () => { if (sel.has(k)) sel.delete(k); else if (sel.size < 2) sel.add(k); paint(); });
    back(root, 'q1'); nextBtn(root, [24, 692, 312, 56], 'q3', '다음');
    root._reset = () => { sel.clear(); paint(); };
  }
  function buildQ3(root) {
    img(root, 'img/q3_blank.png', 'bg');
    const labels = ['미팅 진행하기', '일정 조율하기', '이슈 공유하기', '의견 조율하기', '프로젝트 진행 상황 보고하기', '확인/승인 요청하기'];
    const wrap = el('div', 'chips'); root.appendChild(wrap); const sel = new Set(); const chips = [];
    const badge = el('div', 'badge'); badge.textContent = '0 / 3'; root.appendChild(badge);
    const nx = el('button', 'next3'); nx.type = 'button'; nx.textContent = '다음'; nx.addEventListener('click', () => navigate('q4')); root.appendChild(nx);
    const paint = () => { chips.forEach((c, k) => c.classList.toggle('on', sel.has(k))); badge.textContent = sel.size + ' / 3'; nx.classList.toggle('on', sel.size > 0); };
    labels.forEach((t, k) => {
      const c = el('button', 'chip'); c.type = 'button'; c.innerHTML = `<span>${t}</span><span class="ck"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3.2 7.4l2.6 2.6 5-5.4" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
      c.addEventListener('click', () => { if (sel.has(k)) sel.delete(k); else if (sel.size < 3) sel.add(k); paint(); });
      wrap.appendChild(c); chips.push(c);
    });
    back(root, 'q2');
    root._reset = () => { sel.clear(); paint(); };
  }
  function buildQ4(root) {
    const bg = img(root, 'img/q4.png', 'bg'); const on = img(root, 'img/btn_tone_on.png', 'ov', { ...px(16, 684, 328, 72), display: 'none' });
    for (let k = 0; k < 3; k++) hot(root, [24 + 106 * k, 252, 100, 160], null, '톤 ' + (k + 1), () => { bg.src = `img/q4_${k}.png`; on.style.display = 'block'; });
    back(root, 'q3'); nextBtn(root, [24, 692, 312, 56], 'loading', '맞춤 코스 추천받기');
    root._reset = () => { bg.src = 'img/q4.png'; on.style.display = 'none'; };
  }
  function buildB10(root) {
    img(root, 'img/b10.png', 'bg'); const items = [false, false, false, false, false];
    const rows = [0, 1, 2, 3, 4].map((i) => img(root, `img/b10_row${i}.png`, 'ov', { ...px(16, 437 + 42 * i, 328, 46), display: 'none' }));
    const all = img(root, 'img/b10_allrow.png', 'ov', { ...px(16, 366, 328, 72), display: 'none' });
    const btn = img(root, 'img/b10_btn.png', 'ov', { ...px(16, 674, 328, 72), display: 'none' });
    const req = () => items[0] && items[1] && items[2];
    const paint = () => { rows.forEach((r, i) => { r.style.display = items[i] ? 'block' : 'none'; }); all.style.display = items.every(Boolean) ? 'block' : 'none'; btn.style.display = req() ? 'block' : 'none'; };
    hot(root, [24, 374, 312, 56], null, '전체 동의하기', () => { const v = !items.every(Boolean); items.fill(v); paint(); });
    for (let i = 0; i < 5; i++) hot(root, [24, 441 + 42 * i, 278, 38], null, '약관 ' + (i + 1), () => { items[i] = !items[i]; paint(); });
    hot(root, [24, 682, 312, 56], null, '동의하고 계속하기', (b) => { if (req()) navigate('f11'); else { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } });
    root._reset = () => { items.fill(false); paint(); };
  }

  // ── 이동 ────────────────────────────────────────────────
  function get(id) { if (!cache[id]) { cache[id] = build(id); screensEl.appendChild(cache[id]); } return cache[id]; }

  function preloadNext(id) {
    const i = ORDER.indexOf(id); [ORDER[i + 1]].forEach((n) => { if (n && SCREENS[n].kind === 'video') get(n); });
  }

  function navigate(id, opts = {}) {
    if (!SCREENS[id]) id = 'splash';
    const my = ++token; clearTimeout(timer);
    const next = get(id); const prev = curEl;
    if (next._reset) next._reset();
    if (next._video) { try { next._video.currentTime = 0; } catch (e) {} const p = next._video.play(); if (p && p.catch) p.catch(() => {}); }
    requestAnimationFrame(() => { next.classList.add('in'); });
    if (prev && prev !== next) { prev.classList.remove('in'); setTimeout(() => { if (token === my && prev._video) prev._video.pause(); }, 450); }
    current = id; curEl = next;
    const d = SCREENS[id];
    if (d.auto) timer = setTimeout(() => { if (token === my) navigate(d.auto.to); }, d.auto.after * 1000);
    preloadNext(id);
    document.querySelectorAll('#menuList button').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
    if (!opts.silent) history.replaceState(null, '', '#' + id);
  }

  // ── 메뉴 ────────────────────────────────────────────────
  (function menu() {
    const ol = $('#menuList'); let g = '';
    ORDER.forEach((id) => {
      const d = SCREENS[id];
      if (d.group !== g) { g = d.group; const li = el('li', 'group'); li.textContent = g; ol.appendChild(li); }
      const li = el('li'); const b = el('button'); b.type = 'button'; b.dataset.id = id; b.textContent = d.name; b.addEventListener('click', () => navigate(id)); li.appendChild(b); ol.appendChild(li);
    });
  })();
  $('#restart').addEventListener('click', () => navigate('splash'));
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (SCREENS[id] && id !== current) navigate(id, { silent: true }); });

  const start = location.hash.slice(1);
  navigate(SCREENS[start] ? start : 'splash');
})();
