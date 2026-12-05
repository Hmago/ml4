// ═══════════════════════════════════════════════════════════
// ═══  dsa.js — DSA practice: list, problem, test runner    ═══
// ═══════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// ═══  DSA PRACTICE — Code Editor + Progress Tracking    ═══
// ═══════════════════════════════════════════════════════════

function getDSAProgress() {
  return safeParseObject(localStorage.getItem('ml4-dsa'), {});
}
function saveDSAProgress(data) {
  localStorage.setItem('ml4-dsa', JSON.stringify(data));
}
function getCustomDSAProblems() {
  return safeParseArray(localStorage.getItem('ml4-dsa-custom'), []);
}
function saveCustomDSAProblems(list) {
  localStorage.setItem('ml4-dsa-custom', JSON.stringify(list));
}
function getAllDSAProblems() {
  const base = (typeof DSA_PROBLEMS !== 'undefined') ? DSA_PROBLEMS : [];
  return [...base, ...getCustomDSAProblems()];
}

// Lazy-loader for the DSA metadata index (dsa_problems_index.js, ~420KB).
// Deferred off the initial app load and fetched the first time DSA stats are
// needed (welcome page) or the practice page is opened. Starter code
// (dsa_problems_full.js) is a separate, even-lazier load gated behind this one.
let _dsaIndexLoadPromise = null;
function ensureDsaIndex() {
  if (typeof window !== 'undefined' && window.__dsaIndexLoaded) return Promise.resolve();
  if (typeof DSA_PROBLEMS !== 'undefined') return Promise.resolve();
  if (_dsaIndexLoadPromise) return _dsaIndexLoadPromise;
  _dsaIndexLoadPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'js/data/dsa_problems_index.js';
    s.onload = () => resolve();
    s.onerror = () => { _dsaIndexLoadPromise = null; reject(new Error('Failed to load DSA problem index')); };
    document.head.appendChild(s);
  });
  return _dsaIndexLoadPromise;
}

// Lazy-loader for DSA starter code. The practice list renders from metadata
// (dsa_problems_index.js, loaded up-front); starter code lives in
// dsa_problems_full.js and is fetched only when the user opens a problem.
let _dsaFullLoadPromise = null;
function ensureDsaFullData() {
  if (typeof window !== 'undefined' && window.__dsaFullLoaded) return Promise.resolve();
  if (_dsaFullLoadPromise) return _dsaFullLoadPromise;
  _dsaFullLoadPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'js/data/dsa_problems_full.js';
    s.onload = () => resolve();
    s.onerror = () => { _dsaFullLoadPromise = null; reject(new Error('Failed to load DSA starter code')); };
    document.head.appendChild(s);
  });
  return _dsaFullLoadPromise;
}

let dsaSearchQuery = '';
let dsaSortMode = 'default';   // 'default' | 'difficulty-asc' | 'difficulty-desc' | 'alpha' | 'unsolved-first'
// Multi-select filter sets — empty = no filter applied for that dimension
let dsaDiffSet = [];           // subset of ['Easy','Medium','Hard']
let dsaStatusSet = [];         // subset of ['solved','attempted','not-started']
let dsaCompanySet = [];        // any company names
let dsaTagSet = [];            // any tag/topic names
let dsaImportantOnly = false;  // when true, show only important-flagged problems
let dsaCurrentProblem = null;
let dsaAutoSaveTimer = null;
let dsaTimerInterval = null;
let dsaTimerSeconds = 0;
let dsaTimerRunning = false;
// (legacy Notes timer removed; scratch pad uses dsaScratchSaveTimer below)

// Restore DSA list view preferences from localStorage
(function() {
  try {
    const saved = JSON.parse(localStorage.getItem('ml4-dsa-view') || '{}');
    if (saved.sort) dsaSortMode = saved.sort;
    if (Array.isArray(saved.diff)) dsaDiffSet = saved.diff;
    if (Array.isArray(saved.status)) dsaStatusSet = saved.status;
    if (Array.isArray(saved.companies)) dsaCompanySet = saved.companies;
    if (Array.isArray(saved.tags)) dsaTagSet = saved.tags;
    if (saved.importantOnly) dsaImportantOnly = true;
  } catch (e) { /* ignore */ }
})();
function saveDSAView() {
  localStorage.setItem('ml4-dsa-view', JSON.stringify({
    sort: dsaSortMode,
    diff: dsaDiffSet,
    status: dsaStatusSet,
    companies: dsaCompanySet,
    tags: dsaTagSet,
    importantOnly: dsaImportantOnly,
  }));
}

// Debounced search input — re-renders the list as the user types without losing focus
let _dsaSearchDebounce = null;
function dsaOnSearchInput(e) {
  const newQuery = e.target.value;
  // Toggle clear button visibility immediately for snappy UI
  const clearBtn = document.getElementById('dsaSearchClear');
  if (clearBtn) clearBtn.classList.toggle('visible', newQuery.length > 0);
  clearTimeout(_dsaSearchDebounce);
  _dsaSearchDebounce = setTimeout(() => {
    dsaSearchQuery = newQuery;
    showDSAPractice();
    // Restore focus + cursor position to the search input after re-render
    const input = document.getElementById('dsaSearchInput');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }, 180);
}
function dsaClearSearch() {
  dsaSearchQuery = '';
  showDSAPractice();
  const input = document.getElementById('dsaSearchInput');
  if (input) input.focus();
}
function dsaSetSort(mode) {
  dsaSortMode = mode;
  saveDSAView();
  dsaRefreshList();
}
function dsaResetFilters() {
  dsaSearchQuery = '';
  dsaSortMode = 'default';
  dsaDiffSet = [];
  dsaStatusSet = [];
  dsaCompanySet = [];
  dsaTagSet = [];
  dsaImportantOnly = false;
  saveDSAView();
  showDSAPractice();
}

// ─── Multi-select filter helpers ───
// type: 'diff' | 'status' | 'company' | 'tag'
function _dsaSetFor(type) {
  if (type === 'diff') return dsaDiffSet;
  if (type === 'status') return dsaStatusSet;
  if (type === 'company') return dsaCompanySet;
  if (type === 'tag') return dsaTagSet;
  return [];
}
function dsaToggleFilter(type, value) {
  const set = _dsaSetFor(type);
  const i = set.indexOf(value);
  if (i >= 0) set.splice(i, 1);
  else set.push(value);
  saveDSAView();
  // Update only the list + active-chips area; keep dropdown open (don't full re-render)
  dsaRefreshList();
  dsaRefreshActiveChips();
  // Update the filter button badge count
  const summary = document.querySelector('details.dsa-filter-dd[data-type="' + type + '"] > summary .badge');
  if (summary) {
    const n = set.length;
    summary.textContent = n > 0 ? n : '';
    summary.style.display = n > 0 ? 'inline-block' : 'none';
  }
  // Update checkbox visual state inside the dropdown
  const opt = document.querySelector('.dsa-dd-option[data-type="' + type + '"][data-value="' + CSS.escape(value) + '"]');
  if (opt) {
    opt.classList.toggle('checked', set.includes(value));
    const cb = opt.querySelector('input[type="checkbox"]');
    if (cb) cb.checked = set.includes(value);
  }
}
function dsaClearFilterType(type) {
  if (type === 'diff') dsaDiffSet = [];
  else if (type === 'status') dsaStatusSet = [];
  else if (type === 'company') dsaCompanySet = [];
  else if (type === 'tag') dsaTagSet = [];
  saveDSAView();
  showDSAPractice();
}

// Select every option of a filter type at once (bulk-action button)
function dsaSelectAllFilter(type, values) {
  if (!Array.isArray(values)) return;
  if (type === 'diff') dsaDiffSet = values.slice();
  else if (type === 'status') dsaStatusSet = values.slice();
  else if (type === 'company') dsaCompanySet = values.slice();
  else if (type === 'tag') dsaTagSet = values.slice();
  saveDSAView();
  showDSAPractice();
}
function dsaFilterDDSearch(type, query) {
  const q = (query || '').toLowerCase();
  document.querySelectorAll('.dsa-dd-panel[data-type="' + type + '"] .dsa-dd-option').forEach(el => {
    const v = (el.getAttribute('data-value') || '').toLowerCase();
    el.style.display = v.includes(q) ? 'flex' : 'none';
  });
}

// ─── Group collapse state (per-category, persisted) ───
// Semantic: state[cat] === false  → expanded.
//           state[cat] === true   → collapsed (explicit).
//           state[cat] === undefined → collapsed (default).
// Default is *collapsed* so the list view stays tidy; users expand categories
// they are actively working on, and that preference persists.
//
// One-time cleanup: users who had "Expand all" active in the old code would
// have every category stored as false (expanded). Drop those so they see the
// new collapsed-default view; future user expansions still persist normally.
(function cleanUpCollapseV2() {
  if (localStorage.getItem('ml4-dsa-collapse-clean-v2') === 'done') return;
  // Reset all groups to collapsed (default) so sections open collapsed
  localStorage.removeItem('ml4-dsa-collapsed');
  localStorage.setItem('ml4-dsa-collapse-clean-v2', 'done');
})();

function getCollapsedGroups() {
  try { return JSON.parse(localStorage.getItem('ml4-dsa-collapsed') || '{}'); }
  catch { return {}; }
}
function saveCollapsedGroups(state) {
  localStorage.setItem('ml4-dsa-collapsed', JSON.stringify(state));
}
function isCatCollapsed(state, cat) {
  return state[cat] !== false;
}
function dsaToggleGroup(cat) {
  const state = getCollapsedGroups();
  const wasCollapsed = isCatCollapsed(state, cat);
  state[cat] = !wasCollapsed;
  saveCollapsedGroups(state);
  // Toggle the DOM directly without re-rendering (snappy + preserves scroll position)
  const el = document.querySelector('.dsa-group[data-cat="' + CSS.escape(cat) + '"]');
  if (el) el.classList.toggle('collapsed', state[cat]);
}
function dsaExpandAll() {
  const cats = [...new Set(getAllDSAProblems().map(p => p.category))];
  const state = {};
  cats.forEach(c => state[c] = false);
  saveCollapsedGroups(state);
  showDSAPractice();
}
function dsaCollapseAll() {
  const cats = [...new Set(getAllDSAProblems().map(p => p.category))];
  const state = {};
  cats.forEach(c => state[c] = true);
  saveCollapsedGroups(state);
  showDSAPractice();
}

// Build a multi-select <details> dropdown: button + panel of checkbox options
// type: 'diff' | 'status' | 'company' | 'tag'
// label: button text
// options: [{ value, label?, count }]
// activeSet: array of currently-selected values
// withSearch: if true, render a small search input above the options
function dsaBuildFilterDropdown(type, label, options, activeSet, withSearch) {
  const n = activeSet.length;
  const optionsHTML = options.map(o => {
    const v = o.value;
    const lbl = o.label || v;
    const checked = activeSet.includes(v);
    const safeV = String(v).replace(/'/g, "\\'").replace(/"/g, '&quot;');
    return `<label class="dsa-dd-option ${checked ? 'checked' : ''}" data-type="${type}" data-value="${String(v).replace(/"/g,'&quot;')}">
      <input type="checkbox" ${checked ? 'checked' : ''} onclick="event.stopPropagation();dsaToggleFilter('${type}','${safeV}')">
      <span>${lbl}</span>
      ${o.count != null ? `<span class="dd-count">${o.count}</span>` : ''}
    </label>`;
  }).join('');
  // Stable JSON of the option *values* for the "Select all" handler — values only,
  // single-quote-safe inside the onclick attribute
  const allValues = options.map(o => o.value);
  const allValuesJSON = JSON.stringify(allValues).replace(/'/g, "\\'");
  const allSelected = options.length > 0 && activeSet.length >= options.length
                       && allValues.every(v => activeSet.includes(v));
  return `<details class="dsa-filter-dd" data-type="${type}">
    <summary>
      <span>${label}</span>
      <span class="badge" style="${n > 0 ? '' : 'display:none;'}">${n > 0 ? n : ''}</span>
      <span class="caret">▾</span>
    </summary>
    <div class="dsa-dd-panel" data-type="${type}" onclick="event.stopPropagation();">
      ${withSearch ? `<input type="text" class="dsa-dd-search" placeholder="Search…" oninput="dsaFilterDDSearch('${type}', this.value)">` : ''}
      ${options.length > 0 ? `<div class="dsa-dd-bulk">
        <span class="dsa-dd-hint">Select multiple</span>
        <div class="dsa-dd-bulk-btns">
          <button onclick="dsaSelectAllFilter('${type}', JSON.parse('${allValuesJSON.replace(/"/g, '&quot;')}'))" ${allSelected ? 'disabled' : ''}>Select all</button>
          <button onclick="dsaClearFilterType('${type}')" ${activeSet.length === 0 ? 'disabled' : ''}>Clear</button>
        </div>
      </div>` : ''}
      <div class="dsa-dd-options">
        ${options.length === 0 ? '<div class="dsa-dd-empty">No options available</div>' : optionsHTML}
      </div>
    </div>
  </details>`;
}

