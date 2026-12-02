const CATEGORY_LABELS = {
  coding: '程式開發',
  testing: '測試品質',
  devops: 'DevOps',
  docs: '文件生成',
  data: '資料與 SQL',
  productivity: '效率協作',
};

const TYPE_LABELS = {
  skill: 'Skill',
  plugin: 'Plugin',
  mcp: 'MCP',
  workflow: 'Workflow',
};

const state = {
  registry: null,
  query: '',
  type: 'all',
  category: 'all',
  compat: 'all',
  sort: 'featured',
  activeItem: null,
};

const els = {
  statTotal: document.getElementById('stat-total'),
  statCategories: document.getElementById('stat-categories'),
  statCompat: document.getElementById('stat-compat'),
  searchInput: document.getElementById('search-input'),
  categorySelect: document.getElementById('category-select'),
  compatSelect: document.getElementById('compat-select'),
  sortSelect: document.getElementById('sort-select'),
  typeTabs: document.getElementById('type-tabs'),
  resultCount: document.getElementById('result-count'),
  grid: document.getElementById('catalog-grid'),
  emptyState: document.getElementById('empty-state'),
  errorState: document.getElementById('error-state'),
  errorMessage: document.getElementById('error-message'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  generatedAt: document.getElementById('generated-at'),
  themeToggle: document.getElementById('theme-toggle'),
  modal: document.getElementById('detail-modal'),
  modalClose: document.getElementById('modal-close'),
  modalBadges: document.getElementById('modal-badges'),
  modalTitle: document.getElementById('modal-title'),
  modalMeta: document.getElementById('modal-meta'),
  modalDescription: document.getElementById('modal-description'),
  modalInstallCmd: document.getElementById('modal-install-cmd'),
  modalInstallManual: document.getElementById('modal-install-manual'),
  modalCopyBtn: document.getElementById('modal-copy-btn'),
  modalCompat: document.getElementById('modal-compat'),
  modalTags: document.getElementById('modal-tags'),
  modalSkillPath: document.getElementById('modal-skill-path'),
  modalSkillBody: document.getElementById('modal-skill-body'),
  toast: document.getElementById('toast'),
};

let toastTimer = null;

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2200);
}

async function copyText(text, label = '已複製安裝指令') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    showToast(label);
  }
}

function initTheme() {
  const saved = localStorage.getItem('agenthub-theme');
  const preferredDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (preferredDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('agenthub-theme', next);
}

function stripFrontmatter(md) {
  return md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n*/, '');
}

function renderInlineMarkdown(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function renderSafeMarkdown(raw) {
  const content = stripFrontmatter(raw || '').trim();
  if (!content) return '<p>尚無說明文件。</p>';

  const lines = content.split(/\r?\n/);
  const html = [];
  let inCode = false;
  let codeLines = [];
  let listType = null;

  const closeList = () => {
    if (listType) {
      html.push(`</${listType}>`);
      listType = null;
    }
  };

  for (const line of lines) {
    if (line.startsWith('```')) {
      closeList();
      if (!inCode) {
        inCode = true;
        codeLines = [];
      } else {
        html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        inCode = false;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      closeList();
      const level = headingMatch[1].length;
      html.push(`<h${level}>${renderInlineMarkdown(headingMatch[2])}</h${level}>`);
      continue;
    }

    const ulMatch = line.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      if (listType !== 'ul') {
        closeList();
        listType = 'ul';
        html.push('<ul>');
      }
      html.push(`<li>${renderInlineMarkdown(ulMatch[1])}</li>`);
      continue;
    }

    const olMatch = line.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listType !== 'ol') {
        closeList();
        listType = 'ol';
        html.push('<ol>');
      }
      html.push(`<li>${renderInlineMarkdown(olMatch[1])}</li>`);
      continue;
    }

    if (line.trim() === '') {
      closeList();
      continue;
    }

    closeList();
    html.push(`<p>${renderInlineMarkdown(line)}</p>`);
  }

  closeList();
  if (inCode && codeLines.length > 0) {
    html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
  }

  return html.join('\n');
}

