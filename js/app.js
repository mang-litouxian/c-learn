/* ============================================================
   C·Lab 应用逻辑
   路由 / 渲染 / 判题 / 进度持久化 / 语法高亮
   ============================================================ */

/* ---------- 工具 ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const escapeHtml = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const sum = (arr, f = x => x) => arr.reduce((a, b) => a + f(b), 0);

/* ---------- 本地存储 ---------- */
const STORE_KEY = 'clab.progress.v1';

const defaultStore = () => ({ lessons: {}, answers: {}, theme: 'dark' });

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? Object.assign(defaultStore(), JSON.parse(raw)) : defaultStore();
  } catch (e) {
    return defaultStore();
  }
}

function saveStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* 忽略隐私模式限制 */ }
}

let store = loadStore();

/* ---------- 语法高亮 ---------- */
const C_KEYWORDS = ['auto','break','case','char','const','continue','default','do','double','else','enum','extern',
  'float','for','goto','if','inline','int','long','register','restrict','return','short','signed','sizeof','static',
  'struct','switch','typedef','union','unsigned','void','volatile','while','_Bool','NULL','true','false'];

const C_TYPES = ['size_t','FILE','uint8_t','int8_t','uint16_t','int16_t','uint32_t','int32_t','int64_t','uint64_t','bool'];

function highlight(code) {
  const kw = new RegExp('\\b(' + C_KEYWORDS.join('|') + ')\\b', 'g');
  const ty = new RegExp('\\b(' + C_TYPES.join('|') + ')\\b', 'g');

  let out = escapeHtml(code);

  // 用占位符保护已处理片段，避免二次替换
  const slots = [];
  const stash = (html) => {
    slots.push(html);
    return `\u0000${slots.length - 1}\u0000`;
  };

  // 1. 注释
  out = out.replace(/\/\*[\s\S]*?\*\//g, m => stash(`<span class="tok-com">${m}</span>`));
  out = out.replace(/\/\/[^\n]*/g, m => stash(`<span class="tok-com">${m}</span>`));

  // 2. 字符串与字符
  out = out.replace(/"(?:\\.|[^"\\])*"/g, m => stash(`<span class="tok-str">${m}</span>`));
  out = out.replace(/'(?:\\.|[^'\\])*'/g, m => stash(`<span class="tok-str">${m}</span>`));

  // 3. 预处理指令
  out = out.replace(/^([ \t]*#[^\n]*)$/gm, m => stash(`<span class="tok-pre">${m}</span>`));

  // 4. 数字
  out = out.replace(/\b(0[xX][0-9a-fA-F]+|\d+\.\d*([eE][+-]?\d+)?|\d+[fFuUlL]*)\b/g,
    m => stash(`<span class="tok-num">${m}</span>`));

  // 5. 类型与关键字
  out = out.replace(ty, m => `<span class="tok-type">${m}</span>`);
  out = out.replace(kw, m => `<span class="tok-kw">${m}</span>`);

  // 6. 函数调用
  out = out.replace(/\b([A-Za-z_]\w*)(\s*\()/g, (m, name, paren) => {
    if (/^(if|for|while|switch|return|sizeof)$/.test(name)) return m;
    return `<span class="tok-fn">${name}</span>${paren}`;
  });

  // 还原占位符
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => slots[+i]);
}

/* ---------- 组件 ---------- */
function codeBlock(code, filename = 'main.c') {
  const id = 'cb' + Math.random().toString(36).slice(2, 8);
  return `
    <div class="code">
      <div class="code-bar">
        <span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
        <span class="filename">${escapeHtml(filename)}</span>
        <button type="button" data-copy="${id}">复制</button>
      </div>
      <pre><code id="${id}">${highlight(code)}</code></pre>
    </div>`;
}

function progressOf(chId) {
  const qs = QUESTIONS.filter(q => q.ch === chId);
  const answered = qs.filter(q => store.answers[q.id]);
  const right = qs.filter(q => store.answers[q.id] && store.answers[q.id].ok);
  return {
    total: qs.length,
    answered: answered.length,
    right: right.length,
    rate: answered.length ? Math.round(right.length / answered.length * 100) : 0
  };
}

function overall() {
  const answered = Object.values(store.answers);
  const right = answered.filter(a => a.ok).length;
  const learned = Object.keys(store.lessons).filter(k => store.lessons[k]).length;
  return {
    answered: answered.length,
    right,
    learned,
    rate: answered.length ? Math.round(right / answered.length * 100) : 0,
    totalQ: QUESTIONS.length,
    totalCh: LESSONS.length
  };
}

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 1800);
}

