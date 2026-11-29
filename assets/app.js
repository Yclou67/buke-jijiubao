/* 补课急救包 · 交互逻辑 */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var LS = { key: 'ck_key', weak: 'ck_weak', history: 'ck_history' };

  function loadJSON(k, d) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
  }
  function saveJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  var S = {
    key: localStorage.getItem(LS.key) || '',
    weak: loadJSON(LS.weak, {}),
    history: loadJSON(LS.history, []),
    sampleId: null,
    material: '',
    lesson: null,
    points: [],
    quiz: [],
    answers: [],
    summary: ''
  };

  /* ---------- 提示 ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  function scrollTo(sel) {
    var el = $(sel);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- 模式 ---------- */
  function updateMode() {
    var on = !!S.key;
    var b = $('#modeBadge');
    b.textContent = on ? 'AI 模式' : '演示模式';
    b.className = 'badge' + (on ? ' on' : '');
    $('#modeHint').textContent = on
      ? '已接入 DeepSeek：贴任何材料都能处理，消耗你自己的 API 额度。'
      : '演示模式：内置样例不需要联网也能跑；想处理自己的材料，点右上角 ⚙ 填一个 DeepSeek API Key。';
  }

  /* ---------- 薄弱点 ---------- */
  function bumpWeak(point, ok) {
    if (!point) return;
    var w = S.weak[point] || { wrong: 0, right: 0 };
    if (ok) w.right = (w.right || 0) + 1;
    else w.wrong = (w.wrong || 0) + 1;
    S.weak[point] = w;
    saveJSON(LS.weak, S.weak);
    renderWeak();
  }

  function renderWeak() {
    var entries = Object.keys(S.weak).map(function (k) {
      var v = S.weak[k] || {};
      return { name: k, wrong: v.wrong || 0, right: v.right || 0 };
    }).filter(function (x) { return x.wrong > 0 || x.right > 0; });

    entries.sort(function (a, b) {
      return (b.wrong - b.right) - (a.wrong - a.right) || b.wrong - a.wrong;
    });

    $('#weakEmpty').classList.toggle('hidden', entries.length > 0);
    $('#weakList').innerHTML = entries.map(function (x) {
      var total = x.wrong + x.right;
      var pct = Math.round((x.wrong / total) * 100);
      return '<div class="weak-item">' +
        '<span class="nm">' + esc(x.name) + '</span>' +
        '<span class="num">错 ' + x.wrong + ' · 对 ' + x.right + '</span>' +
        '<span class="bar"><i style="width:' + Math.max(6, pct) + '%"></i></span>' +
        '</div>';
    }).join('');

    var txt = '';
    if (S.history.length) {
      txt = '最近成绩：' + S.history.slice(0, 3).map(function (h) { return h.score + ' 分'; }).join(' · ');
    }
    $('#historyText').textContent = txt;
  }

  /* ---------- 渲染 ---------- */
  function renderLesson(lesson) {
    $('#conclusion').textContent = lesson.conclusion || '';
    $('#lines').innerHTML = (lesson.lines || []).map(function (l, i) {
      return '<li><span class="idx">' + (i + 1) + '</span><p>' + esc(l) + '</p></li>';
    }).join('');
    $('#analogy').textContent = lesson.analogy || '';
    $('#points').innerHTML = S.points.map(function (p) {
      return '<span class="chip" title="' + esc(p.oneLine || '') + '">' + esc(p.name) + '</span>';
    }).join('');
  }

  function renderQuiz(questions) {
    S.quiz = questions;
    S.answers = questions.map(function () { return -1; });
    $('#quizList').innerHTML = questions.map(function (q, i) {
      var opts = q.options.map(function (o, j) {
        return '<button type="button" class="opt" data-q="' + i + '" data-o="' + j + '">' +
          '<span class="k">' + 'ABCD'.charAt(j) + '</span><span>' + esc(o) + '</span></button>';
      }).join('');
      return '<div class="q" data-q="' + i + '">' +
        '<div class="q-head"><span class="q-no">Q' + (i + 1) + '</span>' +
        (q.point ? '<span class="q-point">' + esc(q.point) + '</span>' : '') + '</div>' +
        '<p class="q-stem">' + esc(q.stem) + '</p>' +
        '<div class="opts">' + opts + '</div></div>';
    }).join('');
  }

  /* ---------- 出题 ---------- */
  function normalizeQ(q) {
    if (!q || !q.stem) return null;
    var opts = (q.options || []).map(function (o) { return String(o); });
    var ans = q.answer;
    if (typeof ans === 'string') {
      var idx = 'ABCD'.indexOf(ans.trim().charAt(0).toUpperCase());
      ans = idx >= 0 ? idx : parseInt(ans, 10);
    }
    ans = Number(ans);
    if (opts.length < 2 || !(ans >= 0 && ans < opts.length)) return null;
    return {
      stem: String(q.stem),
      options: opts,
      answer: ans,
      point: String(q.point || ''),
      explain: String(q.explain || '')
    };
  }

  function pickQuestions(bank, n) {
    var scored = bank.map(function (q) {
      var w = S.weak[q.point] || { wrong: 0, right: 0 };
      var s = (w.wrong || 0) * 2 - (w.right || 0) * 0.6 + Math.random() * 0.8;
      return { q: q, s: s };
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    var take = scored.slice(0, Math.min(n, bank.length)).map(function (x) { return x.q; });
    for (var i = take.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = take[i]; take[i] = take[j]; take[j] = tmp;
    }
    return take;
  }

  /* ---------- AI 调用 ---------- */
  function parseJSON(text) {
    var t = String(text || '').trim()
      .replace(/^```(?:json)?/i, '')
      .replace(/```$/, '')
      .trim();
    var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a >= 0 && b > a) t = t.slice(a, b + 1);
    return JSON.parse(t);
  }

  function chat(body) {
    return fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + S.key
      },
      body: JSON.stringify(body)
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          throw new Error('接口返回 ' + r.status + '：' + String(t).slice(0, 120));
        });
      }
      return r.json();
    }).then(function (d) {
      return d.choices[0].message.content;
    });
  }

  function weakNames(n) {
    return Object.keys(S.weak).filter(function (k) {
      return (S.weak[k].wrong || 0) > 0;
    }).sort(function (a, b) {
      return (S.weak[b].wrong - S.weak[b].right) - (S.weak[a].wrong - S.weak[a].right);
    }).slice(0, n);
  }

  function aiLesson(text) {
    var sys = '你是「补课急救包」的讲解引擎，服务对象是大学一年级、基础薄弱、刚逃完课的学生。' +
      '你的任务：把一堆教材或课件文字，压缩成「人话」。只输出 JSON，不要任何多余文字。\n' +
      'JSON 结构：{"conclusion":"一句话说清这段材料的核心（40字内）",' +
      '"lines":["第1句","第2句","第3句"],' +
      '"analogy":"一个生活里的比喻，两句话以内",' +
      '"points":[{"name":"知识点名（10字内）","oneLine":"一句话说明它考什么"}]}\n' +
      '三条 lines 的分工：第1条讲「它到底在说什么」，第2条讲「公式或定义怎么用」，第3条讲「考试会怎么坑你」。每条不超过 80 字，口语一点，别端着。';
    var user = '学生历史薄弱点：' + (weakNames(6).join('、') || '暂无') +
      '\n需要讲解的材料：\n"""\n' + text + '\n"""\n请严格按结构输出 JSON。';
    return chat({
      model: 'deepseek-chat',
      messages: [{ role: 'system', content: sys }, { role: 'user', content: user }],
      temperature: 0.7,
      response_format: { type: 'json_object' }
    }).then(function (raw) {
      var o = parseJSON(raw);
      if (!o.lines || !o.lines.length) throw new Error('讲解生成失败，换个说法再试一次');
      return o;
    });
  }

  function aiQuiz() {
    var names = S.points.map(function (p) { return p.name; });
    var sys = '你是「补课急救包」的出题引擎。根据给定材料出 5 道单选题，难度贴近大学期末考试，专门纠正常见误解。' +
      '只输出 JSON，不要多余文字。\n' +
      'JSON 结构：{"questions":[{"stem":"题干","options":["选项A","选项B","选项C","选项D"],"answer":0,"point":"知识点","explain":"解析：为什么对、别人为什么错"}]}\n' +
      'answer 是正确选项的下标（0 到 3）。point 必须从给定知识点列表里选一个，不要自创。干扰项要像真的，不能一眼看出是错的。';
    var user = '知识点列表：' + (names.join('、') || '（无，可自行归纳）') +
      '\n学生薄弱点（尽量多考）：' + (weakNames(5).join('、') || '暂无') +
      '\n材料：\n"""\n' + S.material.slice(0, 4000) + '\n"""\n请严格按结构输出 JSON。';
    return chat({
      model: 'deepseek-chat',
      messages: [{ role: 'system', content: sys }, { role: 'user', content: user }],
      temperature: 0.9,
      response_format: { type: 'json_object' }
    }).then(function (raw) {
      var o = parseJSON(raw);
      var qs = (o.questions || []).map(normalizeQ).filter(Boolean);
      if (qs.length < 3) throw new Error('题目生成不完整，再点一次试试');
      return qs.slice(0, 5);
    });
  }

  /* ---------- 批改 ---------- */
  function grade() {
    var total = S.quiz.length;
    var correct = 0;
    S.quiz.forEach(function (q, i) { if (S.answers[i] === q.answer) correct++; });
    var score = Math.round((correct / total) * 100);

    var wrongPoints = [];
    S.quiz.forEach(function (q, i) {
      var ok = S.answers[i] === q.answer;
      bumpWeak(q.point, ok);
      if (!ok && q.point && wrongPoints.indexOf(q.point) < 0) wrongPoints.push(q.point);
    });

    S.history.unshift({ score: score, total: total, time: Date.now() });
    S.history = S.history.slice(0, 12);
    saveJSON(LS.history, S.history);

    $('#ring').style.setProperty('--p', score);
    $('#scoreNum').textContent = score;

    var title, desc;
    if (score >= 80) { title = '这节课基本捞回来了'; desc = '可以去睡一觉了。记得明天再重做一遍错题。'; }
    else if (score >= 60) { title = '捞回一半，还漏着几个洞'; desc = '错的这几题，正好是你下次要被优先问到的。'; }
    else { title = '别慌，这才是补课的开始'; desc = '先把第 2 步那三句话再读一遍，然后再考一次。'; }
    $('#scoreTitle').textContent = title;
    $('#scoreDesc').textContent = desc;

    $('#reviewList').innerHTML = S.quiz.map(function (q, i) {
      var mine = S.answers[i];
      var ok = mine === q.answer;
      var mineText = mine >= 0 ? ('ABCD'.charAt(mine) + '. ' + q.options[mine]) : '未作答';
      var rightText = 'ABCD'.charAt(q.answer) + '. ' + q.options[q.answer];
      return '<div class="review">' +
        '<div class="review-top"><span class="mark ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓' : '✕') + '</span>' +
        '<p class="stem">' + esc(q.stem) + '</p></div>' +
        '<p class="mine">你的答案：<span class="' + (ok ? 'good' : 'bad') + '">' + esc(mineText) + '</span>' +
        (ok ? '' : '　正确答案：<span class="good">' + esc(rightText) + '</span>') + '</p>' +
        (q.explain ? '<p class="explain">' + esc(q.explain) + '</p>' : '') +
        '</div>';
    }).join('');

    var wn = $('#weakNow');
    if (wrongPoints.length) {
      wn.className = 'weak-now';
      wn.innerHTML = '这一轮没拿下的：<b>' + esc(wrongPoints.join('、')) + '</b>。已经记进档案，下次出题会优先考这些。';
    } else {
      wn.className = 'weak-now ok';
      wn.innerHTML = '这轮全对，<b>没有新增薄弱点</b>。可以换一份材料继续。';
    }

    var lines = (S.lesson && S.lesson.lines) || [];
    S.summary = '【补课急救包】复习小结\n' +
      '核心：' + ((S.lesson && S.lesson.conclusion) || '') + '\n' +
      lines.map(function (l, i) { return (i + 1) + '. ' + l; }).join('\n') + '\n' +
      '比喻：' + ((S.lesson && S.lesson.analogy) || '') + '\n' +
      '薄弱点：' + (wrongPoints.length ? wrongPoints.join('、') : '无') + '\n' +
      '得分：' + score + ' / 100';

    $('#stepQuiz').classList.add('hidden');
    $('#stepResult').classList.remove('hidden');
    renderWeak();
    scrollTo('#stepResult');
  }

  /* ---------- 事件 ---------- */
  async function onExplain() {
    var el = $('#material');
    var text = el.value.trim();
    if (text.length < 20) {
      toast('先贴一段材料进来，或者点上面的样例试试');
      el.focus();
      return;
    }
    S.material = text;

    var btn = $('#btnExplain');
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = '正在压缩…';
    try {
      var lesson;
      if (S.key) {
        lesson = await aiLesson(text);
        S.sampleId = null;
      } else {
        var flat = text.replace(/\s+/g, '');
        var sample = (window.SAMPLES || []).filter(function (x) {
          return x.text.replace(/\s+/g, '') === flat;
        })[0];
        if (!sample) {
          throw new Error('演示模式只能跑内置样例（点上面三个按钮）。想处理你自己的材料，请点右上角 ⚙ 填一个 DeepSeek API Key。');
        }
        S.sampleId = sample.id;
        await sleep(650);
        lesson = sample.lesson;
      }

      S.lesson = lesson;
      S.points = (lesson.points || []).map(function (p) {
        return typeof p === 'string' ? { name: p, oneLine: '' } : p;
      }).filter(function (p) { return p && p.name; });

      renderLesson(lesson);
      $('#stepQuiz').classList.add('hidden');
      $('#stepResult').classList.add('hidden');
      $('#stepLesson').classList.remove('hidden');
      scrollTo('#stepLesson');
    } catch (e) {
      toast(e && e.message ? e.message : String(e));
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  async function onQuiz() {
    var btn = $('#btnQuiz');
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = '正在出题…';
    try {
      var qs;
      if (S.key && !S.sampleId) {
        qs = await aiQuiz();
      } else {
        var sample = (window.SAMPLES || []).filter(function (x) { return x.id === S.sampleId; })[0];
        if (!sample) throw new Error('找不到题库，请重新生成讲解');
        qs = pickQuestions(sample.quiz, 5);
        await sleep(420);
      }
      renderQuiz(qs);
      $('#stepResult').classList.add('hidden');
      $('#stepQuiz').classList.remove('hidden');
      scrollTo('#stepQuiz');
    } catch (e) {
      toast(e && e.message ? e.message : String(e));
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  function onSubmit() {
    var missing = S.answers.findIndex(function (a) { return !(a >= 0); });
    if (missing >= 0) {
      toast('第 ' + (missing + 1) + ' 题还没选');
      var qEl = $$('.q')[missing];
      if (qEl) qEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    grade();
  }

  function onRestart() {
    S.sampleId = null;
    S.lesson = null;
    S.points = [];
    S.quiz = [];
    S.answers = [];
    $('#material').value = '';
    $('#charCount').textContent = '0 字';
    $('#stepLesson').classList.add('hidden');
    $('#stepQuiz').classList.add('hidden');
    $('#stepResult').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(function () { $('#material').focus(); }, 300);
  }

  function copySummary() {
    if (!S.summary) { toast('先交一次卷，才有小结'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(S.summary).then(function () {
        toast('复习小结已复制，可以粘到笔记里');
      }, function () { fallbackCopy(); });
    } else {
      fallbackCopy();
    }
    function fallbackCopy() {
      var ta = document.createElement('textarea');
      ta.value = S.summary;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast('复习小结已复制'); }
      catch (e) { toast('复制失败，手动选一下吧'); }
      document.body.removeChild(ta);
    }
  }

  /* ---------- 初始化 ---------- */
  function bind() {
    $('#btnExplain').addEventListener('click', onExplain);
    $('#btnQuiz').addEventListener('click', onQuiz);
    $('#btnSubmit').addEventListener('click', onSubmit);
    $('#btnRetry').addEventListener('click', onQuiz);
    $('#btnRestart').addEventListener('click', onRestart);
    $('#btnCopy').addEventListener('click', copySummary);

    $('#btnClearWeak').addEventListener('click', function () {
      if (!Object.keys(S.weak).length) { toast('档案本来就是空的'); return; }
      S.weak = {};
      saveJSON(LS.weak, S.weak);
      renderWeak();
      toast('薄弱点档案已清空');
    });

    $('#material').addEventListener('input', function () {
      $('#charCount').textContent = this.value.length + ' 字';
    });

    $$('.chip-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var sample = (window.SAMPLES || []).filter(function (x) { return x.id === b.dataset.sample; })[0];
        if (!sample) return;
        $('#material').value = sample.text;
        $('#charCount').textContent = sample.text.length + ' 字';
        $('#stepLesson').classList.add('hidden');
        $('#stepQuiz').classList.add('hidden');
        $('#stepResult').classList.add('hidden');
        toast('已填入「' + sample.tag + '」，点「先救我一下」');
      });
    });

    $('#quizList').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.opt') : null;
      if (!b) return;
      var qi = Number(b.dataset.q);
      var oi = Number(b.dataset.o);
      S.answers[qi] = oi;
      $$('.opt[data-q="' + qi + '"]').forEach(function (x) {
        x.classList.toggle('sel', Number(x.dataset.o) === oi);
      });
    });

    /* 设置 */
    $('#btnSettings').addEventListener('click', function () {
      $('#keyInput').value = S.key;
      $('#settingsModal').classList.remove('hidden');
      setTimeout(function () { $('#keyInput').focus(); }, 100);
    });
    $('#settingsModal').addEventListener('click', function (e) {
      if (e.target === this) this.classList.add('hidden');
    });
    $('#btnSaveKey').addEventListener('click', function () {
      var v = $('#keyInput').value.trim();
      if (v && !/^sk-/.test(v)) { toast('Key 一般是 sk- 开头的，检查一下？'); return; }
      S.key = v;
      try {
        if (v) localStorage.setItem(LS.key, v);
        else localStorage.removeItem(LS.key);
      } catch (e) {}
      updateMode();
      $('#settingsModal').classList.add('hidden');
      toast(v ? '已切到 AI 模式' : '已切回演示模式');
    });
    $('#btnClearKey').addEventListener('click', function () {
      S.key = '';
      try { localStorage.removeItem(LS.key); } catch (e) {}
      $('#keyInput').value = '';
      updateMode();
      toast('已清除 Key');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    bind();
    updateMode();
    renderWeak();
  });
})();