function hydrateFilters(registry) {
  for (const cat of registry.facets.categories) {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = CATEGORY_LABELS[cat] || cat;
    els.categorySelect.appendChild(opt);
  }

  for (const compat of registry.facets.compatibilities) {
    const opt = document.createElement('option');
    opt.value = compat;
    opt.textContent = compat;
    els.compatSelect.appendChild(opt);
  }

  const params = new URLSearchParams(window.location.search);
  state.query = params.get('q') || '';
  state.type = params.get('type') || 'all';
  state.category = params.get('category') || 'all';
  state.compat = params.get('compat') || 'all';
  state.sort = params.get('sort') || 'featured';

  els.searchInput.value = state.query;
  els.categorySelect.value = state.category;
  els.compatSelect.value = state.compat;
  els.sortSelect.value = state.sort;
  syncTypeTabs();
}

function syncUrlParams() {
  const params = new URLSearchParams();
  if (state.query) params.set('q', state.query);
  if (state.type !== 'all') params.set('type', state.type);
  if (state.category !== 'all') params.set('category', state.category);
  if (state.compat !== 'all') params.set('compat', state.compat);
  if (state.sort !== 'featured') params.set('sort', state.sort);

  const qs = params.toString();
  const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  window.history.replaceState(null, '', nextUrl);
}

function syncTypeTabs() {
  for (const btn of els.typeTabs.querySelectorAll('.type-tab')) {
    const active = btn.dataset.type === state.type;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  }
}