/* ---------- 页面：首页 ---------- */
function viewHome() {
  const st = overall();
  return `
  <section class="hero">
    <span class="hero-badge">🧩 交互式学习 · 边学边练</span>
    <h1>把 C 语言<span>拆成 9 块</span><br>一块一块吃透</h1>
    <p class="lead">从变量到文件操作，每个知识点都配讲解、可运行示例与精选题。答完立刻看到对错与解析，
      错题自动收进错题本——学习进度存在浏览器本地，刷新不丢。</p>
    <div class="hero-cta">
      <a class="btn btn-primary" href="#/course">开始学习 →</a>
      <a class="btn btn-ghost" href="#/practice">直接刷题</a>
    </div>
    <div class="stats">
      <div class="stat"><b>${st.totalCh}</b><span>知识模块</span></div>
      <div class="stat"><b>${st.totalQ}</b><span>精选题库</span></div>
      <div class="stat"><b>${st.learned}</b><span>已掌握模块</span></div>
      <div class="stat"><b>${st.answered ? st.rate + '%' : '—'}</b><span>我的正确率</span></div>
    </div>
  </section>

  <div class="section-head" style="margin-top:44px">
    <div><h2>为什么这样设计</h2><p>三个环节形成闭环，避免"看懂了但写不出"</p></div>
  </div>
  <div class="features">
    <div class="feature">
      <div class="ficon">📘</div>
      <h3>结构化讲解</h3>
      <p>每个模块按"是什么 → 怎么写 → 易错点"组织，代码示例可直接复制到编译器验证。</p>
    </div>
    <div class="feature">
      <div class="ficon">⚡</div>
      <h3>即时判题</h3>
      <p>选完立刻判对错并给出解析，不需要提交等待；答错自动进入错题本，可一键重做。</p>
    </div>
    <div class="feature">
      <div class="ficon">📈</div>
      <h3>进度可视化</h3>
      <p>章节掌握度、答题正确率、错题数量全部量化，数据存 localStorage，换设备前可手动迁移。</p>
    </div>
  </div>`;
}

/* ---------- 页面：课程列表 ---------- */
function viewCourse() {
  const cards = LESSONS.map(l => {
    const p = progressOf(l.id);
    const done = !!store.lessons[l.id];
    return `
      <article class="chapter-card ${done ? 'done' : ''}" data-goto="#/course/${l.id}">
        <div class="ch-top">
          <div class="ch-num">${l.num}</div>
          <div>
            <div class="ch-title">${l.title}</div>
            <div class="ch-sub">${l.sub}</div>
          </div>
        </div>
        <p class="ch-desc">${l.desc}</p>
        <div class="ch-foot">
          <span class="tag ${done ? 'ok' : ''}">${done ? '✓ 已掌握' : l.tags[0]}</span>
          <div class="bar ${done ? 'ok' : ''}"><i style="width:${p.answered ? p.rate : 0}%"></i></div>
          <span class="muted">${p.answered}/${p.total}</span>
        </div>
      </article>`;
  }).join('');

  return `
    <div class="section-head">
      <div><h2>课程模块</h2><p>共 ${LESSONS.length} 个模块 · ${QUESTIONS.length} 道题，点击卡片进入学习</p></div>
    </div>
    <div class="chapters">${cards}</div>`;
}

/* ---------- 页面：章节详情 ---------- */
function viewLesson(id) {
  const l = LESSONS.find(x => x.id === id);
  if (!l) return `<div class="empty"><span class="big">🔍</span>没有找到该章节</div>`;

  const p = progressOf(l.id);
  const done = !!store.lessons[l.id];

  const body = l.sections.map(s => {
    let html = `<h3>${s.h}</h3>`;
    if (s.p) html += s.p.map(t => `<p>${t}</p>`).join('');
    if (s.ul) html += `<ul>${s.ul.map(t => `<li>${t}</li>`).join('')}</ul>`;
    if (s.code) html += codeBlock(s.code.src, s.code.file);
    return html;
  }).join('');

  return `
  <div class="detail">
    <div class="detail-head">
      <div>
        <div class="crumb"><a href="#/course">课程</a> / 模块 ${l.num}</div>
        <h1>${l.title}</h1>
        <div class="muted">${l.sub} · 本章 ${p.total} 题，已答 ${p.answered} 题，正确率 ${p.answered ? p.rate + '%' : '—'}</div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <a class="btn btn-ghost btn-sm" href="#/practice/${l.id}">练本章题 →</a>
        <button class="btn btn-primary btn-sm" data-mark="${l.id}">${done ? '✓ 已标记掌握' : '标记为已掌握'}</button>
      </div>
    </div>

    <div class="prose">${body}
      <h3>易错点提醒</h3>
      <div class="callout">${l.pitfalls.map(x => '• ' + x).join('<br>')}</div>
      <h3>本章小结</h3>
      <p>${l.summary}</p>
    </div>
  </div>`;
}

