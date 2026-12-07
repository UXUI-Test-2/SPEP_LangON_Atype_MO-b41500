/* LangON 앱 프로토타입(A안) — 화면 전환과 상호작용
 * 화면 조각(.scr)이 붙인 data-* 훅만 사용한다.
 *   data-go="키"        다음 화면으로 이동   data-back[="키"]  뒤로(키가 있으면 그 화면, 없으면 이전 화면)
 *   data-opt            선택지(그룹 data-group, 순번 data-i, 최대 개수 data-max)
 *   data-term / data-all  약관 체크 / 전체 동의
 *   data-show / data-show-any / data-show-all / data-show-need  선택 상태에 따라 켜지는 이미지
 *   data-auto="키" data-after="초"  영상이 끝난 뒤 자동으로 넘어가는 화면
 */
(() => {
  'use strict';

  const FLOW = [
    ['splash', 'B-01', '스플래시'],
    ['gate1', 'B-02-1', '게이트 · 소개 1/7'],
    ['gate2', 'B-02-2', '게이트 · 소개 2/7'],
    ['gate3', 'B-02-3', '게이트 · 소개 3/7'],
    ['gate4', 'B-02-4', '게이트 · 소개 4/7'],
    ['gate5', 'B-02-5', '게이트 · 소개 5/7'],
    ['gate6', 'B-02-6', '게이트 · 소개 6/7'],
    ['gate7', 'B-02-7', '게이트 · 소개 7/7'],
    ['q1', 'B-03', '온보딩 Q1 · 목적'],
    ['q2', 'B-04', '온보딩 Q2 · 상황'],
    ['q3', 'B-05', '온보딩 Q3 · 대화'],
    ['q4', 'B-06', '온보딩 Q4 · 톤'],
    ['loading', 'B-07', '코스 생성 로딩'],
    ['course', 'B-08', '추천 코스'],
    ['signup', 'B-09', '회원가입 수단'],
    ['terms', 'B-10', '약관 동의'],
    ['lesson', '11', '샘플 체험 안내'],
    ['chat', '12', '샘플 가이드챗'],
    ['flash', '13', '샘플 플래시카드'],
    ['sentence', '14', '샘플 센텐스빌딩'],
    ['reframe', '15', '샘플 리프레이징'],
    ['summary', '16', '샘플 학습 요약'],
    ['done', '17', '샘플 체험 요약 완료'],
    ['plan', '18', '요금제 선택'],
    ['paid', '19', '결제 완료 안내'],
    ['home', '20', '앱 진입 · LEARN 메인'],
  ];
  const NO_STACK = ['splash', 'loading', 'done']; // 뒤로 갈 때 거치지 않는 영상 화면
  const FADE = 0.45;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const scr = (key) => $(`.scr[data-screen="${key}"]`);
  const device = $('#device');

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.globalTimeline.timeScale(6);

  const state = { cur: null, stack: [], busy: false, timer: null, tl: null };

  /* ---------- 영상 ---------- */
  const videos = (el) => $$('video', el);
  function playVideos(el) {
    videos(el).forEach((v) => {
      v.preload = 'auto';
      try { v.currentTime = 0; } catch (e) { /* 아직 메타데이터 전 */ }
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    });
  }
  function pauseVideos(except) {
    $$('.scr video').forEach((v) => { if (!except || !except.contains(v)) v.pause(); });
  }
  function warmNext(key) {
    const i = FLOW.findIndex(([k]) => k === key);
    const nxt = FLOW[i + 1] && scr(FLOW[i + 1][0]);
    if (nxt) videos(nxt).forEach((v) => { v.preload = 'auto'; });
  }

  /* ---------- 선택 상태 ---------- */
  const group = (g, root = document) => $$(`[data-group="${g}"]:is([data-opt],[data-term])`, root);
  const onSet = (g, root) => new Set(group(g, root).filter((b) => b.classList.contains('on')).map((b) => b.dataset.i));
  function needMet(spec, root) {
    const [g, list] = spec.split(':');
    const on = onSet(g, root);
    return list.split(',').every((i) => on.has(i));
  }
  function sync(el) {
    const groups = new Set($$('[data-group]', el).map((b) => b.dataset.group));
    groups.forEach((g) => {
      const on = onSet(g, el); const all = group(g, el);
      $$(`[data-show^="${g}:"]`, el).forEach((s) => s.classList.toggle('is-on', on.has(s.dataset.show.split(':')[1])));
      $$(`[data-show-any="${g}"]`, el).forEach((s) => s.classList.toggle('is-on', on.size > 0));
      $$(`[data-show-all="${g}"]`, el).forEach((s) => s.classList.toggle('is-on', on.size === all.length));
      $$(`[data-count="${g}"]`, el).forEach((c) => { c.textContent = `${on.size} / ${c.dataset.max}`; });
      $$(`[data-ready="${g}"]`, el).forEach((c) => c.classList.toggle('is-ready', on.size > 0));
      $$('[data-all]', el).filter((a) => a.dataset.group === g).forEach((a) => a.classList.toggle('on', on.size === all.length));
    });
    $$('[data-show-need]', el).forEach((s) => s.classList.toggle('is-on', needMet(s.dataset.showNeed, el)));
  }
  function pickOption(opt) {
    const el = opt.closest('.scr'); const max = +opt.dataset.max || 1;
    const peers = group(opt.dataset.group, el);
    if (max === 1) peers.forEach((p) => p.classList.toggle('on', p === opt));
    else if (opt.classList.contains('on')) opt.classList.remove('on');
    else if (peers.filter((p) => p.classList.contains('on')).length < max) opt.classList.add('on');
    sync(el);
  }
  function toggleTerm(t) {
    const el = t.closest('.scr'); const g = t.dataset.group; const peers = group(g, el);
    if (t.hasAttribute('data-all')) {
      const next = !peers.every((p) => p.classList.contains('on'));
      peers.forEach((p) => p.classList.toggle('on', next));
    } else t.classList.toggle('on');
    sync(el);
  }
  function resetScreen(el) {
    $$('.on', el).forEach((o) => o.classList.remove('on'));
    sync(el);
  }

  /* ---------- 전환 ---------- */
  function activate(el) { el.classList.add('is-active'); el.classList.remove('is-leaving'); }
  function deactivate(el) {
    el.classList.remove('is-active', 'is-leaving');
    gsap.set(el, { clearProps: 'opacity,visibility,zIndex' });
  }
  function hideAllBut(keep) { $$('.scr').forEach((s) => { if (!keep.includes(s)) deactivate(s); }); }

  function go(to, { back = false, jump = false } = {}) {
    if (state.busy || to === state.cur || !scr(to)) return;
    const from = state.cur; const out = from && scr(from); const inc = scr(to);
    clearTimeout(state.timer);
    if (state.tl && state.tl.isActive()) { state.tl.kill(); hideAllBut([inc]); }
    state.busy = true;
    if (!back) resetScreen(inc);
    activate(inc);
    playVideos(inc);

    const done = () => {
      hideAllBut([inc]);
      gsap.set(inc, { clearProps: 'opacity,visibility,zIndex' });
      pauseVideos(inc);
      state.busy = false;
    };
    if (!out || jump) { hideAllBut([inc]); done(); } else {
      out.classList.add('is-leaving');
      gsap.set(inc, { zIndex: 25 });
      state.tl = gsap.timeline({ onComplete: done })
        .fromTo(inc, { autoAlpha: 0 }, { autoAlpha: 1, duration: FADE, ease: 'power1.inOut' }, 0);
    }
    if (!back && !jump && from && !NO_STACK.includes(from)) state.stack.push(from);
    state.cur = to;
    markFlow(to);
    history.replaceState(null, '', '#' + to);
    const auto = inc.dataset.auto;
    if (auto) state.timer = setTimeout(() => go(auto), (parseFloat(inc.dataset.after) || 0) * 1000);
    warmNext(to);
  }

  function goBack() {
    if (state.busy) return;
    const prev = state.stack.pop();
    if (prev) go(prev, { back: true });
  }
  function jumpTo(key) {
    const idx = FLOW.findIndex(([k]) => k === key);
    if (idx < 0) return;
    state.stack = FLOW.slice(0, idx).map(([k]) => k).filter((k) => !NO_STACK.includes(k));
    if (key === state.cur && key !== 'splash') return;
    if (key === 'splash') state.cur = null; // 스플래시는 다시 눌러도 처음부터 재생
    state.busy = false;
    go(key, { jump: true });
  }

  /* ---------- 입력 ---------- */
  device.addEventListener('click', (e) => {
    const el = e.target.closest('.scr');
    if (!el) return;
    const t = (s) => e.target.closest(s);
    const opt = t('[data-opt]');
    if (opt) return pickOption(opt);
    const term = t('[data-term], [data-all]');
    if (term) return toggleTerm(term);
    if (state.busy) return;
    const bk = t('[data-back]');
    if (bk) return bk.dataset.back ? go(bk.dataset.back, { back: true }) : goBack();
    const nav = t('[data-go]');
    if (nav) {
      const need = nav.dataset.need;
      if (need && !needMet(need, el)) {
        nav.classList.remove('shake'); void nav.offsetWidth; nav.classList.add('shake');
        return;
      }
      return go(nav.dataset.go);
    }
    if (el.dataset.screen === 'splash') go('gate1');
  });

  device.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-go], [data-back]');
    if (b) gsap.to(b, { scale: 0.97, duration: 0.12, ease: 'power2.out' });
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => device.addEventListener(n, (e) => {
    const b = e.target.closest('[data-go], [data-back]');
    if (b) gsap.to(b, { scale: 1, duration: 0.3, ease: 'back.out(3)' });
  }, true));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'Escape') goBack();
  });

  /* ---------- 흐름 패널 ---------- */
  const list = $('#flowList');
  FLOW.forEach(([key, no, label]) => {
    const li = document.createElement('li');
    li.className = 'flow__item';
    li.dataset.key = key;
    const btn = document.createElement('button');
    btn.type = 'button';
    const n = document.createElement('span');
    n.className = 'no';
    n.textContent = no;
    const l = document.createElement('span');
    l.textContent = label;
    btn.append(n, l);
    btn.addEventListener('click', () => jumpTo(key));
    li.append(btn);
    list.append(li);
  });
  function markFlow(key) {
    $$('.flow__item').forEach((li) => {
      const on = li.dataset.key === key;
      li.classList.toggle('is-current', on);
      if (on) li.scrollIntoView({ block: 'nearest' });
    });
  }

  $('#restart').addEventListener('click', () => {
    $$('.scr').forEach(resetScreen);
    state.stack = [];
    state.busy = false;
    if (state.cur === 'splash') state.cur = null;
    jumpTo('splash');
  });
  $('#back').addEventListener('click', goBack);
  addEventListener('hashchange', () => {
    const key = location.hash.slice(1);
    if (scr(key) && key !== state.cur) jumpTo(key);
  });

  /* ---------- 크기 맞춤 ---------- */
  const phone = $('#phone');
  function fit() {
    const s = Math.min(1, (innerHeight - 48) / 804, (innerWidth - 32) / 384);
    phone.style.zoom = s;
  }
  addEventListener('resize', fit);
  fit();

  /* ---------- 시작 ---------- */
  $$('.scr').forEach(sync);
  const start = location.hash.slice(1);
  state.cur = null;
  jumpTo(scr(start) ? start : 'splash');
})();