function getFilteredItems() {
  if (!state.registry) return [];
  const q = state.query.trim().toLowerCase();

  const filtered = state.registry.items.filter((item) => {
    if (state.type !== 'all' && item.type !== state.type) return false;
    if (state.category !== 'all' && item.category !== state.category) return false;
    if (state.compat !== 'all' && !item.compatibility.includes(state.compat)) return false;

    if (q) {
      const haystack = [
        item.id,
        item.name,
        item.summary,
        item.description,
        item.author.name,
        item.author.github,
        ...item.tags,
        ...item.compatibility,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return filtered.sort((a, b) => {
    if (state.sort === 'updated') {
      return b.updatedAt.localeCompare(a.updatedAt);
    }
    if (state.sort === 'name') {
      return a.name.localeCompare(b.name, 'en');
    }
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return a.name.localeCompare(b.name, 'en');
  });
}

function renderCatalog() {
  const items = getFilteredItems();
  const total = state.registry ? state.registry.items.length : 0;
  els.resultCount.textContent = `顯示 ${items.length} / ${total} 個套件`;

  if (items.length === 0) {
    els.grid.innerHTML = '';
    els.emptyState.hidden = false;
    return;
  }

  els.emptyState.hidden = true;
  els.grid.innerHTML = items
    .map((item) => {
      const typeLabel = TYPE_LABELS[item.type] || item.type;
      const catLabel = CATEGORY_LABELS[item.category] || item.category;
      const compatChips = item.compatibility
        .slice(0, 3)
        .map((c) => `<span class="chip">${escapeHtml(c)}</span>`)
        .join('');
      const extraCompat =
        item.compatibility.length > 3
          ? `<span class="chip">+${item.compatibility.length - 3}</span>`
          : '';

      return `
        <article class="plugin-card" tabindex="0" role="button" data-id="${escapeHtml(item.id)}" aria-label="檢視 ${escapeHtml(item.name)} 詳情">
          <div class="card-top">
            <div class="badge-group">
              <span class="badge badge-${escapeHtml(item.type)}">${escapeHtml(typeLabel)}</span>
              ${item.featured ? '<span class="badge badge-featured">精選</span>' : ''}
            </div>
            <span class="version-tag">v${escapeHtml(item.version)}</span>
          </div>
          <h2 class="card-title">${escapeHtml(item.name)}</h2>
          <p class="card-summary">${escapeHtml(item.summary)}</p>
          <div class="chip-list">
            <span class="chip">${escapeHtml(catLabel)}</span>
            ${compatChips}
            ${extraCompat}
          </div>
          <div class="card-footer">
            <span>@${escapeHtml(item.author.github)} · ${escapeHtml(item.license)}</span>
            <button class="card-copy-btn" type="button" data-copy-id="${escapeHtml(item.id)}">複製指令</button>
          </div>
        </article>
      `;
    })
    .join('');
}

function openModal(item) {
  state.activeItem = item;
  const typeLabel = TYPE_LABELS[item.type] || item.type;
  const catLabel = CATEGORY_LABELS[item.category] || item.category;

  els.modalBadges.innerHTML = `
    <span class="badge badge-${escapeHtml(item.type)}">${escapeHtml(typeLabel)}</span>
    <span class="chip">${escapeHtml(catLabel)}</span>
    <span class="version-tag">v${escapeHtml(item.version)}</span>
  `;

  els.modalTitle.textContent = item.name;
  els.modalMeta.textContent = `作者：${item.author.name} (@${item.author.github}) · 授權：${item.license} · 更新日期：${item.updatedAt}`;
  els.modalDescription.textContent = item.description;
  els.modalInstallCmd.textContent = item.install.command;
  els.modalInstallManual.textContent = item.install.manual || '';
  els.modalInstallManual.hidden = !item.install.manual;

  els.modalCompat.innerHTML = item.compatibility
    .map((c) => `<span class="chip">${escapeHtml(c)}</span>`)
    .join('');
  els.modalTags.innerHTML = item.tags
    .map((t) => `<span class="chip">#${escapeHtml(t)}</span>`)
    .join('');

  els.modalSkillPath.textContent = item.paths.skill;
  els.modalSkillBody.innerHTML = renderSafeMarkdown(item.skillMarkdown);

  els.modal.showModal();
}

function bindEvents() {
  els.themeToggle.addEventListener('click', toggleTheme);

  let searchTimer = null;
  els.searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.query = e.target.value;
      syncUrlParams();
      renderCatalog();
    }, 120);
  });

  els.categorySelect.addEventListener('change', (e) => {
    state.category = e.target.value;
    syncUrlParams();
    renderCatalog();
  });

  els.compatSelect.addEventListener('change', (e) => {
    state.compat = e.target.value;
    syncUrlParams();
    renderCatalog();
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    syncUrlParams();
    renderCatalog();
  });

  els.typeTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.type-tab');
    if (!btn) return;
    state.type = btn.dataset.type;
    syncTypeTabs();
    syncUrlParams();
    renderCatalog();
  });

  els.resetFiltersBtn.addEventListener('click', () => {
    state.query = '';
    state.type = 'all';
    state.category = 'all';
    state.compat = 'all';
    state.sort = 'featured';
    els.searchInput.value = '';
    els.categorySelect.value = 'all';
    els.compatSelect.value = 'all';
    els.sortSelect.value = 'featured';
    syncTypeTabs();
    syncUrlParams();
    renderCatalog();
  });

  els.grid.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy-id]');
    if (copyBtn) {
      e.stopPropagation();
      const item = state.registry.items.find((i) => i.id === copyBtn.dataset.copyId);
      if (item) copyText(item.install.command);
      return;
    }

    const card = e.target.closest('.plugin-card');
    if (!card) return;
    const item = state.registry.items.find((i) => i.id === card.dataset.id);
    if (item) openModal(item);
  });

  els.grid.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.plugin-card');
    if (!card) return;
    e.preventDefault();
    const item = state.registry.items.find((i) => i.id === card.dataset.id);
    if (item) openModal(item);
  });

  els.modalClose.addEventListener('click', () => els.modal.close());
  els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) els.modal.close();
  });

  els.modalCopyBtn.addEventListener('click', () => {
    if (state.activeItem) {
      copyText(state.activeItem.install.command);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== els.searchInput && !els.modal.open) {
      e.preventDefault();
      els.searchInput.focus();
    }
  });
}

async function bootstrap() {
  initTheme();
  bindEvents();

  try {
    const res = await fetch('./data/marketplace.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const registry = await res.json();
    state.registry = registry;

    els.statTotal.textContent = String(registry.stats.total);
    els.statCategories.textContent = String(registry.stats.categories);
    els.statCompat.textContent = String(registry.facets.compatibilities.length);
    els.generatedAt.textContent = `索引更新於 ${new Date(registry.generatedAt).toLocaleString('zh-TW')}`;

    hydrateFilters(registry);
    renderCatalog();
  } catch (err) {
    els.errorState.hidden = false;
    els.errorMessage.textContent = `無法載入 ./data/marketplace.json（${err.message}）。請先執行 npm run build 並透過靜態伺服器檢視。`;
  }
}

bootstrap();