/* ---------- 页面：练习 ---------- */
const quiz = { ch: 'all', list: [], idx: 0, sel: null, checked: false, onlyWrong: false };

function buildQuizList(ch, onlyWrong = false) {
  let list = QUESTIONS.filter(q => ch === 'all' || q.ch === ch);
  if (onlyWrong) list = list.filter(q => store.answers[q.id] && !store.answers[q.id].ok);
  return list;
}

function viewPractice(ch = 'all', onlyWrong = false) {
  quiz.ch = ch;
  quiz.onlyWrong = onlyWrong;
  quiz.list = buildQuizList(ch, onlyWrong);
  quiz.idx = 0;
  quiz.sel = null;
  quiz.checked = false;
  return renderPracticeShell();
}

function renderPracticeShell() {
  const st = overall();
  const wrongCount = Object.values(store.answers).filter(a => !a.ok).length;
  const chips = [`<button class="chip ${quiz.ch === 'all' ? 'active' : ''}" data-ch="all">全部</button>`]
    .concat(LESSONS.map(l => `<button class="chip ${quiz.ch === l.id ? 'active' : ''}" data-ch="${l.id}">${l.num} ${l.title}</button>`))
    .join('');

  return `
    <div class="section-head">
      <div><h2>在线练习</h2><p>选完答案点「提交」即可判题；答错自动进入错题本</p></div>
      <button class="btn btn-ghost btn-sm" data-wrong="1">错题重做（${wrongCount}）</button>
    </div>
    <div class="filters">${chips}</div>
    <div class="quiz-wrap">
      <div id="qbox">${renderQuestion()}</div>
      <aside class="side">
        <div class="panel">
          <h4>本次练习</h4>
          <div class="ring-wrap">
            <svg class="ring" viewBox="0 0 100 100">
              <defs><linearGradient id="gradRing" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#4f8cff"/><stop offset="100%" stop-color="#7c5cff"/>
              </linearGradient></defs>
              <circle class="bgc" cx="50" cy="50" r="42"></circle>
              <circle class="fgc" id="ringFg" cx="50" cy="50" r="42"
                stroke-dasharray="263.9" stroke-dashoffset="263.9"></circle>
            </svg>
            <div>
              <div class="ring-num" id="ringNum">0%</div>
              <div class="muted" id="ringSub">0 / ${quiz.list.length} 题</div>
            </div>
          </div>
        </div>
        <div class="panel">
          <h4>累计数据</h4>
          <div class="kv"><span>已答题数</span><b>${st.answered}</b></div>
          <div class="kv"><span>答对</span><b>${st.right}</b></div>
          <div class="kv"><span>正确率</span><b>${st.answered ? st.rate + '%' : '—'}</b></div>
          <div class="kv"><span>已掌握模块</span><b>${st.learned}/${st.totalCh}</b></div>
        </div>
        <div class="panel">
          <h4>快捷键</h4>
          <div class="kv"><span>选择选项</span><b>1 – 4</b></div>
          <div class="kv"><span>提交 / 下一题</span><b>Enter</b></div>
        </div>
      </aside>
    </div>`;
}

function currentQ() { return quiz.list[quiz.idx]; }

function renderQuestion() {
  const q = currentQ();
  if (!q) {
    return `<div class="qcard"><div class="empty"><span class="big">🎉</span>
      ${quiz.onlyWrong ? '错题本已清空，全部答对！' : '本轮练习已完成'}
      <div style="margin-top:16px"><button class="btn btn-primary btn-sm" data-restart="1">重新开始</button></div>
    </div></div>`;
  }
  const ch = LESSONS.find(l => l.id === q.ch);
  const rec = store.answers[q.id];
  const keys = ['A', 'B', 'C', 'D'];

  const opts = q.opts.map((o, i) => {
    let cls = 'opt';
    if (quiz.checked) {
      if (i === q.answer) cls += ' right';
      else if (i === quiz.sel) cls += ' wrong';
      cls += ' locked';
    } else if (i === quiz.sel) cls += ' sel';
    return `<div class="${cls}" data-opt="${i}"><span class="k">${keys[i]}</span><span>${o}</span></div>`;
  }).join('');

  const verdict = quiz.checked
    ? `<span class="verdict ${quiz.sel === q.answer ? 'ok' : 'no'}">${quiz.sel === q.answer ? '回答正确' : '回答错误'}</span>`
    : '';

  return `
    <div class="qcard">
      <div class="qmeta">
        <span class="tag">${ch ? ch.num + ' ' + ch.title : ''}</span>
        <span class="tag">${q.level}</span>
        <span class="qindex">第 ${quiz.idx + 1} / ${quiz.list.length} 题</span>
      </div>
      <p class="qstem">${q.stem}</p>
      <div class="opts">${opts}</div>
      <div class="qactions">
        <button class="btn btn-primary btn-sm" data-submit="1" ${quiz.sel === null || quiz.checked ? 'disabled' : ''}>提交答案</button>
        <button class="btn btn-ghost btn-sm" data-next="1" ${quiz.checked ? '' : 'disabled'}>
          ${quiz.idx + 1 >= quiz.list.length ? '完成本轮' : '下一题 →'}
        </button>
        ${rec ? `<span class="muted" style="align-self:center">上次作答：${rec.ok ? '正确' : '错误'}</span>` : ''}
      </div>
      <div class="explain ${quiz.checked ? 'show' : ''}">
        <h4>${verdict} 解析</h4>
        <p>${q.explain}</p>
      </div>
    </div>`;
}