// ─── Filter pipeline (used by full + partial renders) ───
function dsaApplyFilters(allProblems, progress) {
  const q = (dsaSearchQuery || '').trim().toLowerCase();
  let result = allProblems.filter(p => {
    // Difficulty (OR)
    if (dsaDiffSet.length && !dsaDiffSet.includes(p.difficulty)) return false;
    // Status (OR)
    if (dsaStatusSet.length) {
      const pr = progress[p.id];
      const statuses = [];
      if (pr?.solved) statuses.push('solved');
      else if (pr?.code) statuses.push('attempted');
      else statuses.push('not-started');
      if (pr?.skipped) statuses.push('skipped');
      if (!dsaStatusSet.some(s => statuses.includes(s))) return false;
    }
    // Companies (OR — problem must list at least one of the selected companies)
    if (dsaCompanySet.length) {
      const cs = p.companies || [];
      if (!cs.some(c => dsaCompanySet.includes(c))) return false;
    }
    // Topic tags (OR — same logic)
    if (dsaTagSet.length) {
      const ts = p.tags || [];
      if (!ts.some(t => dsaTagSet.includes(t))) return false;
    }
    // Important filter
    if (dsaImportantOnly && !progress[p.id]?.important) return false;
    // Search haystack
    if (q) {
      const hay = (p.title + ' ' + p.category + ' ' + p.difficulty + ' ' + (p.tags || []).join(' ') + ' ' + (p.companies || []).join(' ')).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  // Sort
  if (dsaSortMode === 'difficulty-asc' || dsaSortMode === 'difficulty-desc') {
    const ord = { 'Easy': 0, 'Medium': 1, 'Hard': 2 };
    const dir = dsaSortMode === 'difficulty-asc' ? 1 : -1;
    result = [...result].sort((a, b) => dir * ((ord[a.difficulty] ?? 9) - (ord[b.difficulty] ?? 9)));
  } else if (dsaSortMode === 'alpha') {
    result = [...result].sort((a, b) => a.title.localeCompare(b.title));
  } else if (dsaSortMode === 'unsolved-first') {
    result = [...result].sort((a, b) => {
      const aDone = progress[a.id]?.solved ? 1 : 0;
      const bDone = progress[b.id]?.solved ? 1 : 0;
      return aDone - bDone;
    });
  }
  return result;
}

// Build the grouped-list HTML for a given filtered set
function dsaBuildGroupsHTML(filtered, progress) {
  if (filtered.length === 0) {
    return '<p style="text-align:center;color:var(--text-secondary);padding:24px;">No problems match the current filters.</p>';
  }
  const seenCats = [];
  const byCat = {};
  for (const p of filtered) {
    if (!byCat[p.category]) { byCat[p.category] = []; seenCats.push(p.category); }
    byCat[p.category].push(p);
  }
  const collapsedState = getCollapsedGroups();
  const catMeta = {};
  if (typeof DSA_CATEGORIES !== 'undefined') {
    for (const c of DSA_CATEGORIES) catMeta[c.name] = c;
  }
  return '<div class="dsa-groups">' + seenCats.map(cat => {
    const items = byCat[cat];
    const solvedInCat = items.filter(p => progress[p.id]?.solved).length;
    const isCollapsed = isCatCollapsed(collapsedState, cat);
    const meta = catMeta[cat] || {};
    const icon = meta.icon || '📁';
    const pct = items.length > 0 ? Math.round((solvedInCat / items.length) * 100) : 0;
    const safeCat = cat.replace(/'/g, "\\'").replace(/"/g, '&quot;');
    return `<div class="dsa-group ${isCollapsed ? 'collapsed' : ''}" data-cat="${cat.replace(/"/g, '&quot;')}">
      <div class="dsa-group-header" onclick="dsaToggleGroup('${safeCat}')">
        <span class="dsa-group-caret">▼</span>
        <span class="dsa-group-icon">${icon}</span>
        <span class="dsa-group-title">${cat}</span>
        <span class="dsa-group-count"><strong>${solvedInCat}</strong>/${items.length} solved</span>
        <div class="dsa-group-progress" title="${pct}% complete"><div class="dsa-group-progress-fill" style="width:${pct}%;"></div></div>
      </div>
      <div class="dsa-group-body">
        ${items.map((p, i) => {
          const pr = progress[p.id];
          const status = pr?.solved ? '✅' : pr?.code ? '🔶' : '⬜';
          const isCustom = !!p._custom;
          const tagChips = (p.tags || []).slice(0, 2).map(t => `<span class="row-tag">${t}</span>`).join('');
          const compChips = (p.companies || []).slice(0, 2).map(c => `<span class="row-company">${c}</span>`).join('');
          const solvedChip = (pr?.solved && pr.solvedDate)
            ? `<span class="row-solved-date" title="${dsaFormatSolvedDateAbsolute(pr.solvedDate)}">&#10003; ${dsaFormatSolvedDateRelative(pr.solvedDate)}</span>`
            : '';
          const hintChip = pr?.hintUsed ? '<span class="row-hint-used" title="Hint was used">💡</span>' : '';
          const importantChip = pr?.important ? '<span class="row-important" title="Important">&#9733;</span>' : '';
          const metaRow = importantChip + tagChips + compChips + solvedChip + hintChip;
          return `<div class="dsa-problem-row ${pr?.solved ? 'solved' : ''}" onclick="showDSAProblem('${p.id}')">
            <span class="seq">#${i + 1}</span>
            <span class="status">${status}</span>
            <div class="title-wrap">
              <span class="title">${p.title}${isCustom ? '<span class="dsa-custom-badge">custom</span>' : ''}</span>
              ${metaRow ? `<div class="row-meta">${metaRow}</div>` : ''}
            </div>
            <span class="dsa-diff-badge ${p.difficulty.toLowerCase()}">${p.difficulty}</span>
            ${p.link ? `<a class="link-icon" href="${p.link}" target="_blank" rel="noopener" onclick="event.stopPropagation();" title="Open on LeetCode">&#8599;</a>` : ''}
            ${isCustom ? `<button class="link-icon" onclick="event.stopPropagation();deleteCustomDSA('${p.id}');" title="Delete custom problem" style="border:none;background:none;cursor:pointer;color:var(--text-secondary);">&#10005;</button>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }).join('') + '</div>';
}

// Build the active-filter chips ("Easy ✕  Google ✕")
function dsaBuildActiveChipsHTML() {
  const chips = [];
  for (const v of dsaDiffSet) chips.push({type:'diff', value:v, cls:'diff-' + v.toLowerCase()});
  for (const v of dsaStatusSet) {
    const label = v === 'not-started' ? 'Not started' : (v.charAt(0).toUpperCase() + v.slice(1));
    chips.push({type:'status', value:v, label});
  }
  for (const v of dsaCompanySet) chips.push({type:'company', value:v});
  for (const v of dsaTagSet) chips.push({type:'tag', value:v});
  if (chips.length === 0) return '';
  return '<span class="label">Active:</span>' + chips.map(c => {
    const lbl = (c.label || c.value).replace(/"/g, '&quot;');
    const safeV = c.value.replace(/'/g, "\\'");
    return `<span class="dsa-active-filter ${c.cls || ''}">${lbl}<span class="x" onclick="dsaToggleFilter('${c.type}','${safeV}')" title="Remove">✕</span></span>`;
  }).join('');
}

// Re-render only the list section + active chips (keep dropdowns open)
function dsaRefreshList() {
  const progress = getDSAProgress();
  const allProblems = getAllDSAProblems();
  const filtered = dsaApplyFilters(allProblems, progress);
  const list = document.getElementById('dsaListContainer');
  if (list) list.innerHTML = dsaBuildGroupsHTML(filtered, progress);
  const info = document.getElementById('dsaResultsInfo');
  if (info) {
    const anyFilter = dsaSearchQuery || dsaDiffSet.length || dsaStatusSet.length || dsaCompanySet.length || dsaTagSet.length || dsaImportantOnly;
    info.innerHTML = `Showing <strong>${filtered.length}</strong> of ${allProblems.length}` + (anyFilter ? ' &middot; <a href="javascript:dsaResetFilters()" style="color:var(--accent);text-decoration:none;">reset</a>' : '');
  }
}
function dsaRefreshActiveChips() {
  const el = document.getElementById('dsaActiveFilters');
  if (el) el.innerHTML = dsaBuildActiveChipsHTML();
}

// Pick the next problem to resume on:
//   1. most recently run problem that has code saved but isn't solved → resume
//   2. else, in the category of the most recently touched problem, the first
//      not-started problem after that position (so working through Fundamentals
//      doesn't suddenly suggest a much earlier item in the same list)
//   3. else any not-started problem in that category (gap-fill)
//   4. else the first not-started problem anywhere
//   5. else null (everything solved)
function dsaPickContinueProblem() {
  const progress = getDSAProgress();
  const allProblems = getAllDSAProblems();

  // (1) resume: most recently run attempted-not-solved
  let bestAttempted = null;
  let bestRunTime = 0;
  for (const p of allProblems) {
    const pr = progress[p.id];
    if (!pr || pr.solved || !pr.code) continue;
    const t = pr.lastRun ? Date.parse(pr.lastRun) : 0;
    if (t >= bestRunTime) { bestRunTime = t; bestAttempted = p; }
  }
  if (bestAttempted) return { problem: bestAttempted, kind: 'resume' };

  // Identify the most recently touched problem (by last run or last solve).
  let lastTouchedTime = 0;
  let lastTouched = null;
  for (const p of allProblems) {
    const pr = progress[p.id];
    if (!pr) continue;
    const t = Math.max(
      pr.lastRun ? Date.parse(pr.lastRun) : 0,
      pr.solvedDate ? Date.parse(pr.solvedDate) : 0
    );
    if (t > lastTouchedTime) { lastTouchedTime = t; lastTouched = p; }
  }

  if (lastTouched) {
    const catList = allProblems.filter(p => p.category === lastTouched.category);
    const startIdx = catList.findIndex(p => p.id === lastTouched.id);
    // (2) first not-started AFTER the user's current position in the category
    const after = catList.slice(startIdx + 1).find(p => !progress[p.id]);
    if (after) return { problem: after, kind: 'start' };
    // (3) gap-fill: first not-started anywhere in this category
    const inCat = catList.find(p => !progress[p.id]);
    if (inCat) return { problem: inCat, kind: 'start' };
  }

  // (4) final fallback: first not-started anywhere
  const fresh = allProblems.find(p => !progress[p.id]);
  if (fresh) return { problem: fresh, kind: 'start' };
  return null;
}

async function dsaContinue() {
  try { await ensureDsaIndex(); } catch (e) { return; }
  const next = dsaPickContinueProblem();
  if (!next) {
    if (typeof showToast === 'function') showToast('All clear', 'No problems left to continue', '🎉');
    return;
  }
  showDSAProblem(next.problem.id);
}

// Leave any chapter-only UI behind before a DSA page renders: focus mode, the
// "On this page" outline, the chapter controls and the chapter's
// reading-time tracking. Chapter "Practice: … →" links open a problem straight
// from a chapter; without this the outline stayed open and squeezed the code
// editor, focus mode stayed on, and the chapter kept accruing reading time.
function dsaLeaveChapterView(title) {
  exitFocusMode();
  trackChapterClose();
  currentIndex = -1;
  renderSidebar();
  closeSidebar();
  document.getElementById('tocPanel').classList.remove('visible');
  setHeaderContext(title);
  closeFind();
  document.getElementById('content').classList.remove('reading-chapter', 'chapter-view', 'recap-view', 'case-study-view', 'modular', 'page-enter');
}

async function showDSAPractice() {
  dsaLeaveChapterView('DSA Practice');
  currentPage = 'dsa';
  pushHash('dsa-practice');
  const contentEl = document.getElementById('content');

  // The 420KB problem index is lazy-loaded — show a spinner while it arrives.
  if (!(typeof window !== 'undefined' && window.__dsaIndexLoaded) && typeof DSA_PROBLEMS === 'undefined') {
    contentEl.innerHTML = '<div class="loading"><div class="spinner"></div>Loading problems…</div>';
    try {
      await ensureDsaIndex();
    } catch (e) {
      contentEl.innerHTML = '<div class="loading" style="color:red;">Failed to load DSA problems. Check your connection and try again.</div>';
      return;
    }
  }

  const progress = getDSAProgress();
  const allProblems = getAllDSAProblems();
  const total = allProblems.length;
  const solved = Object.values(progress).filter(p => p.solved).length;
  const attempted = Object.keys(progress).length;
  const easySolved = allProblems.filter(p => p.difficulty === 'Easy' && progress[p.id]?.solved).length;
  const medSolved = allProblems.filter(p => p.difficulty === 'Medium' && progress[p.id]?.solved).length;
  const hardSolved = allProblems.filter(p => p.difficulty === 'Hard' && progress[p.id]?.solved).length;
  const easyTotal = allProblems.filter(p => p.difficulty === 'Easy').length;
  const medTotal = allProblems.filter(p => p.difficulty === 'Medium').length;
  const hardTotal = allProblems.filter(p => p.difficulty === 'Hard').length;

  // Filter pipeline. Across types = AND. Within a type = OR (matches any selected value).
  // Status meaning: 'solved' = solved; 'attempted' = has code but not solved; 'not-started' = nothing.
  let filtered = dsaApplyFilters(allProblems, progress);

  // Apply sort
  if (dsaSortMode === 'difficulty-asc' || dsaSortMode === 'difficulty-desc') {
    const ord = { 'Easy': 0, 'Medium': 1, 'Hard': 2 };
    const dir = dsaSortMode === 'difficulty-asc' ? 1 : -1;
    filtered = [...filtered].sort((a, b) => dir * ((ord[a.difficulty] ?? 9) - (ord[b.difficulty] ?? 9)));
  } else if (dsaSortMode === 'alpha') {
    filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
  } else if (dsaSortMode === 'unsolved-first') {
    filtered = [...filtered].sort((a, b) => {
      const aDone = progress[a.id]?.solved ? 1 : 0;
      const bDone = progress[b.id]?.solved ? 1 : 0;
      return aDone - bDone;
    });
  }

  contentEl.innerHTML = `
    <div style="max-width:80%;margin:0 auto;">
      <div class="dsa-header">
        <div>
          <h1 style="font-size:26px;border:none;margin-bottom:2px;">💻 DSA Coding Practice</h1>
          <p style="color:var(--text-secondary);font-size:14px;">Google's most asked Data Structures & Algorithms problems</p>
        </div>
        <div style="display:flex;gap:10px;align-items:center;flex-shrink:0;">
          ${(() => {
            const next = dsaPickContinueProblem();
            if (!next) return '';
            const label = next.kind === 'resume' ? '▶ Continue' : '▶ Start next';
            const safeTitle = next.problem.title.replace(/"/g, '&quot;');
            const tip = (next.kind === 'resume' ? 'Resume: ' : 'Start: ') + safeTitle;
            return `<button class="dsa-continue-btn" onclick="dsaContinue()" title="${tip}">${label}<span class="dsa-continue-title">${next.problem.title}</span></button>`;
          })()}
          <button onclick="showMotivation()" style="padding:6px 14px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;font-size:13px;transition:all 0.15s;white-space:nowrap;" onmouseover="this.style.borderColor='var(--accent)';this.style.color='var(--accent)'" onmouseout="this.style.borderColor='var(--border)';this.style.color='var(--text)'">💪 Motivation</button>
          <button class="dsa-add-btn" onclick="toggleDSAAddForm()">+ Add Question</button>
        </div>
      </div>
      <div id="dsaAddFormWrap" style="display:none;"></div>

      <div class="dsa-stats-bar">
        <div class="dsa-stat">
          <div class="num" style="color:var(--accent);">${total > 0 ? Math.round((solved / total) * 100) : 0}<small style="font-size:14px;opacity:0.5;">%</small></div>
          <div class="label">Overall</div>
        </div>
        <div class="dsa-stat">
          <div class="num" style="color:var(--accent);">${solved}<small style="font-size:14px;opacity:0.5;">/${total}</small></div>
          <div class="label">Solved</div>
        </div>
        <div class="dsa-stat">
          <div class="num" style="color:#3b82f6;">${easySolved}<small style="font-size:14px;opacity:0.5;">/${easyTotal}</small></div>
          <div class="label">Easy</div>
        </div>
        <div class="dsa-stat">
          <div class="num" style="color:#f59e0b;">${medSolved}<small style="font-size:14px;opacity:0.5;">/${medTotal}</small></div>
          <div class="label">Medium</div>
        </div>
        <div class="dsa-stat">
          <div class="num" style="color:#ef4444;">${hardSolved}<small style="font-size:14px;opacity:0.5;">/${hardTotal}</small></div>
          <div class="label">Hard</div>
        </div>
        <div class="dsa-stat">
          <div class="num">${attempted}</div>
          <div class="label">Attempted</div>
        </div>
      </div>

      <div class="dsa-search-wrap">
        <input type="text" id="dsaSearchInput" class="dsa-search-input" placeholder="Search by title, category, difficulty, tag, or company…" value="${(dsaSearchQuery || '').replace(/"/g,'&quot;')}" oninput="dsaOnSearchInput(event)" autocomplete="off">
        <button class="dsa-search-clear ${dsaSearchQuery ? 'visible' : ''}" id="dsaSearchClear" onclick="dsaClearSearch()" title="Clear">&#10005;</button>
      </div>

      <div class="dsa-filter-row">
        <strong>Filters:</strong>
        ${dsaBuildFilterDropdown('diff', '🎚 Difficulty', [
          { value: 'Easy', count: allProblems.filter(p => p.difficulty === 'Easy').length },
          { value: 'Medium', count: allProblems.filter(p => p.difficulty === 'Medium').length },
          { value: 'Hard', count: allProblems.filter(p => p.difficulty === 'Hard').length },
        ], dsaDiffSet)}
        ${dsaBuildFilterDropdown('status', '⚡ Status', [
          { value: 'not-started', label: 'Not started', count: allProblems.filter(p => !progress[p.id]).length },
          { value: 'attempted',   label: 'Attempted',   count: allProblems.filter(p => progress[p.id]?.code && !progress[p.id]?.solved).length },
          { value: 'solved',      label: 'Solved',      count: allProblems.filter(p => progress[p.id]?.solved).length },
          { value: 'skipped',     label: 'Skipped',     count: allProblems.filter(p => progress[p.id]?.skipped).length },
        ], dsaStatusSet)}
        ${(() => {
          const counts = {};
          for (const p of allProblems) for (const c of (p.companies || [])) counts[c] = (counts[c] || 0) + 1;
          const opts = Object.keys(counts).sort((a,b) => counts[b] - counts[a]).map(c => ({ value: c, count: counts[c] }));
          return dsaBuildFilterDropdown('company', '🏢 Companies', opts, dsaCompanySet, true);
        })()}
        <button class="dsa-important-filter ${dsaImportantOnly ? 'active' : ''}" id="dsaImportantFilterBtn" onclick="dsaToggleImportantFilter()">&#9733; Important <span class="badge">${allProblems.filter(p => progress[p.id]?.important).length}</span></button>
        ${(() => {
          const counts = {};
          for (const p of allProblems) for (const t of (p.tags || [])) counts[t] = (counts[t] || 0) + 1;
          const opts = Object.keys(counts).sort((a,b) => counts[b] - counts[a]).map(t => ({ value: t, count: counts[t] }));
          return dsaBuildFilterDropdown('tag', '🏷 Topics', opts, dsaTagSet, true);
        })()}
      </div>

      <div class="dsa-active-filters" id="dsaActiveFilters">${dsaBuildActiveChipsHTML()}</div>

      <div class="dsa-toolbar">
        <select class="dsa-sort-select" onchange="dsaSetSort(this.value)">
          <option value="default" ${dsaSortMode === 'default' ? 'selected' : ''}>Sort: Default</option>
          <option value="difficulty-asc" ${dsaSortMode === 'difficulty-asc' ? 'selected' : ''}>Sort: Easy → Hard</option>
          <option value="difficulty-desc" ${dsaSortMode === 'difficulty-desc' ? 'selected' : ''}>Sort: Hard → Easy</option>
          <option value="alpha" ${dsaSortMode === 'alpha' ? 'selected' : ''}>Sort: A → Z</option>
          <option value="unsolved-first" ${dsaSortMode === 'unsolved-first' ? 'selected' : ''}>Sort: Unsolved first</option>
        </select>
        <span class="dsa-group-controls">
          <button onclick="dsaExpandAll()" title="Expand all groups">⊞ Expand all</button>
          <button onclick="dsaCollapseAll()" title="Collapse all groups">⊟ Collapse all</button>
        </span>
        <span class="dsa-results-info" id="dsaResultsInfo">
          Showing <strong>${filtered.length}</strong> of ${total}
          ${(dsaSearchQuery || dsaDiffSet.length || dsaStatusSet.length || dsaCompanySet.length || dsaTagSet.length) ? ' &middot; <a href="javascript:dsaResetFilters()" style="color:var(--accent);text-decoration:none;">reset</a>' : ''}
        </span>
      </div>

      <div id="dsaListContainer"></div>
    </div>`;
  // Defer the (up to ~385-row) list build one frame so the page chrome paints
  // first; content-visibility:auto then keeps offscreen rows cheap.
  requestAnimationFrame(() => {
    const _list = document.getElementById('dsaListContainer');
    if (_list) _list.innerHTML = dsaBuildGroupsHTML(filtered, progress);
  });
  document.getElementById('contentWrapper').scrollTo({ top: 0, behavior: 'instant' });
}

function toggleDSAAddForm() {
  const wrap = document.getElementById('dsaAddFormWrap');
  if (!wrap) return;
  if (wrap.style.display !== 'none') { wrap.style.display = 'none'; wrap.innerHTML = ''; return; }

  const allProblems = getAllDSAProblems();
  const existingCats = [...new Set(allProblems.map(p => p.category))];
  const existingTags = [...new Set(allProblems.flatMap(p => p.tags || []))].sort();
  wrap.style.display = 'block';
  wrap.innerHTML = `
    <div class="dsa-add-form">
      <div class="dsa-add-form-header">
        <h3>Add a New Question</h3>
        <p>Saved locally. Appears in your problem list and counts toward stats.</p>
      </div>
      <div class="dsa-add-form-body">
        <div class="dsa-add-form-section">
          <div class="dsa-add-form-section-title">Basic Info</div>
          <label>Title *</label>
          <input id="dsaAddTitle" placeholder="e.g. Merge K Sorted Lists">
          <div class="row-3" style="margin-top:2px;">
            <div>
              <label>Difficulty *</label>
              <select id="dsaAddDiff">
                <option value="Easy">Easy</option>
                <option value="Medium" selected>Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div>
              <label>Category *</label>
              <input id="dsaAddCat" list="dsaCatList" placeholder="e.g. Trees, DP...">
              <datalist id="dsaCatList">${existingCats.map(c => '<option value="'+c+'">').join('')}</datalist>
            </div>
            <div>
              <label>Link</label>
              <input id="dsaAddLink" placeholder="https://leetcode.com/...">
            </div>
          </div>
        </div>

        <div class="dsa-add-form-section">
          <div class="dsa-add-form-section-title">Tags</div>
          <div style="position:relative;">
            <div id="dsaSelectedTags" style="display:flex;flex-wrap:wrap;gap:4px;min-height:24px;margin-bottom:6px;"></div>
            <input id="dsaAddTags" placeholder="Search tags or type new ones (comma-separated)..." onfocus="document.getElementById('dsaTagDropdown').style.display='block'" oninput="filterDSATags(this.value)">
            <div id="dsaTagDropdown" style="display:none;position:absolute;z-index:10;left:0;right:0;max-height:160px;overflow-y:auto;background:var(--bg);border:1px solid var(--border);border-radius:8px;box-shadow:0 4px 16px var(--shadow);margin-top:2px;">
              ${existingTags.map(t => `<div class="dsa-tag-option" data-tag="${t.replace(/"/g,'&quot;')}" onclick="pickDSATag('${t.replace(/'/g, "\\'")}')" style="padding:7px 14px;cursor:pointer;font-size:13px;display:flex;align-items:center;gap:8px;transition:background 0.1s;">
                <span class="dsa-tag-check" style="width:16px;text-align:center;color:var(--accent);font-weight:bold;"></span>${t}
              </div>`).join('')}
            </div>
          </div>
        </div>

        <div class="dsa-add-form-section">
          <div class="dsa-add-form-section-title">Problem Details</div>
          <label>Description</label>
          <textarea id="dsaAddDesc" rows="3" placeholder="Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target."></textarea>
          <label>Examples</label>
          <textarea id="dsaAddExamples" rows="2" placeholder="Input: nums = [2,7,11,15], target = 9&#10;Output: [0,1]"></textarea>
        </div>

        <div class="dsa-add-form-section">
          <div class="dsa-add-form-section-title">Starter Code</div>
          <textarea id="dsaAddCode" rows="8" style="font-family:'JetBrains Mono','Fira Code',monospace;font-size:13px;background:#0f172a;color:#e2e8f0;border-color:#334155;" placeholder="public class Main {&#10;    public static void main(String[] args) {&#10;        // your code here&#10;    }&#10;}"></textarea>
          <div class="dsa-field-hint">Java 22 (OpenJDK). Class must be named <code>Main</code>.</div>
        </div>
      </div>

      <div class="dsa-add-actions">
        <button class="cancel" onclick="toggleDSAAddForm()">Cancel</button>
        <button class="save" onclick="saveNewDSAProblem()">Add Question</button>
      </div>
    </div>`;
  wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  document.getElementById('dsaAddTitle').focus();
}

function getDSASelectedTags() {
  const input = document.getElementById('dsaAddTags');
  return input.dataset.tags ? input.dataset.tags.split(',').filter(Boolean) : [];
}
function setDSASelectedTags(tags) {
  const input = document.getElementById('dsaAddTags');
  input.dataset.tags = tags.join(',');
  input.value = '';
  // Render chips
  const container = document.getElementById('dsaSelectedTags');
  if (container) container.innerHTML = tags.map(t =>
    `<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 10px;border-radius:12px;font-size:12px;background:var(--accent);color:#fff;">
      ${t}<span onclick="removeDSATag('${t.replace(/'/g,"\\'")}')" style="cursor:pointer;font-size:14px;line-height:1;">&times;</span>
    </span>`
  ).join('');
  // Update checkmarks
  document.querySelectorAll('.dsa-tag-option').forEach(el => {
    const check = el.querySelector('.dsa-tag-check');
    if (check) check.textContent = tags.includes(el.dataset.tag) ? '✓' : '';
  });
}
function pickDSATag(tag) {
  const tags = getDSASelectedTags();
  const idx = tags.indexOf(tag);
  if (idx >= 0) tags.splice(idx, 1); else tags.push(tag);
  setDSASelectedTags(tags);
}
function removeDSATag(tag) {
  const tags = getDSASelectedTags().filter(t => t !== tag);
  setDSASelectedTags(tags);
}
function filterDSATags(query) {
  const q = query.toLowerCase();
  document.querySelectorAll('.dsa-tag-option').forEach(el => {
    el.style.display = el.dataset.tag.toLowerCase().includes(q) ? '' : 'none';
  });
  document.getElementById('dsaTagDropdown').style.display = 'block';
}
// Close dropdown when clicking outside
document.addEventListener('click', function(e) {
  const dd = document.getElementById('dsaTagDropdown');
  if (dd && !e.target.closest('#dsaTagDropdown') && e.target.id !== 'dsaAddTags') dd.style.display = 'none';
});

function saveNewDSAProblem() {
  const title = document.getElementById('dsaAddTitle').value.trim();
  const difficulty = document.getElementById('dsaAddDiff').value;
  const category = document.getElementById('dsaAddCat').value.trim();
  if (!title) { document.getElementById('dsaAddTitle').focus(); return showToast('Missing title', 'Please enter a question title', '⚠️'); }
  if (!category) { document.getElementById('dsaAddCat').focus(); return showToast('Missing category', 'Please enter a category', '⚠️'); }

  const typedTags = document.getElementById('dsaAddTags').value.split(',').map(t => t.trim()).filter(Boolean);
  const selectedTags = getDSASelectedTags();
  const tags = [...new Set([...selectedTags, ...typedTags])];
  const link = document.getElementById('dsaAddLink').value.trim();
  const description = document.getElementById('dsaAddDesc').value.trim() || 'No description provided.';
  const examples = (document.getElementById('dsaAddExamples')?.value || '').trim();
  const starterCode = document.getElementById('dsaAddCode').value || 'public class Main {\n    public static void main(String[] args) {\n        // your code here\n    }\n}';

  const id = 'custom-' + Date.now() + '-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
  const problem = { id, title, category, difficulty, link: link || '', tags, description, examples, starterCode, _custom: true };

  const custom = getCustomDSAProblems();
  custom.push(problem);
  saveCustomDSAProblems(custom);

  showToast('Question Added', title, '✓');
  const scrollPos = document.getElementById('contentWrapper').scrollTop;
  showDSAPractice();
  document.getElementById('contentWrapper').scrollTop = scrollPos;
}

function deleteCustomDSA(id) {
  const custom = getCustomDSAProblems();
  const problem = custom.find(p => p.id === id);
  if (!problem) return;
  if (!confirm(`Delete "${problem.title}"?`)) return;
  saveCustomDSAProblems(custom.filter(p => p.id !== id));
  // Also clean up progress for this problem
  const progress = getDSAProgress();
  delete progress[id];
  saveDSAProgress(progress);
  showToast('Deleted', problem.title, '↺');
  const scrollPos = document.getElementById('contentWrapper').scrollTop;
  showDSAPractice();
  document.getElementById('contentWrapper').scrollTop = scrollPos;
}

function dsaFormatExamples(raw) {
  if (!raw?.trim()) return '';
  // Parse examples string into structured Input/Output/Explanation blocks
  const lines = raw.split('\n');
  let number = 1;
  const openExample = () => `<div class="dsa-example-block"><span class="dsa-example-title">Example ${number++}</span>`;
  let html = openExample();
  let hasContent = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith('Input:')) {
      if (hasContent) html += '</div>' + openExample();
      html += '<span class="dsa-example-label input">Input</span><div class="dsa-example-code">' + escapeHTML(trimmed.slice(6).trim()) + '</div>';
      hasContent = true;
    } else if (trimmed.startsWith('Output:')) {
      html += '<span class="dsa-example-label output">Output</span><div class="dsa-example-code">' + escapeHTML(trimmed.slice(7).trim()) + '</div>';
    } else if (trimmed.startsWith('Explanation:')) {
      html += '<span class="dsa-example-label explain">Explanation</span><div class="dsa-example-code">' + escapeHTML(trimmed.slice(12).trim()) + '</div>';
    } else {
      html += '<div class="dsa-example-code">' + escapeHTML(trimmed) + '</div>';
      hasContent = true;
    }
  }
  html += '</div>';
  return html;
}

function escapeHTML(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function dsaUpdateLineNumbers() {
  const editor = document.getElementById('dsaCodeEditor');
  const gutter = document.getElementById('dsaLineNums');
  if (!editor || !gutter) return;
  const lineCount = editor.value.split('\n').length;
  let html = '';
  for (let i = 1; i <= lineCount; i++) html += '<div>' + i + '</div>';
  gutter.innerHTML = html;
}

function dsaSyncLineScroll() {
  const editor = document.getElementById('dsaCodeEditor');
  const gutter = document.getElementById('dsaLineNums');
  if (editor && gutter) gutter.scrollTop = editor.scrollTop;
}

function dsaRevealCaret(editor) {
  if (document.activeElement !== editor || !editor.clientHeight) return;

  const caret = editor.selectionDirection === 'backward' ? editor.selectionStart : editor.selectionEnd;
  const line = editor.value.slice(0, caret).split('\n').length - 1;
  const gutter = document.getElementById('dsaLineNums');
  const row = gutter.children[line]?.getBoundingClientRect();
  if (!row) return;
  const top = row.top - gutter.getBoundingClientRect().top + gutter.scrollTop;
  const height = row.height;
  const margin = 4;
  const scrollDelta = (row, start, end) => {
    if (row < start + margin) return row - start - margin;
    if (row + height > end - margin) return row + height - end + margin;
    return 0;
  };

  const delta = scrollDelta(top, editor.scrollTop, editor.scrollTop + editor.clientHeight);
  if (delta) editor.scrollTop += delta;
  dsaSyncLineScroll();

  // The textarea itself can also be partly outside the viewport in a stacked layout.
  const frame = editor.closest('.dsa-fullscreen')
    ? editor.closest('.dsa-split')
    : document.getElementById('contentWrapper');
  const frameTop = frame.getBoundingClientRect().top + frame.clientTop;
  const rowTop = editor.getBoundingClientRect().top + top - editor.scrollTop;
  const frameDelta = scrollDelta(rowTop, frameTop, frameTop + frame.clientHeight);
  if (frameDelta) frame.scrollTo({ top: frame.scrollTop + frameDelta, behavior: 'instant' });
}

async function showDSAProblem(id) {
  // Custom (user-authored) problems carry their own starterCode so we only need
  // the shared lookup for built-in problems. The metadata index must load before
  // the starter-code file (which augments DSA_PROBLEMS).
  try { await ensureDsaIndex(); } catch (e) { console.warn(e); }
  try { await ensureDsaFullData(); } catch (e) { console.warn(e); }

  const allProblems = getAllDSAProblems();
  const problem = allProblems.find(p => p.id === id);
  if (!problem) return;

  dsaLeaveChapterView(problem.title);
  // Stop any existing timer
  dsaStopTimer();

  dsaCurrentProblem = id;
  currentPage = 'dsa-problem';

  pushHash('dsa-problem-' + id);

  const progress = getDSAProgress();
  const saved = progress[id] || {};
  const code = saved.code || problem.starterCode;
  // Scratch pad replaces the older Notes field; migrate prior content once.
  const scratch = saved.scratch || saved.notes || '';

  // Category progress + prev/next scoped to the filtered view the user just
  // clicked from. The practice list numbers rows per-category within the
  // active filter (#1…#N), so using the full global list here made the
  // counter and arrows disagree with what the user saw. Fall back to the
  // unfiltered category if this problem is filtered out (e.g. opened via
  // direct hash).
  const catProblems = allProblems.filter(p => p.category === problem.category);
  const catSolved = catProblems.filter(p => progress[p.id]?.solved).length;
  const visibleInCat = dsaApplyFilters(allProblems, progress)
    .filter(p => p.category === problem.category);
  const navList = visibleInCat.some(p => p.id === id) ? visibleInCat : catProblems;
  const currentIdx = navList.findIndex(p => p.id === id);
  const prevProblem = currentIdx > 0 ? navList[currentIdx - 1] : null;
  const nextProblem = currentIdx < navList.length - 1 ? navList[currentIdx + 1] : null;

  // Restore timer from saved progress
  dsaTimerSeconds = saved.timerSeconds || 0;
  dsaTimerRunning = false;

  const contentEl = document.getElementById('content');

  const renderMd = (md) => (typeof marked !== 'undefined')
    ? marked.parse(md)
    : md.replace(/`([^`]+)`/g, '<code>$1</code>')
         .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
         .replace(/\*([^*]+)\*/g, '<em>$1</em>')
         .replace(/\n/g, '<br>');

  // Split description: first paragraph = problem statement, rest = hint.
  // An explicit `hint` field on the problem takes priority over auto-split.
  const rawDesc = problem.description || '';
  const splitIdx = rawDesc.indexOf('\n\n');
  const problemText = splitIdx > 0 ? rawDesc.slice(0, splitIdx) : rawDesc;
  const autoHint = splitIdx > 0 ? rawDesc.slice(splitIdx + 2) : '';
  const hintText = problem.hint || autoHint;
  const descHtml = renderMd(problemText);
  const hintHtml = hintText ? renderMd(hintText) : '';
  const hintUsed = saved.hintUsed || false;
  const diffClass = problem.difficulty.toLowerCase();
  const examplesHtml = dsaFormatExamples(problem.examples);
  const fullscreen = contentEl.classList.contains('dsa-fullscreen');

  contentEl.innerHTML = `
    <div class="dsa-problem-page">
      <div class="dsa-nav-row">
        <button type="button" class="dsa-back-btn" onclick="showDSAPractice()">&#8592; Problems</button>
        <div class="dsa-problem-heading">
          <h1>${escapeHTML(problem.title)}</h1>
          <span class="dsa-diff-badge ${diffClass}">${problem.difficulty}</span>
          <span class="dsa-solved-pill" id="dsaSolvedPill"${saved.solved ? '' : ' hidden'} title="${dsaFormatSolvedDateAbsolute(saved.solvedDate)}">&#10003; Solved</span>
        </div>
        <button type="button" class="dsa-important-btn ${saved.important ? 'active' : ''}" id="dsaImportantBtn" onclick="dsaToggleImportant('${id}')" aria-pressed="${!!saved.important}" title="${saved.important ? 'Marked as important' : 'Mark as important'}"><span aria-hidden="true">${saved.important ? '&#9733;' : '&#9734;'}</span> Important</button>
        <button type="button" class="dsa-skip-btn" onclick="dsaSkipProblem()" title="Skip to next unsolved">Skip</button>
        <div class="dsa-nav-btns" role="group" aria-label="Problem navigation">
          <button type="button" class="dsa-nav-btn" onclick="showDSAProblem('${prevProblem ? prevProblem.id : ''}')" ${!prevProblem ? 'disabled' : ''} aria-label="Previous problem">&#8592;</button>
          <span class="dsa-nav-counter" title="${problem.category}">${currentIdx + 1}/${navList.length}</span>
          <button type="button" class="dsa-nav-btn" onclick="showDSAProblem('${nextProblem ? nextProblem.id : ''}')" ${!nextProblem ? 'disabled' : ''} aria-label="Next problem">&#8594;</button>
        </div>
        <button type="button" class="dsa-fs-exit" onclick="dsaToggleFullscreen()" id="dsaFsExit">&#10005; Exit Fullscreen</button>
      </div>

      <div class="dsa-split">
        <!-- Left pane: problem description -->
        <div class="dsa-split-left" id="dsaSplitLeft">
          <div class="dsa-pane-header">
            <div class="dsa-problem-meta">
              ${problem.tags.map(t => `<span class="dsa-tag">${t}</span>`).join('')}
              ${(problem.companies || []).map(c => `<span class="dsa-company-tag" title="Asked at ${c}">${c}</span>`).join('')}
              <span class="dsa-cat-progress"><strong>${catSolved}</strong>/${catProblems.length} ${problem.category}</span>
              ${problem.link ? `<a class="dsa-link" href="${escapeHTML(problem.link).replace(/"/g, '&quot;')}" target="_blank" rel="noopener">${/^https?:\/\/(?:www\.)?leetcode\.com\//i.test(problem.link) ? 'LeetCode' : 'Problem source'} &#8599;</a>` : ''}
            </div>
          </div>
          <div class="dsa-pane-section">
            <h2><button type="button" class="dsa-desc-toggle" onclick="dsaToggleDesc(this)" aria-expanded="true" aria-controls="dsaDescBody">
              Description
              <span class="chevron" aria-hidden="true"></span>
            </button></h2>
            <div class="dsa-desc-body" id="dsaDescBody">
              <div class="dsa-description">${descHtml}</div>
            </div>
          </div>
          ${examplesHtml ? `<div class="dsa-pane-section">
            <h2>Examples</h2>
            ${examplesHtml}
          </div>` : ''}
          ${hintHtml ? `<div class="dsa-pane-section dsa-hint-section">
            <div class="dsa-hint-header">
              <h2>Hint</h2>
              ${hintUsed ? '<span class="dsa-hint-used-badge">used</span>' : ''}
            </div>
            <div class="dsa-hint-body ${hintUsed ? 'revealed' : ''}" id="dsaHintBody">
              <div class="dsa-hint-content">${hintHtml}</div>
            </div>
            ${!hintUsed ? `<button class="dsa-hint-btn" id="dsaHintBtn" onclick="dsaRevealHint('${id}')">Show Hint</button>` : ''}
          </div>` : ''}

          <!-- Collapsible scratch / rough-work pad (left pane, below Hint) -->
          <details class="dsa-pane-section dsa-scratch-section" id="dsaScratchWrap"${scratch ? ' open' : ''}>
            <summary class="dsa-scratch-summary">
              <strong>Scratch pad</strong>
              <span class="dsa-scratch-saved" id="dsaScratchSaved">Saved</span>
            </summary>
            <textarea class="dsa-scratch" id="dsaScratch" aria-label="Scratch pad" spellcheck="false" placeholder="Outline your approach, complexity, and edge cases.">${escapeCode(scratch)}</textarea>
          </details>

          <!-- Output (left pane, below scratch) -->
          <div class="dsa-pane-section dsa-output-section">
            <div class="dsa-output-header">
              <h2>Output</h2>
              <button type="button" class="dsa-output-clear" onclick="dsaClearOutput()" aria-label="Clear output"${saved.lastOutput ? '' : ' disabled'}>Clear</button>
            </div>
            <div class="dsa-output${saved.lastOutput ? '' : ' idle'}" id="dsaOutput">${escapeHTML(saved.lastOutput || 'Run your code to see output here.')}</div>
            <div class="dsa-test-results-wrap" id="dsaTestResultsWrap"></div>
          </div>
        </div>

        <!-- Draggable divider -->
        <div class="dsa-split-divider" id="dsaSplitDivider"></div>

        <!-- Right pane: editor only -->
        <div class="dsa-split-right">
          <div class="dsa-editor-wrap">
            <div class="dsa-editor-toolbar">
              <span class="lang">Java</span>
              <div class="dsa-timer-wrap" role="group" aria-label="Practice timer">
                <span class="dsa-timer" id="dsaTimer">${dsaFormatTime(dsaTimerSeconds)}</span>
                <button type="button" class="dsa-timer-btn" id="dsaTimerBtn" onclick="dsaToggleTimer('${id}')" title="Start timer" aria-label="Start timer">&#9654;</button>
                <button type="button" class="dsa-timer-btn" onclick="dsaResetTimer('${id}')" title="Reset timer" aria-label="Reset timer">&#9201;</button>
              </div>
              <span class="dsa-save-indicator" id="dsaSaveInd">Saved</span>
              <div class="actions" role="group" aria-label="Editor actions">
                <button type="button" onclick="dsaFormatCode()" title="Format code" aria-label="Format code">{ }</button>
                <button type="button" onclick="dsaResetCode('${id}')" title="Reset to starter code" aria-label="Reset to starter code">&#8635;</button>
                <button type="button" onclick="dsaToggleFullscreen()" id="dsaFsBtn" title="Fullscreen" aria-label="Fullscreen editor" aria-pressed="${fullscreen}">&#x26F6;</button>
                <button type="button" class="run-btn" onclick="dsaRunCode()" id="dsaRunBtn" title="Run code (Ctrl+Enter)" aria-keyshortcuts="Control+Enter Meta+Enter">&#9654; Run</button>
              </div>
            </div>
            <div class="dsa-editor-area">
              <div class="dsa-line-numbers" id="dsaLineNums" aria-hidden="true"></div>
              <textarea class="dsa-editor" id="dsaCodeEditor" aria-label="Java code editor" wrap="off" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off">${escapeCode(code)}</textarea>
            </div>
          </div>
        </div>
      </div>

      <div class="dsa-hint">
        <span><kbd>Tab</kbd> Insert spaces</span>
        <span><kbd>Ctrl</kbd>+<kbd>Enter</kbd> Run code</span>
        <span><kbd>Esc</kbd> Exit fullscreen</span>
      </div>
    </div>`;
  // Jump, don't animate: .content-wrapper has smooth scrolling, so arriving from
  // deep inside a chapter visibly scrolled the new page up from the middle.
  document.getElementById('contentWrapper').scrollTo({ top: 0, behavior: 'instant' });

  // ── Line numbers ──
  dsaUpdateLineNumbers();

  // ── Set up editor behaviors ──
  const editor = document.getElementById('dsaCodeEditor');
  editor.addEventListener('scroll', dsaSyncLineScroll);
  let pendingCaretReveal = false;
  function scheduleCaretReveal() {
    if (pendingCaretReveal) return;
    pendingCaretReveal = true;
    requestAnimationFrame(() => {
      pendingCaretReveal = false;
      dsaRevealCaret(editor);
    });
  }
  editor.addEventListener('focus', scheduleCaretReveal);
  editor.addEventListener('selectionchange', scheduleCaretReveal);
  // Insert text into the editor in a way that preserves native Undo/Redo.
  // document.execCommand('insertText', ...) is the only reliable way to add
  // a script-driven edit to the browser's undo stack. Deprecated but still
  // universally supported in 2026 browsers (no replacement exists for textarea).
  function insertWithUndo(text) {
    if (document.activeElement !== editor) editor.focus();
    const ok = document.execCommand && document.execCommand('insertText', false, text);
    if (!ok) {
      // Fallback for browsers that rejected execCommand: mutate directly.
      // Undo will still break in that path but the edit goes through.
      const s = editor.selectionStart, e2 = editor.selectionEnd;
      editor.value = editor.value.substring(0, s) + text + editor.value.substring(e2);
      editor.selectionStart = editor.selectionEnd = s + text.length;
    }
  }

  // Auto-close pairs. Typing an opener inserts its close with cursor between.
  // Typing a closer when the next char is already that closer skips over it
  // (so `foo()` flows naturally without double `))`).
  const BRACKET_PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
  const CLOSERS = new Set([')', ']', '}']);

  editor.addEventListener('keydown', function(e) {
    scheduleCaretReveal();
    if (e.key === 'Tab') {
      e.preventDefault();
      insertWithUndo('    ');
      dsaAutoSave(id);
      dsaUpdateLineNumbers();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      dsaRunCode();
      return;
    }
    // ── Auto-close brackets & quotes ──
    // Skip modifiers so Ctrl+C etc. still work. Only trigger for bare keypresses.
    if (BRACKET_PAIRS[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const start = this.selectionStart;
      const end = this.selectionEnd;
      const nextChar = this.value[start] || '';
      // If next char is the same quote, treat as skip-over (don't duplicate)
      if ((e.key === '"' || e.key === "'") && nextChar === e.key && start === end) {
        e.preventDefault();
        this.selectionStart = this.selectionEnd = start + 1;
        return;
      }
      e.preventDefault();
      const close = BRACKET_PAIRS[e.key];
      if (start !== end) {
        // Wrap the current selection
        const selected = this.value.substring(start, end);
        insertWithUndo(e.key + selected + close);
      } else {
        insertWithUndo(e.key + close);
        // Place the cursor between the two characters
        this.selectionStart = this.selectionEnd = start + 1;
      }
      dsaAutoSave(id);
      dsaUpdateLineNumbers();
      return;
    }

    // ── Skip over existing closer ──
    if (CLOSERS.has(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const start = this.selectionStart;
      if (start === this.selectionEnd && this.value[start] === e.key) {
        e.preventDefault();
        this.selectionStart = this.selectionEnd = start + 1;
        return;
      }
    }

    // ── Backspace deletes both sides of a matched empty pair ──
    if (e.key === 'Backspace' && this.selectionStart === this.selectionEnd) {
      const pos = this.selectionStart;
      const prev = this.value[pos - 1];
      const next = this.value[pos];
      if (prev && next && BRACKET_PAIRS[prev] === next) {
        e.preventDefault();
        this.selectionStart = pos - 1;
        this.selectionEnd = pos + 1;
        document.execCommand('delete');
        dsaAutoSave(id);
        dsaUpdateLineNumbers();
        return;
      }
    }
    // ── Ctrl+/ — toggle line comment ──
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      const val = this.value;
      const start = this.selectionStart;
      const end = this.selectionEnd;
      const lineStart = val.lastIndexOf('\n', start - 1) + 1;
      const lineEnd = val.indexOf('\n', end);
      const block = val.substring(lineStart, lineEnd < 0 ? val.length : lineEnd);
      const lines = block.split('\n');
      const allCommented = lines.every(l => /^\s*\/\//.test(l));
      const toggled = allCommented
        ? lines.map(l => l.replace(/^(\s*)\/\/ ?/, '$1')).join('\n')
        : lines.map(l => l.replace(/^(\s*)/, '$1// ')).join('\n');
      this.selectionStart = lineStart;
      this.selectionEnd = lineEnd < 0 ? val.length : lineEnd;
      insertWithUndo(toggled);
      this.selectionStart = lineStart;
      this.selectionEnd = lineStart + toggled.length;
      dsaAutoSave(id);
      dsaUpdateLineNumbers();
      return;
    }
    // ── Ctrl+] — indent right ──
    if ((e.ctrlKey || e.metaKey) && e.key === ']') {
      e.preventDefault();
      const val = this.value;
      const start = this.selectionStart;
      const end = this.selectionEnd;
      const lineStart = val.lastIndexOf('\n', start - 1) + 1;
      const lineEnd = val.indexOf('\n', end);
      const block = val.substring(lineStart, lineEnd < 0 ? val.length : lineEnd);
      const indented = block.split('\n').map(l => '    ' + l).join('\n');
      this.selectionStart = lineStart;
      this.selectionEnd = lineEnd < 0 ? val.length : lineEnd;
      insertWithUndo(indented);
      this.selectionStart = lineStart;
      this.selectionEnd = lineStart + indented.length;
      dsaAutoSave(id);
      dsaUpdateLineNumbers();
      return;
    }
    // ── Ctrl+[ — indent left ──
    if ((e.ctrlKey || e.metaKey) && e.key === '[') {
      e.preventDefault();
      const val = this.value;
      const start = this.selectionStart;
      const end = this.selectionEnd;
      const lineStart = val.lastIndexOf('\n', start - 1) + 1;
      const lineEnd = val.indexOf('\n', end);
      const block = val.substring(lineStart, lineEnd < 0 ? val.length : lineEnd);
      const dedented = block.split('\n').map(l => l.replace(/^( {1,4}|\t)/, '')).join('\n');
      this.selectionStart = lineStart;
      this.selectionEnd = lineEnd < 0 ? val.length : lineEnd;
      insertWithUndo(dedented);
      this.selectionStart = lineStart;
      this.selectionEnd = lineStart + dedented.length;
      dsaAutoSave(id);
      dsaUpdateLineNumbers();
      return;
    }
    // ── Ctrl+D — duplicate line ──
    if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
      e.preventDefault();
      const val = this.value;
      const pos = this.selectionStart;
      const lineStart = val.lastIndexOf('\n', pos - 1) + 1;
      let lineEnd = val.indexOf('\n', pos);
      if (lineEnd < 0) lineEnd = val.length;
      const line = val.substring(lineStart, lineEnd);
      this.selectionStart = lineEnd;
      this.selectionEnd = lineEnd;
      insertWithUndo('\n' + line);
      this.selectionStart = this.selectionEnd = lineEnd + 1 + line.length;
      dsaAutoSave(id);
      dsaUpdateLineNumbers();
      return;
    }
    // ── Ctrl+Shift+K — delete line ──
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'K') {
      e.preventDefault();
      const val = this.value;
      const pos = this.selectionStart;
      const lineStart = val.lastIndexOf('\n', pos - 1) + 1;
      let lineEnd = val.indexOf('\n', pos);
      if (lineEnd < 0) lineEnd = val.length;
      else lineEnd += 1;
      this.selectionStart = lineStart;
      this.selectionEnd = lineEnd;
      document.execCommand('delete');
      dsaAutoSave(id);
      dsaUpdateLineNumbers();
      return;
    }
    // ── Auto-indent on plain Enter ──
    // Match current line's leading whitespace; if previous non-space char is an
    // opening bracket add one level; if cursor sits between { and } split onto
    // three lines with the } on its own row at the original indent.
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const val = this.value;
      const start = this.selectionStart;
      const end = this.selectionEnd;
      const lineStart = val.lastIndexOf('\n', start - 1) + 1;
      const currentLine = val.substring(lineStart, start);
      const indent = (currentLine.match(/^[ \t]*/) || [''])[0];
      const prevChar = start > 0 ? val[start - 1] : '';
      const nextChar = val[end] || '';
      const opens = prevChar === '{' || prevChar === '[' || prevChar === '(';
      const matchedClose =
        (prevChar === '{' && nextChar === '}') ||
        (prevChar === '[' && nextChar === ']') ||
        (prevChar === '(' && nextChar === ')');
      let insertBefore, insertAfter;
      if (matchedClose) {
        insertBefore = '\n' + indent + '    ';
        insertAfter = '\n' + indent;
      } else if (opens) {
        insertBefore = '\n' + indent + '    ';
        insertAfter = '';
      } else {
        insertBefore = '\n' + indent;
        insertAfter = '';
      }
      // Insert both halves so Undo sees a single edit; then move the cursor
      // back between them if the closing brace was split onto its own line.
      insertWithUndo(insertBefore + insertAfter);
      if (insertAfter) {
        this.selectionStart = this.selectionEnd = this.selectionStart - insertAfter.length;
      }
      dsaAutoSave(id);
      dsaUpdateLineNumbers();
    }
  });
  editor.addEventListener('input', function() {
    dsaAutoSave(id);
    dsaUpdateLineNumbers();
    scheduleCaretReveal();
  });

  // ── Scratch-pad auto-save (replaces the older Notes field) ──
  const scratchEl = document.getElementById('dsaScratch');
  if (scratchEl) scratchEl.addEventListener('input', function() { dsaAutoSaveScratch(id); });

  // ── Draggable split divider ──
  const divider = document.getElementById('dsaSplitDivider');
  const splitLeft = document.getElementById('dsaSplitLeft');
  if (divider && splitLeft) {
    let startX, startW;
    function onDragMove(e) {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const newW = startW + (clientX - startX);
      const container = splitLeft.parentElement;
      const min = 220, max = container.clientWidth * 0.65;
      splitLeft.style.width = Math.max(min, Math.min(max, newW)) + 'px';
    }
    function onDragEnd() {
      divider.classList.remove('dragging');
      document.removeEventListener('mousemove', onDragMove);
      document.removeEventListener('mouseup', onDragEnd);
      document.removeEventListener('touchmove', onDragMove);
      document.removeEventListener('touchend', onDragEnd);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    }
    function onDragStart(e) {
      startX = e.touches ? e.touches[0].clientX : e.clientX;
      startW = splitLeft.offsetWidth;
      divider.classList.add('dragging');
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';
      document.addEventListener('mousemove', onDragMove);
      document.addEventListener('mouseup', onDragEnd);
      document.addEventListener('touchmove', onDragMove, {passive:true});
      document.addEventListener('touchend', onDragEnd);
    }
    divider.addEventListener('mousedown', onDragStart);
    divider.addEventListener('touchstart', onDragStart, {passive:true});
  }
}

function dsaToggleFullscreen() {
  const contentEl = document.getElementById('content');
  const isFS = contentEl.classList.toggle('dsa-fullscreen');
  const button = document.getElementById('dsaFsBtn');
  button.setAttribute('aria-pressed', String(isFS));
  (isFS ? document.getElementById('dsaCodeEditor') : button).focus({ preventScroll: true });
}

function escapeCode(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function dsaAutoSave(id) {
  clearTimeout(dsaAutoSaveTimer);
  dsaAutoSaveTimer = setTimeout(() => {
    const code = document.getElementById('dsaCodeEditor').value;
    const progress = getDSAProgress();
    if (!progress[id]) progress[id] = {};
    progress[id].code = code;
    progress[id].lastEdited = new Date().toISOString();
    saveDSAProgress(progress);
    const ind = document.getElementById('dsaSaveInd');
    if (ind) { ind.classList.add('show'); setTimeout(() => ind.classList.remove('show'), 1500); }
  }, 800);
}

function dsaFormatCode() {
  const ed = document.getElementById('dsaCodeEditor');
  if (!ed) return;
  const lines = ed.value.split('\n');
  const indent = '    ';
  let depth = 0;
  const result = [];
  for (let raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) { result.push(''); continue; }
    // Only track { and } for indentation (parens/brackets balance within a line)
    const leadingCloses = (trimmed.match(/^}+/) || [''])[0].length;
    depth = Math.max(0, depth - leadingCloses);
    result.push(indent.repeat(depth) + trimmed);
    // Net brace change for subsequent lines — leading closes already applied
    const allOpens = (trimmed.match(/\{/g) || []).length;
    const allCloses = (trimmed.match(/\}/g) || []).length;
    depth = Math.max(0, depth + allOpens - (allCloses - leadingCloses));
  }
  ed.value = result.join('\n');
  ed.dispatchEvent(new Event('input'));
  if (typeof showToast === 'function') showToast('Formatted', 'Code indentation applied', '✓');
}

function dsaResetCode(id) {
  const problem = getAllDSAProblems().find(p => p.id === id);
  if (!problem) return;
  if (!confirm('Reset code to the starter template? Your current code will be lost.')) return;
  const ed = document.getElementById('dsaCodeEditor');
  ed.value = problem.starterCode;
  const progress = getDSAProgress();
  if (progress[id]) { progress[id].code = problem.starterCode; saveDSAProgress(progress); }
  // Setting .value does not fire 'input'; refresh the line-number gutter manually.
  dsaUpdateLineNumbers();
}

// Format an ISO timestamp as a compact relative string: "today", "yesterday",
// "3 days ago", "2 wks ago", or the absolute date for anything older.
// Uses calendar-day comparison (not elapsed hours) so a timestamp from
// yesterday evening reads as "yesterday" even if only 10 hours have passed.
function dsaFormatSolvedDateRelative(iso) {
  if (!iso) return '';
  const then = new Date(iso);
  if (isNaN(then.getTime())) return '';
  const now = new Date();
  const thenDay = new Date(then.getFullYear(), then.getMonth(), then.getDate());
  const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((nowDay - thenDay) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return days + ' days ago';
  if (days < 14) return '1 wk ago';
  if (days < 30) return Math.floor(days / 7) + ' wks ago';
  if (days < 60) return '1 mo ago';
  if (days < 365) return Math.floor(days / 30) + ' mos ago';
  if (days < 730) return '1 yr ago';
  return Math.floor(days / 365) + ' yrs ago';
}
function dsaFormatSolvedDateAbsolute(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return 'Solved ' + d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function dsaToggleImportant(id) {
  const progress = getDSAProgress();
  if (!progress[id]) progress[id] = {};
  progress[id].important = !progress[id].important;
  saveDSAProgress(progress);
  const btn = document.getElementById('dsaImportantBtn');
  if (btn) {
    btn.classList.toggle('active', progress[id].important);
    btn.firstElementChild.textContent = progress[id].important ? '\u2605' : '\u2606';
    btn.setAttribute('aria-pressed', String(progress[id].important));
    btn.title = progress[id].important ? 'Marked as important' : 'Mark as important';
  }
}

function dsaToggleImportantFilter() {
  dsaImportantOnly = !dsaImportantOnly;
  saveDSAView();
  dsaRefreshList();
  dsaRefreshActiveChips();
  const btn = document.getElementById('dsaImportantFilterBtn');
  if (btn) btn.classList.toggle('active', dsaImportantOnly);
}

function dsaRevealHint(id) {
  const progress = getDSAProgress();
  if (!progress[id]) progress[id] = {};
  progress[id].hintUsed = true;
  saveDSAProgress(progress);
  const body = document.getElementById('dsaHintBody');
  if (body) body.classList.add('revealed');
  const btn = document.getElementById('dsaHintBtn');
  if (btn) btn.remove();
  const header = document.querySelector('.dsa-hint-header');
  if (header && !header.querySelector('.dsa-hint-used-badge')) {
    const badge = document.createElement('span');
    badge.className = 'dsa-hint-used-badge';
    badge.textContent = 'used';
    header.appendChild(badge);
  }
}

function dsaSkipProblem() {
  if (!dsaCurrentProblem) return;
  const allProblems = getAllDSAProblems();
  const progress = getDSAProgress();
  const problem = allProblems.find(p => p.id === dsaCurrentProblem);
  if (!problem) return;
  if (!progress[dsaCurrentProblem]) progress[dsaCurrentProblem] = {};
  progress[dsaCurrentProblem].skipped = true;
  saveDSAProgress(progress);
  const catList = allProblems.filter(p => p.category === problem.category);
  const idx = catList.findIndex(p => p.id === dsaCurrentProblem);
  const next = catList.slice(idx + 1).find(p => !progress[p.id]?.solved);
  if (next) {
    showDSAProblem(next.id);
  } else if (typeof showToast === 'function') {
    showToast('End of category', 'No more unsolved problems in ' + problem.category, '🏁');
  }
}

function dsaToggleSolved(id) {
  const progress = getDSAProgress();
  if (!progress[id]) progress[id] = {};
  progress[id].solved = !progress[id].solved;
  if (progress[id].solved) progress[id].solvedDate = new Date().toISOString();
  else delete progress[id].solvedDate;
  // Save current code too
  const editor = document.getElementById('dsaCodeEditor');
  if (editor) progress[id].code = editor.value;
  saveDSAProgress(progress);
  if (progress[id].solved && interactiveMode) addXP(15, 'Solved DSA problem');
  const badge = document.getElementById('dsaSolvedPill');
  if (badge && dsaCurrentProblem === id) {
    badge.hidden = !progress[id].solved;
    badge.title = dsaFormatSolvedDateAbsolute(progress[id].solvedDate);
  }
}

// ─── Timer functions ───
function dsaFormatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function dsaToggleTimer(id) {
  if (dsaTimerRunning) {
    dsaPauseTimer(id);
  } else {
    dsaStartTimer(id);
  }
}

function dsaStartTimer(id) {
  dsaTimerRunning = true;
  const btn = document.getElementById('dsaTimerBtn');
  if (btn) { btn.innerHTML = '&#10074;&#10074;'; btn.classList.add('running'); btn.title = 'Pause timer'; btn.setAttribute('aria-label', btn.title); }
  dsaTimerInterval = setInterval(() => {
    dsaTimerSeconds++;
    const display = document.getElementById('dsaTimer');
    if (display) display.textContent = dsaFormatTime(dsaTimerSeconds);
    // Auto-save timer every 10 seconds
    if (dsaTimerSeconds % 10 === 0) dsaSaveTimer(id);
  }, 1000);
}

function dsaPauseTimer(id) {
  dsaTimerRunning = false;
  clearInterval(dsaTimerInterval);
  dsaTimerInterval = null;
  const btn = document.getElementById('dsaTimerBtn');
  if (btn) { btn.innerHTML = '&#9654;'; btn.classList.remove('running'); btn.title = 'Start timer'; btn.setAttribute('aria-label', btn.title); }
  dsaSaveTimer(id);
}

function dsaStopTimer() {
  dsaTimerRunning = false;
  clearInterval(dsaTimerInterval);
  dsaTimerInterval = null;
  // Save final time for current problem
  if (dsaCurrentProblem && dsaTimerSeconds > 0) {
    dsaSaveTimer(dsaCurrentProblem);
  }
}

function dsaResetTimer(id) {
  dsaPauseTimer(id);
  dsaTimerSeconds = 0;
  const display = document.getElementById('dsaTimer');
  if (display) display.textContent = dsaFormatTime(0);
  dsaSaveTimer(id);
}

function dsaSaveTimer(id) {
  const progress = getDSAProgress();
  if (!progress[id]) progress[id] = {};
  progress[id].timerSeconds = dsaTimerSeconds;
  saveDSAProgress(progress);
}

// ─── Collapsible description ───
function dsaToggleDesc(button) {
  const body = document.getElementById(button.getAttribute('aria-controls'));
  body.hidden = !body.hidden;
  button.setAttribute('aria-expanded', String(!body.hidden));
}

function dsaClearOutput() {
  const output = document.getElementById('dsaOutput');
  output.className = 'dsa-output idle';
  output.textContent = 'Run your code to see output here.';
  document.getElementById('dsaTestResultsWrap').classList.remove('visible');
  document.querySelector('.dsa-output-clear').disabled = true;
}

// ─── Scratch-pad auto-save (replaces the older Notes field) ───
let dsaScratchSaveTimer = null;
function dsaAutoSaveScratch(id) {
  clearTimeout(dsaScratchSaveTimer);
  dsaScratchSaveTimer = setTimeout(() => {
    const el = document.getElementById('dsaScratch');
    if (!el) return;
    const progress = getDSAProgress();
    if (!progress[id]) progress[id] = {};
    progress[id].scratch = el.value;
    // Notes field is gone; clear it so progress export doesn't carry stale data.
    if (progress[id].notes !== undefined) delete progress[id].notes;
    saveDSAProgress(progress);
    const ind = document.getElementById('dsaScratchSaved');
    if (ind) { ind.classList.add('show'); setTimeout(() => ind.classList.remove('show'), 1500); }
  }, 800);
}

// ─── Test runner: parse expected outputs from `// expected` comments in main() ───
// Handles three conventions used across the problem set:
//   1. Same line:    System.out.println(x);  // expected
//   2. Next line:    System.out.println(x);
//                    // expected
//   3. Multi-line args:
//                    System.out.println(foo(a,
//                        b));   // expected
function dsaParseExpectedFromCode(code) {
  const tests = [];
  const lines = code.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.match(/System\.out\.println\s*\(/)) continue;

    // Walk forward until we find the line that closes the statement (ends with ';')
    let end = i;
    while (end < lines.length) {
      const codePart = lines[end].split('//')[0].trimEnd();
      if (codePart.endsWith(';')) break;
      end++;
    }
    if (end >= lines.length) continue;

    // Pattern 1 / 3: `; // expected` on the closing line
    const inlineMatch = lines[end].match(/;\s*\/\/\s*(.+?)\s*$/);
    if (inlineMatch) {
      tests.push(dsaCleanExpected(inlineMatch[1]));
      i = end;
      continue;
    }

    // Pattern 2: `// expected` on the next non-empty line
    for (let j = end + 1; j < lines.length; j++) {
      const next = lines[j].trim();
      if (next === '') continue;
      const cmtMatch = next.match(/^\/\/\s*(.+?)\s*$/);
      if (cmtMatch) {
        tests.push(dsaCleanExpected(cmtMatch[1]));
        i = j;
      }
      break; // stop after first non-empty line either way
    }
  }
  return tests;
}

// Strip a trailing human-readable annotation like "3 (5+5+5)" → "3"
// (only when there's whitespace before the `(`, so we don't damage
// real outputs like "(0,0,0)" or "[(1,2)]")
function dsaCleanExpected(s) {
  return (s || '').trim().replace(/\s+\([^)]*\)\s*$/, '').trim();
}

