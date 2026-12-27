/**
 * Chinglish Fixer 中式英语诊疗室 —— 核心应用逻辑
 * ------------------------------------------------------------
 * 检测流程：
 *  1. 遍历规则库，用正则在原文中找出所有命中片段（记录位置）
 *  2. 消除重叠命中（长规则优先），按位置排序
 *  3. 计算地道度评分、分类统计、生成诊断
 *  4. 渲染高亮原文、问题列表、改写后全文
 */

(function () {
  "use strict";

  // ===== DOM 引用 =====
  const $ = (id) => document.getElementById(id);
  const inputText = $("inputText");
  const analyzeBtn = $("analyzeBtn");
  const clearBtn = $("clearBtn");
  const charCount = $("charCount");
  const resultSection = $("resultSection");
  const scoreRing = $("scoreRing");
  const scoreValue = $("scoreValue");
  const scoreLabel = $("scoreLabel");
  const statGrid = $("statGrid");
  const highlightBox = $("highlightBox");
  const problemList = $("problemList");
  const polishedBox = $("polishedBox");
  const copyPolishedBtn = $("copyPolishedBtn");
  const typeFilter = $("typeFilter");
  const toast = $("toast");

  let lastResult = null; // 缓存最近一次检测结果，供筛选使用

  // ===== HTML 转义（防 XSS） =====
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ===== 核心检测函数 =====
  function analyze(text) {
    const matches = [];

    RULES.forEach((rule) => {
      // 重置正则 lastIndex，确保每次从零开始
      rule.pattern.lastIndex = 0;
      let m;
      while ((m = rule.pattern.exec(text)) !== null) {
        matches.push({
          start: m.index,
          end: m.index + m[0].length,
          text: m[0],
          rule: rule
        });
        // 防止零宽匹配导致死循环
        if (m[0].length === 0) rule.pattern.lastIndex++;
      }
    });

    // 消除重叠：按长度降序，先占位的优先
    matches.sort((a, b) => {
      const lenA = a.end - a.start;
      const lenB = b.end - b.start;
      if (lenB !== lenA) return lenB - lenA;
      return a.start - b.start;
    });

    const occupied = [];
    const kept = [];
    matches.forEach((cur) => {
      const overlap = occupied.some((o) => cur.start < o.end && cur.end > o.start);
      if (!overlap) {
        kept.push(cur);
        occupied.push(cur);
      }
    });

    // 按位置排序，便于渲染
    kept.sort((a, b) => a.start - b.start);

    // 统计与评分
    const typeCounts = {};
    let totalDeduction = 0;
    kept.forEach((k) => {
      typeCounts[k.rule.type] = (typeCounts[k.rule.type] || 0) + 1;
      totalDeduction += SEVERITY_SCORE[k.rule.severity];
    });
    const score = Math.max(0, 100 - totalDeduction);
    const count = kept.length;

    // 生成改写后全文：从后往前替换，避免位置错乱
    let polished = text;
    for (let i = kept.length - 1; i >= 0; i--) {
      const k = kept[i];
      const replacement = k.rule.correct[0];
      polished = polished.slice(0, k.start) + "[" + replacement + "]" + polished.slice(k.end);
    }

    return { text, matches: kept, typeCounts, score, count, polished };
  }

  // ===== 渲染：评分环 =====
  function renderScore(score) {
    const color = score >= 90 ? "#2aa198" : score >= 75 ? "#3b82f6" : score >= 60 ? "#e0a03a" : "#e05a5a";
    const label = score >= 90 ? "地道流畅" : score >= 75 ? "基本地道" : score >= 60 ? "有待改进" : "中式明显";
    scoreValue.textContent = score;
    scoreLabel.textContent = label;
    scoreRing.style.setProperty("--score-color", color);
    const circumference = 2 * Math.PI * 52;
    const offset = circumference - (score / 100) * circumference;
    const circle = $("scoreProgress");
    circle.style.strokeDasharray = circumference;
    circle.style.strokeDashoffset = offset;
    circle.style.stroke = color;
  }

  // ===== 渲染：统计卡 =====
  function renderStats(result) {
    statGrid.innerHTML = "";
    const totalEl = document.createElement("div");
    totalEl.className = "stat-card stat-total";
    totalEl.innerHTML = `<div class="stat-num">${result.count}</div><div class="stat-name">检出问题</div>`;
    statGrid.appendChild(totalEl);

    Object.keys(ERROR_TYPES).forEach((key) => {
      const cnt = result.typeCounts[key] || 0;
      const meta = ERROR_TYPES[key];
      const el = document.createElement("div");
      el.className = "stat-card" + (cnt === 0 ? " stat-zero" : "");
      el.innerHTML = `
        <div class="stat-num" style="color:${meta.color}">${cnt}</div>
        <div class="stat-name">${meta.label}</div>`;
      statGrid.appendChild(el);
    });
  }

  // ===== 渲染：高亮原文 =====
  function renderHighlight(result) {
    const text = result.text;
    let html = "";
    let cursor = 0;
    result.matches.forEach((k) => {
      html += escapeHtml(text.slice(cursor, k.start));
      const meta = ERROR_TYPES[k.rule.type];
      const cls = "hl hl-" + k.rule.severity;
      html += `<span class="${cls}" style="--hl-color:${meta.color}" title="点击查看详情">${escapeHtml(k.text)}</span>`;
      cursor = k.end;
    });
    html += escapeHtml(text.slice(cursor));
    highlightBox.innerHTML = html || '<span class="muted">（无内容）</span>';
  }

  // ===== 渲染：问题列表 =====
  function renderProblems(result, filter) {
    const matches = filter && filter !== "all"
      ? result.matches.filter((k) => k.rule.type === filter)
      : result.matches;

    if (matches.length === 0) {
      problemList.innerHTML = `
        <div class="no-problem">
          <div class="no-problem-icon">✓</div>
          <p>${filter && filter !== "all" ? "该类型下没有问题" : "太棒了！没有检出典型的中国式英语表达"}</p>
          <span>${filter && filter !== "all" ? "试试切换其他分类" : "你的表达相当地道"}</span>
        </div>`;
      return;
    }

    problemList.innerHTML = "";
    matches.forEach((k, idx) => {
      const rule = k.rule;
      const meta = ERROR_TYPES[rule.type];
      const card = document.createElement("div");
      card.className = "problem-card";
      card.style.setProperty("--type-color", meta.color);
      const suggestions = rule.correct.map((c, i) =>
        `<span class="suggestion ${i === 0 ? "suggestion-primary" : ""}">${escapeHtml(c)}</span>`
      ).join("");

      card.innerHTML = `
        <div class="problem-head">
          <span class="problem-index">${idx + 1}</span>
          <span class="type-badge" style="background:${meta.color}1a;color:${meta.color}">${meta.label}</span>
          <span class="severity-badge severity-${rule.severity}">${severityText(rule.severity)}</span>
        </div>
        <div class="problem-wrong"><span class="tag tag-wrong">原文</span>${escapeHtml(k.text)}</div>
        <div class="problem-correct"><span class="tag tag-correct">建议</span><div class="suggestions">${suggestions}</div></div>
        <div class="problem-reason">
          <div class="reason-line"><span class="reason-icon">◎</span><strong>为什么中式：</strong>${escapeHtml(rule.reason)}</div>
          <div class="reason-line tip-line"><span class="reason-icon">✦</span><strong>记住：</strong>${escapeHtml(rule.tip)}</div>
        </div>`;
      problemList.appendChild(card);
    });
  }

  function severityText(sev) {
    return sev === "high" ? "严重" : sev === "medium" ? "中等" : "轻微";
  }

  // ===== 渲染：改写后全文 =====
  function renderPolished(result) {
    polishedBox.textContent = result.polished;
  }

  // ===== 主运行流程 =====
  function run() {
    const text = inputText.value.trim();
    if (!text) {
      showToast("请先输入一段英文文本");
      inputText.focus();
      return;
    }
    lastResult = analyze(text);
    resultSection.hidden = false;
    renderScore(lastResult.score);
    renderStats(lastResult);
    renderHighlight(lastResult);
    renderPolished(lastResult);
    // 重置筛选
    typeFilter.value = "all";
    renderProblems(lastResult, "all");

    setTimeout(() => {
      resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  // ===== Toast 提示 =====
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  // ===== 加载示例 =====
  function loadExample() {
    inputText.value =
      "In my opinion, I very like learn knowledge online. There have many people think that the price is very expensive. Although it is convenient, but I am interesting in it. We should return back to study hard and make a progress. I think he is not right. Looking forward to see you!";
    updateCharCount();
    showToast("已载入示例文本");
  }

  function updateCharCount() {
    const len = inputText.value.length;
    charCount.textContent = len + " 字符";
  }

  function clearAll() {
    inputText.value = "";
    updateCharCount();
    resultSection.hidden = true;
    lastResult = null;
    inputText.focus();
  }

  function copyPolished() {
    if (!lastResult) return;
    const text = polishedBox.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast("改写结果已复制"));
    } else {
      // 降级方案
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("改写结果已复制");
    }
  }

  // ===== 事件绑定 =====
  analyzeBtn.addEventListener("click", run);
  clearBtn.addEventListener("click", clearAll);
  $("exampleBtn").addEventListener("click", loadExample);
  copyPolishedBtn.addEventListener("click", copyPolished);
  inputText.addEventListener("input", updateCharCount);
  inputText.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") run();
  });
  typeFilter.addEventListener("change", () => {
    if (lastResult) renderProblems(lastResult, typeFilter.value);
  });

  // 初始化筛选下拉
  Object.keys(ERROR_TYPES).forEach((key) => {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = ERROR_TYPES[key].label;
    typeFilter.appendChild(opt);
  });
})();