/* 重新渲染题目区域与侧栏进度 */
function refreshQuestion() {
  $('#qbox').innerHTML = renderQuestion();
  const total = quiz.list.length;
  let answered = 0, right = 0;
  quiz.list.forEach(q => {
    const r = store.answers[q.id];
    if (r) { answered++; if (r.ok) right++; }
  });
  const pct = total ? Math.round(answered / total * 100) : 0;
  const ring = $('#ringFg');
  if (ring) {
    const C = 2 * Math.PI * 42;
    ring.setAttribute('stroke-dashoffset', String(C * (1 - pct / 100)));
    $('#ringNum').textContent = pct + '%';
    $('#ringSub').textContent = `${answered} / ${total} 题 · 正确 ${right}`;
  }
}

/* ---------- 页面：进度 ---------- */
function viewProgress() {
  const st = overall();
  const rows = LESSONS.map(l => {
    const p = progressOf(l.id);
    const done = !!store.lessons[l.id];
    return `<div class="row">
      <span>${l.num} ${l.title}</span>
      <div class="bar ${done ? 'ok' : ''}"><i style="width:${p.answered ? p.rate : 0}%"></i></div>
      <span>${p.answered ? p.rate + '%' : '—'}</span>
    </div>`;
  }).join('');

  const wrong = QUESTIONS.filter(q => store.answers[q.id] && !store.answers[q.id].ok);

  return `
    <div class="section-head">
      <div><h2>我的进度</h2><p>数据保存在浏览器 localStorage，清除浏览器数据会重置</p></div>
      <button class="btn btn-ghost btn-sm" data-reset="1">重置全部进度</button>
    </div>

    <div class="stats" style="margin-top:0">
      <div class="stat"><b>${st.learned}/${st.totalCh}</b><span>已掌握模块</span></div>
      <div class="stat"><b>${st.answered}/${st.totalQ}</b><span>已做题目</span></div>
      <div class="stat"><b>${st.answered ? st.rate + '%' : '—'}</b><span>总正确率</span></div>
      <div class="stat"><b>${wrong.length}</b><span>错题待复习</span></div>
    </div>

    <div class="progress-grid" style="margin-top:22px">
      <div class="report-card">
        <h3 style="margin:0 0 6px;font-size:18px">各模块正确率</h3>
        <div class="muted">按章节统计已答题目的正确比例</div>
        <div class="rows">${rows}</div>
      </div>
      <div class="report-card">
        <h3 style="margin:0 0 6px;font-size:18px">错题清单</h3>
        <div class="muted">${wrong.length ? '建议先看解析，再到练习里重做' : '暂无错题'}</div>
        <div class="rows">
          ${wrong.length ? wrong.map(q => {
            const ch = LESSONS.find(l => l.id === q.ch);
            return `<div class="row" style="grid-template-columns:1fr">
              <span style="color:var(--text-dim);font-size:13.5px">
                <span class="tag" style="margin-right:6px">${ch ? ch.num : ''}</span>${q.stem.replace(/<[^>]+>/g, '').slice(0, 46)}…
              </span></div>`;
          }).join('') : '<div class="empty" style="padding:18px 0">🎉 没有错题</div>'}
        </div>
        ${wrong.length ? '<div style="margin-top:14px"><a class="btn btn-primary btn-sm" href="#/practice/all?wrong=1">开始错题重做</a></div>' : ''}
      </div>
    </div>`;
}