// Forgiving comparison: trim + collapse whitespace, and ignore spacing around
// brackets/parens/commas so [1, 2, 3] and [1,2,3] compare equal. Java's
// Arrays.toString / List.toString always add a space after each comma, but
// expected-output comments in the starter code often don't.
function dsaNormalizeLine(s) {
  return (s || '').trim()
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ',')
    .replace(/\s*\(\s*/g, '(')
    .replace(/\s*\)\s*/g, ')')
    .replace(/\s*\[\s*/g, '[')
    .replace(/\s*\]\s*/g, ']');
}

function dsaCompareTests(actualOutput, expectedLines) {
  const actualLines = (actualOutput || '').split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0);
  return expectedLines.map((expected, i) => {
    const actual = i < actualLines.length ? actualLines[i] : null;
    const pass = actual !== null && dsaNormalizeLine(actual) === dsaNormalizeLine(expected);
    return {
      idx: i + 1,
      pass,
      expected,
      actual: actual === null ? '(no output)' : actual,
    };
  });
}

function dsaRenderTestResults(results) {
  if (!results || results.length === 0) return '';
  const passed = results.filter(r => r.pass).length;
  const total = results.length;
  const allPass = passed === total;

  const banner = `<div class="dsa-test-banner ${allPass ? 'pass' : 'fail'}">
      <span class="dsa-test-banner-icon">${allPass ? '&#10003;' : '&#10007;'}</span>
      <span>${allPass
        ? 'All ' + total + ' tests passed!'
        : passed + ' / ' + total + ' tests passed'}</span>
    </div>`;

  const rows = results.map(r => `
    <div class="dsa-test-row ${r.pass ? 'pass' : 'fail'}">
      <span class="dsa-test-icon">${r.pass ? '&#10003;' : '&#10007;'}</span>
      <span class="dsa-test-num">Test ${r.idx}</span>
      <span class="dsa-test-detail">${r.pass
        ? '<span class="dsa-test-chip">' + escapeHTML(r.expected) + '</span>'
        : 'expected <span class="dsa-test-chip expected">' + escapeHTML(r.expected) + '</span> &middot; got <span class="dsa-test-chip actual">' + escapeHTML(r.actual) + '</span>'
      }</span>
    </div>`).join('');

  return banner + '<div class="dsa-test-rows">' + rows + '</div>';
}

