(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const input = $('inputText');
  const charCount = $('charCount');
  const analyzeBtn = $('analyzeBtn');
  const clearBtn = $('clearBtn');
  const exampleBtn = $('exampleBtn');
  const resultSection = $('resultSection');
  const scoreValue = $('scoreValue');
  const scoreLabel = $('scoreLabel');
  const scoreProgress = $('scoreProgress');
  const statGrid = $('statGrid');
  const highlightBox = $('highlightBox');
  const problemList = $('problemList');
  const typeFilter = $('typeFilter');
  const polishedBox = $('polishedBox');
  const copyPolishedBtn = $('copyPolishedBtn');
  const toast = $('toast');

  const severityScore = { high: 12, medium: 8, low: 4 };
  const severityLabel = { high: '严重', medium: '中等', low: '轻微' };
  const scoreCircumference = 2 * Math.PI * 52;
  scoreProgress.style.strokeDasharray = scoreCircumference;

  const EXAMPLE = `I very like learn knowledge. There have many people in the room.
I am agree with you. According to my opinion, the price is very expensive.
I am interesting in English, and I look forward to see you.
We should not say "open the light" or "discuss about it".`;

  let currentMatches = [];
  let currentPolished = '';

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalize(text) {
    return text.replace(/\s+/g, ' ').trim();
  }

  function findMatches(text) {
    const matches = [];
    RULES.forEach((rule) => {
      rule.pattern.lastIndex = 0;
      let match;
      while ((match = rule.pattern.exec(text)) !== null) {
        if (match[0].length === 0) {
          rule.pattern.lastIndex += 1;
          continue;
        }
        matches.push({
          ...rule,
          matched: match[0],
          index: match.index,
          end: match.index + match[0].length
        });
      }
    });

    matches.sort((a, b) => a.index - b.index || b.end - a.end);
    const kept = [];
    let lastEnd = -1;
    matches.forEach((item) => {
      if (item.index >= lastEnd) {
        kept.push(item);
        lastEnd = item.end;
      }
    });
    return kept;
  }

  function updateCharCount() {
    charCount.textContent = `${input.value.length} 字符`;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 1800);
  }

  function buildHighlight(text, matches) {
    let html = '';
    let cursor = 0;
    matches.forEach((item) => {
      html += escapeHtml(text.slice(cursor, item.index));
      html += `<mark class="hl hl-${item.severity}" title="${escapeHtml(item.id)}">${escapeHtml(item.matched)}</mark>`;
      cursor = item.end;
    });
    html += escapeHtml(text.slice(cursor));
    return html;
  }

  function buildPolished(text, matches) {
    let result = text;
    const replacements = [];
    matches.slice().reverse().forEach((item) => {
      const replacement = item.suggestions[0];
      result = result.slice(0, item.index) + `[${replacement}]` + result.slice(item.end);
      replacements.push({ original: item.matched, replacement });
    });
    return { text: result, replacements };
  }

  function renderStats(matches) {
    const counts = {};
    Object.keys(CATEGORIES).forEach((key) => { counts[key] = 0; });
    matches.forEach((item) => { counts[item.category] += 1; });

    statGrid.innerHTML = Object.keys(CATEGORIES).map((key) => {
      const category = CATEGORIES[key];
      return `<div class="stat-item">
        <span class="stat-dot" style="background:${category.color}"></span>
        <span class="stat-name">${category.name}</span>
        <strong>${counts[key]}</strong>
      </div>`;
    }).join('');
  }

  function renderProblems(matches, filter) {
    const visible = filter === 'all' ? matches : matches.filter((item) => item.category === filter);
    if (!visible.length) {
      problemList.innerHTML = `<div class="empty-state">没有发现该类型的问题。</div>`;
      return;
    }

    problemList.innerHTML = visible.map((item) => {
      const category = CATEGORIES[item.category];
      const suggestions = item.suggestions.map((s) => `<li>${escapeHtml(s)}</li>`).join('');
      return `<article class="problem-card severity-${item.severity}">
        <div class="problem-top">
          <span class="problem-id">${escapeHtml(item.id)}</span>
          <span class="problem-type" style="color:${category.color}">${escapeHtml(category.name)}</span>
          <span class="severity-badge">${severityLabel[item.severity]}</span>
        </div>
        <div class="problem-original">${escapeHtml(item.matched)}</div>
        <div class="problem-row"><b>建议改写：</b><ul>${suggestions}</ul></div>
        <div class="problem-row"><b>为什么：</b>${escapeHtml(item.reason)}</div>
        <div class="problem-row tip"><b>记忆技巧：</b>${escapeHtml(item.tip)}</div>
      </article>`;
    }).join('');
  }

  function updateScore(matches) {
    const penalty = matches.reduce((sum, item) => sum + severityScore[item.severity], 0);
    const score = Math.max(0, 100 - penalty);
    scoreValue.textContent = score;
    scoreProgress.style.strokeDashoffset = scoreCircumference * (1 - score / 100);
    scoreProgress.style.stroke = score >= 85 ? '#059669' : score >= 60 ? '#d97706' : '#dc2626';

    if (!matches.length) {
      scoreLabel.textContent = '未发现明显规则问题';
    } else if (score >= 85) {
      scoreLabel.textContent = '整体较自然，仍需结合语境复核';
    } else if (score >= 60) {
      scoreLabel.textContent = '存在较多表达问题，建议修改';
    } else {
      scoreLabel.textContent = '问题较集中，建议逐句修改';
    }
  }

  function analyze() {
    const text = input.value.trim();
    if (!text) {
      showToast('请先粘贴英文内容');
      input.focus();
      return;
    }

    currentMatches = findMatches(text);
    const polished = buildPolished(text, currentMatches);
    currentPolished = polished.text;

    resultSection.hidden = false;
    updateScore(currentMatches);
    renderStats(currentMatches);
    highlightBox.innerHTML = buildHighlight(text, currentMatches);
    renderProblems(currentMatches, typeFilter.value);
    polishedBox.innerHTML = escapeHtml(currentPolished).replace(/\[(.*?)\]/g, '<mark class="polished-mark">$1</mark>');
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function initFilter() {
    Object.entries(CATEGORIES).forEach(([key, category]) => {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = category.name;
      typeFilter.appendChild(option);
    });
  }

  input.addEventListener('input', updateCharCount);
  analyzeBtn.addEventListener('click', analyze);
  clearBtn.addEventListener('click', () => {
    input.value = '';
    updateCharCount();
    resultSection.hidden = true;
    input.focus();
  });
  exampleBtn.addEventListener('click', () => {
    input.value = EXAMPLE;
    updateCharCount();
    analyze();
  });
  typeFilter.addEventListener('change', () => renderProblems(currentMatches, typeFilter.value));
  input.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      analyze();
    }
  });
  copyPolishedBtn.addEventListener('click', async () => {
    if (!currentPolished) return;
    try {
      await navigator.clipboard.writeText(currentPolished);
      showToast('改写结果已复制');
    } catch (error) {
      const range = document.createRange();
      range.selectNodeContents(polishedBox);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      document.execCommand('copy');
      showToast('改写结果已复制');
    }
  });

  initFilter();
  updateCharCount();
})();
//（注：内容由AI生成）