/* ---------- 路由 ---------- */
function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  const query = {};
  if (queryPart) queryPart.split('&').forEach(kv => {
    const [k, v] = kv.split('=');
    query[k] = v === undefined ? '1' : decodeURIComponent(v);
  });
  return { parts, query };
}

function render() {
  const { parts, query } = parseHash();
  const page = parts[0] || 'home';
  const app = $('#app');

  if (page === 'course' && parts[1]) app.innerHTML = viewLesson(parts[1]);
  else if (page === 'course') app.innerHTML = viewCourse();
  else if (page === 'practice') app.innerHTML = viewPractice(parts[1] || 'all', query.wrong === '1');
  else if (page === 'progress') app.innerHTML = viewProgress();
  else app.innerHTML = viewHome();

  $$('#nav a').forEach(a => a.classList.toggle('active', a.dataset.route === page));
  $('#nav').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

/* ---------- 事件 ---------- */
document.addEventListener('click', (e) => {
  const t = e.target;

  // 卡片跳转
  const card = t.closest('[data-goto]');
  if (card) { location.hash = card.dataset.goto; return; }

  // 复制代码
  const copyBtn = t.closest('[data-copy]');
  if (copyBtn) {
    const codeEl = document.getElementById(copyBtn.dataset.copy);
    const text = codeEl ? codeEl.textContent : '';
    navigator.clipboard?.writeText(text).then(
      () => toast('已复制到剪贴板'),
      () => toast('复制失败，请手动选择')
    );
    return;
  }

  // 标记掌握
  const markBtn = t.closest('[data-mark]');
  if (markBtn) {
    const id = markBtn.dataset.mark;
    store.lessons[id] = !store.lessons[id];
    saveStore();
    toast(store.lessons[id] ? '已标记为掌握' : '已取消标记');
    render();
    return;
  }

  // 章节筛选
  const chip = t.closest('[data-ch]');
  if (chip) {
    const ch = chip.dataset.ch;
    location.hash = ch === 'all' ? '#/practice' : `#/practice/${ch}`;
    return;
  }

  // 错题重做
  if (t.closest('[data-wrong]')) {
    location.hash = '#/practice/all?wrong=1';
    return;
  }

  // 选项
  const opt = t.closest('[data-opt]');
  if (opt && !quiz.checked) {
    quiz.sel = Number(opt.dataset.opt);
    refreshQuestion();
    return;
  }

  // 提交
  if (t.closest('[data-submit]')) {
    const q = currentQ();
    if (!q || quiz.sel === null || quiz.checked) return;
    quiz.checked = true;
    const ok = quiz.sel === q.answer;
    store.answers[q.id] = { sel: quiz.sel, ok, ts: Date.now() };
    saveStore();
    refreshQuestion();
    toast(ok ? '回答正确 +1' : '答错了，看看解析');
    return;
  }

  // 下一题
  if (t.closest('[data-next]')) {
    quiz.idx++;
    quiz.sel = null;
    quiz.checked = false;
    refreshQuestion();
    return;
  }

  // 重新开始
  if (t.closest('[data-restart]')) {
    quiz.idx = 0;
    quiz.sel = null;
    quiz.checked = false;
    quiz.list = buildQuizList(quiz.ch, quiz.onlyWrong);
    refreshQuestion();
    return;
  }

  // 重置进度
  if (t.closest('[data-reset]')) {
    if (confirm('确定清除全部学习记录？此操作不可撤销。')) {
      store = defaultStore();
      saveStore();
      toast('已重置');
      render();
    }
    return;
  }

  // 主题
  if (t.closest('#themeBtn')) {
    const now = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', now);
    $('#themeBtn').textContent = now === 'dark' ? '🌙' : '☀️';
    store.theme = now;
    saveStore();
    return;
  }

  // 移动端菜单
  if (t.closest('#menuBtn')) {
    $('#nav').classList.toggle('open');
    return;
  }
});

// 键盘操作
document.addEventListener('keydown', (e) => {
  if (!document.getElementById('qbox')) return;
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

  if (e.key >= '1' && e.key <= '4' && !quiz.checked) {
    quiz.sel = Number(e.key) - 1;
    refreshQuestion();
  } else if (e.key === 'Enter') {
    if (!quiz.checked && quiz.sel !== null) document.querySelector('[data-submit]')?.click();
    else if (quiz.checked) document.querySelector('[data-next]')?.click();
  }
});

window.addEventListener('hashchange', render);

/* ---------- 启动 ---------- */
(function init() {
  document.documentElement.setAttribute('data-theme', store.theme || 'dark');
  $('#themeBtn').textContent = (store.theme || 'dark') === 'dark' ? '🌙' : '☀️';
  render();
})();