// ─────────────────────────────────────────────────────────────────────────────
// Remote Java execution: retry-with-backoff over a chain of free, key-less,
// CORS-enabled compiler backends. Wandbox is primary; Compiler Explorer takes
// over when Wandbox is down (it has returned 500 for every compiler during
// outages). Each backend is normalised to:
//   { compileError, runtimeError, output, killedBy, provider, usedFallback }
// ─────────────────────────────────────────────────────────────────────────────

const DSA_RUN_TIMEOUT_MS = 25000;
const DSA_RUN_MAX_ATTEMPTS = 3;
const DSA_GODBOLT_COMPILER = 'java2202'; // jdk 22.0.2, supportsExecute

function dsaHttpError(status) {
  const err = new Error('API returned ' + status);
  err.status = status;
  return err;
}

function dsaSleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Retry transient faults only: 5xx, 429, timeouts and network/CORS failures.
// A 4xx (other than 429) means our request is wrong, so retrying is pointless.
function dsaIsRetriableError(err) {
  if (!err) return false;
  if (err.name === 'AbortError') return true;
  if (typeof err.status === 'number') return err.status >= 500 || err.status === 429;
  return true;
}

async function dsaRunOnWandbox(code, signal) {
  const resp = await fetch('https://wandbox.org/api/compile.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, compiler: 'openjdk-jdk-22+36', save: false }),
    signal
  });
  if (!resp.ok) throw dsaHttpError(resp.status);
  const data = await resp.json();
  return {
    compileError: data.compiler_error || '',
    runtimeError: data.program_error || '',
    output: data.program_output || '',
    killedBy: data.signal ? 'signal: ' + data.signal : ''
  };
}

// Compiler Explorer returns stdout/stderr as arrays of { text } lines.
function dsaJoinCELines(lines) {
  if (!Array.isArray(lines)) return '';
  return lines.map(l => (l && typeof l.text === 'string') ? l.text : '').join('\n');
}

async function dsaRunOnGodbolt(code, signal) {
  const resp = await fetch('https://godbolt.org/api/compiler/' + DSA_GODBOLT_COMPILER + '/compile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({
      source: code,
      compiler: DSA_GODBOLT_COMPILER,
      lang: 'java',
      allowStoreCodeDebug: false,
      options: {
        userArguments: '',
        executeParameters: { args: [], stdin: '' },
        compilerOptions: { executorRequest: true, skipAsm: true },
        filters: { execute: true }
      }
    }),
    signal
  });
  if (!resp.ok) throw dsaHttpError(resp.status);
  const data = await resp.json();
  const build = data.buildResult || {};

  if (build.code !== 0) {
    return {
      compileError: dsaJoinCELines(build.stderr) || 'Compilation failed.',
      runtimeError: '', output: '', killedBy: ''
    };
  }
  if (data.timedOut) {
    return {
      compileError: '', runtimeError: '',
      output: dsaJoinCELines(data.stdout),
      killedBy: 'timed out'
    };
  }
  const stderr = dsaJoinCELines(data.stderr);
  return {
    compileError: '',
    // Exit code 0 with stderr text is just warnings, not a failure.
    runtimeError: data.code !== 0 ? (stderr || 'Program exited with code ' + data.code) : '',
    output: dsaJoinCELines(data.stdout),
    killedBy: ''
  };
}

// ── Local JDK (desktop app only) ──
// When the Electron shell finds a JDK 17+ on the machine we run there instead
// of a remote sandbox: it works offline, it is far faster, and it can create OS
// threads — so virtual threads, executors and CompletableFuture examples run,
// which the remote sandboxes cannot do at all.
let _dsaLocalJava = null;   // null = not probed, false = unavailable, else info

async function dsaLocalJavaInfo() {
  if (_dsaLocalJava !== null) return _dsaLocalJava;
  if (!window.mlnotes || !window.mlnotes.java) { _dsaLocalJava = false; return false; }
  try {
    const info = await window.mlnotes.java.detect();
    _dsaLocalJava = info && info.available ? info : false;
  } catch (e) {
    _dsaLocalJava = false;
  }
  return _dsaLocalJava;
}

async function dsaRunOnLocalJdk(code) {
  const res = await window.mlnotes.java.run(code, '');
  if (!res || !res.ok) throw new Error((res && res.error) || 'Local JDK run failed.');
  return {
    compileError: res.compileError || '',
    runtimeError: res.runtimeError || '',
    output: res.output || '',
    killedBy: res.killedBy || ''
  };
}

const DSA_RUNNERS = [
  { name: 'Wandbox', run: dsaRunOnWandbox },
  { name: 'Compiler Explorer', run: dsaRunOnGodbolt }
];

// Remember whichever backend last worked, so a prolonged outage of the primary
// doesn't cost every subsequent run a full round of failing retries.
const DSA_RUNNER_PREF_KEY = 'ml4-dsa-runner';

function dsaGetPreferredRunner() {
  try { return localStorage.getItem(DSA_RUNNER_PREF_KEY) || ''; } catch (e) { return ''; }
}

function dsaSetPreferredRunner(name) {
  try { localStorage.setItem(DSA_RUNNER_PREF_KEY, name); } catch (e) { /* storage unavailable */ }
}

function dsaOrderedRunners() {
  const list = DSA_RUNNERS.slice();
  const idx = list.findIndex(r => r.name === dsaGetPreferredRunner());
  if (idx > 0) list.unshift(list.splice(idx, 1)[0]);
  return list;
}

async function dsaExecuteJava(code, onStatus) {
  const report = msg => { if (typeof onStatus === 'function') onStatus(msg); };

  // Prefer a local JDK when the desktop shell offers one. A failure here is
  // never fatal — we fall straight through to the remote sandboxes below.
  const local = await dsaLocalJavaInfo();
  if (local) {
    try {
      report('Compiling and running on your local JDK ' + local.major + '...');
      const result = await dsaRunOnLocalJdk(code);
      result.provider = 'Local JDK ' + local.major;
      result.usedFallback = false;
      result.localRun = true;
      return result;
    } catch (err) {
      report('Local JDK failed — falling back to the online sandbox...');
      await dsaSleep(300);
    }
  }

  const runners = dsaOrderedRunners();
  let lastErr = null;

  for (let p = 0; p < runners.length; p++) {
    const runner = runners[p];

    for (let attempt = 1; attempt <= DSA_RUN_MAX_ATTEMPTS; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), DSA_RUN_TIMEOUT_MS);
      try {
        report(attempt === 1
          ? 'Compiling and running on ' + runner.name + '...'
          : 'Retrying on ' + runner.name + ' (attempt ' + attempt + ' of ' + DSA_RUN_MAX_ATTEMPTS + ')...');
        const result = await runner.run(code, controller.signal);
        dsaSetPreferredRunner(runner.name);
        result.provider = runner.name;
        result.usedFallback = runner.name !== DSA_RUNNERS[0].name;
        return result;
      } catch (err) {
        lastErr = (err && err.name === 'AbortError')
          ? new Error('Request timed out after ' + (DSA_RUN_TIMEOUT_MS / 1000) + 's')
          : err;
        if (!dsaIsRetriableError(err) || attempt === DSA_RUN_MAX_ATTEMPTS) break;
        await dsaSleep(600 * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 300));
      } finally {
        clearTimeout(timer);
      }
    }

    if (p < runners.length - 1) {
      report(runner.name + ' is unavailable — switching to ' + runners[p + 1].name + '...');
      await dsaSleep(400);
    }
  }

  throw lastErr || new Error('All code execution backends are unavailable.');
}

async function dsaRunCode() {
  const editor = document.getElementById('dsaCodeEditor');
  const output = document.getElementById('dsaOutput');
  const runBtn = document.getElementById('dsaRunBtn');
  const clearBtn = document.querySelector('.dsa-output-clear');
  const testWrap = document.getElementById('dsaTestResultsWrap');
  if (!editor || !output) return;

  // Remove 'public' from class declaration — the remote backends save the
  // source under a fixed filename (prog.java / example.java), but Java requires
  // the filename to match the public class name. Making the class non-public
  // avoids the mismatch on every backend.
  const userCode = editor.value;
  const code = userCode.replace(/public\s+(class\s+)/g, '$1');
  output.className = 'dsa-output running';
  output.textContent = 'Compiling and running...';
  if (testWrap) { testWrap.classList.remove('visible'); testWrap.innerHTML = ''; }
  runBtn.disabled = true;
  clearBtn.disabled = true;
  runBtn.innerHTML = '&#9203; Running...';

  let programOutput = '';
  let executionFailed = false;

  try {
    const data = await dsaExecuteJava(code, msg => {
      output.className = 'dsa-output running';
      output.textContent = msg;
    });
    const note = (data.usedFallback || data.localRun) ? '(ran on ' + data.provider + ')\n\n' : '';

    if (data.compileError) {
      output.className = 'dsa-output error';
      output.textContent = note + 'Compilation Error:\n' + data.compileError;
      executionFailed = true;
    } else if (data.runtimeError) {
      output.className = 'dsa-output error';
      output.textContent = note + 'Runtime Error:\n' + data.runtimeError + (data.output ? '\n\nOutput:\n' + data.output : '');
      executionFailed = true;
    } else if (data.killedBy) {
      output.className = 'dsa-output error';
      output.textContent = note + 'Process killed (' + data.killedBy + ')';
      executionFailed = true;
    } else {
      output.className = 'dsa-output';
      output.textContent = note + (data.output || '(No output)');
      programOutput = data.output || '';
    }

    // ── Run automated tests if we can parse `// expected` comments ──
    if (!executionFailed && testWrap) {
      const expected = dsaParseExpectedFromCode(userCode);
      if (expected.length > 0) {
        const results = dsaCompareTests(programOutput, expected);
        testWrap.innerHTML = dsaRenderTestResults(results);
        testWrap.classList.add('visible');

        // Auto-mark solved on first all-pass
        if (dsaCurrentProblem && results.every(r => r.pass)) {
          const progress = getDSAProgress();
          const wasSolved = progress[dsaCurrentProblem]?.solved;
          if (!wasSolved) {
            dsaToggleSolved(dsaCurrentProblem);
            if (typeof showToast === 'function') {
              showToast('Solved!', 'All ' + results.length + ' tests passed', '&#10003;');
            }
            if (typeof fireConfetti === 'function') fireConfetti();
          }
        }
      }
    }

    // Save output + test summary
    if (dsaCurrentProblem) {
      const progress = getDSAProgress();
      if (!progress[dsaCurrentProblem]) progress[dsaCurrentProblem] = {};
      progress[dsaCurrentProblem].lastOutput = output.textContent;
      progress[dsaCurrentProblem].lastRun = new Date().toISOString();
      progress[dsaCurrentProblem].code = userCode;
      saveDSAProgress(progress);
    }
  } catch (err) {
    output.className = 'dsa-output error';
    output.textContent = 'Failed to execute code.\n\n'
      + ((err && err.message) ? err.message : String(err))
      + '\n\nTried ' + DSA_RUNNERS.map(r => r.name).join(' and ')
      + ', ' + DSA_RUN_MAX_ATTEMPTS + ' attempts each.\n'
      + 'Check your internet connection — otherwise these free services are\n'
      + 'temporarily unavailable. Your code is saved locally, so just hit Run again later.';
  } finally {
    runBtn.disabled = false;
    clearBtn.disabled = false;
    runBtn.innerHTML = '&#9654; Run';
  }
}
