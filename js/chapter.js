// ═══════════════════════════════════════════════════════════
// ═══  chapter.js — chapter reader: sidebar, loading, TOC, ═══
// ═══  comments, highlights, quizzes, notebook, pyodide      ═══
// ═══════════════════════════════════════════════════════════

// ─── Chapter Data (with sidebar sections) ───
const chapters = [
  { section: 'Quick Reference', sectionId: 'reference' },
  { id: '★',   file: 'content/00p_dl_llm_playbook.md', title: 'DL & LLMs — Playbook', ref: true },
  { id: '00',  file: 'content/00_quick_reference_cheat_sheet.md', title: 'Cheat Sheet — All Topics', ref: true },

  { section: 'Study Strategy & Planning', sectionId: 'strategy' },
  { id: '01', file: 'content/01_google_ai_engineer_strategy.md', title: 'Google AI Engineer Strategy' },
  { id: '⌂', file: 'README.md', title: 'Learning Roadmap', ref: true },
  { id: '02', file: 'content/02_behavioral_interview.md', title: 'Behavioral Interview (Google)' },
  { id: '03', file: 'content/03_staying_relevant_ai_era.md', title: 'Staying Relevant in AI Era' },

  { section: 'Aptitude & Brain Training', sectionId: 'aptitude' },
  { id: '04', file: 'content/04_aptitude_mental_math.md', title: 'Aptitude & Mental Math' },
  { id: '05', file: 'content/05_brain_training.md', title: 'Brain Training & Memory' },
  { id: '05b', file: 'content/05b_brain_upgrade_30_days.md', title: 'Sharper, Younger Brain (Program)' },

  { section: 'Math Foundations', sectionId: 'math' },
  { id: '06', file: 'content/06_math_fundamentals.md', title: 'Math for ML & AI' },

  { section: 'Core Machine Learning', sectionId: 'ml' },
  { id: '07', file: 'content/07_introduction.md', title: 'Introduction to ML' },
  { id: '08', file: 'content/08_core_concepts.md', title: 'Core Concepts & Terminology' },
  { id: '09', file: 'content/09_data_preprocessing.md', title: 'Data Preprocessing' },
  { id: '10', file: 'content/10_supervised_learning.md', title: 'Supervised Learning' },
  { id: '11', file: 'content/11_unsupervised_learning.md', title: 'Unsupervised Learning' },
  { id: '12', file: 'content/12_key_algorithms.md', title: 'Key Algorithms Deep Dive' },
  { id: '13', file: 'content/13_model_evaluation.md', title: 'Model Evaluation & Tuning' },
  { id: '14', file: 'content/14_neural_networks.md', title: 'Neural Networks' },
  { id: '15', file: 'content/15_reinforcement_learning.md', title: 'Reinforcement Learning' },
  { id: '↻', file: 'content/15s_ml_curriculum_recap.md', title: 'ML Curriculum — Quick Revision', ref: true, recap: true },
  { id: '16', file: 'content/16_deep_learning.md', title: 'Deep Learning Reference' },

  { section: 'LLMs & AI Agents', sectionId: 'llms-agents' },
  { id: '17', file: 'content/17_llm.md', title: 'LLMs — How They Work', modular: true },
  { id: '17b', file: 'content/17b_llm_applications.md', title: 'LLMs — How You Use Them', modular: true },
  { id: '17c', file: 'content/17c_llm_systems.md', title: 'LLM Systems — Serving & Scale', modular: true },
  { id: '18', file: 'content/18_ai_agents.md', title: 'AI Agents & Tool Use', modular: true },
  { id: '18b', file: 'content/18b_agents_in_production.md', title: 'Agents in Production', modular: true },
  { id: '18c', file: 'content/18c_agentic_factories.md', title: 'Agentic Factories', modular: true },
  { id: '19', file: 'content/19_ai_frameworks.md', title: 'AI Frameworks & SDKs', modular: true },
  { id: '19b', file: 'content/19b_hands_on_lab.md', title: 'Hands-on Lab — Design & Build LLM Apps & Agents', navTitle: 'Hands-on Lab: LLM Apps & Agents', modular: true },
  { id: '19c', file: 'content/19c_microsoft_365_agents.md', title: 'Agents in Microsoft 365 — Copilot, Studio & Workflows', navTitle: 'Microsoft 365 Agents', modular: true },
  { id: '20', file: 'content/20_2026_landscape.md', title: 'The 2026 AI Landscape', modular: true },
  { id: '↻', file: 'content/20s_deep_learning_llms_recap.md', title: 'Deep Learning & LLMs — Quick Revision', ref: true, recap: true },

  { section: 'System Design Fundamentals', sectionId: 'system-design' },
  { id: '21', file: 'content/21_design_fundamentals.md', title: 'OO Design & SOLID (Java)' },
  { id: '22', file: 'content/22_engineering_tools.md', title: 'Engineering Tools (Kafka/Redis/Spark/K8s)' },
  { id: '23', file: 'content/23_system_design_fundamentals_deep_dive.md', title: 'Sys Design Pt 1: Foundations & Protocols', navTitle: 'Foundations & Protocols' },
  { id: '24', file: 'content/24_system_design_data_distributed.md', title: 'Sys Design Pt 2: Data & Distributed Systems', navTitle: 'Data & Distributed Systems' },
  { id: '25', file: 'content/25_system_design_operations_case_studies.md', title: 'Sys Design Pt 3: Operations & Case Studies', navTitle: 'Operations & Case Studies' },
  { id: '26', file: 'content/26_ml_system_design.md', title: 'ML System Design (Google)' },
  { id: '↻', file: 'content/26s_system_design_recap.md', title: 'System Design — Quick Revision', ref: true, recap: true },

  { section: 'System Design Case Studies', sectionId: 'case-studies' },
  { id: '35', file: 'content/35_system_design_cases_realtime.md', title: 'Design Cases 1: Real-Time & Comms', caseStudy: true },
  { id: '36', file: 'content/36_system_design_cases_search_media.md', title: 'Design Cases 2: Search, Geo & Media', caseStudy: true },
  { id: '37', file: 'content/37_system_design_cases_scale_infra.md', title: 'Design Cases 3: Scale, Infra & Money', caseStudy: true },
  { id: '41', file: 'content/41_system_design_cases_ai.md', title: 'Design Cases 4: AI & ML Systems', caseStudy: true },

  { section: 'Applied ML & Infrastructure', sectionId: 'applied-ml' },
  { id: '40',  file: 'content/40_python_ml_ai.md', title: 'Python for ML & AI (Libraries + Azure LLMs)' },
  { id: '27',  file: 'content/27_practical_ml.md', title: 'Practical ML: Zero to Production' },
  { id: '27b', file: 'content/27_practical_ml.ipynb', title: 'Practical ML Notebook', notebook: true },
  { id: '28',  file: 'content/28_semantic_search.md', title: 'Building Semantic Search' },
  { id: '29',  file: 'content/29_gpus_tpus_infrastructure.md', title: 'GPUs, TPUs & AI Infrastructure' },
  { id: '30',  file: 'content/30_google_ml_ecosystem.md', title: 'Google ML Ecosystem (TPUs, JAX, Vertex AI)' },

  { section: 'Programming & Algorithms', sectionId: 'programming' },
  { id: '38', file: 'content/38_java_refresher.md', title: 'Java Refresher — Core & DSA Toolkit' },
  { id: '38b', file: 'content/38b_java_modern.md', title: 'Modern Java — Language, Concurrency & Ecosystem' },
  { id: '39', file: 'content/39_python_refresher.md', title: 'Python Refresher — Core & FastAPI' },
  { id: '31', file: 'content/31_dsa_foundations.md', title: 'DSA: Foundations & Search (Java)' },
  { id: '31b', file: 'content/31b_dsa_graphs.md', title: 'DSA: Graphs (Java)' },
  { id: '31c', file: 'content/31c_dynamic_programming.md', title: 'Dynamic Programming (Java)' },
  { id: '31d', file: 'content/31d_dsa_advanced_ml_coding.md', title: 'DSA: Advanced Patterns & ML Coding (Java)' },

  { section: 'Interview Preparation', sectionId: 'interview-prep' },
  { id: '32', file: 'content/32_interview_questions.md', title: 'ML Interview Questions' },
  { id: '33',  file: 'content/33_llm_interview_questions.md', title: 'LLM Interview Questions — Pt 1', navTitle: 'LLM Interview Questions (1)' },
  { id: '33b', file: 'content/33b_llm_interview_questions_part2.md', title: 'LLM Interview Questions — Pt 2', navTitle: 'LLM Interview Questions (2)' },
  { id: '34',  file: 'content/34_mongodb_ea_interview_prep.md', title: 'MongoDB Senior Engineer (EA) Interview Prep', navTitle: 'MongoDB Senior Engineer (EA)', modular: true },
  { id: '34b', file: 'content/34b_nvidia_agentic_ai_interview_prep.md', title: 'NVIDIA Senior Engineer, AI (Agentic / Factory) Interview Prep', navTitle: 'NVIDIA Agentic AI & Factories', modular: true },
];

// ─── Sidebar ───
const SIDEBAR_SECTIONS_KEY = 'ml4-sidebar-sections';

const SIDEBAR_SECTION_ICONS = {
  reference: '<path d="M6 4h12v16l-6-4-6 4z"/>',
  strategy: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12 21 3"/>',
  aptitude: '<path d="M13 2 5 14h6l-1 8 9-12h-6z"/>',
  math: '<path d="M19 4H5l7 8-7 8h14"/>',
  ml: '<path d="M4 5v14h16M8 14l4-4 3 2 5-6"/>',
  'llms-agents': '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
  'system-design': '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-6 4v-4h12v4"/>',
  'case-studies': '<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  'applied-ml': '<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/><path d="M8 7h.01M8 17h.01m4-10h4m-4 10h4"/>',
  programming: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
  'interview-prep': '<path d="M4 5h16v11H9l-5 4zM8 9h8m-8 3h5"/>',
};

function sidebarIcon(paths) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

function syncSidebarPage() {
  const page = currentPage === 'dsa-problem' ? 'dsa' : currentPage;
  document.querySelectorAll('.sidebar-nav-btns [data-sidebar-page]').forEach(button => {
    if (button.dataset.sidebarPage === page) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
}

function renderSidebar(revealCurrent = false) {
  const list = document.getElementById('chapterList');
  const focusedId = list.contains(document.activeElement) && document.activeElement.id;
  const sections = [];
  chapters.forEach((ch, i) => {
    if (ch.section) {
      sections.push({ id: ch.sectionId, title: ch.section, items: [], active: false });
      return;
    }
    const section = sections[sections.length - 1];
    const active = i === currentIndex;
    section.active ||= active;
    const status = ch.ref ? `<span class="chapter-status" role="img" aria-label="Reference">${sidebarIcon(SIDEBAR_SECTION_ICONS.reference)}</span>` :
      (readChapters[ch.file] ? `<span class="chapter-status is-read" role="img" aria-label="Read">${sidebarIcon('<path d="m5 12 4 4L19 6"/>')}</span>` : '');
    const fullTitle = ch.navTitle ? ` title="${_escapeHtml(ch.title).replace(/"/g, '&quot;')}"` : '';
    section.items.push(`<button type="button" id="sidebar-chapter-${i}" class="chapter-item${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''}${fullTitle} onclick="loadChapter(${i})">
      <span class="num">${ch.id}</span>
      <span class="chapter-label">${_escapeHtml(ch.navTitle || ch.title)}</span>${status}
    </button>`);
  });

  const saved = safeParseObject(localStorage.getItem(SIDEBAR_SECTIONS_KEY), {});
  list.innerHTML = sections.map(({ id, title, items, active }) => {
    const expanded = typeof saved[id] === 'boolean' ? saved[id] : id === 'reference' || active;
    return `<div class="sidebar-section">
      <button type="button" id="sidebar-toggle-${id}" class="sidebar-section-toggle" data-section="${id}" aria-controls="sidebar-section-${id}"
        aria-expanded="${expanded}"${active ? ' aria-current="true"' : ''} onclick="toggleSidebarSection(this)">
        <span class="sidebar-section-icon" aria-hidden="true">${sidebarIcon(SIDEBAR_SECTION_ICONS[id] || '<path d="M3 6h7l2 3h9v10H3z"/>')}</span>
        <span class="sidebar-section-label">${_escapeHtml(title)}</span>
        <span class="sidebar-section-count" aria-hidden="true">${items.length}</span>
      </button>
      <div class="sidebar-section-items" id="sidebar-section-${id}"${expanded ? '' : ' hidden'}>${items.join('')}</div>
    </div>`;
  }).join('');
  updateProgress();
  syncSidebarPage();
  document.getElementById('chapter-count').textContent = `${chapters.length - sections.length} resources`;
  updateSidebarSectionsAction(list);
  if (focusedId) document.getElementById(focusedId)?.focus({ preventScroll: true });
  if (revealCurrent) {
    const group = list.querySelector('.sidebar-section-toggle[aria-current]');
    if (group) revealSidebarItem(group.getAttribute('aria-expanded') === 'true' ? list.querySelector('.chapter-item.active') : group);
  }
}

function revealSidebarItem(item) {
  const list = document.getElementById('chapterList');
  if (!item || !list.clientHeight) return;
  const { top, bottom } = item.getBoundingClientRect();
  const { top: listTop, bottom: listBottom } = list.getBoundingClientRect();
  if (top < listTop) list.scrollTop += top - listTop - 4;
  else if (bottom > listBottom) list.scrollTop += bottom - listBottom + 4;
}

function updateSidebarSectionsAction(list) {
  document.getElementById('sidebarSectionsAction').textContent = list.querySelector('.sidebar-section-toggle[aria-expanded="true"]')
    ? 'Collapse all' : 'Expand all';
}

function setSidebarSectionExpanded(button, expanded) {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  panel.hidden = !expanded;
  button.setAttribute('aria-expanded', String(expanded));
  return panel;
}

function toggleSidebarSection(button) {
  const expanded = button.getAttribute('aria-expanded') !== 'true';
  const panel = setSidebarSectionExpanded(button, expanded);
  const saved = safeParseObject(localStorage.getItem(SIDEBAR_SECTIONS_KEY), {});
  saved[button.dataset.section] = expanded;
  safeSetItem(SIDEBAR_SECTIONS_KEY, JSON.stringify(saved));
  updateSidebarSectionsAction(document.getElementById('chapterList'));
  if (expanded) revealSidebarItem(panel.firstElementChild);
}

function toggleAllSidebarSections() {
  const list = document.getElementById('chapterList');
  const expanded = !list.querySelector('.sidebar-section-toggle[aria-expanded="true"]');
  const saved = {};
  list.querySelectorAll('.sidebar-section-toggle').forEach(button => {
    setSidebarSectionExpanded(button, expanded);
    saved[button.dataset.section] = expanded;
  });
  safeSetItem(SIDEBAR_SECTIONS_KEY, JSON.stringify(saved));
  updateSidebarSectionsAction(list);
  if (!expanded) list.scrollTop = 0;
}

function updateProgress() {
  // Progress display is now on the Dashboard page — nothing to update in sidebar
}

function setHeaderContext(title, chapter) {
  const breadcrumb = document.getElementById('breadcrumb');
  breadcrumb.textContent = title;
  breadcrumb.title = title;
  document.getElementById('chapterMeta').hidden = !chapter;
  document.getElementById('chapterNumber').textContent = chapter
    ? (chapter.ref ? 'Reference' : `Chapter ${chapter.id}`) : '';
  document.getElementById('readingTime')?.remove();
  document.getElementById('headerReadingActions').hidden = !chapter;
  document.getElementById('focusBtn').hidden = !chapter || !!chapter.notebook;
  document.getElementById('readBtn').hidden = !chapter || !!chapter.ref;
  if (chapter) updateHeaderReadStatus(!!readChapters[chapter.file]);
}

function updateHeaderReadStatus(read) {
  const button = document.getElementById('readBtn');
  const label = read ? 'Chapter read' : 'Mark as read';
  button.classList.toggle('active', read);
  button.querySelector('.topbar-action-label').textContent = read ? 'Read' : 'Mark read';
  button.setAttribute('aria-label', label);
  button.title = label;
}

// ─── Load Chapter ───
async function loadChapter(index) {
  if (index < 0 || index >= chapters.length) return;
  // Skip section dividers
  if (chapters[index].section) return;
  currentIndex = index;
  currentPage = 'chapter';
  const ch = chapters[index];
  trackChapterOpen(ch.file);

  setHeaderContext(ch.title, ch);
  document.getElementById('welcome')?.remove();
  renderSidebar(true);
  closeSidebar();

  const contentEl = document.getElementById('content');
  contentEl.classList.remove('dsa-fullscreen');
  contentEl.classList.add('reading-chapter');
  contentEl.classList.toggle('recap-view', !!ch.recap);
  contentEl.classList.toggle('case-study-view', !!ch.caseStudy);
  contentEl.classList.toggle('modular', !!ch.modular);
  contentEl.innerHTML = '<div class="loading"><div class="spinner"></div>Loading...</div>';

  try {
    let md;
    if (cachedContent[ch.file]) {
      md = cachedContent[ch.file];
    } else {
      // 20s timeout — iOS PWA fetches occasionally hang on flaky networks or
      // when the service worker can't reach the network. Without a timeout
      // the UI sits on "Loading…" forever.
      const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      const timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, 20000);
      let res;
      try {
        res = await fetch(ch.file, ctrl ? { signal: ctrl.signal } : undefined);
      } finally {
        clearTimeout(timer);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      md = await res.text();
      cachedContent[ch.file] = md;
    }

    // Self-correct the reading-time estimate from the live content: measure the
    // real word count once per open (cheap; cached & deduped in recordChapterWords).
    if (typeof recordChapterWords === 'function' && !ch.notebook) {
      // Same rule as tools/update-reading-times.js: collapsed "Full code" listings aren't reading.
      const prose = md.replace(/<details>\s*<summary><strong>Full code<\/strong>[\s\S]*?<\/details>/g, ' ');
      recordChapterWords(ch.file, prose.split(/\s+/).filter(Boolean).length);
    }

    var mathProtected = protectMath(md);
    contentEl.innerHTML = restoreMath(marked.parse(mathProtected.md), mathProtected.store);
    if (ch.caseStudy) formatCaseStudyContent(contentEl);
    else if (ch.modular) formatChapterModules(contentEl);
    // insertAdjacentHTML appends without re-serializing/re-parsing the chapter
    // we just rendered (which `innerHTML +=` would force).
    contentEl.insertAdjacentHTML('beforeend', renderNavButtons());

    // Render LaTeX math with KaTeX — skip the full-tree walk when the chapter
    // contains no '$' delimiter at all (most non-math chapters).
    if (window.renderMathInElement && contentEl.textContent.indexOf('$') !== -1) {
      renderMathInElement(contentEl, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
        ],
        throwOnError: false,
        trust: true,
      });
    }

    buildTOC();
    document.getElementById('contentWrapper').scrollTop = 0;

    // Update URL hash
    pushHash(ch.file.replace('.md', ''));

    if (currentPage === 'chapter' && currentIndex === index) {
      const badge = document.getElementById('readingTime') || document.createElement('span');
      badge.className = 'reading-time';
      badge.id = 'readingTime';
      badge.textContent = `~${formatStudyMinutes(chapterEstMinutes(ch.file))} study`;
      document.getElementById('chapterMeta').appendChild(badge);
    }

    // Defer syntax highlighting of unlabeled/unknown-language code blocks
    // until after first paint. Chunked via requestIdleCallback so the iOS
    // PWA main thread stays responsive on huge chapters (previously this
    // ran synchronously inside marked.parse() and blocked rendering long
    // enough that iOS WebKit would kill the page renderer).
    if (typeof lazyHighlightCodeBlocks === 'function') {
      lazyHighlightCodeBlocks(contentEl);
    }

  } catch (err) {
    const isAbort = err && (err.name === 'AbortError' || /aborted/i.test(err.message || ''));
    const msg = isAbort ? 'Request timed out (20s).' : `Failed to load ${ch.file}: ${err.message}`;
    contentEl.innerHTML = `<div class="loading" style="color:#b91c1c;flex-direction:column;gap:14px;text-align:center;">
      <div>${msg}</div>
      <button onclick="loadChapter(${index})"
              style="background:var(--accent);color:white;border:none;border-radius:8px;padding:10px 22px;font-size:14px;cursor:pointer;font-weight:600;">
        &#8635; Retry
      </button>
      <small style="color:var(--text-secondary);max-width:360px;">
        If this keeps happening on iOS, try closing the app fully (swipe up from the app switcher) and reopening it &mdash; iOS sometimes serves stale or partial cached responses for large chapters.
      </small>
    </div>`;
  }
}

// ─── Nav Buttons ───
function findPrevChapter(from) {
  for (let i = from - 1; i >= 0; i--) {
    if (!chapters[i].section) return i;
  }
  return -1;
}
function findNextChapter(from) {
  for (let i = from + 1; i < chapters.length; i++) {
    if (!chapters[i].section) return i;
  }
  return -1;
}
function renderNavButtons() {
  const prevIdx = findPrevChapter(currentIndex);
  const nextIdx = findNextChapter(currentIndex);
  const prev = prevIdx >= 0 ? chapters[prevIdx] : null;
  const next = nextIdx >= 0 ? chapters[nextIdx] : null;
  return `<div class="nav-buttons">
    <button class="nav-btn" onclick="loadChapter(${prevIdx})" ${!prev ? 'disabled' : ''}>
      <div class="nav-btn-label">&larr; Previous</div>
      ${prev ? prev.title : ''}
    </button>
    <button class="nav-btn" onclick="loadChapter(${nextIdx})" ${!next ? 'disabled' : ''}>
      <div class="nav-btn-label">Next &rarr;</div>
      ${next ? next.title : ''}
    </button>
  </div>`;
}

// ─── Modular chapter layout (chapters flagged `modular: true`) ───
// Section breaks with number chips, figures with captions and click-to-zoom.
// Classes and wrapper spans only — the tags and text stay the same, so saved
// highlights, comments and pins (anchored by tag + index + text) still match.
const SECTION_NUM_RE = /^(\d+(?:\.\d+)*[A-Za-z]?)(\s*[·.:)]?\s+)(?=\S)/;
// Modular chapters read in Inter (variable). Loaded on first use; the font
// stack falls back to the system font while it loads or when offline, and the
// service worker caches it after the first visit.
const MODULAR_FONT_CSS = 'https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5.3.0/index.css';
function loadModularFont() {
  if (document.getElementById('modular-font')) return;
  const link = document.createElement('link');
  link.id = 'modular-font';
  link.rel = 'stylesheet';
  link.href = MODULAR_FONT_CSS;
  link.integrity = 'sha384-ZTIcl2CmY0wyM9ANOhomBco7rEUIlWztf6lGcLKCocKUrIgGCsfisuZyE+hadW8K';
  link.crossOrigin = 'anonymous';
  link.referrerPolicy = 'no-referrer';
  document.head.appendChild(link);
}

function formatChapterModules(root) {
  loadModularFont();
  root.querySelectorAll('h2, h3').forEach(h => {
    const first = h.firstChild;
    if (!first || first.nodeType !== Node.TEXT_NODE) return;
    const m = first.nodeValue.match(SECTION_NUM_RE);
    if (!m) return;
    const num = document.createElement('span');
    num.className = 'sec-num';
    num.textContent = m[1];
    const sep = document.createElement('span');
    sep.className = 'sec-sep';
    sep.textContent = m[2];
    first.nodeValue = first.nodeValue.slice(m[0].length);
    h.insertBefore(sep, first);
    h.insertBefore(num, sep);
  });
  // A paragraph holding just one image is a figure; an italic-only paragraph
  // right after it is its caption. Animated GIFs get their own player instead.
  root.querySelectorAll('p > img').forEach(img => {
    const p = img.parentElement;
    if (p.children.length !== 1 || p.textContent.trim() || /\.gif(\?|$)/i.test(img.getAttribute('src') || '')) return;
    if (p.closest('table, details > summary')) return;
    p.classList.add('md-figure');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.title = 'Click to enlarge';
    const next = p.nextElementSibling;
    if (next?.tagName === 'P' && next.children.length === 1 && next.firstElementChild.tagName === 'EM' &&
        next.textContent.trim() === next.firstElementChild.textContent.trim()) {
      next.classList.add('md-caption');
    }
  });
  // Tables sit in a rounded frame that scrolls sideways only when too wide.
  root.querySelectorAll('table').forEach(t => {
    if (t.parentElement.classList.contains('md-table')) return;
    const frame = document.createElement('div');
    frame.className = 'md-table';
    t.before(frame);
    frame.appendChild(t);
  });
  watchTableOverflow(root);
  formatQaCards(root);
  formatCallouts(root);
  formatChapterHero(root);
}

// Chapter header: "Chapter 34 — Title" gets a small eyebrow, the paragraph under
// it becomes the lead, and a stats strip follows. Every ## shows how many
// question cards it holds (a data attribute, so headings keep their text).
function formatChapterHero(root) {
  const h1 = root.querySelector('h1');
  const first = h1?.firstChild;
  const m = first?.nodeType === Node.TEXT_NODE && first.nodeValue.match(/^(Chapter\s+\S+)(\s*[—–-]\s*)/);
  if (m) {
    const eyebrow = document.createElement('span');
    eyebrow.className = 'ch-eyebrow';
    eyebrow.textContent = m[1];
    const sep = document.createElement('span');
    sep.className = 'ch-sep';
    sep.textContent = m[2];
    first.nodeValue = first.nodeValue.slice(m[0].length);
    h1.insertBefore(sep, first);
    h1.insertBefore(eyebrow, sep);
  }
  const lead = h1?.nextElementSibling;
  if (lead?.tagName === 'P') lead.classList.add('ch-lead');

  const count = sel => root.querySelectorAll(sel).length;
  const stats = [
    [count('h2 .sec-num'), 'sections'],
    [count('summary.qa-sum.has-id'), 'questions'],   // numbered cards ("Q1 · …"); Go-deeper/recap cards are not questions
    [count('p.md-figure'), 'diagrams'],
    [count('pre > code[class*="language-"]:not(.language-mermaid):not(.language-chart)'), 'code examples'],   // labelled fences only; plain ones and mermaid/chart are diagrams
  ].filter(([n]) => n > 1);
  const anchor = root.querySelector('.ch-legend') || (lead?.classList.contains('ch-lead') ? lead : null);
  if (anchor && stats.length >= 2 && !root.querySelector('.ch-stats')) {
    const strip = document.createElement('div');
    strip.className = 'ch-stats';
    stats.forEach(([n, label]) => {
      const cell = document.createElement('div');
      cell.className = 'ch-stat';
      const num = document.createElement('b');
      num.textContent = n;
      cell.append(num, label);
      strip.appendChild(cell);
    });
    anchor.after(strip);
  }

  root.querySelectorAll('h2').forEach(h2 => {
    let n = 0;
    for (let el = h2.nextElementSibling; el && el.tagName !== 'H2'; el = el.nextElementSibling) {
      if (el.matches('details') && el.querySelector(':scope > summary.qa-sum.has-id')) n++;
      else n += el.querySelectorAll('details > summary.qa-sum.has-id').length;
    }
    if (n) h2.dataset.count = n + (n === 1 ? ' question' : ' questions');
  });

  // "In short: …" opening an answer is its one-line summary.
  root.querySelectorAll('details p').forEach(p => {
    const b = p.firstElementChild;
    if (b && p.firstChild === b && b.tagName === 'STRONG' && /^(in short|tl;dr|summary|bottom line)\s*:?$/i.test(b.textContent.trim()) &&
        p.textContent.trim().length > b.textContent.trim().length) p.classList.add('qa-tldr');
  });
}

// A frame shows a scrollbar only when its table is wider than it by more than a
// rounding pixel. Re-checked whenever a frame or table resizes: window resize,
// sidebar toggle, font size change, or a card opening (closed cards measure 0).
let _tableOverflowObserver = null;
function watchTableOverflow(root) {
  if (_tableOverflowObserver) _tableOverflowObserver.disconnect();
  if (typeof ResizeObserver === 'undefined') {
    root.querySelectorAll('.md-table').forEach(f => f.classList.add('scrolls'));
    return;
  }
  _tableOverflowObserver = new ResizeObserver(entries => {
    const frames = new Set(entries.map(e => e.target.closest('.md-table')));
    frames.forEach(f => {
      const t = f?.firstElementChild;
      if (t) f.classList.toggle('scrolls', t.offsetWidth - f.clientWidth > 1);
    });
  });
  root.querySelectorAll('.md-table').forEach(f => {
    _tableOverflowObserver.observe(f);
    if (f.firstElementChild) _tableOverflowObserver.observe(f.firstElementChild);
  });
}

// Question cards: "<strong>C1 · Title</strong> — Reported · Gurugram 2026" becomes
// an ID chip, the title, and pills on the right. The <strong> stays the summary's
// first element with the same text (search's block jump matches on it); the
// separators stay in the text too, only hidden.
const QA_TAGS = { reported: 1, likely: 1, core: 1, easy: 1, medium: 1, hard: 1 };
function formatQaCards(root) {
  root.querySelectorAll('details > summary').forEach(sum => {
    const strong = sum.firstElementChild;
    if (!strong || strong.tagName !== 'STRONG' || sum.classList.contains('qa-sum')) return;
    sum.classList.add('qa-sum');
    // A bold-only paragraph inside the answer is a section label (Problem, Ask first…).
    sum.parentElement.querySelectorAll(':scope > p, :scope li > p').forEach(p => {
      const b = p.firstElementChild;
      if (p.children.length !== 1 || b?.tagName !== 'STRONG' || p.textContent.trim() !== b.textContent.trim()) return;
      p.classList.add('qa-label');
      const last = b.lastChild;
      if (last?.nodeType === Node.TEXT_NODE) last.nodeValue = last.nodeValue.replace(/\s*:\s*$/, '');
    });
    const first = strong.firstChild;
    const m = first?.nodeType === Node.TEXT_NODE && first.nodeValue.match(/^([A-Z]{1,3}\d+[a-z]?)(\s*·\s*)/);
    if (m) {
      const id = document.createElement('span');
      id.className = 'qa-id';
      id.textContent = m[1];
      const sep = document.createElement('span');
      sep.className = 'qa-sep';
      sep.textContent = m[2];
      first.nodeValue = first.nodeValue.slice(m[0].length);
      strong.insertBefore(sep, first);
      strong.insertBefore(id, sep);
      sum.classList.add('has-id');
    }
    const tail = [];
    for (let n = strong.nextSibling; n; n = n.nextSibling) tail.push(n);
    const t = tail.map(n => n.textContent).join('').match(/^\s*[—–-]\s*([\s\S]*\S)\s*$/);
    if (!t) return;
    tail.forEach(n => n.remove());
    const meta = document.createElement('span');
    meta.className = 'qa-meta';
    const dash = document.createElement('span');
    dash.className = 'qa-sep';
    dash.textContent = ' — ';
    meta.appendChild(dash);
    t[1].split(/\s*·\s*/).forEach((part, i) => {
      const s = document.createElement('span');
      const key = part.toLowerCase();
      s.className = QA_TAGS[key] ? 'qa-tag tag-' + key : 'qa-note';
      s.textContent = (i ? ' · ' : '') + part;
      meta.appendChild(s);
    });
    sum.appendChild(meta);
  });
}

// Callouts: "> [!TIP]" / [!NOTE] / [!IMPORTANT] / [!WARNING] / [!CAUTION] as the
// first line picks the type; otherwise the opening bold word does
// (Trap, Heads-up… = warning; Tip, Key, Remember… = tip; anything else = note).
function formatCallouts(root) {
  root.querySelectorAll('blockquote').forEach(bq => {
    if (bq.classList.contains('callout')) return;
    let kind = '';
    const p = bq.firstElementChild;
    const m = p?.tagName === 'P' && p.textContent.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
    if (m) {
      kind = m[1].toLowerCase();
      if (!p.textContent.slice(m[0].length).trim()) p.remove();
      else if (p.firstChild?.nodeType === Node.TEXT_NODE) p.firstChild.nodeValue = p.firstChild.nodeValue.replace(/^\s*\[![A-Z]+\]\s*/i, '');
    } else {
      const lead = (bq.querySelector(':scope > p:first-child > strong:first-child')?.textContent || '').trim();
      if (/^(trap|pitfall|warning|heads-up|gotcha|caution|common mistake|avoid|don’t|don't)/i.test(lead)) kind = 'warning';
      else if (/^(tip|key|remember|rule|in the interview|say it|30-second answer|one-liner|memory hook)/i.test(lead)) kind = 'tip';
    }
    bq.classList.add('callout', 'callout-' + (kind || 'note'));
  });
}

// Click (or Enter on) a figure to see it full-screen; click anywhere or Esc closes.
function openFigureZoom(img) {
  const box = document.createElement('div');
  box.className = 'md-lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', img.alt || 'Figure');
  const big = document.createElement('img');
  big.src = img.currentSrc || img.src;
  big.alt = img.alt;
  box.appendChild(big);
  const cap = img.parentElement.nextElementSibling;
  if (cap?.classList.contains('md-caption')) {
    const c = document.createElement('div');
    c.className = 'md-lightbox-caption';
    c.textContent = cap.textContent;
    box.appendChild(c);
  }
  const close = () => { box.remove(); document.removeEventListener('keydown', onKey, true); img.focus({ preventScroll: true }); };
  const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  box.addEventListener('click', close);
  document.addEventListener('keydown', onKey, true);
  document.body.appendChild(box);
}
document.addEventListener('click', e => {
  const img = e.target.closest?.('#content p.md-figure > img');
  if (!img || document.body.classList.contains('pin-mode') || window.getSelection()?.toString()) return;
  openFigureZoom(img);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const img = e.target.closest?.('#content p.md-figure > img');
  if (!img) return;
  e.preventDefault();
  openFigureZoom(img);
});

// ─── Table of Contents (right panel) ───
function formatCaseStudyContent(root) {
  root.querySelectorAll('h1,h2').forEach(heading => {
    if (!/^(?:Case \d+|F[123]|AI\d+)\s*[—-]/.test(heading.textContent)) return;
    heading.classList.add('case-title');
    let next = heading.nextElementSibling;
    if (next?.tagName !== 'BLOCKQUOTE') return;
    const overview = document.createElement('div');
    overview.className = 'case-overview';
    heading.after(overview);
    while (next?.tagName === 'BLOCKQUOTE') {
      const following = next.nextElementSibling;
      if (next.textContent.trim().startsWith('Google priority:')) next.classList.add('case-meta');
      overview.appendChild(next);
      next = following;
    }
  });

  root.querySelectorAll('p').forEach(p => {
    const image = p.querySelector('img');
    if (image && p.children.length === 1) {
      p.classList.add('case-figure');
      const src = image.getAttribute('src');
      p.dataset.figure = src.includes('_hld_') ? 'hld'
        : src.includes('_info_') ? 'infographic'
        : src.endsWith('_ai.png') ? 'architecture' : 'whiteboard';
    }
    const text = p.textContent.trim();
    if (text.startsWith('Prerequisites:')) p.classList.add('case-prerequisites');
    if (text === 'Mechanism diagram') p.classList.add('case-mechanism-label');
    if (!text.startsWith('Image correction:')) return;
    const note = document.createElement('aside');
    note.className = 'case-image-note';
    p.before(note);
    let explanation = p.nextElementSibling;
    if (explanation?.querySelector('img')) explanation = explanation.nextElementSibling;
    note.appendChild(p);
    if (text === 'Image correction:' && explanation?.tagName === 'P' && !explanation.querySelector('img')) {
      note.appendChild(explanation);
    }
  });

  root.querySelectorAll('table').forEach(table => {
    const wrapper = document.createElement('div');
    wrapper.className = 'case-table';
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', `${table.querySelector('th')?.textContent || 'Study'} table; scroll horizontally if needed`);
    const columns = Array.from(table.rows).reduce((max, row) =>
      Math.max(max, Array.from(row.cells).reduce((sum, cell) => sum + cell.colSpan, 0)), 0);
    if (columns > 3) {
      wrapper.classList.add('case-table-wide');
      wrapper.style.setProperty('--case-table-min-width', columns > 4 ? '960px' : '640px');
    }
    table.before(wrapper);
    wrapper.appendChild(table);
  });
}

function buildCaseStudyTOC(root, tocLinks) {
  const label = document.createElement('div');
  label.className = 'case-toc-current';
  label.textContent = 'Reading: Chapter guide';
  tocLinks.appendChild(label);
  let group;
  let groupCount = 0;
  const addLink = (heading, text) => {
    const link = document.createElement('a');
    link.href = '#' + heading.id;
    link.textContent = text;
    if (heading.tagName === 'H3') link.className = 'h3';
    link.addEventListener('click', event => {
      event.preventDefault();
      let parent = heading.parentElement;
      while (parent && parent !== root) {
        if (parent.tagName === 'DETAILS') parent.open = true;
        parent = parent.parentElement;
      }
      heading.scrollIntoView({ behavior: 'smooth' });
    });
    group.appendChild(link);
  };
  root.querySelectorAll('h1,h2,h3').forEach(heading => {
    if (heading.closest('details')) return;
    const startsGroup = heading.tagName === 'H1' || heading.classList.contains('case-title');
    if (startsGroup || !group) {
      if (!heading.id) heading.id = 'case-section-' + groupCount;
      group = document.createElement('details');
      group.className = 'case-toc-group';
      group.dataset.title = groupCount === 0 ? 'Chapter guide' : heading.textContent;
      group.open = groupCount === 0;
      const summary = document.createElement('summary');
      summary.textContent = group.dataset.title;
      group.appendChild(summary);
      tocLinks.appendChild(group);
      groupCount++;
      addLink(heading, 'Overview');
    } else {
      addLink(heading, heading.textContent.replace(/^(?:\d+|F[123]|AI\d+)\.\d+[a-z]?\s+/, ''));
    }
  });
}

function buildTOC() {
  const root = document.getElementById('content');
  const headings = document.querySelectorAll('#content h2, #content h3');
  const tocPanel = document.getElementById('tocPanel');
  const tocLinks = document.getElementById('tocLinks');
  const caseStudy = root.classList.contains('case-study-view');
  tocPanel.classList.toggle('case-study-toc', caseStudy);

  if (headings.length === 0) {
    tocPanel.classList.remove('visible');
    return;
  }

  tocPanel.classList.add('visible');
  if (caseStudy) {
    headings.forEach((heading, i) => { heading.id = 'heading-' + i; });
    tocLinks.replaceChildren();
    buildCaseStudyTOC(root, tocLinks);
    return;
  }
  const links = document.createDocumentFragment();
  headings.forEach((heading, i) => {
    heading.id = 'heading-' + i;
    const link = document.createElement('a');
    link.href = '#' + heading.id;
    link.className = heading.tagName.toLowerCase();
    const number = heading.querySelector(':scope > .sec-num');
    if (number) {
      const label = document.createElement('span');
      label.className = 'toc-number';
      label.textContent = number.textContent;
      const title = document.createElement('span');
      title.textContent = heading.textContent.slice(number.textContent.length).replace(/^[\s·.:)]+/, '').trim();
      link.classList.add('toc-numbered');
      link.append(label, ' ', title);
    } else {
      link.textContent = heading.textContent.trim();
    }
    link.addEventListener('click', event => {
      event.preventDefault();
      _revealAndFlash(heading);
    });
    links.appendChild(link);
  });
  tocLinks.replaceChildren(links);
}

// ─── Read Status ───
function toggleReadStatus() {
  const ch = chapters[currentIndex];
  if (!ch?.file || ch.ref) return;
  const file = ch.file;
  if (readChapters[file]) return;
  readChapters[file] = true;
  localStorage.setItem('ml4-read', JSON.stringify(readChapters));
  updateHeaderReadStatus(true);
  renderSidebar();
}

// ─── Search ───
// Sidebar search — navigational only, never body text (Ctrl+F searches inside a
// chapter). It covers chapter names, H1–H4 headings, collapsible-block titles
// (DSA problems, self-test questions) and the DSA practice problems, and ranks
// STRICTLY by tier: chapter name > H1 > H2 > H3 > H4 > block titles > practice.
// Inside a tier: whole word > word start > stemmed > abbreviation-expanded,
// specific headings above generic ones ("Key Takeaways" ×44), then chapter and
// document order. Tokens of ≤3 letters must start a word ("rag" no longer hits
// "storage"); section numbers and ★ ratings are ignored for matching but "3.3"
// finds § 3.3 and "31c" / "ch 17b" find a chapter. When nothing matches, a
// second pass tolerates one or two typos. The index is prebuilt
// (js/data/search_index.js → SEARCH_INDEX, lazy-loaded); a markdown fetch keeps
// search working when it can't be loaded.
let searchTimeout;
let _searchIndexData = null;     // resolved SEARCH_INDEX (or fallback pseudo-index) once loaded
let _searchIndexPromise = null;  // de-dupes the lazy <script> injection
let _fallbackData = null;        // pseudo-index built from fetched markdown (offline fallback)
let _fileToRegistry = null;      // file path → registry index in `chapters`
let _searchSeq = 0;              // guards against out-of-order async renders
let _searchSelectedIndex = -1;   // keyboard-selected row (index into rendered .search-result-item list)
let _searchState = { query: '', items: [], visible: false }; // items[] carries each row's open target
const _entryCache = new WeakMap(); // index data → prepared, flat entry list
let _dsaEntryCache = { n: -1, entries: [] };

const SEARCH_TIERS = [
  { label: 'Chapters', badge: 'Ch' },
  { label: 'Heading 1', badge: 'H1' },
  { label: 'Heading 2', badge: 'H2' },
  { label: 'Heading 3', badge: 'H3' },
  { label: 'Heading 4', badge: 'H4' },
  { label: 'Problems & questions', badge: 'Q' },
  { label: 'DSA practice', badge: 'DSA' },
];
const TIER_BLOCK = 5, TIER_DSA = 6;
const SEARCH_MAX_ROWS = 80;
const SEARCH_RECENT_KEY = 'ml4-search-recent';
const SEARCH_RECENT_MAX = 8;
const GENERIC_MIN_COUNT = 5;     // a title used this many times is a template label

// Abbreviation → full form. A query using either side also tries the other, so
// "dp" finds the Dynamic Programming chapter and "binary search tree" finds BST.
const SEARCH_ABBREVIATIONS = {
  ml: 'machine learning', dl: 'deep learning', nn: 'neural network', cnn: 'convolutional',
  rnn: 'recurrent', lstm: 'long short-term memory', gru: 'gated recurrent', gan: 'generative adversarial',
  vae: 'variational autoencoder', vit: 'vision transformer', llm: 'large language model',
  nlp: 'natural language processing', rl: 'reinforcement learning', rlhf: 'human feedback',
  dpo: 'direct preference', ppo: 'proximal policy', mdp: 'markov decision', rag: 'retrieval augmented',
  moe: 'mixture of experts', kv: 'key value', cot: 'chain of thought', peft: 'parameter efficient',
  sgd: 'stochastic gradient descent', pca: 'principal component', svm: 'support vector',
  knn: 'nearest neighbor', mle: 'maximum likelihood', dp: 'dynamic programming',
  bst: 'binary search tree', bfs: 'breadth first', dfs: 'depth first', lru: 'least recently used',
  lca: 'lowest common ancestor', dsu: 'union find', mst: 'minimum spanning tree',
  lis: 'longest increasing subsequence', lcs: 'longest common subsequence', k8s: 'kubernetes',
  db: 'database', oop: 'object oriented', sd: 'system design', dsa: 'data structures',
};
const SEARCH_FULLFORMS = {};
Object.keys(SEARCH_ABBREVIATIONS).forEach(a => { SEARCH_FULLFORMS[SEARCH_ABBREVIATIONS[a]] = a; });

// Lazy-load the prebuilt index exactly once (mirrors the quizzes.js loader).
function loadSearchIndex() {
  if (typeof SEARCH_INDEX !== 'undefined') return Promise.resolve(SEARCH_INDEX);
  if (_searchIndexPromise) return _searchIndexPromise;
  _searchIndexPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'js/data/search_index.js';
    s.onload = () => {
      if (typeof SEARCH_INDEX !== 'undefined') resolve(SEARCH_INDEX);
      else { _searchIndexPromise = null; reject(new Error('search_index.js loaded but SEARCH_INDEX is undefined')); }
    };
    s.onerror = () => { _searchIndexPromise = null; reject(new Error('search_index.js failed to load')); };
    document.head.appendChild(s);
  });
  return _searchIndexPromise;
}

// file → registry index, so a matched index-chapter maps back to loadChapter().
function getFileToRegistry() {
  if (!_fileToRegistry) {
    _fileToRegistry = {};
    chapters.forEach((ch, i) => { if (ch.file) _fileToRegistry[ch.file] = i; });
  }
  return _fileToRegistry;
}

// Section divider a registry entry sits under (shown under chapter-name rows).
function _sectionOf(registryIndex) {
  for (let i = registryIndex; i >= 0; i--) if (chapters[i].section) return chapters[i].section;
  return '';
}

// Fetch one chapter's markdown (from cache when available); returns null on
// failure. Used by the offline fallback only — NOT the hot path.
async function fetchSearchContent(ch) {
  if (cachedContent[ch.file]) return cachedContent[ch.file];
  try {
    const res = await fetch(ch.file);
    if (res.ok) {
      const md = await res.text();
      cachedContent[ch.file] = md;
      return md;
    }
  } catch {}
  return null;
}

// Markdown → { headings: [[level, text, parent]], blocks: [[title, parent, note]] }.
// Mirrors extractStructure() in tools/build-search-index.js — keep them in step.
function _cleanSearchTitle(s) {
  return s.replace(/^#{1,6}\s+/, '').replace(/\s+#+\s*$/, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '').replace(/[*`]/g, '').replace(/\\([\\`*_{}[\]()#+\-.!])/g, '$1')
    .replace(/\s+/g, ' ').trim();
}
function _extractStructure(md) {
  const headings = [], blocks = [], stack = [];
  let inCode = false;
  for (const raw of md.split(/\r?\n/)) {
    if (raw.trimStart().startsWith('```')) { inCode = !inCode; continue; }
    if (inCode) continue;
    const m = raw.match(/^(#{1,6})\s+/);
    if (m) {
      const level = m[1].length;
      if (level > 4) continue;
      const text = _cleanSearchTitle(raw);
      if (!text || !/[a-zA-Z0-9]/.test(text)) continue;
      while (stack.length && stack[stack.length - 1][0] >= level) stack.pop();
      headings.push([level, text, stack.length ? stack[stack.length - 1][1] : -1]);
      stack.push([level, headings.length - 1]);
      continue;
    }
    const s = raw.match(/<summary>(.*?)<\/summary>/);
    if (s) {
      const strong = s[1].match(/^\s*<(strong|b)>(.*?)<\/\1>(.*)$/);
      const title = _cleanSearchTitle(strong ? strong[2] : s[1]);
      if (!title || !/[a-zA-Z0-9]/.test(title)) continue;
      const diff = ((strong ? strong[3] : '').match(/\b(Easy|Medium|Hard)\b/) || [])[1] || '';
      blocks.push([title, stack.length ? stack[stack.length - 1][1] : -1, diff]);
    }
  }
  return { headings, blocks };
}

// ── Entry preparation (once per index) ─────────────────────────────────────
// Split "3.3 Self-Attention ★★★ L3" into number "3.3", core "Self-Attention"
// and rating "★★★ L3". Only the core is matched as words.
function _splitTitle(text) {
  let core = String(text || '').trim(), num = '', stars = '';
  const sm = core.match(/\s*([★☆]+(?:\s*L[1-4])?)\s*$/);
  if (sm) { stars = sm[1]; core = core.slice(0, sm.index).trim(); }
  const nm = core.match(/^(?:§\s*)?(\d+(?:\.\d+)*[a-z]?)[.)]?\s+(?=\S)/i);
  if (nm) { num = nm[1].toLowerCase(); core = core.slice(nm[0].length).trim(); }
  if (!core) { core = String(text || '').trim(); num = ''; stars = ''; }
  return { core, num, stars, lc: core.toLowerCase() };
}
function _normId(s) { return String(s || '').toLowerCase().replace(/^0+(?=[0-9])/, ''); }

function _prepareEntries(data) {
  let entries = _entryCache.get(data);
  if (entries) return entries;
  entries = [];
  const reg = getFileToRegistry();
  const counts = new Map();
  for (const ich of (data && data.chapters) || []) {
    const ri = reg[ich.file];
    if (ri === undefined) continue;                  // not a registered chapter
    const ch = chapters[ri];
    const alnumId = /^[0-9a-z]+$/i.test(String(ch.id || ''));
    const chapShort = alnumId ? String(ch.id) : ch.title;
    const chapFull = (alnumId ? ch.id + ' · ' : '') + ch.title;
    const matchTitle = _splitTitle(ch.title);
    if (ch.navTitle) matchTitle.lc += ' ' + ch.navTitle.toLowerCase();
    entries.push(Object.assign({ tier: 0, reg: ri, idNorm: alnumId ? _normId(ch.id) : '',
      sub: (alnumId ? 'Chapter ' + ch.id + ' · ' : '') + _sectionOf(ri), path: chapFull }, matchTitle));

    const hs = ich.headings || [];
    const seen = new Map();
    const pathOf = (pi) => { const out = []; while (pi >= 0 && hs[pi]) { out.unshift(_splitTitle(hs[pi][1]).core); pi = hs[pi][2]; } return out; };
    hs.forEach((h, i) => {
      const key = h[0] + '|' + _normHeading(h[1]);
      const occ = seen.get(key) || 0; seen.set(key, occ + 1);
      const anc = pathOf(h[2]);
      const shortAnc = anc.length > 2 ? ['…'].concat(anc.slice(-2)) : anc;
      const e = Object.assign({ tier: h[0], reg: ri, text: h[1], occ,
        sub: [chapShort].concat(shortAnc).join(' › '), path: [chapFull].concat(anc).join(' › ') }, _splitTitle(h[1]));
      counts.set(e.lc, (counts.get(e.lc) || 0) + 1);
      entries.push(e);
    });
    const bseen = new Map();
    (ich.blocks || []).forEach(b => {
      const key = _normHeading(b[0]);
      const occ = bseen.get(key) || 0; bseen.set(key, occ + 1);
      const anc = pathOf(b[1]);
      const shortAnc = anc.length > 2 ? ['…'].concat(anc.slice(-2)) : anc;
      const e = Object.assign({ tier: TIER_BLOCK, reg: ri, text: b[0], occ, note: b[2] || '',
        sub: [chapShort].concat(shortAnc).join(' › '), path: [chapFull].concat(anc).join(' › ') }, _splitTitle(b[0]));
      counts.set(e.lc, (counts.get(e.lc) || 0) + 1);
      entries.push(e);
    });
  }
  entries.forEach(e => { if (e.tier > 0 && counts.get(e.lc) >= GENERIC_MIN_COUNT) e.generic = true; });
  _entryCache.set(data, entries);
  return entries;
}

// DSA practice problems — available once the lazy DSA index has loaded.
function _prepareDsaEntries() {
  if (typeof getAllDSAProblems !== 'function' || typeof DSA_PROBLEMS === 'undefined') return [];
  const all = getAllDSAProblems();
  if (_dsaEntryCache.n === all.length) return _dsaEntryCache.entries;
  const entries = all.filter(p => p && p.id && p.title).map(p => Object.assign({
    tier: TIER_DSA, dsaId: p.id, note: p.difficulty || '', sub: [p.difficulty, p.category].filter(Boolean).join(' · '),
    path: 'DSA practice' + (p.category ? ' › ' + p.category : ''),
  }, _splitTitle(p.title)));
  _dsaEntryCache = { n: all.length, entries };
  return entries;
}

// ── Query analysis & matching ──────────────────────────────────────────────
function _escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function _escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Light stemmer: strip one common trailing suffix, keeping a ≥3-char stem
// ("embedding" ⇄ "embeddings").
function _stemToken(t) {
  if (t.length <= 3) return t;
  const suffixes = ['ing', 'es', 'ed', 's'];
  for (const sfx of suffixes) {
    if (t.length - sfx.length >= 3 && t.slice(-sfx.length) === sfx) return t.slice(0, -sfx.length);
  }
  return t;
}

function _compileToken(t) {
  const e = _escapeRegex(t);
  return {
    t, stem: _stemToken(t), short: t.length <= 3,
    start: new RegExp('(^|[^a-z0-9])' + e),
    whole: new RegExp('(^|[^a-z0-9])' + e + '(?:s|es)?($|[^a-z0-9])'),
  };
}

function _parseQuery(query) {
  const raw = query.trim().toLowerCase().replace(/\s+/g, ' ');
  const idOnly = /^(?:chapter|ch)\.?\s*[0-9]+[a-z]?$/.test(raw);
  const idq = raw.replace(/^(?:chapter|ch)\.?\s*/, '');
  const q = {
    raw, idOnly,
    idNorm: /^[0-9]+[a-z]?$/.test(idq) ? _normId(idq) : '',
    num: (raw.match(/^§?\s*(\d+(?:\.\d+)+[a-z]?)$/) || [])[1] || '',
    variants: [],
  };
  const base = raw.split(' ').filter(Boolean);
  const addVariant = (tokens, expansion) => {
    if (!tokens.length) return;
    q.variants.push({ tokens: tokens.map(_compileToken), phrase: tokens.join(' '), expansion });
  };
  addVariant(base, false);
  if (base.some(t => SEARCH_ABBREVIATIONS[t])) {
    addVariant(base.flatMap(t => SEARCH_ABBREVIATIONS[t] ? SEARCH_ABBREVIATIONS[t].split(' ') : [t]), true);
  }
  if (SEARCH_FULLFORMS[raw]) addVariant([SEARCH_FULLFORMS[raw]], true);
  // Highlight terms: whole phrase first, then each token (short ones only at a word start).
  const terms = new Set();
  q.variants.forEach(v => {
    if (v.tokens.length > 1) terms.add(_escapeRegex(v.phrase));
    v.tokens.forEach(tk => {
      if (tk.short) terms.add('\\b' + _escapeRegex(tk.t));
      else if (tk.stem !== tk.t && tk.stem.length >= 3) terms.add(_escapeRegex(tk.stem) + '\\w*');
      else terms.add(_escapeRegex(tk.t));
    });
  });
  const arr = Array.from(terms).sort((a, b) => b.length - a.length);
  q.highlightRe = arr.length ? new RegExp('(' + arr.join('|') + ')', 'gi') : null;
  return q;
}

// Optimal-string-alignment distance ≤ max (adjacent swaps count as one edit).
function _withinEdits(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev2 = null, prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return false;
    prev2 = prev; prev = cur;
  }
  return prev[b.length] <= max;
}

// Score one token against an entry: 4 whole word, 3 word start / substring,
// 2 stemmed, 1 typo (second pass only), 0 no match.
function _tokenScore(tk, e, typo, typoWords) {
  const lc = e.lc;
  if (tk.short) {
    if (tk.whole.test(lc)) return 4;
    return tk.start.test(lc) ? 3 : 0;
  }
  if (lc.indexOf(tk.t) !== -1) return tk.whole.test(lc) ? 4 : 3;
  if (tk.stem !== tk.t && lc.indexOf(tk.stem) !== -1) return 2;
  if (!typo || tk.t.length < 5) return 0;
  const max = tk.t.length >= 8 ? 2 : 1;
  if (!e.words) e.words = lc.split(/[^a-z0-9]+/).filter(w => w.length >= 4);
  for (const w of e.words) if (_withinEdits(tk.t, w, max)) { typoWords.push(w); return 1; }
  return 0;
}

// Quality of an entry for the query (0 = no match). Ranking inside a tier only.
function _entryQuality(e, q, typo, typoWords) {
  if (q.idNorm && e.tier === 0 && e.idNorm === q.idNorm) return 100;
  if (q.idOnly) return 0;
  if (q.num && e.num && e.num === q.num) return 90;
  let best = 0;
  for (const v of q.variants) {
    let min = 4;
    const tw = [];
    for (const tk of v.tokens) {
      const s = _tokenScore(tk, e, typo, tw);
      if (!s) { min = 0; break; }
      if (s < min) min = s;
    }
    if (!min) continue;
    let score = min * 10;
    const at = e.lc.indexOf(v.phrase);
    if (at !== -1) score += (at === 0 ? 5 : 3);
    if (v.expansion) score -= 2;
    if (e.generic) score -= 6;
    if (score > best) { best = score; typoWords.length = 0; typoWords.push(...tw); }
  }
  return best;
}

// ── Scan → one flat, ranked list ───────────────────────────────────────────
function scanSearchIndex(data, q) {
  const entries = _prepareEntries(data).concat(_prepareDsaEntries());
  const run = (typo) => {
    const hits = [];
    entries.forEach((e, order) => {
      const typoWords = [];
      const quality = _entryQuality(e, q, typo, typoWords);
      if (quality > 0) hits.push({ e, quality, order, typoWords: typoWords.slice() });
    });
    hits.sort((a, b) => a.e.tier - b.e.tier || b.quality - a.quality || a.order - b.order);
    return hits;
  };
  let hits = run(false), typo = false;
  if (!hits.length && q.variants.some(v => v.tokens.some(tk => tk.t.length >= 5))) { hits = run(true); typo = hits.length > 0; }
  return { hits, typo };
}

// ── Offline fallback (network fetch of the markdown) ────────────────────────
async function ensureFallbackData() {
  if (_fallbackData) return _fallbackData;
  const searchable = chapters.filter(ch => !ch.section && !ch.notebook);
  await Promise.all(searchable.map(fetchSearchContent));
  const pseudo = { v: 0, chapters: [] };
  let complete = true;
  for (const ch of searchable) {
    const md = cachedContent[ch.file];
    if (!md) complete = false;
    // Chapter names stay searchable even when a file couldn't be fetched.
    const st = md ? _extractStructure(md) : { headings: [], blocks: [] };
    pseudo.chapters.push({ id: String(ch.id), file: ch.file, title: ch.title, headings: st.headings, blocks: st.blocks });
  }
  // Same pruning as the builder: repeated block labels ("Read as text") are UI chrome.
  const n = new Map();
  pseudo.chapters.forEach(c => c.blocks.forEach(b => { const k = b[0].toLowerCase(); n.set(k, (n.get(k) || 0) + 1); }));
  pseudo.chapters.forEach(c => {
    c.blocks = c.blocks.filter(b => n.get(b[0].toLowerCase()) < 4 &&
      b[0].replace(/^\d+[.)]\s*/, '').replace(/[^a-zA-Z0-9]/g, '').length >= 3);
  });
  if (complete) _fallbackData = pseudo;   // retry the missing files next time
  return pseudo;
}

// ── Rendering ───────────────────────────────────────────────────────────────
function _highlightText(text, q, extraWords) {
  let html = _escapeHtml(text);
  let re = q.highlightRe;
  if (extraWords && extraWords.length) {
    const src = (re ? re.source.slice(1, -1) + '|' : '') + extraWords.map(_escapeRegex).join('|');
    re = new RegExp('(' + src + ')', 'gi');
  }
  if (re) { re.lastIndex = 0; html = html.replace(re, '<mark>$1</mark>'); }
  return html;
}

function _showSearchPanel(html) {
  const resultsEl = document.getElementById('searchResults');
  resultsEl.classList.add('visible');
  resultsEl.innerHTML = html;
  _searchSelectedIndex = -1;
}

function _hideSearchPanel() {
  const r = document.getElementById('searchResults');
  if (r) { r.classList.remove('visible'); r.innerHTML = ''; }
  _searchSelectedIndex = -1;
  _searchState = { query: '', items: [], visible: false };
}

function renderSearchResults(result, query, q) {
  const { hits, typo } = result;
  if (!hits.length) {
    _showSearchPanel('<div class="search-result-empty">No chapter, heading or problem matches &ldquo;' + _escapeHtml(query) +
      '&rdquo;.<br>To search the text inside a chapter, open it and press <strong>Ctrl+F</strong>.</div>');
    _searchState = { query, items: [], visible: true };
    return;
  }
  const tierCounts = SEARCH_TIERS.map(() => 0);
  hits.forEach(h => { tierCounts[h.e.tier]++; });
  const shown = hits.slice(0, SEARCH_MAX_ROWS);
  const items = [];
  let html = typo ? '<div class="search-typo-note">No exact matches &mdash; showing close spellings</div>' : '';
  let tier = -1;
  for (const h of shown) {
    const e = h.e;
    if (e.tier !== tier) {
      if (tier !== -1) html += '</div>';
      tier = e.tier;
      html += '<div class="search-result-group"><div class="search-result-tier">'
        + '<span>' + SEARCH_TIERS[tier].label + '</span><span class="srg-count">' + tierCounts[tier] + '</span></div>';
    }
    const idx = items.length;
    items.push(e);
    html += '<div class="search-result-item sr-row" data-idx="' + idx + '" title="' + _escapeHtml(e.path || '') + '">'
      + '<span class="sr-badge lvl-' + e.tier + '">' + SEARCH_TIERS[e.tier].badge + '</span>'
      + '<div class="sr-body"><div class="sr-text">'
      + (e.num ? '<span class="sr-num">' + _escapeHtml(e.num) + '</span>' : '')
      + _highlightText(e.core, q, h.typoWords)
      + (e.stars ? '<span class="sr-stars">' + _escapeHtml(e.stars) + '</span>' : '')
      + (e.note ? '<span class="sr-note diff-' + e.note.toLowerCase() + '">' + _escapeHtml(e.note) + '</span>' : '')
      + '</div>'
      + (e.sub ? '<div class="sr-sub">' + _escapeHtml(e.sub) + '</div>' : '')
      + '</div></div>';
  }
  html += '</div>';
  if (hits.length > shown.length) {
    html += '<div class="search-result-more">Showing the top ' + shown.length + ' of ' + hits.length
      + ' matches &mdash; type more to narrow down</div>';
  }
  _showSearchPanel(html);
  _searchState = { query, items, visible: true };
}

// ── Recent searches ─────────────────────────────────────────────────────────
function _getRecentSearches() {
  return safeParseArray(localStorage.getItem(SEARCH_RECENT_KEY), []).filter(s => typeof s === 'string' && s.trim());
}
function _addRecentSearch(text) {
  const t = String(text || '').trim();
  if (t.length < 2) return;
  const list = [t].concat(_getRecentSearches().filter(s => s.toLowerCase() !== t.toLowerCase())).slice(0, SEARCH_RECENT_MAX);
  safeSetItem(SEARCH_RECENT_KEY, JSON.stringify(list));
}
function clearRecentSearches() {
  localStorage.removeItem(SEARCH_RECENT_KEY);
  _hideSearchPanel();
}
function renderRecentSearches() {
  const list = _getRecentSearches();
  if (!list.length) { _hideSearchPanel(); return; }
  let html = '<div class="search-result-group"><div class="search-result-tier"><span>Recent searches</span>'
    + '<button type="button" class="sr-clear-recent">Clear</button></div>';
  list.forEach((s, i) => {
    html += '<div class="search-result-item sr-row sr-recent" data-idx="' + i + '">'
      + '<span class="sr-badge sr-badge-recent" aria-hidden="true">&#8634;</span>'
      + '<div class="sr-body"><div class="sr-text">' + _escapeHtml(s) + '</div></div></div>';
  });
  _showSearchPanel(html + '</div>');
  _searchState = { query: '', items: list.map(s => ({ recent: s })), visible: true, recent: true };
}

// ── Activation & deep-linking ───────────────────────────────────────────────
function resetSearchUI() {
  clearTimeout(searchTimeout);
  _searchSeq++;
  const s = document.getElementById('search');
  if (s) s.value = '';
  _hideSearchPanel();
}

// Open a result row, remembering the query that found it. Focus leaves the box
// so chapter shortcuts (arrows, M) work straight away and mobile keyboards close.
function _openSearchEntry(e) {
  const input = document.getElementById('search');
  _addRecentSearch(input ? input.value : '');
  if (input) input.blur();
  if (e.dsaId) { resetSearchUI(); closeSidebar(); showDSAProblem(e.dsaId); return; }
  if (e.tier === 0) openSearchChapter(e.reg);
  else if (e.tier === TIER_BLOCK) openSearchBlock(e.reg, e.text, e.occ);
  else openSearchHeading(e.reg, e.tier, e.text, e.occ);
}

// Chapter-name row: open the chapter at its top.
function openSearchChapter(registryIndex) {
  resetSearchUI();
  loadChapter(registryIndex);   // loadChapter() also calls closeSidebar()
}

// Heading row: open the chapter and jump to that heading (the occ-th one with
// that text, so "Practice" under the second section lands on the right one).
async function openSearchHeading(registryIndex, level, text, occ) {
  resetSearchUI();
  await loadChapter(registryIndex);
  _scrollToHeading(level, text, occ || 0);
}

// Block row: open the chapter, expand the <details> block and jump to it.
async function openSearchBlock(registryIndex, title, occ) {
  resetSearchUI();
  await loadChapter(registryIndex);
  const content = document.getElementById('content');
  if (!content) return;
  const want = _normHeading(title);
  const matches = Array.from(content.querySelectorAll('details > summary')).filter(s => {
    const first = s.firstElementChild;
    const lead = first && /^(STRONG|B)$/.test(first.tagName) && !s.textContent.slice(0, s.textContent.indexOf(first.textContent)).trim();
    return _normHeading(lead ? first.textContent : s.textContent) === want;
  });
  const summary = matches[occ || 0] || matches[0];
  if (!summary) { _flashMatch(content, title); return; }
  _revealAndFlash(summary);
}

// Compare titles by letters and digits only, so markdown, entities and
// punctuation differences between the index and the rendered page don't matter.
function _normHeading(s) {
  const t = String(s || '').toLowerCase();
  return t.replace(/[^a-z0-9]+/g, '') || t.replace(/\s+/g, ' ').trim();
}

function _scrollToHeading(level, text, occ) {
  const content = document.getElementById('content');
  if (!content) return;
  const want = _normHeading(text);
  const all = Array.from(content.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  const same = all.filter(h => h.tagName === 'H' + level && _normHeading(h.textContent) === want);
  const el = same[occ] || same[0]
    || all.find(h => _normHeading(h.textContent) === want)
    || all.find(h => _normHeading(h.textContent).includes(want));
  if (!el) { _flashMatch(content, text); return; }
  _revealAndFlash(el);
}

// Open any collapsed <details> around `el` (and `el` itself if it is a summary),
// then scroll it to the top and flash it.
function _revealAndFlash(el) {
  if (el.tagName === 'SUMMARY' && el.parentElement) el.parentElement.open = true;
  for (let d = el.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
  el.classList.remove('search-flash-heading');
  void el.offsetWidth;   // restart the animation if the same target is opened twice
  el.classList.add('search-flash-heading');
  _pinScrollTo(el, 5000);
  setTimeout(() => el.classList.remove('search-flash-heading'), 2300);
}

// Scroll `el` to the top and keep it there for `ms` while the page settles.
// Images and diagrams above it finish loading after the jump and push it down
// (one heading landed 700px lower than intended), so re-align on every resize
// of #content — but stop the moment the reader scrolls on their own.
function _pinScrollTo(el, ms) {
  const content = document.getElementById('content');
  const wrap = document.getElementById('contentWrapper');
  const align = () => el.scrollIntoView({ behavior: 'instant', block: 'start' });
  align();
  if (!content || !wrap || typeof ResizeObserver === 'undefined') return;
  const ro = new ResizeObserver(align);
  ro.observe(content);
  let timer = null;
  const stop = () => {
    ro.disconnect();
    clearTimeout(timer);
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(t => wrap.removeEventListener(t, stop));
  };
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(t => wrap.addEventListener(t, stop, { passive: true }));
  timer = setTimeout(stop, ms);
}

// Walk the text nodes of `root` (reusing restoreHighlight's spanning technique),
// case-insensitively find `needle`, wrap it in <mark class="search-flash">,
// scroll it into view, and auto-clear after the CSS fade completes.
function _flashMatch(root, needle) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
      const p = node.parentElement;
      if (p && p.closest('pre, code, script, .sel-popup, .comments-section')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [], starts = [];
  let combined = '', node;
  while ((node = walker.nextNode())) { starts.push(combined.length); nodes.push(node); combined += node.nodeValue; }
  if (!nodes.length) return false;

  const at = combined.toLowerCase().indexOf(needle.toLowerCase());
  if (at < 0) return false;
  const endAt = at + needle.length;
  const locate = (pos) => {
    for (let k = nodes.length - 1; k >= 0; k--) { if (pos >= starts[k]) return { node: nodes[k], offset: pos - starts[k] }; }
    return { node: nodes[0], offset: 0 };
  };

  try {
    const s = locate(at), e = locate(endAt);
    const range = document.createRange();
    range.setStart(s.node, s.offset);
    range.setEnd(e.node, e.offset);
    const marks = _wrapFlash(range);
    if (marks.length) {
      // Jump straight to the match instead of animating. `.content-wrapper` sets
      // scroll-behavior: smooth, and a chapter can be 100,000px tall, so a smooth
      // scroll to a deep match ran for several seconds — long enough that the
      // 2.3s flash timer below removed the highlight before the scroll arrived,
      // and the user never saw what they had clicked. 'instant' overrides the
      // inherited CSS scroll-behavior.
      marks[0].scrollIntoView({ behavior: 'instant', block: 'center' });
      setTimeout(() => _unwrapFlash(marks), 2300);   // matches the 2.2s CSS fade
      return true;
    }
  } catch (e) { /* fall through */ }
  return false;
}

// Wrap every text-node fragment inside `range` in a temporary flash mark.
function _wrapFlash(range) {
  const marks = [];
  let rootEl = range.commonAncestorContainer;
  if (rootEl.nodeType === Node.TEXT_NODE) rootEl = rootEl.parentNode;
  if (!rootEl) return marks;
  const startC = range.startContainer, startO = range.startOffset;
  const endC = range.endContainer, endO = range.endOffset;
  const nodes = [];
  const w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (!n.nodeValue) return NodeFilter.FILTER_REJECT;
      if (!range.intersectsNode(n)) return NodeFilter.FILTER_REJECT;
      const p = n.parentElement;
      if (p && p.closest('pre, code, script')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  let n;
  while ((n = w.nextNode())) nodes.push(n);
  nodes.forEach(node => {
    const st = (node === startC) ? startO : 0;
    const en = (node === endC) ? endO : node.nodeValue.length;
    if (st >= en) return;
    try {
      const sub = document.createRange();
      sub.setStart(node, st);
      sub.setEnd(node, en);
      const mk = document.createElement('mark');
      mk.className = 'search-flash';
      sub.surroundContents(mk);
      marks.push(mk);
    } catch (e) { /* skip this fragment */ }
  });
  return marks;
}

function _unwrapFlash(marks) {
  marks.forEach(m => {
    const p = m.parentNode;
    if (!p) return;
    while (m.firstChild) p.insertBefore(m.firstChild, m);
    p.removeChild(m);
    p.normalize();
  });
}

// ── Driver: debounce → load (first time) → scan → render ────────────────────
async function performSearch(query) {
  _searchSeq++;
  const seq = _searchSeq;
  const q = _parseQuery(query);

  // The DSA-practice tier needs the lazy DSA index: fetch it once, then re-run
  // the same query so those rows appear without another keystroke.
  if (typeof DSA_PROBLEMS === 'undefined' && typeof ensureDsaIndex === 'function') {
    ensureDsaIndex().then(() => {
      if (seq === _searchSeq && typeof DSA_PROBLEMS !== 'undefined') performSearch(query);
    }).catch(() => {});
  }

  // Fast path: index already in memory — scan + render synchronously.
  if (_searchIndexData) {
    renderSearchResults(scanSearchIndex(_searchIndexData, q), query, q);
    return;
  }

  // First query: show the busy row before awaiting the lazy-loaded index.
  _showSearchPanel('<div class="search-result-loading">Searching…</div>');
  try {
    const data = await loadSearchIndex();
    if (seq !== _searchSeq) return;   // superseded by a newer keystroke
    _searchIndexData = data;
    renderSearchResults(scanSearchIndex(data, q), query, q);
  } catch (err) {
    // Fallback: build the same structure from the fetched markdown.
    try {
      const data = await ensureFallbackData();
      if (seq !== _searchSeq) return;
      renderSearchResults(scanSearchIndex(data, q), query, q);
    } catch (e2) {
      if (seq !== _searchSeq) return;
      _showSearchPanel('<div class="search-result-empty">Search is unavailable right now. Check your connection and try again.</div>');
    }
  }
}

// Move the keyboard selection and keep it visible within the results panel.
function _applySearchSelection(items) {
  items.forEach((el, i) => el.classList.toggle('selected', i === _searchSelectedIndex));
  const sel = items[_searchSelectedIndex];
  if (sel) sel.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

(function initSearch() {
  const searchInput = document.getElementById('search');
  const resultsEl = document.getElementById('searchResults');
  if (!searchInput || !resultsEl) return;

  document.getElementById('clearSearch')?.addEventListener('click', () => {
    searchInput.focus({ preventScroll: true });
    resetSearchUI();
  });

  searchInput.addEventListener('input', function (e) {
    clearTimeout(searchTimeout);
    const query = e.target.value.trim().toLowerCase();
    if (query.length < 2) {
      _searchSeq++;   // drop any in-flight search
      if (!query && document.activeElement === searchInput) renderRecentSearches();
      else _hideSearchPanel();
      return;
    }
    // Instant feedback on the very first (pre-index-load) query.
    if (!_searchIndexData) _showSearchPanel('<div class="search-result-loading">Searching…</div>');
    searchTimeout = setTimeout(() => performSearch(query), 200);
  });

  // Empty box + focus → recent searches. Hide them again when focus leaves.
  searchInput.addEventListener('focus', function () {
    if (!searchInput.value.trim()) renderRecentSearches();
  });
  searchInput.addEventListener('blur', function () {
    setTimeout(() => {
      if (document.activeElement !== searchInput && !searchInput.value.trim() && _searchState.recent) _hideSearchPanel();
    }, 150);
  });
  // Keep focus in the box while clicking a row, so blur doesn't hide the panel first.
  resultsEl.addEventListener('mousedown', function (e) {
    if (e.target.closest('.search-result-item, .sr-clear-recent')) e.preventDefault();
  });

  // Keyboard navigation across all rows while the input is focused.
  searchInput.addEventListener('keydown', function (e) {
    if (!resultsEl.classList.contains('visible')) return;   // Escape handled globally
    const items = Array.from(resultsEl.querySelectorAll('.search-result-item'));
    if (e.key === 'ArrowDown') {
      if (!items.length) return;
      e.preventDefault();   // don't scroll the page
      _searchSelectedIndex = (_searchSelectedIndex + 1) % items.length;
      _applySearchSelection(items);
    } else if (e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      _searchSelectedIndex = (_searchSelectedIndex - 1 + items.length) % items.length;
      _applySearchSelection(items);
    } else if (e.key === 'Enter') {
      if (_searchSelectedIndex >= 0 && items[_searchSelectedIndex]) {
        e.preventDefault();
        items[_searchSelectedIndex].click();   // → delegated handler below
      }
    }
  });

  // Delegated activation (avoids fragile inline onclick with quoted titles).
  resultsEl.addEventListener('click', function (e) {
    if (e.target.closest('.sr-clear-recent')) { clearRecentSearches(); searchInput.focus(); return; }
    const item = e.target.closest('.search-result-item');
    if (!item || item.dataset.idx === undefined) return;
    const d = _searchState.items[+item.dataset.idx];
    if (!d) return;
    if (d.recent) {
      searchInput.value = d.recent;
      searchInput.focus();
      clearTimeout(searchTimeout);
      performSearch(d.recent.trim().toLowerCase());
      return;
    }
    _openSearchEntry(d);
  });
})();

// ─── In-chapter Find (Ctrl+F) ───
// A browser-style "find in page" scoped to the open chapter: highlights every
// match in #content, shows "n/total", and steps through with Enter / Shift+Enter
// (or the ↑ ↓ buttons). Matching is per-text-node and case-insensitive — a phrase
// split across inline elements (e.g. **bold**) won't match, the same limitation
// the saved-highlight feature has.
let findMatches = [];
let findCurrent = -1;
let findDebounce = null;
let findCapped = false;
const FIND_MAX = 2000;   // cap DOM wrapping so a 1-char query on a huge chapter stays responsive

function alignFindBar() {
  const bar = document.getElementById('findBar');
  if (bar?.classList.contains('visible')) {
    const headerBottom = document.querySelector('.topbar').getBoundingClientRect().bottom;
    bar.style.top = `${Math.max(48, headerBottom) + 8}px`;
  }
}

if (typeof ResizeObserver === 'function') {
  new ResizeObserver(alignFindBar).observe(document.querySelector('.topbar'));
}

function setFindVisible(visible) {
  document.getElementById('findBar')?.classList.toggle('visible', visible);
  document.getElementById('findBtn')?.setAttribute('aria-expanded', String(visible));
  if (visible) alignFindBar();
}

function openFind() {
  if (currentPage !== 'chapter') return;
  const input = document.getElementById('findInput');
  if (!input) return;
  setFindVisible(true);
  // Seed from the current text selection, like the browser does.
  const sel = (window.getSelection && window.getSelection().toString().trim()) || '';
  if (sel && sel.length <= 80 && sel.indexOf('\n') === -1) input.value = sel;
  input.focus();
  input.select();
  if (input.value.trim()) runFind(input.value);
  else updateFindCount();
}

function closeFind() {
  setFindVisible(false);
  clearFindHighlights();
  updateFindCount();
}

// Drop highlights + state without re-normalizing the DOM — used when a new
// chapter's innerHTML replaces the old content out from under us.
function resetFind() {
  setFindVisible(false);
  findMatches = [];
  findCurrent = -1;
  findCapped = false;
}

function clearFindHighlights() {
  const content = document.getElementById('content');
  if (content) {
    const parents = new Set();
    content.querySelectorAll('mark.find-match').forEach(m => {
      const parent = m.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(m.textContent), m);
      parents.add(parent);
    });
    parents.forEach(p => p.normalize());   // merge the split text nodes back together
  }
  findMatches = [];
  findCurrent = -1;
  findCapped = false;
}

function runFind(query) {
  clearFindHighlights();
  const q = (query || '');
  if (!q.trim()) { updateFindCount(); return; }
  const content = document.getElementById('content');
  if (!content) return;
  const lowerQ = q.toLowerCase();

  // Collect candidate text nodes first, then mutate — replacing nodes mid-walk
  // would invalidate the TreeWalker.
  const nodes = [];
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const v = node.nodeValue;
      if (!v || !v.trim()) return NodeFilter.FILTER_REJECT;
      if (v.toLowerCase().indexOf(lowerQ) === -1) return NodeFilter.FILTER_REJECT;
      const p = node.parentElement;
      if (!p) return NodeFilter.FILTER_REJECT;
      // Skip KaTeX internals (mathml duplicates the text), app chrome, the find
      // bar itself, and editable areas (notebook code cells).
      if (p.closest('script, style, .katex, .find-bar, .comments-section, .nav-buttons, .code-lang-badge, .copy-btn, [contenteditable]')) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  while (walker.nextNode()) nodes.push(walker.currentNode);

  findCapped = false;
  for (const node of nodes) {
    const text = node.nodeValue;
    const lower = text.toLowerCase();
    let idx = lower.indexOf(lowerQ);
    if (idx === -1) continue;
    const frag = document.createDocumentFragment();
    let last = 0;
    while (idx !== -1) {
      if (idx > last) frag.appendChild(document.createTextNode(text.slice(last, idx)));
      const mark = document.createElement('mark');
      mark.className = 'find-match';
      mark.textContent = text.slice(idx, idx + q.length);
      frag.appendChild(mark);
      findMatches.push(mark);
      last = idx + q.length;
      if (findMatches.length >= FIND_MAX) { findCapped = true; break; }
      idx = lower.indexOf(lowerQ, last);
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    node.parentNode.replaceChild(frag, node);
    if (findCapped) break;
  }

  if (findMatches.length) {
    setFindCurrent(pickInitialMatch(), true);
  } else {
    findCurrent = -1;
    updateFindCount();
  }
}

// Start from the first match at or below the current scroll position, so opening
// find doesn't yank the reader back to the top of the chapter.
function pickInitialMatch() {
  const wrapper = document.getElementById('contentWrapper');
  const top = wrapper ? wrapper.getBoundingClientRect().top : 0;
  for (let i = 0; i < findMatches.length; i++) {
    if (findMatches[i].getBoundingClientRect().top >= top - 1) return i;
  }
  return 0;
}

function setFindCurrent(i, scroll) {
  if (!findMatches.length) { updateFindCount(); return; }
  if (findCurrent >= 0 && findMatches[findCurrent]) {
    findMatches[findCurrent].classList.remove('find-current');
  }
  findCurrent = ((i % findMatches.length) + findMatches.length) % findMatches.length;
  const m = findMatches[findCurrent];
  if (m) {
    m.classList.add('find-current');
    // Reveal scroll-reveal ancestors (opacity:0 until the IntersectionObserver
    // fires) so the match isn't invisible when we jump to it.
    const reveal = m.closest('h1,h2,h3,p,pre,.code-wrapper,table,ul,ol,blockquote,.katex-display,li');
    if (reveal) reveal.classList.add('vis');
    if (scroll) m.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  updateFindCount();
}

function findNavigate(dir) {
  if (!findMatches.length) return;
  setFindCurrent(findCurrent + (dir < 0 ? -1 : 1), true);
}

function updateFindCount() {
  const el = document.getElementById('findCount');
  if (!el) return;
  const input = document.getElementById('findInput');
  const hasQuery = !!(input && input.value.trim());
  if (!findMatches.length) {
    el.textContent = hasQuery ? 'No results' : '0/0';
    el.classList.toggle('none', hasQuery);
  } else {
    el.textContent = (findCurrent + 1) + '/' + findMatches.length + (findCapped ? '+' : '');
    el.classList.remove('none');
  }
}

// Wire up the find bar's own input (top-level, like the sidebar search). chapter.js
// is deferred, so #findInput already exists in the parsed shell when this runs.
(function setupFindBar() {
  const input = document.getElementById('findInput');
  if (!input) return;
  input.addEventListener('input', () => {
    clearTimeout(findDebounce);
    findDebounce = setTimeout(() => runFind(input.value), 120);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (findMatches.length) findNavigate(e.shiftKey ? -1 : 1);
      else runFind(input.value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();   // don't also trigger the global Escape handler
      closeFind();
    }
  });
})();

// ─── Mobile Sidebar ───
const sidebarMedia = window.matchMedia('(max-width: 768px)');
const sidebarToggle = document.getElementById('hamburger');

function syncSidebarToggle() {
  const expanded = sidebarMedia.matches ? document.getElementById('sidebar').classList.contains('open')
    : !document.body.classList.contains('sidebar-collapsed');
  sidebarToggle.setAttribute('aria-expanded', String(expanded));
}

function setMobileSidebarOpen(open) {
  document.getElementById('sidebar').classList.toggle('open', open);
  document.getElementById('overlay').classList.toggle('visible', open);
  syncSidebarToggle();
}

function closeSidebar() {
  setMobileSidebarOpen(false);
}

sidebarMedia.addEventListener('change', closeSidebar);
sidebarToggle.addEventListener('click', () => {
  if (sidebarMedia.matches) {
    setMobileSidebarOpen(sidebarToggle.getAttribute('aria-expanded') !== 'true');
  } else {
    const collapsed = document.body.classList.toggle('sidebar-collapsed');
    safeSetItem('ml4-sidebar', collapsed ? 'collapsed' : 'expanded');
    syncSidebarToggle();
  }
});

document.getElementById('overlay').addEventListener('click', closeSidebar);

function openSidebarSearch() {
  if (sidebarMedia.matches) {
    setMobileSidebarOpen(true);
  } else {
    document.body.classList.remove('sidebar-collapsed');
    syncSidebarToggle();
  }
  document.getElementById('search').focus({ preventScroll: true });
}

// ─── Keyboard Shortcuts ───
document.addEventListener('keydown', (e) => {
  // Ctrl+K — focus search
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
    e.preventDefault();
    openSidebarSearch();
  }
  // Ctrl+F — in-chapter find. Override the browser's native find only while a
  // chapter is open; elsewhere let the native find work.
  if ((e.ctrlKey || e.metaKey) && (e.key === 'f' || e.key === 'F')) {
    if (currentPage === 'chapter') { e.preventDefault(); openFind(); return; }
  }
  // Escape — close the find bar first, then exit focus mode, then search / sidebar
  if (e.key === 'Escape') {
    if (currentPage === 'dsa-problem' && document.getElementById('content').classList.contains('dsa-fullscreen')) {
      e.preventDefault();
      dsaToggleFullscreen();
      return;
    }
    const fb = document.getElementById('findBar');
    if (fb && fb.classList.contains('visible')) { closeFind(); return; }
    if (focusModeActive) { toggleFocusMode(); return; }
    document.getElementById('search').blur();
    resetSearchUI();
    closeSidebar();
  }
  // Arrow keys: navigate prev/next chapter — only when actually on a chapter page
  // AND not typing in an input/textarea/contenteditable (so the DSA editor,
  // comment box, notebook cells, etc. keep native cursor movement).
  const ae = document.activeElement;
  const typing = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable);
  const tableScroll = ae && ae.closest('.case-table');
  if (currentPage === 'chapter' && !typing && !tableScroll) {
    if (e.key === 'ArrowLeft') { const p = findPrevChapter(currentIndex); if (p >= 0) loadChapter(p); }
    if (e.key === 'ArrowRight') { const n = findNextChapter(currentIndex); if (n >= 0) loadChapter(n); }
  }
  // Ctrl+D — dark mode
  if ((e.ctrlKey || e.metaKey) && e.key === 'd') { e.preventDefault(); toggleTheme(); }
  // F — toggle focus mode
  if ((e.key === 'f' || e.key === 'F') && currentPage === 'chapter' && !typing && !e.ctrlKey && !e.metaKey) toggleFocusMode();
  // M — mark as read. Skip when the user is typing (comment input, pin textarea,
  // DSA editor, search box, etc.) so the letter 'm' stays a letter.
  if ((e.key === 'm' || e.key === 'M') && currentPage === 'chapter' && !typing) toggleReadStatus();
});


// ─── Scroll Progress Bar ───
let _scrollProgressBound = false;
function setupScrollProgress() {
  const wrapper = document.getElementById('contentWrapper');
  const bar = document.getElementById('scrollProgress');
  if (_scrollProgressBound) return;   // bind once for the app's lifetime
  _scrollProgressBound = true;
  let ticking = false;
  // The scrollable range is cached instead of read every frame. Reading
  // scrollHeight/clientHeight right after writing bar.style.width forced a
  // synchronous layout of the entire chapter on each scroll frame — some
  // chapters render over 100,000px tall, so that alone sustained scroll jank.
  // A ResizeObserver refreshes the cache whenever the viewport or the rendered
  // chapter actually changes size.
  let range = -1;
  const remeasure = () => { range = wrapper.scrollHeight - wrapper.clientHeight; };
  const contentEl = document.getElementById('content');
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(remeasure);
    ro.observe(wrapper);
    if (contentEl) ro.observe(contentEl);
  }
  window.addEventListener('resize', remeasure);
  // Throttle to one write per frame; passive lets the browser keep scrolling
  // without waiting on the handler.
  wrapper.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (range < 0) remeasure();
      const progress = range > 0 ? (wrapper.scrollTop / range) * 100 : 0;
      bar.style.width = progress + '%';
    });
  }, { passive: true });
  remeasure();
}

// ─── Enhanced Content ───
function enhanceContent() {
  if (!interactiveMode) return;
  const contentEl = document.getElementById('content');
  contentEl.classList.add('chapter-view');

  // Page enter animation
  contentEl.classList.add('page-enter');
  setTimeout(() => contentEl.classList.remove('page-enter'), 600);

  // 1. Copy buttons + language badges on code blocks
  contentEl.querySelectorAll('pre').forEach(pre => {
    if (pre.parentElement?.classList.contains('code-wrapper')) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'code-wrapper';
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    // Language badge
    const codeEl = pre.querySelector('code');
    if (codeEl) {
      const langClass = Array.from(codeEl.classList).find(c => c.startsWith('language-'));
      if (langClass) {
        const lang = langClass.replace('language-', '');
        if (lang !== 'chart' && lang !== 'mermaid') {
          const badge = document.createElement('span');
          badge.className = 'code-lang-badge';
          badge.textContent = lang;
          wrapper.appendChild(badge);
        }
      }
    }

    const btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    btn.onclick = () => {
      navigator.clipboard.writeText(pre.textContent).then(() => {
        btn.textContent = '✓ Copied';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 2000);
      });
    };
    wrapper.appendChild(btn);
  });

  // 2. Scroll-reveal with IntersectionObserver
  if (!contentEl.classList.contains('case-study-view')) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('vis');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    contentEl.querySelectorAll('h1,h2,h3,p,pre,.code-wrapper,table,ul,ol,blockquote,.katex-display,hr').forEach(el => {
      observer.observe(el);
    });
  }

  // 3. Scroll spy for TOC
  setupScrollSpy();

  // 4. Render diagrams separately from gamification; case studies also use this in classic mode.
  renderChapterMermaid(contentEl);

  renderCharts(contentEl);

  // 5. Python Run buttons on code blocks
  addRunButtons(contentEl);
}

// ─── Focus Mode (browser fullscreen) ───
let focusModeActive = false;

function exitFocusMode() {
  if (!focusModeActive) return;
  focusModeActive = false;
  document.body.classList.remove('focus-mode');
  document.getElementById('focusBtn').classList.remove('active');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

function toggleFocusMode() {
  if (focusModeActive) {
    exitFocusMode();
    return;
  }

  focusModeActive = true;
  document.body.classList.add('focus-mode');
  document.getElementById('focusBtn').classList.add('active');

  const focusBar = document.getElementById('focusBar');
  if (currentIndex >= 0 && chapters[currentIndex]) {
    document.getElementById('focusBarTitle').textContent = chapters[currentIndex].title;
    focusBar.classList.add('visible');
    setTimeout(() => focusBar.classList.remove('visible'), 3000);
  }

  document.documentElement.requestFullscreen?.().catch(() => {});
}

document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && focusModeActive) {
    focusModeActive = false;
    document.body.classList.remove('focus-mode');
    document.getElementById('focusBtn').classList.remove('active');
  }
});

let _scrollSpyHandler = null;
function setupScrollSpy() {
  const wrapper = document.getElementById('contentWrapper');
  const root = document.getElementById('content');
  const caseStudy = root.classList.contains('case-study-view');
  const tocLinks = document.querySelectorAll('#tocLinks a');
  // Remove the previous chapter's handler so scroll listeners don't accumulate
  // across navigations (each one swept every heading with getBoundingClientRect
  // on every scroll event — a compounding leak).
  if (_scrollSpyHandler) {
    wrapper.removeEventListener('scroll', _scrollSpyHandler);
    _scrollSpyHandler = null;
  }
  if (!tocLinks.length) return;
  const allHeadings = Array.from(root.querySelectorAll(caseStudy ? 'h1,h2,h3' : 'h2,h3'));
  const groups = document.querySelectorAll('.case-toc-group');
  const currentLabel = document.querySelector('.case-toc-current');
  const toc = document.getElementById('tocPanel');
  const tocTitle = document.getElementById('tocTitle');
  const linkByHash = new Map(Array.from(tocLinks, link => [link.getAttribute('href'), link]));
  let activeGroup = null;
  let activeLink = null;
  let ticking = false;

  // Heading positions are measured once per layout instead of on every scroll
  // frame. Sweeping getBoundingClientRect across 150+ headings forced a
  // synchronous layout on each frame, which pinned large chapters near 20fps
  // (median frame ~48ms). Anything that changes the document height — mermaid
  // and chart rendering, images, toggling a <details> — moves scrollHeight and
  // invalidates the cache, so it is re-measured then.
  let ids = [];
  let tops = [];
  let wrapperTop = 0;
  let measuredHeight = -1;
  function measure() {
    wrapperTop = wrapper.getBoundingClientRect().top;
    const scrollTop = wrapper.scrollTop;
    ids.length = 0;
    tops.length = 0;
    for (const h of allHeadings) {
      // A heading inside a collapsed <details> is display:none, so its rect is
      // all zeros — it would otherwise read as "pinned to the top of the page".
      if (h.closest('details:not([open])')) continue;
      ids.push(h.id);
      tops.push(h.getBoundingClientRect().top - wrapperTop + scrollTop);
    }
    measuredHeight = wrapper.scrollHeight;
  }

  let lastCurrent = null;
  _scrollSpyHandler = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (wrapper.scrollHeight !== measuredHeight) measure();
      // Equivalent to the old `rect.top < 150` test, derived from cached offsets
      // so the frame performs no layout read at all.
      const limit = wrapper.scrollTop + 150 - wrapperTop;
      let current = '';
      for (let i = 0; i < tops.length; i++) {
        if (tops[i] < limit) current = ids[i];
      }
      // The loop below writes to every TOC link (150+ on big chapters) and
      // dirties style each time — only run it when the active heading changes.
      if (current === lastCurrent) return;
      lastCurrent = current;
      activeLink?.removeAttribute('aria-current');
      activeLink = linkByHash.get('#' + current);
      if (!activeLink) return;
      activeLink.setAttribute('aria-current', 'location');
      const group = caseStudy ? activeLink.closest('.case-toc-group') : null;
      if (group && group !== activeGroup) {
        groups.forEach(item => {
          item.classList.toggle('is-current', item === group);
          item.open = item === group;
        });
        activeGroup = group;
        if (currentLabel) currentLabel.textContent = 'Reading: ' + group.dataset.title;
      }
      if (!caseStudy && toc.clientHeight && !toc.contains(document.activeElement)) {
        const row = activeLink.getBoundingClientRect();
        const panel = toc.getBoundingClientRect();
        const top = panel.top + (tocTitle?.offsetHeight || 0);
        if (row.top < top || row.bottom > panel.bottom) {
          toc.scrollTop += row.top - top - toc.clientHeight / 3;
        }
      }
    });
  };
  wrapper.addEventListener('scroll', _scrollSpyHandler, { passive: true });
  _scrollSpyHandler();
}


// ─── Quiz System ───
let quizState = { questions: [], current: 0, score: 0, answered: false };

// Quiz data (225KB) is lazy-loaded the first time a quiz is opened, mirroring
// the DSA starter-code lazy-load pattern.
let _quizDataPromise = null;
function ensureQuizData() {
  if (window.__quizDataLoaded || typeof QUIZ_DATA !== 'undefined') return Promise.resolve();
  if (_quizDataPromise) return _quizDataPromise;
  _quizDataPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'js/data/quizzes.js';
    s.onload = () => resolve();
    s.onerror = () => { _quizDataPromise = null; reject(new Error('Quiz data failed to load')); };
    document.head.appendChild(s);
  });
  return _quizDataPromise;
}

// True when this chapter actually has quiz questions. QUIZ_DATA is lazy-loaded,
// so before ensureQuizData() resolves we optimistically answer `true` — callers
// that gate UI on this should kick off a load and re-render (see showDashboard).
// Without this, chapters that ship no questions still offered a "Quiz" button
// and sat permanently "due" in the spaced-repetition queue with no way to clear.
function chapterHasQuiz(file) {
  if (!file) return false;
  if (typeof QUIZ_DATA === 'undefined') return true; // not loaded yet — don't hide anything
  const key = file.replace(/^content\//, '');
  const q = QUIZ_DATA[key] || QUIZ_DATA[file];
  return !!(q && q.length);
}

function startQuiz(file) {
  ensureQuizData().then(() => {
    const key = file.replace(/^content\//, '');
    const questions = (typeof QUIZ_DATA !== 'undefined' && (QUIZ_DATA[key] || QUIZ_DATA[file])) || [];
    if (!questions.length) {
      showToast('📝 No quiz yet', 'Quiz coming soon for this chapter', '📚');
      return;
    }
    quizState = {
      questions: [...questions],
      current: 0,
      score: 0,
      answered: false,
      startTime: Date.now(), // used to detect "rushed" (< 1s/question) attempts
    };
    // Shuffle questions
    for (let i = quizState.questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [quizState.questions[i], quizState.questions[j]] = [quizState.questions[j], quizState.questions[i]];
    }
    renderQuizQuestion();
  }).catch(() => {
    showToast('❌ Error', 'Quiz data failed to load', '📝');
  });
}

function renderQuizQuestion() {
  const { questions, current, score } = quizState;

  // Results screen
  if (current >= questions.length) {
    const pct = Math.round((score / questions.length) * 100);
    const grade = pct >= 80 ? 'great' : pct >= 50 ? 'good' : 'needs-work';
    const emoji = pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '📖';
    const msg = pct >= 80 ? 'Excellent! You know this well!' : pct >= 50 ? 'Good job! Review the ones you missed.' : 'Keep studying — you\'ll get there!';

    // XP: 5 XP per correct answer, +50 bonus for a perfect score.
    // Anti-spam: 0 XP if rushed (less than 1 second per question elapsed).
    const perfect = questions.length > 0 && score === questions.length;
    const elapsedSec = (Date.now() - (quizState.startTime || Date.now())) / 1000;
    const rushed = questions.length > 0 && (elapsedSec / questions.length) < 1;
    const netXp = rushed ? 0 : (score * 5 + (perfect ? 50 : 0));
    const reasonParts = [`Quiz ${pct}% (${score}/${questions.length})`];
    if (rushed) reasonParts.push('rushed — no XP');
    else {
      reasonParts.push(`+${score * 5} for ${score} correct`);
      if (perfect) reasonParts.push('+50 perfect bonus');
    }
    if (netXp !== 0) addXP(netXp, reasonParts.join(', '));

    // Save quiz score (best score)
    const scores = JSON.parse(localStorage.getItem('ml4-quiz-scores') || '{}');
    const file = chapters[currentIndex]?.file;
    if (file) {
      if (!scores[file] || pct > scores[file]) scores[file] = pct;
      safeSetItem('ml4-quiz-scores', JSON.stringify(scores));
      // Save detailed quiz history
      const hist = getQuizHistory();
      if (!hist[file]) hist[file] = { attempts: 0, bestScore: 0, lastScore: 0, scores: [] };
      hist[file].attempts++;
      hist[file].lastScore = pct;
      if (pct > hist[file].bestScore) hist[file].bestScore = pct;
      hist[file].scores.push({ pct, date: new Date().toISOString() });
      // Cap per-chapter history at last 20 attempts to prevent unbounded growth
      if (hist[file].scores.length > 20) {
        hist[file].scores = hist[file].scores.slice(-20);
      }
      saveQuizHistory(hist);
    }
    // Check if course is complete
    markCurriculumCompleteIfDone();

    document.querySelector('.quiz-overlay').innerHTML = `
      <div class="quiz-modal">
        <div class="quiz-results">
          <div style="font-size:48px;margin-bottom:8px;">${emoji}</div>
          <div class="quiz-score">${pct}%</div>
          <div class="quiz-score-label">${score} of ${questions.length} correct</div>
          <div class="quiz-score-bar"><div class="quiz-score-fill ${grade}" style="width:0%"></div></div>
          <p style="margin:16px 0;color:var(--text-secondary)">${msg}</p>
          <p style="font-size:13px;color:${netXp > 0 ? 'var(--accent)' : 'var(--text-secondary)'};font-weight:600;">${netXp >= 0 ? '+' : ''}${netXp} XP${rushed ? ' (rushed — no XP)' : (perfect ? ' · incl. +50 perfect bonus 🎉' : '')}</p>
          <button class="quiz-next-btn" onclick="closeQuiz()">Close</button>
          <button class="quiz-next-btn" onclick="quizState.current=0;quizState.score=0;renderQuizQuestion();" style="margin-top:8px;background:var(--bg-secondary);color:var(--text);border:1px solid var(--border);">🔄 Retake Quiz</button>
        </div>
      </div>`;
    // Animate score bar
    setTimeout(() => {
      const fill = document.querySelector('.quiz-score-fill');
      if (fill) fill.style.width = pct + '%';
    }, 100);
    if (pct >= 80) fireConfetti();
    return;
  }

  const q = questions[current];
  quizState.answered = false;

  // Shuffle options for this question, remap correct answer
  const indices = q.options.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  quizState.shuffledOptions = indices.map(i => q.options[i]);
  quizState.shuffledAnswer = indices.indexOf(q.answer);

  let overlay = document.querySelector('.quiz-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'quiz-overlay';
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div class="quiz-modal">
      <div class="quiz-header" style="position:relative;">
        <button onclick="closeQuiz()" style="position:absolute;top:0;right:0;background:none;border:none;font-size:22px;cursor:pointer;color:var(--text-secondary);padding:4px 8px;" title="Close quiz">&times;</button>
        <h2>📝 Chapter Quiz</h2>
        <div class="quiz-progress">Question ${current + 1} of ${questions.length} &nbsp;|&nbsp; Score: ${score}</div>
        <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${(current/questions.length)*100}%"></div></div>
      </div>
      <div class="quiz-question">${current + 1}. ${marked.parseInline(q.q)}</div>
      ${quizState.shuffledOptions.map((opt, i) => `
        <button class="quiz-option" onclick="answerQuiz(${i})" id="qopt${i}">${String.fromCharCode(65+i)}. ${marked.parseInline(opt)}</button>
      `).join('')}
      <div id="quizFeedback"></div>
    </div>`;
  if (window.renderMathInElement) renderMathInElement(overlay, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
}

function closeQuiz() {
  const { questions, current, score } = quizState;
  if (current >= questions.length) {
    // Already on results screen — just close (no abandon penalty)
    document.querySelector('.quiz-overlay')?.remove();
    return;
  }
  const answered = current + (quizState.answered ? 1 : 0);
  const remaining = questions.length - answered;
  if (remaining > 0) {
    const confirmed = confirm(`You have ${remaining} question${remaining > 1 ? 's' : ''} remaining.\nYour current score: ${score}/${answered}\n\nQuitting costs 15 XP.\n\nAre you sure you want to quit the quiz?`);
    if (!confirmed) return;
  }
  document.querySelector('.quiz-overlay')?.remove();
  // Save partial best-score (so the attempt still counts if it beats prior)
  if (answered > 0) {
    const pct = Math.round((score / questions.length) * 100);
    const scores = JSON.parse(localStorage.getItem('ml4-quiz-scores') || '{}');
    const file = chapters[currentIndex]?.file;
    if (file && (!scores[file] || pct > scores[file])) {
      scores[file] = pct;
      localStorage.setItem('ml4-quiz-scores', JSON.stringify(scores));
    }
    showToast('Quiz ended early', `Score: ${score}/${answered} answered (${pct}% overall)`, '📝');
  }
  // Abandon penalty: quitting a quiz with unanswered questions costs 15 XP.
  if (remaining > 0) addXP(-15, 'Abandoned a quiz');
}

function answerQuiz(selected) {
  if (quizState.answered) return;
  quizState.answered = true;
  const q = quizState.questions[quizState.current];
  const correct = quizState.shuffledAnswer;
  const isCorrect = selected === correct;
  if (isCorrect) quizState.score++;

  // Mark options
  document.querySelectorAll('.quiz-option').forEach((btn, i) => {
    btn.classList.add('disabled');
    if (i === correct) btn.classList.add('correct');
    if (i === selected && !isCorrect) btn.classList.add('wrong');
  });

  // Show explanation
  const fb = document.getElementById('quizFeedback');
  fb.innerHTML = `
    <div class="quiz-explanation">
      ${isCorrect ? '✅ Correct!' : '❌ Incorrect.'} ${marked.parseInline(q.explanation)}
    </div>
    <button class="quiz-next-btn" onclick="quizState.current++; renderQuizQuestion()">
      ${quizState.current + 1 < quizState.questions.length ? 'Next Question →' : 'See Results'}
    </button>`;
  if (window.renderMathInElement) renderMathInElement(fb, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
}

// ─── Override toggleReadStatus to trigger quiz + confetti + XP ───
const _originalToggleRead = toggleReadStatus;
toggleReadStatus = function() {
  const wasRead = currentIndex >= 0 && readChapters[chapters[currentIndex]?.file];
  _originalToggleRead();
  if (!wasRead && currentIndex >= 0 && readChapters[chapters[currentIndex]?.file]) {
    const file = chapters[currentIndex].file;
    trackChapterComplete(file);
    markCurriculumCompleteIfDone();
    const _readMins = chapterEstMinutes(file);
    const _readXp = Math.max(10, Math.round(25 * _readMins / 60));   // 25 XP per hour of reading length
    addXP(_readXp, 'Completed: ' + (chapters[currentIndex]?.title || 'chapter'));
    fireConfetti();
    // Launch quiz after a brief delay
    setTimeout(() => startQuiz(file), 800);
  }
};

// ─── Hook into loadChapter to add interactive enhancements ───
const _origLoadChapter = loadChapter;
loadChapter = async function(index) {
  // Tear down any open find bar — the chapter's DOM is about to be replaced.
  resetFind();
  // Check if this is a notebook file
  if (index >= 0 && index < chapters.length && chapters[index].notebook) {
    if (chapters[index].section) return;
    currentIndex = index;
    currentPage = 'chapter';
    const ch = chapters[index];
    document.getElementById('content').classList.remove('dsa-fullscreen');
    trackChapterOpen(ch.file);
    setHeaderContext(ch.title, ch);
    document.getElementById('tocPanel').classList.remove('visible');
    renderSidebar(true);
    closeSidebar();
    await loadNotebook(ch.file);
    document.getElementById('content').classList.remove('modular');
    loadHighlights(ch.file);
    loadStrikes(ch.file);
    injectComments(ch.file);
    if (typeof renderPins === 'function') setTimeout(() => renderPins(ch.file), 60);
    return;
  }
  await _origLoadChapter(index);
  if (index >= 0 && index < chapters.length && !chapters[index].section) {
    enhanceContent();
    // Always render charts and run buttons (even in classic mode)
    if (!interactiveMode) {
      renderCharts(document.getElementById('content'));
      addRunButtons(document.getElementById('content'));
      if (chapters[index].caseStudy) {
        renderChapterMermaid(document.getElementById('content'));
      }
      setupScrollSpy();
    }
    // Animated GIFs get play/pause, step and speed controls (in every mode).
    setupGifPlayers(document.getElementById('content'));
    // Restore saved highlights
    loadHighlights(chapters[index].file);
    // Restore saved strikethroughs
    loadStrikes(chapters[index].file);
    // Always inject comments at bottom of chapter
    injectComments(chapters[index].file);
    // Render any saved floating-note pins (Figma-style). Small delay so markdown,
    // math, and highlighting finish first — otherwise anchor offsets would be wrong.
    if (typeof renderPins === 'function') setTimeout(() => renderPins(chapters[index].file), 120);
  }
};

// ─── Animated diagrams: GIF player ───
// An <img> GIF can't be paused, stepped or slowed down, so chapter GIFs are
// redrawn frame by frame on a canvas (WebCodecs ImageDecoder) above a small
// control bar. It starts paused on frame 1 and is only fetched/decoded near the
// viewport. Without ImageDecoder, and in print, the plain <img> stays.
// Labels are CSS ::after content so the bar adds no text to find or highlights.
const GIF_SPEEDS = [0.5, 1, 1.5, 2];
const GIF_ICONS = {
  prev: '<path d="M6 5h2v14H6zM20 5v14L9 12z"/>',
  next: '<path d="M16 5h2v14h-2zM4 5v14l11-7z"/>',
  play: '<path d="M7 5v14l12-7z"/>',
  pause: '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>',
};
const _gifPlayers = new Set();

function _gifIcon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${GIF_ICONS[name]}</svg>`;
}

function setupGifPlayers(root) {
  // Release the decoders of players whose chapter has been replaced.
  _gifPlayers.forEach(p => { if (!p.el.isConnected) p.destroy(); });
  if (typeof ImageDecoder !== 'function' || typeof IntersectionObserver !== 'function') return;
  root.querySelectorAll('img[src$=".gif" i]').forEach(img => {
    if (!img.closest('.gif-player')) createGifPlayer(img);
  });
}

function createGifPlayer(img) {
  const player = document.createElement('div');
  player.className = 'gif-player';
  player.tabIndex = 0;
  player.setAttribute('role', 'group');
  player.setAttribute('aria-label', 'Animation player: Space plays or pauses, arrow keys step one frame');
  const canvas = document.createElement('canvas');
  canvas.className = 'gif-player-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', img.alt || 'Animation');
  canvas.hidden = true;
  const bar = document.createElement('div');
  bar.className = 'gif-player-bar';
  bar.innerHTML =
    `<button type="button" class="gif-btn" data-act="prev" title="Previous frame (←)" aria-label="Previous frame">${_gifIcon('prev')}</button>` +
    `<button type="button" class="gif-btn gif-btn-play" data-act="toggle" title="Play / pause (Space)" aria-label="Play">${_gifIcon('play')}</button>` +
    `<button type="button" class="gif-btn" data-act="next" title="Next frame (→)" aria-label="Next frame">${_gifIcon('next')}</button>` +
    '<input type="range" class="gif-seek" min="0" max="0" value="0" step="1" aria-label="Frame">' +
    '<span class="gif-count" aria-hidden="true"></span>' +
    '<span class="gif-speeds" role="group" aria-label="Playback speed">' +
    GIF_SPEEDS.map(s => `<button type="button" class="gif-btn gif-speed" data-speed="${s}" aria-label="${s}× speed" aria-pressed="${s === 1}"></button>`).join('') +
    '</span>';
  img.replaceWith(player);
  player.append(img, canvas, bar);

  const ctx = canvas.getContext('2d');
  const playBtn = bar.querySelector('[data-act="toggle"]');
  const seek = bar.querySelector('.gif-seek');
  const count = bar.querySelector('.gif-count');
  const controls = bar.querySelectorAll('button, input');
  controls.forEach(el => { el.disabled = true; });

  let decoder = null, frames = 0, index = 0, duration = 100, speed = 1;
  let wantPlay = false;   // paused on frame 1 until ▶ is pressed (saves CPU)
  let visible = false, timer = 0, request = 0, observer = null, lazy = null;
  const handle = { el: player, destroy };
  _gifPlayers.add(handle);

  function destroy() {
    clearTimeout(timer);
    if (lazy) lazy.disconnect();
    if (observer) observer.disconnect();
    try { if (decoder) decoder.close(); } catch (e) { /* already closed */ }
    decoder = null;
    frames = 0;
    _gifPlayers.delete(handle);
  }

  function updatePlayButton() {
    playBtn.innerHTML = _gifIcon(wantPlay ? 'pause' : 'play');
    playBtn.setAttribute('aria-label', wantPlay ? 'Pause' : 'Play');
  }

  // Draw frame i; resolves false if a newer request overtook it.
  async function show(i) {
    if (!decoder) return false;
    const ticket = ++request;
    const { image } = await decoder.decode({ frameIndex: i });
    try {
      if (ticket !== request || !decoder) return false;
      if (canvas.width !== image.displayWidth || canvas.height !== image.displayHeight) {
        canvas.width = image.displayWidth;
        canvas.height = image.displayHeight;
        player.style.maxWidth = canvas.width + 'px';
      }
      ctx.drawImage(image, 0, 0);
      index = i;
      duration = image.duration ? image.duration / 1000 : 100;   // µs → ms
      seek.value = i;
      seek.setAttribute('aria-valuetext', `Frame ${i + 1} of ${frames}`);
      count.dataset.label = `${i + 1} / ${frames}`;
      return true;
    } finally {
      image.close();
    }
  }

  // Advances only after ▶ and while on screen; pauses itself when scrolled away.
  function schedule() {
    clearTimeout(timer);
    timer = 0;
    if (!wantPlay || !visible || !frames) return;
    timer = setTimeout(async () => {
      timer = 0;
      if (!player.isConnected) return destroy();
      try {
        if (await show((index + 1) % frames)) schedule();
      } catch (e) { destroy(); }
    }, Math.max(20, duration / speed));
  }

  function setPlaying(on) {
    wantPlay = on;
    updatePlayButton();
    schedule();
  }

  function goTo(i) {
    setPlaying(false);
    show(i).catch(destroy);
  }

  bar.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || !frames) return;
    if (btn.dataset.act === 'toggle') setPlaying(!wantPlay);
    else if (btn.dataset.act === 'prev') goTo((index - 1 + frames) % frames);
    else if (btn.dataset.act === 'next') goTo((index + 1) % frames);
    else if (btn.dataset.speed) {
      speed = +btn.dataset.speed;
      bar.querySelectorAll('.gif-speed').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      schedule();
    }
  });
  canvas.addEventListener('click', () => { if (frames) setPlaying(!wantPlay); });
  seek.addEventListener('input', () => { if (frames) goTo(+seek.value); });
  player.addEventListener('keydown', e => {
    if (!frames || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ' && !e.target.matches('button, input')) {
      setPlaying(!wantPlay);
    } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target !== seek) {
      goTo((index + (e.key === 'ArrowLeft' ? -1 : 1) + frames) % frames);
    } else {
      return;
    }
    e.preventDefault();
    e.stopPropagation();   // keep ←/→ from also switching chapters
  });

  // Fetch and decode only when the player comes near the screen, so readers who
  // never scroll this far pay nothing.
  lazy = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    lazy.disconnect();
    load();
  }, { rootMargin: '400px 0px' });
  lazy.observe(player);

  function load() {
    fetch(img.currentSrc || img.src)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then(async data => {
        if (!player.isConnected) return destroy();
        decoder = new ImageDecoder({ data, type: 'image/gif' });
        await decoder.tracks.ready;   // selectedTrack stays null until this resolves
        await decoder.completed;
        frames = decoder.tracks.selectedTrack ? decoder.tracks.selectedTrack.frameCount : 0;
        if (frames < 2) throw new Error('Not an animated GIF');
        seek.max = frames - 1;
        await show(0);
        img.hidden = true;
        canvas.hidden = false;
        controls.forEach(el => { el.disabled = false; });
        updatePlayButton();
        observer = new IntersectionObserver(entries => {
          if (!player.isConnected) return destroy();
          visible = entries[entries.length - 1].isIntersecting;
          schedule();
        }, { threshold: 0.4 });
        observer.observe(player);
      })
      .catch(err => {
        // Unsupported or unreadable: fall back to the browser's own GIF playback.
        console.warn('GIF player unavailable, showing the plain GIF:', err);
        destroy();
        if (player.isConnected) player.replaceWith(img);
        img.hidden = false;
      });
  }
}

// ─── Lazy diagram / chart libraries ───
// mermaid (~2.7MB) and chart.js (~200KB) are loaded on demand — only the
// handful of chapters that embed a ```mermaid or ```chart block pay the cost.
let _mermaidReady = null;
function ensureMermaid() {
  if (window.mermaid) return Promise.resolve();
  if (_mermaidReady) return _mermaidReady;
  _mermaidReady = loadExternalScript(
    'https://cdnjs.cloudflare.com/ajax/libs/mermaid/10.9.0/mermaid.min.js',
    'sha384-6F4Ibv/ylL12O35KFWTeGTHuBKDz5L6yjKsgv3QHQ8s4NTqlDXq7kMlYXGs7MHFc'
  ).then(() => {
    mermaid.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'loose' });
  });
  return _mermaidReady;
}
async function renderChapterMermaid(root) {
  const blocks = Array.from(root.querySelectorAll('code.language-mermaid'));
  if (!blocks.length) return;
  try {
    await ensureMermaid();
    const diagrams = [];
    blocks.forEach(block => {
      if (!root.contains(block)) return;
      const diagram = document.createElement('div');
      diagram.className = 'mermaid';
      diagram.textContent = block.textContent;
      diagram.dataset.pendingRender = '1';
      const pre = block.parentElement;
      if (pre.parentElement.classList.contains('code-wrapper')) {
        pre.parentElement.classList.add('diagram-wrapper');
      }
      pre.replaceWith(diagram);
      diagrams.push(diagram);
    });
    for (let i = 0; i < diagrams.length; i += 4) {
      const batch = diagrams.slice(i, i + 4).filter(diagram => root.contains(diagram));
      if (batch.length) {
        await mermaid.run({ nodes: batch });
        batch.forEach(diagram => { delete diagram.dataset.pendingRender; });
      }
      if (i + 4 < diagrams.length) {
        await new Promise(resolve => {
          if (window.requestIdleCallback) requestIdleCallback(resolve, { timeout: 250 });
          else setTimeout(resolve, 50);
        });
      }
    }
    if (root.classList.contains('case-study-view') && diagrams.some(diagram => root.contains(diagram)) &&
        typeof renderPins === 'function' && currentPage === 'chapter' && chapters[currentIndex]?.caseStudy) {
      renderPins(chapters[currentIndex].file);
    }
  } catch (error) {
    console.error('Unable to render chapter diagram:', error);
    if (blocks.some(block => root.contains(block)) || root.querySelector('.mermaid[data-pending-render]')) {
      showToast('Diagram could not be rendered', 'Reload the chapter to try again', '!');
    }
  }
}
let _chartReady = null;
function ensureChart() {
  if (window.Chart) return Promise.resolve();
  if (_chartReady) return _chartReady;
  _chartReady = loadExternalScript(
    'https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js',
    'sha384-vsrfeLOOY6KuIYKDlmVH5UiBmgIdB1oEf7p01YgWHuqmOHfZr374+odEv96n9tNC'
  );
  return _chartReady;
}

// ─── Render Chart.js charts ───
// Chart containers are created immediately so the page keeps its final layout,
// but each chart is only drawn once it scrolls near the viewport. Some chapters
// embed 21 charts; drawing them all up front cost roughly 1.5s of the
// navigation (Chart.js resolves computed styles per chart, which dominated the
// CPU profile of 06_math_fundamentals.md) and most sit far below the fold.
let _chartObserver = null;
const _chartConfigs = new WeakMap();   // chart container -> its parsed config

// Apply the current theme's colours to a chart config just before it is drawn.
function _applyChartTheme(config) {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const textColor = isDark ? '#e6edf3' : '#1f2328';
  if (!config.options) config.options = {};
  if (!config.options.plugins) config.options.plugins = {};
  if (!config.options.plugins.legend) config.options.plugins.legend = {};
  if (!config.options.plugins.legend.labels) config.options.plugins.legend.labels = {};
  config.options.plugins.legend.labels.color = textColor;
  if (!config.options.plugins.title) config.options.plugins.title = {};
  config.options.plugins.title.color = textColor;
  if (!config.options.scales) config.options.scales = {};
  for (const axis of ['x', 'y']) {
    if (!config.options.scales[axis]) config.options.scales[axis] = {};
    if (!config.options.scales[axis].ticks) config.options.scales[axis].ticks = {};
    config.options.scales[axis].ticks.color = textColor;
    if (!config.options.scales[axis].grid) config.options.scales[axis].grid = {};
    config.options.scales[axis].grid.color = gridColor;
    if (config.options.scales[axis].title) config.options.scales[axis].title.color = textColor;
  }
  config.options.responsive = true;
  config.options.maintainAspectRatio = true;
  return config;
}

function renderCharts(root) {
  // Convert any chart code blocks that have not been converted yet. On a re-run
  // (theme / interactive toggle) this finds nothing, because the blocks are
  // already containers.
  root.querySelectorAll('code.language-chart').forEach(block => {
    const pre = block.parentElement;
    const wrapper = pre.parentElement?.classList.contains('code-wrapper') ? pre.parentElement : pre;
    let config;
    try {
      config = JSON.parse(block.textContent);
    } catch (e) {
      console.warn('Chart.js parse error:', e);
      return;
    }
    const container = document.createElement('div');
    container.className = 'chart-container';
    container.appendChild(document.createElement('canvas'));
    _chartConfigs.set(container, config);
    wrapper.replaceWith(container);
  });

  // (Re)observe every container still waiting to be drawn. enhanceContent() runs
  // again on a theme or interactive-mode toggle, so re-observing here is what
  // keeps charts that were still pending at that moment from being stranded as
  // empty boxes. It also recovers any container the observer missed earlier.
  const pending = Array.from(root.querySelectorAll('.chart-container'))
    .filter(c => c.dataset.chartDrawn !== '1' && _chartConfigs.has(c));
  if (_chartObserver) { _chartObserver.disconnect(); _chartObserver = null; }
  if (!pending.length) return;

  const draw = (container) => {
    if (container.dataset.chartDrawn === '1') return;
    container.dataset.chartDrawn = '1';
    // chart.js (~200KB) is still only fetched for chapters that embed a chart.
    ensureChart().then(() => {
      const canvas = container.querySelector('canvas');
      if (!canvas || !canvas.isConnected) return;   // chapter changed before we got here
      try {
        new Chart(canvas, _applyChartTheme(_chartConfigs.get(container)));
      } catch (e) {
        console.warn('Chart.js render error:', e);
      }
    }).catch(() => {});
  };

  if (typeof IntersectionObserver !== 'function') {
    pending.forEach(draw);
    return;
  }
  // Observe against the scroll container, not the viewport, so the 600px margin
  // is a real pre-load band around the scroller rather than being clipped by it.
  const scroller = document.getElementById('contentWrapper');
  _chartObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      obs.unobserve(entry.target);
      draw(entry.target);
    });
  }, { root: scroller || null, rootMargin: '600px 0px' });
  pending.forEach(c => _chartObserver.observe(c));
}


// ─── Notebook Renderer ───
let nbCellCounter = 0;

async function loadNotebook(file) {
  const contentEl = document.getElementById('content');
  contentEl.classList.remove('reading-chapter', 'chapter-view', 'recap-view', 'case-study-view', 'modular');
  contentEl.innerHTML = '<div class="loading"><div class="spinner"></div>Loading notebook...</div>';

  try {
    const res = await fetch(file);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const nb = await res.json();
    renderNotebook(nb, contentEl);
  } catch(err) {
    contentEl.innerHTML = `<div class="loading" style="color:red;">Failed to load notebook: ${err.message}</div>`;
  }
}

function renderNotebook(nb, contentEl) {
  nbCellCounter = 0;
  const cells = nb.cells || [];

  let html = '<div class="nb-container">';
  html += `<div class="nb-toolbar">
    <button class="nb-toolbar-btn primary" onclick="runAllCells()">▶ Run All</button>
    <button class="nb-toolbar-btn" onclick="clearAllOutputs()">✕ Clear Outputs</button>
    <button class="nb-toolbar-btn" onclick="resetPyodideEnv()">↻ Reset Kernel</button>
    <span class="nb-info">${cells.filter(c=>c.cell_type==='code').length} code cells &middot; ${cells.filter(c=>c.cell_type==='markdown').length} text cells</span>
  </div>`;

  cells.forEach((cell, i) => {
    const source = Array.isArray(cell.source) ? cell.source.join('') : (cell.source || '');
    if (!source.trim()) return;

    if (cell.cell_type === 'markdown') {
      var nbMath = protectMath(source);
      html += `<div class="nb-cell nb-cell-md">${restoreMath(marked.parse(nbMath.md), nbMath.store)}</div>`;
    } else if (cell.cell_type === 'code') {
      nbCellCounter++;
      const escaped = source.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      html += `<div class="nb-cell nb-cell-code" id="nb-cell-${i}">
        <div class="nb-cell-header">
          <span class="nb-cell-num">In [${nbCellCounter}]</span>
          <div>
            <button class="nb-run-btn" onclick="runNbCell(${i})">▶ Run</button>
          </div>
        </div>
        <div class="nb-code-area" contenteditable="true" spellcheck="false" id="nb-code-${i}">${escaped}</div>
        <div class="nb-output" id="nb-out-${i}"></div>
      </div>`;
    }
  });

  html += '</div>';
  contentEl.innerHTML = html;

  // Apply syntax highlighting to code cells
  contentEl.querySelectorAll('.nb-code-area').forEach(el => {
    // Highlight on first render
    if (window.hljs) {
      const temp = document.createElement('code');
      temp.className = 'language-python';
      temp.textContent = el.textContent;
      hljs.highlightElement(temp);
      el.innerHTML = temp.innerHTML;
    }
  });

  // Render KaTeX in markdown cells
  if (window.renderMathInElement) {
    renderMathInElement(contentEl, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
      ],
      throwOnError: false,
    });
  }

  document.getElementById('contentWrapper').scrollTop = 0;
}

async function runNbCell(cellIndex) {
  const codeEl = document.getElementById(`nb-code-${cellIndex}`);
  const outEl = document.getElementById(`nb-out-${cellIndex}`);
  const btn = document.querySelector(`#nb-cell-${cellIndex} .nb-run-btn`);
  if (!codeEl || !outEl) return;

  const code = codeEl.textContent;
  btn.textContent = '⏳';
  btn.classList.add('running');

  await runPythonCode(code, outEl);

  btn.textContent = '▶ Run';
  btn.classList.remove('running');
}

async function runAllCells() {
  const cells = document.querySelectorAll('.nb-cell-code');
  for (const cell of cells) {
    const id = cell.id.replace('nb-cell-', '');
    await runNbCell(parseInt(id));
  }
}

function clearAllOutputs() {
  document.querySelectorAll('.nb-output').forEach(el => { el.innerHTML = ''; });
}

async function resetPyodideEnv() {
  pyodideReady = false;
  pyodideLoading = false;
  pyodide = null;
  clearAllOutputs();
  showToast('↻ Kernel Reset', 'Python environment cleared', '🔄');
}

// ─── Python Runner (Pyodide) ───
let pyodideReady = false;
let pyodideLoading = false;
let pyodide = null;

async function loadPyodideEngine() {
  if (pyodideReady) return;
  if (pyodideLoading) return;
  pyodideLoading = true;

  // Dynamically load Pyodide script
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js';
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });

  pyodide = await loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.1/full/'
  });

  // Pre-install common packages
  await pyodide.loadPackage(['numpy', 'micropip']);

  // Setup stdout/stderr capture and matplotlib
  pyodide.runPython(`
import sys, io
class OutputCapture:
    def __init__(self):
        self.output = []
    def write(self, text):
        self.output.append(text)
    def flush(self):
        pass
    def get(self):
        return ''.join(self.output)
    def clear(self):
        self.output = []
_stdout = OutputCapture()
_stderr = OutputCapture()
sys.stdout = _stdout
sys.stderr = _stderr
  `);

  pyodideReady = true;
  pyodideLoading = false;
}

async function runPythonCode(code, outputEl) {
  outputEl.innerHTML = '<div class="py-loading"><div class="spinner"></div>Loading Python environment...</div>';

  try {
    if (!pyodideReady) {
      await loadPyodideEngine();
    }

    outputEl.innerHTML = '<div class="py-loading"><div class="spinner"></div>Installing packages...</div>';

    // ─── Parse import statements (top-level module only) ───
    // Matches "import foo" or "from foo.bar import baz" → captures "foo".
    const importedModules = new Set();
    const importRe = /(?:^|\n)\s*(?:from|import)\s+([a-zA-Z_][\w.]*)/g;
    let _m;
    while ((_m = importRe.exec(code)) !== null) {
      importedModules.add(_m[1].split('.')[0]);
    }

    // ─── Packages that CAN'T run in the browser sandbox ───
    // Heavy native deps, GPU code, server runtimes, paid APIs — show friendly skip message.
    const browserIncompatible = {
      // Deep learning frameworks
      'torch': 'PyTorch',
      'torchvision': 'torchvision',
      'tensorflow': 'TensorFlow',
      'tf': 'TensorFlow',
      'keras': 'Keras',
      'jax': 'JAX',
      'flax': 'Flax',
      // HuggingFace ecosystem
      'datasets': 'HuggingFace datasets',
      'transformers': 'HuggingFace transformers',
      'peft': 'HuggingFace peft',
      'trl': 'HuggingFace trl',
      'accelerate': 'HuggingFace accelerate',
      'bitsandbytes': 'bitsandbytes',
      'huggingface_hub': 'huggingface_hub',
      // Agent / LLM frameworks (need API keys + heavy deps)
      'langchain': 'LangChain',
      'langchain_openai': 'LangChain',
      'langchain_core': 'LangChain',
      'langchain_community': 'LangChain',
      'langgraph': 'LangGraph',
      'llama_index': 'LlamaIndex',
      'dspy': 'DSPy',
      'pydantic_ai': 'Pydantic AI',
      'crewai': 'CrewAI',
      'autogen': 'AutoGen',
      'instructor': 'Instructor',
      // LLM provider SDKs (need API keys + network)
      'openai': 'OpenAI SDK',
      'anthropic': 'Anthropic SDK',
      'cohere': 'Cohere SDK',
      'google': 'Google GenAI SDK',
      'azure': 'Azure SDK',
      'tiktoken': 'tiktoken',
      // Inference / serving (server-only)
      'vllm': 'vLLM',
      'ollama': 'Ollama',
      // Web / app frameworks
      'gradio': 'Gradio',
      'streamlit': 'Streamlit',
      'fastapi': 'FastAPI',
      'uvicorn': 'Uvicorn',
      // Eval / observability
      'mlflow': 'MLflow',
      'wandb': 'Weights & Biases',
      'ragas': 'Ragas',
      'deepeval': 'DeepEval',
      // Agent protocols, gateways, retrieval stores and other server-side SDKs
      'mcp': 'MCP SDK',
      'a2a': 'A2A SDK',
      'litellm': 'LiteLLM',
      'smolagents': 'smolagents',
      'sentence_transformers': 'sentence-transformers',
      'faiss': 'FAISS',
      'chromadb': 'Chroma',
      'qdrant_client': 'Qdrant client',
      'sglang': 'SGLang',
      'llama_cpp': 'llama.cpp',
      'langsmith': 'LangSmith',
      'langfuse': 'Langfuse',
      'opentelemetry': 'OpenTelemetry SDK',
      'guardrails': 'Guardrails AI',
      'nemoguardrails': 'NeMo Guardrails',
      // Gradient-boosting libraries, tuning, MLOps and data/document loaders without Pyodide builds
      'xgboost': 'XGBoost',
      'lightgbm': 'LightGBM',
      'catboost': 'CatBoost',
      'optuna': 'Optuna',
      'imblearn': 'imbalanced-learn',  // current releases need scikit-learn >= 1.4.2; the sandbox has 1.3
      'prometheus_client': 'prometheus_client',
      'evidently': 'Evidently',
      'kagglehub': 'kagglehub',
      'ucimlrepo': 'ucimlrepo',
      'pypdf': 'pypdf',
      'docx': 'python-docx',
      'requests': null,  // works in pyodide via micropip but blocked by CORS — skip silently
    };
    const blockedHits = [];
    for (const mod of importedModules) {
      if (browserIncompatible.hasOwnProperty(mod) && browserIncompatible[mod]) {
        blockedHits.push(browserIncompatible[mod]);
      } else if (/^langchain_/.test(mod)) {
        blockedHits.push('LangChain');
      }
    }
    if (blockedHits.length > 0) {
      const uniq = [...new Set(blockedHits)];
      outputEl.innerHTML =
        '<div class="py-info" style="line-height:1.5;">' +
          'ℹ️ This example needs <strong>' + uniq.join(', ') + '</strong> ' +
          'which can\'t run in the browser sandbox (heavy native deps, GPU, server runtime, or remote API).<br>' +
          '<span style="opacity:0.8;">Copy the code to a local Python environment to try it.</span>' +
        '</div>';
      return;
    }

    // ─── Pyodide-installable packages ───
    // Maps a top-level module name to the Pyodide / PyPI package name.
    const pkgMap = {
      'pandas': 'pandas',
      'sklearn': 'scikit-learn',
      'scipy': 'scipy',
      'seaborn': 'seaborn',
      'matplotlib': 'matplotlib',
      'joblib': 'joblib',
      'statsmodels': 'statsmodels',
      'networkx': 'networkx',
      'sympy': 'sympy',
      'PIL': 'pillow',
      'pydantic': 'pydantic',
    };
    const neededPkgs = [];
    for (const mod of importedModules) {
      if (pkgMap[mod]) neededPkgs.push(pkgMap[mod]);
    }
    if (neededPkgs.length > 0) {
      for (const pkg of neededPkgs) {
        try {
          await pyodide.loadPackage(pkg);
        } catch {
          try {
            const micropip = pyodide.pyimport('micropip');
            await micropip.install(pkg);
          } catch(e) { /* skip unavailable */ }
        }
      }
    }

    outputEl.innerHTML = '<div class="py-loading"><div class="spinner"></div>Running code...</div>';

    // Clear previous output
    pyodide.runPython('_stdout.clear(); _stderr.clear()');

    // Handle matplotlib — redirect to base64 image
    let matplotlibSetup = '';
    if (code.includes('matplotlib') || code.includes('plt.')) {
      matplotlibSetup = `
import matplotlib
matplotlib.use('AGG')
import matplotlib.pyplot as plt
plt.close('all')
_plot_outputs = []
_orig_show = plt.show
def _capture_show(*args, **kwargs):
    import base64
    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=100, bbox_inches='tight', facecolor='white')
    buf.seek(0)
    _plot_outputs.append(base64.b64encode(buf.read()).decode('utf-8'))
    plt.close('all')
plt.show = _capture_show
`;
    }

    // Every run prints like a fresh program: an earlier block's np.set_printoptions must not change this block's output
    pyodide.runPython(`
try:
    import numpy as _np
    _np.set_printoptions(edgeitems=3, infstr='inf', linewidth=75, nanstr='nan', precision=8, suppress=False, threshold=1000, formatter=None, sign='-', floatmode='maxprec')
except Exception:
    pass
`);

    // Run the code
    pyodide.runPython(matplotlibSetup + code);

    // If matplotlib was used but show() wasn't called, capture anyway
    if (code.includes('plt.') && !code.includes('plt.show')) {
      pyodide.runPython(`
try:
    import matplotlib.pyplot as plt
    if plt.get_fignums():
        _capture_show()
except:
    pass
`);
    }

    // Get outputs
    const stdout = pyodide.runPython('_stdout.get()');
    const stderr = pyodide.runPython('_stderr.get()');
    const plots = pyodide.runPython('_plot_outputs if "_plot_outputs" in dir() else []');
    const plotList = plots.toJs ? plots.toJs() : [];

    // Build output HTML
    let html = '';
    if (stdout.trim()) html += stdout;
    if (plotList.length > 0) {
      for (const b64 of plotList) {
        html += `\n<img src="data:image/png;base64,${b64}" alt="matplotlib plot"/>`;
      }
    }
    if (stderr.trim()) html += `\n<span class="py-err">${stderr}</span>`;
    if (!html.trim()) html = '<span class="py-info">✓ Code executed successfully (no output)</span>';

    outputEl.innerHTML = html;

  } catch (err) {
    outputEl.innerHTML = `<span class="py-err">${err.message || err}</span>`;
  }
}

// Whether a TypeScript block is a complete program the browser can run:
// 'runnable', or why not — the first line opts out ('runs-locally', 'excerpt'),
// it needs modules ('has-imports': nothing to resolve them against in the page),
// or it never prints ('no-console': a fragment). tools/verify_ts_blocks.js
// evaluates this exact function, so keep it self-contained.
function tsSnippetKind(text) {
  const firstLine = (text.split('\n').find(line => line.trim()) || '').trim();
  if (/^\/\/\s*Runs locally/i.test(firstLine)) return 'runs-locally';
  if (/^\/\/\s*Excerpt/i.test(firstLine)) return 'excerpt';
  if (/^\s*import\s/m.test(text) || /\bimport\s*\(/.test(text) || /\brequire\s*\(/.test(text) ||
      /^\s*export\s/m.test(text)) return 'has-imports';
  if (!/\bconsole\./.test(text)) return 'no-console';
  return 'runnable';
}

// Which runner a code block gets: 'java', 'python', 'ts', or null (no Run button).
// The fence's declared language wins; the text heuristic is only for unlabelled
// fences, and never claims code that looks like Java.
function codeRunLanguage(codeEl) {
  const cls = Array.from(codeEl.classList).find(c => c.startsWith('language-'));
  const lang = cls ? cls.slice('language-'.length).toLowerCase() : '';
  const text = codeEl.textContent;
  const hasJavaMain = /\bstatic\s+void\s+main\s*\(/.test(text);
  // Java snippets without main() cannot compile on their own, so only full programs get a button.
  if (lang === 'java') return hasJavaMain ? 'java' : null;
  if (lang === 'python' || lang === 'py') return 'python';
  if (lang === 'ts' || lang === 'typescript') return tsSnippetKind(text) === 'runnable' ? 'ts' : null;
  if (lang) return null;
  if (hasJavaMain || /\bSystem\.out\.|\bpublic\s+class\s/.test(text)) return null;
  return /^\s*(import |from |def |class |print\(|#)/m.test(text) ? 'python' : null;
}

// The runners save the source under a fixed file name, so a top-level `public`
// type would have to match it. Dropping `public` there is harmless (same as the
// DSA practice page does).
function prepareJavaForRun(code) {
  return code.replace(
    /^public\s+((?:(?:final|abstract|sealed|non-sealed|strictfp)\s+)*(?:class|record|interface|enum)\s)/gm,
    '$1');
}

async function runJavaCode(code, outputEl) {
  const esc = s => String(s).replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
  const status = msg => {
    outputEl.innerHTML = `<div class="py-loading"><div class="spinner"></div>${esc(msg)}</div>`;
  };
  if (typeof dsaExecuteJava !== 'function') {
    outputEl.innerHTML = '<span class="py-err">The Java runner is not available on this page.</span>';
    return;
  }
  status('Compiling and running Java...');
  try {
    const data = await dsaExecuteJava(prepareJavaForRun(code), status);
    const note = (data.usedFallback || data.localRun)
      ? `<span class="py-info">(ran on ${esc(data.provider)})</span>\n` : '';
    let html;
    if (data.compileError) {
      html = `<span class="py-err">Compilation error:\n${esc(data.compileError)}</span>`;
    } else if (data.runtimeError) {
      html = esc(data.output || '') + `<span class="py-err">${esc(data.runtimeError)}</span>`;
    } else if (data.killedBy) {
      html = esc(data.output || '') + `<span class="py-err">Process stopped (${esc(data.killedBy)})</span>`;
    } else {
      html = data.output ? esc(data.output)
        : '<span class="py-info">✓ Code executed successfully (no output)</span>';
    }
    outputEl.innerHTML = note + html;
  } catch (err) {
    outputEl.innerHTML = `<span class="py-err">Could not run Java: ${esc(err.message || err)}\n` +
      'The online Java sandboxes may be down or you may be offline. Try again in a minute.</span>';
  }
}

// ─── TypeScript runner ───
// ```ts blocks are transpiled in the page by the official compiler (lazy-loaded
// from the CDN on the first run, ~1.5 MB brotli) and executed in a fresh Web
// Worker per run, so an endless loop can't freeze the tab and nothing leaks
// between runs. TypeScript 7 is native-only; 6.0.3 is the last release that
// still ships lib/typescript.js for browsers.
const TS_COMPILER_URL = 'https://cdn.jsdelivr.net/npm/typescript@6.0.3/lib/typescript.js';
const TS_COMPILER_SRI = 'sha384-hLq9xq2/tlk0vqCTYY2KECZxYi9UuHw/GLg6biud4KQQhLlq4x/OouQB+CusnUN3';
const TS_RUN_TIMEOUT_MS = 10000;
const TS_OUTPUT_LIMIT = 200000; // characters; a print loop would otherwise flood the page
const TS_OUTPUT_LINES = 5000;
let _tsCompilerReady = null;
let _tsWorkerModeReady = null;
const _tsActiveRuns = new WeakMap(); // output element -> stop() of the run writing to it

function ensureTypeScript() {
  if (window.ts?.transpileModule) return Promise.resolve();
  if (!_tsCompilerReady) {
    _tsCompilerReady = loadExternalScript(TS_COMPILER_URL, TS_COMPILER_SRI).then(() => {
      if (!window.ts?.transpileModule) throw new Error('the compiler script loaded but did not initialise');
    });
    _tsCompilerReady.catch(() => { _tsCompilerReady = null; });
  }
  return _tsCompilerReady;
}

// A module worker (top-level await, real error messages) is preferred. It is
// probed once, because some contexts can't start one from a blob: URL; those
// fall back to a classic worker that evals the code inside an async function.
function tsWorkerMode() {
  if (!_tsWorkerModeReady) {
    _tsWorkerModeReady = new Promise(resolve => {
      const urls = [];
      let worker = null;
      let timer = 0;
      const done = mode => {
        clearTimeout(timer);
        if (worker) worker.terminate();
        urls.forEach(url => URL.revokeObjectURL(url));
        resolve(mode);
      };
      try {
        const blobUrl = src => {
          const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
          urls.push(url);
          return url;
        };
        const inner = blobUrl('export const ok = 1;');
        worker = new Worker(blobUrl(
          `import(${JSON.stringify(inner)}).then(m => postMessage(m.ok === 1), () => postMessage(false));`
        ), { type: 'module' });
        worker.onmessage = e => done(e.data === true ? 'module' : 'classic');
        worker.onerror = () => done('classic');
        timer = setTimeout(() => done('classic'), 5000);
      } catch (_) {
        done('classic');
      }
    });
  }
  return _tsWorkerModeReady;
}

// Node-style value formatting (a compact subset of util.inspect: depth 2, cycles,
// Map/Set, typed arrays, array grouping) for console output in the sandbox.
// It runs inside the worker, so it must stay self-contained.
function tsInspect(value) {
  const BREAK = 80;
  const seen = [];
  const circular = new Map();
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const ESC = { '\b': '\\b', '\t': '\\t', '\n': '\\n', '\f': '\\f', '\r': '\\r', '\\': '\\\\', "'": "\\'" };
  const quote = s => {
    let q = "'";
    if (s.includes("'")) {
      if (!s.includes('"')) q = '"';
      else if (!s.includes('`') && !s.includes('${')) q = '`';
    }
    const re = q === "'" ? /[\x00-\x1f\x7f\\']/g : /[\x00-\x1f\x7f\\]/g;
    return q + s.replace(re, c => ESC[c] || '\\x' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')) + q;
  };
  const keyName = k => typeof k === 'symbol' ? k.toString()
    : /^[a-zA-Z_][a-zA-Z_0-9]*$/.test(k) ? k : quote(k);
  const ctorOf = v => {
    for (let p = Object.getPrototypeOf(v); p; p = Object.getPrototypeOf(p)) {
      const d = Object.getOwnPropertyDescriptor(p, 'constructor');
      if (d && typeof d.value === 'function' && d.value.name) return d.value.name;
    }
    return null;
  };
  const fnLabel = f => {
    let src = '';
    try { src = Function.prototype.toString.call(f); } catch (_) { /* revoked proxy */ }
    if (/^class\b/.test(src)) {
      const parent = Object.getPrototypeOf(f);
      return `[class ${f.name || '(anonymous)'}${parent && parent.name ? ' extends ' + parent.name : ''}]`;
    }
    return `[${ctorOf(f) || 'Function'}${f.name ? ': ' + f.name : ' (anonymous)'}]`;
  };
  const errHead = e => {
    let name = String(e.name);
    const message = e.message === undefined ? '' : String(e.message);
    const ctor = ctorOf(e);
    if (ctor && ctor !== name && name.endsWith('Error')) name = ctor.includes(name) ? ctor : `${ctor} [${name}]`;
    return message ? `${name}: ${message}` : name;
  };
  // Port of util.inspect's groupArrayElements(): long arrays of short items print in columns.
  const group = (output, value, lvl) => {
    const outLen = output.length - (value.length > 100 ? 1 : 0);
    const dataLen = [];
    let total = 0;
    let maxLen = 0;
    for (let i = 0; i < outLen; i++) {
      dataLen[i] = output[i].length;
      total += dataLen[i] + 2;
      if (maxLen < dataLen[i]) maxLen = dataLen[i];
    }
    const actualMax = maxLen + 2;
    if (actualMax * 3 + lvl >= BREAK || (total / actualMax <= 5 && maxLen > 6)) return output;
    const averageBias = Math.sqrt(actualMax - total / output.length);
    const biasedMax = Math.max(actualMax - 3 - averageBias, 1);
    const columns = Math.min(Math.round(Math.sqrt(2.5 * biasedMax * outLen) / biasedMax),
      Math.floor((BREAK - lvl) / actualMax), 12, 15);
    if (columns <= 1) return output;
    const widths = [];
    for (let i = 0; i < columns; i++) {
      let w = 0;
      for (let j = i; j < outLen; j += columns) w = Math.max(w, dataLen[j]);
      widths.push(w + 2);
    }
    let numeric = true;
    for (let i = 0; i < output.length; i++) {
      if (typeof value[i] !== 'number' && typeof value[i] !== 'bigint') { numeric = false; break; }
    }
    const rows = [];
    for (let i = 0; i < outLen; i += columns) {
      const max = Math.min(i + columns, outLen);
      let row = '';
      let j = i;
      for (; j < max - 1; j++) {
        row += numeric ? `${output[j]}, `.padStart(widths[j - i]) : `${output[j]}, `.padEnd(widths[j - i]);
      }
      row += numeric ? output[j].padStart(widths[j - i] - 2) : output[j];
      rows.push(row);
    }
    if (outLen < output.length) rows.push(output[outLen]);
    return rows;
  };
  const fmtObject = (v, depth, lvl) => {
    const ctor = ctorOf(v);
    if (v instanceof Error) {
      const head = errHead(v);
      const text = depth ? `[${head}]` : head;
      return has(v, 'cause') ? `${text} { [cause]: ${fmt(v.cause, depth + 1, lvl + 2)} }` : text;
    }
    if (v instanceof Date) return Number.isNaN(v.getTime()) ? 'Invalid Date' : v.toISOString();
    if (v instanceof RegExp) return String(v);
    if (v instanceof Promise) return 'Promise {}';
    if (v instanceof WeakMap || v instanceof WeakSet) return `${ctor} { <items unknown> }`;
    if (v instanceof Number || v instanceof String || v instanceof Boolean) {
      return `[${ctor}: ${fmt(v.valueOf(), depth, lvl)}]`;
    }
    if (v instanceof ArrayBuffer) {
      const bytes = Array.from(new Uint8Array(v, 0, Math.min(v.byteLength, 50)), b => b.toString(16).padStart(2, '0'));
      const more = v.byteLength > 50 ? ` ... ${v.byteLength - 50} more byte${v.byteLength > 51 ? 's' : ''}` : '';
      return `ArrayBuffer { [Uint8Contents]: <${bytes.join(' ')}${more}>, [byteLength]: ${v.byteLength} }`;
    }
    let kind = 'object';
    let prefix = '';
    let open = '{';
    let close = '}';
    let keys = [];
    if (Array.isArray(v) || (ArrayBuffer.isView(v) && !(v instanceof DataView))) {
      kind = 'list';
      prefix = ctor === 'Array' ? '' : `${ctor || 'Array'}(${v.length}) `;
      open = '[';
      close = ']';
      if (!v.length) return `${prefix}[]`;
    } else if (v instanceof Map || v instanceof Set) {
      kind = v instanceof Map ? 'map' : 'set';
      prefix = `${ctor || (kind === 'map' ? 'Map' : 'Set')}(${v.size}) `;
      if (!v.size) return `${prefix}{}`;
    } else {
      keys = Reflect.ownKeys(v).filter(k => Object.prototype.propertyIsEnumerable.call(v, k));
      prefix = ctor === 'Object' ? '' : ctor === null ? '[Object: null prototype] ' : `${ctor} `;
      if (!keys.length) return `${prefix}{}`;
    }
    if (depth > 2) {
      return ctor === null ? '[Object: null prototype]' : `[${kind === 'list' && ctor === 'Array' ? 'Array' : ctor || 'Object'}]`;
    }
    seen.push(v);
    const out = [];
    try {
      const child = x => fmt(x, depth + 1, lvl + 2);
      if (kind === 'list') {
        const n = Math.min(v.length, 100);
        for (let i = 0; i < n; i++) {
          if (!has(v, i)) {
            let j = i;
            while (j < n && !has(v, j)) j++;
            out.push(`<${j - i} empty item${j - i > 1 ? 's' : ''}>`);
            i = j - 1;
          } else {
            out.push(child(v[i]));
          }
        }
        if (v.length > n) out.push(`... ${v.length - n} more item${v.length - n > 1 ? 's' : ''}`);
      } else if (kind === 'map' || kind === 'set') {
        let i = 0;
        for (const entry of v) {
          if (i++ === 100) { out.push(`... ${v.size - 100} more item${v.size > 101 ? 's' : ''}`); break; }
          out.push(kind === 'map' ? `${child(entry[0])} => ${child(entry[1])}` : child(entry));
        }
      } else {
        for (const k of keys) {
          const d = Object.getOwnPropertyDescriptor(v, k);
          const text = d.get ? (d.set ? '[Getter/Setter]' : '[Getter]') : d.set ? '[Setter]' : child(d.value);
          out.push(`${keyName(k)}: ${text}`);
        }
      }
    } finally {
      seen.pop();
    }
    const base = circular.has(v) ? `<ref *${circular.get(v)}> ` : '';
    const start = prefix + open;
    const lines = kind === 'list' && out.length > 6 ? group(out, v, lvl) : out;
    if (lines.length === out.length) {
      let total = out.length * 2 + lvl + start.length + Math.max(base.length - 1, 0) + 10;
      let fits = total + out.length <= BREAK;
      for (let i = 0; fits && i < out.length; i++) {
        total += out[i].length;
        fits = total <= BREAK;
      }
      const joined = out.join(', ');
      if (fits && !joined.includes('\n')) return `${base}${start} ${joined} ${close}`;
    }
    const ind = '\n' + ' '.repeat(lvl);
    return `${base}${start}${ind}  ${lines.join(`,${ind}  `)}${ind}${close}`;
  };
  const fmt = (v, depth, lvl) => {
    if (v === null) return 'null';
    switch (typeof v) {
      case 'string': return quote(v);
      case 'number': return Object.is(v, -0) ? '-0' : String(v);
      case 'bigint': return `${v}n`;
      case 'undefined':
      case 'boolean': return String(v);
      case 'symbol': return v.toString();
      case 'function': return fnLabel(v);
    }
    if (seen.includes(v)) {
      if (!circular.has(v)) circular.set(v, circular.size + 1);
      return `[Circular *${circular.get(v)}]`;
    }
    try {
      return fmtObject(v, depth, lvl);
    } catch (_) {
      return '[object]'; // a throwing getter or a revoked Proxy
    }
  };
  return fmt(value, 0, 0);
}

// Runs inside the sandbox worker. It is shipped as source text together with
// tsInspect, so it must not use anything else from this file.
async function tsWorkerMain(userUrl, classicSource, limits) {
  const post = self.postMessage.bind(self);
  const send = msg => { try { post(msg); } catch (_) { /* reporting must never throw */ } };
  let indent = '';
  let printedChars = 0;
  let printedLines = 0;
  let truncated = false;
  // Stop sending at the page's output limit: a print loop would otherwise queue
  // messages faster than the page can drain them.
  const print = (stream, text) => {
    if (truncated) return;
    if (indent) text = indent + text.replace(/\n/g, '\n' + indent);
    printedChars += text.length;
    if (++printedLines > limits.lines || printedChars > limits.chars) {
      truncated = true;
      send({ type: 'truncated' });
      return;
    }
    send({ type: 'print', stream, text });
  };
  const num = n => (Object.is(n, -0) ? '-0' : String(n));
  const show = a => (typeof a === 'string' ? a : tsInspect(a));
  const format = args => {
    if (!args.length) return '';
    let i = 1;
    let text = show(args[0]);
    if (typeof args[0] === 'string' && args.length > 1) {
      text = args[0].replace(/%[sdifjoOc%]/g, spec => {
        if (spec === '%%') return '%';
        if (i >= args.length) return spec;
        const a = args[i++];
        switch (spec[1]) {
          case 's': return typeof a === 'bigint' ? `${a}n` : typeof a === 'number' ? num(a) : typeof a === 'symbol' ? String(a) : show(a);
          case 'd': return typeof a === 'bigint' ? `${a}n` : typeof a === 'symbol' ? 'NaN' : num(Number(a));
          case 'i': return typeof a === 'bigint' ? `${a}n` : typeof a === 'symbol' ? 'NaN' : num(parseInt(a, 10));
          case 'f': return typeof a === 'symbol' ? 'NaN' : num(parseFloat(a));
          case 'j': try { return JSON.stringify(a); } catch (_) { return "'[Circular]'"; }
          case 'c': return '';
          default: return tsInspect(a);
        }
      });
    }
    for (; i < args.length; i++) text += ' ' + show(args[i]);
    return text;
  };
  const table = (data, columns) => {
    if (data === null || typeof data !== 'object' || data instanceof Map || data instanceof Set) {
      print('out', format([data]));
      return;
    }
    const cell = v => (v === undefined ? '' : tsInspect(v).replace(/\s*\n\s*/g, ' '));
    const head = ['(index)'];
    const rows = [];
    let hasValues = false;
    for (const key of Object.keys(data)) {
      const row = data[key];
      const cells = { '(index)': key };
      if (row !== null && typeof row === 'object') {
        for (const col of Object.keys(row)) {
          if (columns && !columns.includes(col)) continue;
          if (!head.includes(col)) head.push(col);
          cells[col] = cell(row[col]);
        }
      } else {
        hasValues = true;
        cells.Values = cell(row);
      }
      rows.push(cells);
    }
    if (hasValues) head.push('Values');
    const widths = head.map(h => Math.max(h.length, ...rows.map(r => (r[h] || '').length)));
    const line = (l, m, r) => l + widths.map(w => '─'.repeat(w + 2)).join(m) + r;
    const render = cells => '│' + head.map((h, i) => ` ${(cells[h] || '').padEnd(widths[i])} `).join('│') + '│';
    const headCells = Object.fromEntries(head.map(h => [h, h]));
    print('out', [line('┌', '┬', '┐'), render(headCells), line('├', '┼', '┤'), ...rows.map(render), line('└', '┴', '┘')].join('\n'));
  };
  const counts = new Map();
  const timers = new Map();
  const elapsed = label => {
    const ms = performance.now() - timers.get(label);
    return ms < 1000 ? `${ms.toFixed(3)}ms` : `${(ms / 1000).toFixed(3)}s`;
  };
  const out = (...a) => print('out', format(a));
  const err = (...a) => print('err', format(a));
  const group = (...a) => { if (a.length) out(...a); indent += '  '; };
  Object.assign(self.console, {
    log: out, info: out, debug: out, warn: err, error: err,
    dir: v => print('out', tsInspect(v)),
    trace: (...a) => print('err', 'Trace' + (a.length ? ': ' + format(a) : '')),
    assert: (ok, ...a) => { if (!ok) print('err', 'Assertion failed' + (a.length ? ': ' + format(a) : '')); },
    count: (label = 'default') => {
      const n = (counts.get(String(label)) || 0) + 1;
      counts.set(String(label), n);
      print('out', `${label}: ${n}`);
    },
    countReset: (label = 'default') => { counts.delete(String(label)); },
    time: (label = 'default') => { timers.set(String(label), performance.now()); },
    timeLog: (label = 'default', ...a) => {
      if (timers.has(String(label))) print('out', [`${label}: ${elapsed(String(label))}`, ...a.map(show)].join(' '));
    },
    timeEnd: (label = 'default') => {
      if (!timers.has(String(label))) return;
      print('out', `${label}: ${elapsed(String(label))}`);
      timers.delete(String(label));
    },
    group, groupCollapsed: group,
    groupEnd: () => { indent = indent.slice(2); },
    table,
    clear: () => {},
  });

  // Track pending timers so the run ends as soon as the program is idle
  // (the page still enforces a hard time limit).
  const pending = new Set();
  let finished = false;
  let idle = false;
  const settle = () => {
    if (finished && !idle && !pending.size) { idle = true; send({ type: 'done' }); }
  };
  const wake = () => {
    if (idle) { idle = false; send({ type: 'busy' }); }
  };
  const nativeSetTimeout = self.setTimeout.bind(self);
  const nativeSetInterval = self.setInterval.bind(self);
  const nativeClearTimeout = self.clearTimeout.bind(self);
  const nativeClearInterval = self.clearInterval.bind(self);
  const invoke = (fn, args) => {
    try {
      if (typeof fn === 'function') fn(...args);
    } finally {
      queueMicrotask(settle);
    }
  };
  self.setTimeout = (fn, ms, ...args) => {
    wake();
    const id = nativeSetTimeout(() => { pending.delete(id); invoke(fn, args); }, ms);
    pending.add(id);
    return id;
  };
  self.setInterval = (fn, ms, ...args) => {
    wake();
    const id = nativeSetInterval(() => invoke(fn, args), ms);
    pending.add(id);
    return id;
  };
  self.clearTimeout = self.clearInterval = id => {
    nativeClearTimeout(id);
    nativeClearInterval(id);
    if (pending.delete(id)) queueMicrotask(settle);
  };

  const describe = e => {
    try {
      const isError = e instanceof Error;
      return { isError, text: tsInspect(e), stack: isError && typeof e.stack === 'string' ? e.stack : '' };
    } catch (_) {
      return { isError: false, text: '(a value that cannot be printed)', stack: '' };
    }
  };
  self.addEventListener('error', e => {
    e.preventDefault();
    send({ type: 'error', kind: 'uncaught',
      ...(e.error != null ? describe(e.error) : { isError: true, text: String(e.message), stack: '' }) });
  });
  self.addEventListener('unhandledrejection', e => {
    e.preventDefault();
    send({ type: 'error', kind: 'rejection', ...describe(e.reason) });
  });
  try {
    if (userUrl) await import(userUrl);
    else await (0, eval)(classicSource);
  } catch (e) {
    send({ type: 'error', kind: 'thrown', ...describe(e) });
  } finally {
    finished = true;
    settle();
  }
}

// Maps a 1-based line:column of the emitted JavaScript back to its TypeScript
// line with the source map from transpileModule (stack traces only know JS positions).
function tsSourceLineMapper(mapText) {
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lines = [];
  try {
    let srcLine = 0;
    for (const group of JSON.parse(mapText).mappings.split(';')) {
      const segments = [];
      let col = 0;
      for (const seg of group.split(',')) {
        if (!seg) continue;
        const vals = [];
        for (let i = 0, value = 0, shift = 0; i < seg.length; i++) {
          const digit = B64.indexOf(seg[i]);
          value += (digit & 31) << shift;
          if (digit & 32) {
            shift += 5;
          } else {
            vals.push(value & 1 ? -(value >>> 1) : value >>> 1);
            value = 0;
            shift = 0;
          }
        }
        col += vals[0];
        if (vals.length >= 4) {
          srcLine += vals[2];
          segments.push([col, srcLine]);
        }
      }
      lines.push(segments);
    }
  } catch (_) { /* no usable map: keep the JavaScript line */ }
  return (line, col) => {
    if (!lines.length) return line;
    if (line < 1 || line > lines.length) return null; // not user code (e.g. a wrapper line)
    let n = line - 1;
    while (n > 0 && !lines[n].length) n--;
    const segments = lines[n];
    if (!segments.length) return line;
    let best = segments[0];
    for (const s of segments) {
      if (n === line - 1 && s[0] > col - 1) break;
      best = s;
    }
    return best[1] + 1;
  };
}

// Keeps the stack frames that point into the user's code, with TypeScript line numbers.
function tsStackFrames(stack, srcName, toTsLine) {
  const frames = [];
  for (const raw of String(stack || '').split('\n')) {
    const at = raw.lastIndexOf(srcName + ':');
    if (at < 0) continue;
    const pos = raw.slice(at + srcName.length).match(/^:(\d+):(\d+)/);
    if (!pos) continue;
    const line = toTsLine(+pos[1], +pos[2]);
    if (line === null) continue;
    let fn = (raw.match(/^\s*at\s+(?:async\s+)?(\S.*?)\s+\(/) || raw.match(/^\s*(?:async\*)?([^@\s][^@]*)@/) || [])[1];
    if (fn === 'eval') fn = ''; // anonymous code in the classic-worker fallback
    frames.push(fn ? `    at ${fn} (line ${line})` : `    at line ${line}`);
    if (frames.length === 5) break;
  }
  return frames;
}

function tsExecute(js, toTsLine, mode, outputEl) {
  return new Promise(resolve => {
    _tsActiveRuns.get(outputEl)?.();
    const urls = [];
    const blobUrl = src => {
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      urls.push(url);
      return url;
    };
    let srcName;
    let mapPos = toTsLine;
    let args;
    if (mode === 'module') {
      srcName = blobUrl(js);
      args = `${JSON.stringify(srcName)}, null`;
    } else {
      const head = '(async () => {';
      srcName = 'ts-snippet.js';
      mapPos = (line, col) => toTsLine(line, line === 1 ? col - head.length : col);
      args = `null, ${JSON.stringify(`${head}${js}\n})()\n//# sourceURL=${srcName}`)}`;
    }
    let worker = null;
    let printed = 0;
    let chars = 0;
    let finished = false;
    let graceTimer = 0;
    let hardTimer = 0;
    const append = (text, cls) => {
      if (!printed++) outputEl.textContent = '';
      if (cls) {
        const span = document.createElement('span');
        span.className = cls;
        span.textContent = text;
        outputEl.appendChild(span);
      } else {
        outputEl.appendChild(document.createTextNode(text));
      }
    };
    const finish = (note, cls) => {
      if (finished) return;
      finished = true;
      clearTimeout(graceTimer);
      clearTimeout(hardTimer);
      if (worker) worker.terminate();
      urls.forEach(url => URL.revokeObjectURL(url));
      if (_tsActiveRuns.get(outputEl) === stop) _tsActiveRuns.delete(outputEl);
      if (note) append(note + '\n', cls);
      if (!printed) outputEl.innerHTML = '<span class="py-info">✓ Code executed successfully (no output)</span>';
      resolve();
    };
    const stop = () => finish('Stopped.', 'py-info');
    _tsActiveRuns.set(outputEl, stop);
    const errorText = d => {
      let head = String(d.text);
      if (d.kind === 'rejection') head = 'Unhandled promise rejection: ' + head;
      else if (!d.isError) head = 'Uncaught ' + head;
      return [head, ...(d.isError ? tsStackFrames(d.stack, srcName, mapPos) : [])].join('\n');
    };
    const flooded = () => finish('… output truncated: the program printed too much, so it was stopped.', 'py-err');
    const onMessage = e => {
      const d = e.data;
      if (finished || !d || typeof d !== 'object') return;
      if (d.type === 'print' || d.type === 'error') {
        const text = d.type === 'print' ? String(d.text) : errorText(d);
        chars += text.length;
        if (chars > TS_OUTPUT_LIMIT) {
          flooded();
          return;
        }
        append(text + '\n', d.type === 'error' || d.stream === 'err' ? 'py-err' : '');
      } else if (d.type === 'truncated') {
        flooded();
      } else if (d.type === 'done') {
        clearTimeout(graceTimer);
        graceTimer = setTimeout(() => finish(), 250); // output from stray callbacks
      } else if (d.type === 'busy') {
        clearTimeout(graceTimer);
      }
    };
    try {
      const limits = JSON.stringify({ chars: TS_OUTPUT_LIMIT, lines: TS_OUTPUT_LINES });
      worker = new Worker(blobUrl(`${tsInspect}\n(${tsWorkerMain})(${args}, ${limits});`),
        mode === 'module' ? { type: 'module' } : undefined);
    } catch (err) {
      finish('Could not start the TypeScript sandbox: ' + (err.message || err), 'py-err');
      return;
    }
    worker.onmessage = onMessage;
    worker.onerror = e => {
      e.preventDefault();
      finish('Could not start the TypeScript sandbox' + (e.message ? ': ' + e.message : '.'), 'py-err');
    };
    hardTimer = setTimeout(() => finish(
      `Stopped after ${TS_RUN_TIMEOUT_MS / 1000} s (infinite loop or a timer that never ends?)`, 'py-err'),
    TS_RUN_TIMEOUT_MS);
  });
}

async function runTsCode(code, outputEl) {
  const status = msg => {
    outputEl.innerHTML = `<div class="py-loading"><div class="spinner"></div>${msg}</div>`;
  };
  const fail = msg => {
    outputEl.textContent = '';
    const span = document.createElement('span');
    span.className = 'py-err';
    span.textContent = msg;
    outputEl.appendChild(span);
  };
  if (!window.ts?.transpileModule) {
    status('Loading the TypeScript compiler (first run only)…');
    try {
      await ensureTypeScript();
    } catch (err) {
      fail(`Could not load the TypeScript compiler (${err.message || err}).\n` +
        'You may be offline or the CDN may be unreachable. Try again in a minute.');
      return;
    }
  }
  status('Running TypeScript…');
  const ts = window.ts;
  let result;
  try {
    result = ts.transpileModule(code, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, sourceMap: true },
      reportDiagnostics: true,
      fileName: 'snippet.ts',
    });
  } catch (err) {
    fail('TypeScript could not compile this code: ' + (err.message || err));
    return;
  }
  const syntaxErrors = (result.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error);
  if (syntaxErrors.length) {
    fail('TypeScript syntax error:\n' + syntaxErrors.slice(0, 10).map(d => {
      const msg = ts.flattenDiagnosticMessageText(d.messageText, '\n');
      if (!d.file || d.start === undefined) return msg;
      const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
      return `Line ${line + 1}:${character + 1}  ${msg}`;
    }).join('\n'));
    return;
  }
  const js = result.outputText.replace(/\/\/# sourceMappingURL=\S*\s*$/, '');
  await tsExecute(js, tsSourceLineMapper(result.sourceMapText), await tsWorkerMode(), outputEl);
}

function addRunButtons(contentEl) {
  contentEl.querySelectorAll('.code-wrapper').forEach(wrapper => {
    const pre = wrapper.querySelector('pre');
    const codeEl = pre?.querySelector('code');
    if (!codeEl) return;

    const runLang = codeRunLanguage(codeEl);
    if (!runLang) return;
    if (wrapper.querySelector('.run-btn')) return; // already has one

    const btn = document.createElement('button');
    btn.className = 'run-btn';
    btn.textContent = '▶ Run';
    btn.title = runLang === 'java' ? 'Compile and run this Java program'
      : runLang === 'ts' ? 'Run this TypeScript code' : 'Run this Python code';
    btn.onclick = async () => {
      btn.textContent = '⏳ Running...';
      btn.classList.add('running');

      // Create or reuse output div
      let outputEl = wrapper.nextElementSibling;
      if (!outputEl || !outputEl.classList.contains('py-output')) {
        outputEl = document.createElement('div');
        outputEl.className = 'py-output';
        wrapper.after(outputEl);
      }

      if (runLang === 'java') await runJavaCode(codeEl.textContent, outputEl);
      else if (runLang === 'ts') await runTsCode(codeEl.textContent, outputEl);
      else await runPythonCode(codeEl.textContent, outputEl);

      btn.textContent = '▶ Run';
      btn.classList.remove('running');
    };
    wrapper.appendChild(btn);
  });
}


// ─── Comments System ───
// Stored separately: ml4-comments (NOT deleted by reset)
function getComments() { return safeParseObject(localStorage.getItem('ml4-comments'), {}); }
function saveComments(c) { localStorage.setItem('ml4-comments', JSON.stringify(c)); }

function renderComments(file) {
  const all = getComments();
  const comments = all[file] || [];
  const container = document.getElementById('commentsContainer');
  if (!container) return;

  const openCount = comments.filter(c => !c.resolved).length;
  const resolvedCount = comments.filter(c => c.resolved).length;
  const total = comments.reduce((s, c) => s + 1 + (c.replies ? c.replies.length : 0), 0);

  const countEl = document.getElementById('commentCount');
  if (countEl) countEl.textContent = total > 0 ? `(${openCount} open${resolvedCount > 0 ? ', ' + resolvedCount + ' resolved' : ''})` : '';

  // Apply filter
  let filtered = comments.map((c, i) => ({ comment: c, origIndex: i }));
  if (commentFilter === 'open') filtered = filtered.filter(x => !x.comment.resolved);
  else if (commentFilter === 'resolved') filtered = filtered.filter(x => x.comment.resolved);

  // Update filter bar active states
  const filterBar = document.getElementById('commentFilterBar');
  if (filterBar) {
    filterBar.style.display = comments.length > 0 ? 'flex' : 'none';
    filterBar.querySelectorAll('.comment-filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === commentFilter);
    });
    const openLabel = filterBar.querySelector('[data-filter="open"]');
    const resolvedLabel = filterBar.querySelector('[data-filter="resolved"]');
    if (openLabel) openLabel.textContent = `Open (${openCount})`;
    if (resolvedLabel) resolvedLabel.textContent = `Resolved (${resolvedCount})`;
  }

  if (filtered.length === 0 && comments.length > 0) {
    container.innerHTML = `<p style="color:var(--text-secondary);font-size:13px;text-align:center;padding:20px 0;">No ${commentFilter} comments in this chapter.</p>`;
  } else {
    container.innerHTML = filtered.map(x => renderSingleComment(x.comment, x.origIndex, file)).join('');
  }
  // Keep the floating margin pins in sync whenever the list re-renders
  // (covers resolve / reopen / edit / delete / filter changes).
  if (typeof renderPins === 'function') renderPins(file);
}

function renderSingleComment(c, index, file, isReply = false, parentIndex = null) {
  const id = isReply ? `${parentIndex}-${index}` : `${index}`;
  const date = new Date(c.date).toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit'});
  const edited = c.edited ? ' <small>(edited)</small>' : '';
  const resolved = c.resolved && !isReply;
  const resolvedBadge = resolved ? '<span class="comment-resolved-badge">&#10003; Resolved</span>' : '';
  const resolveBtn = !isReply ? `<button class="resolve-btn" onclick="resolveComment('${file}', ${index})">${resolved ? '↺ Reopen' : '✓ Resolve'}</button>` : '';
  const pinBadge = (!isReply && c.anchor) ? '<span class="comment-pin-badge" title="This note is pinned in the chapter margin">📍 Pinned</span>' : '';
  const gotoBtn = (!isReply && c.anchor) ? `<button class="goto-source-btn" onclick="goToCommentSource('${file}', ${index})" title="Scroll to where this note was attached">↗ Go to source</button>` : '';
  let html = `<div class="comment-item${resolved ? ' resolved' : ''}${c.anchor ? ' has-pin' : ''}" id="comment-${id}">
    <div class="comment-header">
      <span class="comment-date">${date}${edited}${pinBadge}${resolvedBadge}</span>
      <div class="comment-actions">
        ${gotoBtn}
        ${resolveBtn}
        ${!isReply ? `<button onclick="showReplyForm('${file}', ${index})">↩ Reply</button>` : ''}
        <button onclick="editComment('${file}', ${isReply ? parentIndex : index}, ${isReply ? index : -1})">✎ Edit</button>
        <button class="del" onclick="deleteComment('${file}', ${isReply ? parentIndex : index}, ${isReply ? index : -1})">✕ Delete</button>
      </div>
    </div>
    ${c.quote ? `<div class="comment-quote">"${escapeHtml(c.quote)}"</div>` : ''}
    <div class="comment-body" id="comment-body-${id}">${escapeHtml(c.text)}</div>`;

  if (!isReply && c.replies && c.replies.length > 0) {
    html += `<div class="comment-replies">`;
    html += c.replies.map((r, ri) => renderSingleComment(r, ri, file, true, index)).join('');
    html += `</div>`;
  }

  html += `<div id="reply-form-${index}" style="display:none;margin-top:10px;">
      <div class="comment-form">
        <textarea class="comment-input" id="reply-input-${index}" placeholder="Write a reply..." rows="1"></textarea>
        <button class="comment-submit" onclick="addReply('${file}', ${index})">Reply</button>
      </div>
    </div>`;
  html += `</div>`;
  return html;
}

function escapeHtml(text) {
  return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>');
}

function addComment(file) {
  const input = document.getElementById('newCommentInput');
  const text = input.value.trim();
  if (!text) return;

  const all = getComments();
  if (!all[file]) all[file] = [];
  all[file].unshift({ text, date: new Date().toISOString(), replies: [] });
  saveComments(all);
  input.value = '';
  renderComments(file);
  updateCommentFab(file);
  addXP(2, 'Added a note');
}

function updateFabAfterChange(file) {
  renderComments(file);
  updateCommentFab(file);
}

function addReply(file, parentIndex) {
  const input = document.getElementById(`reply-input-${parentIndex}`);
  const text = input.value.trim();
  if (!text) return;

  const all = getComments();
  if (!all[file] || !all[file][parentIndex]) return;
  if (!all[file][parentIndex].replies) all[file][parentIndex].replies = [];
  all[file][parentIndex].replies.push({ text, date: new Date().toISOString() });
  saveComments(all);
  renderComments(file);
  updateCommentFab(file);
}

function showReplyForm(file, index) {
  const form = document.getElementById(`reply-form-${index}`);
  if (form) {
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
    if (form.style.display === 'block') {
      document.getElementById(`reply-input-${index}`).focus();
    }
  }
}

function editComment(file, index, replyIndex) {
  const all = getComments();
  const comment = replyIndex >= 0 ? all[file][index].replies[replyIndex] : all[file][index];
  const id = replyIndex >= 0 ? `${index}-${replyIndex}` : `${index}`;
  const bodyEl = document.getElementById(`comment-body-${id}`);

  bodyEl.innerHTML = `
    <textarea class="comment-edit-input" id="edit-input-${id}">${comment.text}</textarea>
    <div class="comment-edit-actions">
      <button class="save" onclick="saveEdit('${file}', ${index}, ${replyIndex})">Save</button>
      <button onclick="renderComments('${file}')">Cancel</button>
    </div>`;
  document.getElementById(`edit-input-${id}`).focus();
}

function saveEdit(file, index, replyIndex) {
  const id = replyIndex >= 0 ? `${index}-${replyIndex}` : `${index}`;
  const input = document.getElementById(`edit-input-${id}`);
  const text = input.value.trim();
  if (!text) return;

  const all = getComments();
  if (replyIndex >= 0) {
    all[file][index].replies[replyIndex].text = text;
    all[file][index].replies[replyIndex].edited = true;
  } else {
    all[file][index].text = text;
    all[file][index].edited = true;
  }
  saveComments(all);
  renderComments(file);
}

function deleteComment(file, index, replyIndex) {
  const what = replyIndex >= 0 ? 'reply' : 'comment';
  if (!confirm(`Delete this ${what}?`)) return;

  const all = getComments();
  if (replyIndex >= 0) {
    all[file][index].replies.splice(replyIndex, 1);
  } else {
    all[file].splice(index, 1);
  }
  saveComments(all);
  renderComments(file);
  updateCommentFab(file);
}

let commentFilter = 'all'; // 'all', 'open', 'resolved'

function resolveComment(file, index) {
  const all = getComments();
  if (!all[file] || !all[file][index]) return;
  all[file][index].resolved = !all[file][index].resolved;
  saveComments(all);
  renderComments(file);
  updateCommentFab(file);
  const action = all[file][index].resolved ? 'Resolved' : 'Reopened';
  showToast(`${all[file][index].resolved ? '✓' : '↺'} ${action}`, 'Comment ' + action.toLowerCase(), all[file][index].resolved ? '✅' : '💬');
}

function setCommentFilter(filter, file) {
  commentFilter = filter;
  document.querySelectorAll('.comment-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
  renderComments(file);
}

function injectComments(file) {
  // Reset the filter on every chapter open so a stale "resolved/open" filter
  // from a previous chapter doesn't hide newly-added comments here.
  commentFilter = 'all';
  const contentEl = document.getElementById('content');
  // Remove existing comments section if any
  document.getElementById('commentsSection')?.remove();

  const section = document.createElement('div');
  section.id = 'commentsSection';
  section.className = 'comments-section';

  const all = getComments();
  const total = (all[file] || []).reduce((s, c) => s + 1 + (c.replies ? c.replies.length : 0), 0);

  const openCount = (all[file] || []).filter(c => !c.resolved).length;
  const resolvedCount = (all[file] || []).filter(c => c.resolved).length;

  section.innerHTML = `
    <h3>💬 Notes & Comments <span class="comment-count" id="commentCount">${total > 0 ? '(' + openCount + ' open' + (resolvedCount > 0 ? ', ' + resolvedCount + ' resolved' : '') + ')' : ''}</span></h3>
    <p style="color:var(--text-secondary);font-size:13px;margin:-8px 0 14px;">Add personal notes, questions, or highlights for this chapter. Your comments are saved locally and survive progress resets.</p>
    <div class="comment-form">
      <textarea class="comment-input" id="newCommentInput" placeholder="Write a note... (e.g., 'Remember: BFS uses Queue, DFS uses Stack')" rows="2"></textarea>
      <button class="comment-submit" onclick="addComment('${file}')">Post</button>
    </div>
    <div class="comment-filter-bar" id="commentFilterBar" style="display:${total > 0 ? 'flex' : 'none'};">
      <button class="comment-filter-btn${commentFilter==='all'?' active':''}" data-filter="all" onclick="setCommentFilter('all','${file}')">All</button>
      <button class="comment-filter-btn${commentFilter==='open'?' active':''}" data-filter="open" onclick="setCommentFilter('open','${file}')">Open (${openCount})</button>
      <button class="comment-filter-btn${commentFilter==='resolved'?' active':''}" data-filter="resolved" onclick="setCommentFilter('resolved','${file}')">Resolved (${resolvedCount})</button>
    </div>
    <div id="commentsContainer"></div>`;

  // Insert before nav buttons if they exist, otherwise append
  const navBtns = contentEl.querySelector('.nav-buttons');
  if (navBtns) contentEl.insertBefore(section, navBtns);
  else contentEl.appendChild(section);

  renderComments(file);
  updateCommentFab(file);
}

function updateCommentFab(file) {
  const fab = document.getElementById('commentFab');
  const badge = document.getElementById('commentFabBadge');
  if (!fab) return;

  if (currentPage === 'chapter' && file) {
    fab.classList.add('visible');
    const all = getComments();
    const comments = all[file] || [];
    const openCount = comments.filter(c => !c.resolved).length;
    const total = comments.reduce((s, c) => s + 1 + (c.replies ? c.replies.length : 0), 0);
    if (total > 0) {
      badge.style.display = 'flex';
      badge.textContent = openCount > 0 ? openCount : '✓';
      badge.style.background = openCount > 0 ? '#ef4444' : '#16a34a';
    } else {
      badge.style.display = 'none';
    }
  } else {
    fab.classList.remove('visible');
  }
}

function scrollToComments() {
  const wrapper = document.getElementById('contentWrapper');
  const section = document.getElementById('commentsSection');
  if (wrapper && section) {
    wrapper.scrollTo({ top: section.offsetTop - 80, behavior: 'smooth' });
    setTimeout(() => {
      const input = document.getElementById('newCommentInput');
      if (input) input.focus();
    }, 500);
  }
}

function deleteAllComments() {
  if (!confirm('Delete ALL comments and notes from ALL chapters?\n\nThis cannot be undone.')) return;
  if (!confirm('Are you REALLY sure? All your notes will be permanently deleted.')) return;
  localStorage.removeItem('ml4-comments');
  // Reset filter so the user can immediately add new comments without an
  // "open/resolved" filter accidentally hiding them.
  commentFilter = 'all';
  showToast('🗑️ Comments Deleted', 'All notes and comments cleared', '⚠️');
  showDashboard();
}

function deleteAllHighlights() {
  if (!confirm('Delete ALL text highlights from ALL chapters?\n\nThis cannot be undone.')) return;
  localStorage.removeItem('ml4-highlights');
  showToast('🖍 Highlights Deleted', 'All highlights cleared', '⚠️');
  showDashboard();
}

function deleteAllStrikes() {
  if (!confirm('Delete ALL strikethroughs from ALL chapters?\n\nThis cannot be undone.')) return;
  localStorage.removeItem('ml4-strikes');
  showToast('S̶ Strikethroughs Deleted', 'All strikethroughs cleared', '⚠️');
  showDashboard();
}

// ─── Text Selection Popup (select text → Note / Highlight / Strike / Copy) ───
let selectedText = '';
let selectionRange = null;

document.addEventListener('mouseup', (e) => {
  const popup = document.getElementById('selPopup');
  const content = document.getElementById('content');
  if (!content || !content.contains(e.target)) { popup.classList.remove('visible'); return; }
  if (e.target.closest('.comment-form, .comment-item, textarea, input, .sel-popup')) return;

  setTimeout(() => {
    const sel = window.getSelection();
    const text = sel.toString().trim();
    if (text.length > 2 && currentPage === 'chapter') {
      selectedText = text;
      try { selectionRange = sel.getRangeAt(0).cloneRange(); } catch(e) { selectionRange = null; }
      // Position relative to the viewport (popup is position:absolute in body)
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      popup.style.top = (rect.top + scrollY - 48) + 'px';
      popup.style.left = Math.max(8, Math.min(rect.left + rect.width / 2 - 80, window.innerWidth - 220)) + 'px';
      popup.classList.add('visible');
    } else {
      popup.classList.remove('visible');
    }
  }, 10);
});

document.addEventListener('mousedown', (e) => {
  if (!e.target.closest('.sel-popup')) {
    document.getElementById('selPopup').classList.remove('visible');
  }
});

// Suppress browser context menu on content when text is selected
document.addEventListener('contextmenu', (e) => {
  const content = document.getElementById('content');
  if (!content || !content.contains(e.target)) return;
  if (e.target.closest('textarea, input')) return;
  const sel = window.getSelection();
  if (sel && sel.toString().trim().length > 2 && currentPage === 'chapter') {
    e.preventDefault();
  }
});

function noteFromSelection() {
  document.getElementById('selPopup').classList.remove('visible');
  if (!selectedText || currentIndex < 0) return;
  const file = chapters[currentIndex].file;
  const quote = selectedText.substring(0, 200);

  // Capture an anchor for the selection point so the new note also shows as
  // a floating pin in the chapter margin (pins.js reads the anchor field).
  let anchor = null;
  try {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && typeof pinAnchorFromElement === 'function') {
      const range = sel.getRangeAt(0);
      let startEl = range.startContainer;
      if (startEl && startEl.nodeType === Node.TEXT_NODE) startEl = startEl.parentElement;
      if (startEl) {
        const a = pinAnchorFromElement(startEl);
        if (a) {
          const rect = a._el.getBoundingClientRect();
          const sRect = range.getBoundingClientRect();
          const offsetY = rect.height > 0
            ? Math.max(0, Math.min(1, (sRect.top - rect.top) / rect.height))
            : 0;
          anchor = { tag: a.tag, index: a.index, text: a.text, offsetY };
        }
      }
    }
  } catch (e) { /* fall through; note stays unanchored */ }

  window.getSelection().removeAllRanges();

  // Scroll content-wrapper to comments section
  const wrapper = document.getElementById('contentWrapper');
  const section = document.getElementById('commentsSection');
  if (wrapper && section) {
    wrapper.scrollTo({ top: section.offsetTop - 80, behavior: 'smooth' });
  }

  setTimeout(() => {
    const input = document.getElementById('newCommentInput');
    if (input) {
      input.dataset.quote = quote;
      if (anchor) input.dataset.anchor = JSON.stringify(anchor);
      input.placeholder = `Add note about: "${quote.substring(0, 60)}..."`;
      input.value = '';
      input.focus();
    }
  }, 500);
}

function highlightSelection() {
  document.getElementById('selPopup').classList.remove('visible');
  if (!selectionRange || !selectedText || currentIndex < 0) return;
  const file = chapters[currentIndex].file;

  if (wrapRangeInHighlights(selectionRange, file)) {
    saveHighlights(file);
    showToast('🖍 Highlighted', selectedText.substring(0, 40) + (selectedText.length > 40 ? '…' : ''), '✓');
  } else {
    showToast('⚠️ Highlight failed', 'Could not highlight that selection', '🖍');
  }
  window.getSelection().removeAllRanges();
}

function strikeSelection() {
  document.getElementById('selPopup').classList.remove('visible');
  if (!selectionRange || !selectedText || currentIndex < 0) return;
  const file = chapters[currentIndex].file;

  if (wrapRangeInStrikes(selectionRange, file)) {
    saveStrikes(file);
    showToast('S̶ Struck through', selectedText.substring(0, 40) + (selectedText.length > 40 ? '…' : ''), '✓');
  } else {
    showToast('⚠️ Strikethrough failed', 'Could not strike that selection', 'S̶');
  }
  window.getSelection().removeAllRanges();
}

// Wrap every text node that intersects `range` in its own <mark class="user-hl">.
// Range.surroundContents throws when a selection crosses element boundaries
// (e.g. the nested bold/italic spans inside the blue "Simple Explanation" /
// "Official Definition" blockquotes), which is why those boxes couldn't be
// highlighted. Walking the text nodes individually lets multi-element
// selections highlight correctly. All marks from one selection share an hlId so
// they persist as a single highlight and are removed together on click.
function wrapRangeInHighlights(range, file) {
  if (!range || range.collapsed) return false;

  const startC = range.startContainer, startO = range.startOffset;
  const endC = range.endContainer, endO = range.endOffset;
  const fullText = range.toString();

  let rootEl = range.commonAncestorContainer;
  if (rootEl.nodeType === Node.TEXT_NODE) rootEl = rootEl.parentNode;
  if (!rootEl) return false;

  // Collect every intersecting text node up front (before any DOM mutation).
  const nodes = [];
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
      if (!range.intersectsNode(node)) return NodeFilter.FILTER_REJECT;
      const p = node.parentElement;
      if (p && p.closest('pre, code, script, .sel-popup, .comments-section, mark.user-hl'))
        return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  let n;
  while ((n = walker.nextNode())) nodes.push(n);
  if (!nodes.length) return false;

  const hlId = 'hl-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  let wrapped = false;

  nodes.forEach(node => {
    const start = (node === startC) ? startO : 0;
    const end = (node === endC) ? endO : node.nodeValue.length;
    if (start >= end) return; // nothing of this node is inside the selection
    try {
      const sub = document.createRange();
      sub.setStart(node, start);
      sub.setEnd(node, end);
      const mark = document.createElement('mark');
      mark.className = 'user-hl';
      mark.title = 'Click to remove highlight';
      mark.dataset.file = file;
      mark.dataset.hlId = hlId;
      mark.dataset.hlText = fullText;
      // sub stays within a single text node, so surroundContents never throws.
      sub.surroundContents(mark);
      wrapped = true;
    } catch (e) { /* skip this fragment, keep going */ }
  });
  return wrapped;
}

// Event delegation — handle click on ANY highlight mark
document.addEventListener('click', function(e) {
  const mark = e.target.closest('mark.user-hl');
  if (!mark) return;

  // Don't trigger during text selection
  if (window.getSelection().toString().length > 0) return;

  const file = mark.dataset.file || (currentIndex >= 0 ? chapters[currentIndex]?.file : null);
  // A selection that crossed element boundaries is stored as several marks
  // sharing one hlId — remove them all so the whole highlight clears at once.
  const hlId = mark.dataset.hlId;
  const group = hlId
    ? Array.from(document.querySelectorAll('mark.user-hl')).filter(m => m.dataset.hlId === hlId)
    : [mark];

  group.forEach(m => {
    const parent = m.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(m.textContent), m);
    parent.normalize();
  });
  if (file) saveHighlights(file);
});

// Wrap every text node that intersects `range` in its own <s class="user-strike">.
// Same multi-node approach as wrapRangeInHighlights, kept as a separate pass so a
// strikethrough and a highlight can freely overlap the same text.
function wrapRangeInStrikes(range, file) {
  if (!range || range.collapsed) return false;

  const startC = range.startContainer, startO = range.startOffset;
  const endC = range.endContainer, endO = range.endOffset;
  const fullText = range.toString();

  let rootEl = range.commonAncestorContainer;
  if (rootEl.nodeType === Node.TEXT_NODE) rootEl = rootEl.parentNode;
  if (!rootEl) return false;

  // Collect every intersecting text node up front (before any DOM mutation).
  const nodes = [];
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
      if (!range.intersectsNode(node)) return NodeFilter.FILTER_REJECT;
      const p = node.parentElement;
      if (p && p.closest('pre, code, script, .sel-popup, .comments-section, s.user-strike'))
        return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  let n;
  while ((n = walker.nextNode())) nodes.push(n);
  if (!nodes.length) return false;

  const stId = 'st-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  let wrapped = false;

  nodes.forEach(node => {
    const start = (node === startC) ? startO : 0;
    const end = (node === endC) ? endO : node.nodeValue.length;
    if (start >= end) return; // nothing of this node is inside the selection
    try {
      const sub = document.createRange();
      sub.setStart(node, start);
      sub.setEnd(node, end);
      const s = document.createElement('s');
      s.className = 'user-strike';
      s.title = 'Click to remove strikethrough';
      s.dataset.file = file;
      s.dataset.stId = stId;
      s.dataset.stText = fullText;
      // sub stays within a single text node, so surroundContents never throws.
      sub.surroundContents(s);
      wrapped = true;
    } catch (e) { /* skip this fragment, keep going */ }
  });
  return wrapped;
}

// Event delegation — handle click on ANY strikethrough span
document.addEventListener('click', function(e) {
  const s = e.target.closest('s.user-strike');
  if (!s) return;

  // Don't trigger during text selection
  if (window.getSelection().toString().length > 0) return;

  const file = s.dataset.file || (currentIndex >= 0 ? chapters[currentIndex]?.file : null);
  // A selection that crossed element boundaries is stored as several spans
  // sharing one stId — remove them all so the whole strikethrough clears at once.
  const stId = s.dataset.stId;
  const group = stId
    ? Array.from(document.querySelectorAll('s.user-strike')).filter(m => m.dataset.stId === stId)
    : [s];

  group.forEach(m => {
    const parent = m.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(m.textContent), m);
    parent.normalize();
  });
  if (file) saveStrikes(file);
});

function copySelection() {
  document.getElementById('selPopup').classList.remove('visible');
  if (selectedText) {
    navigator.clipboard.writeText(selectedText).then(() => {
      showToast('📋 Copied', selectedText.substring(0, 50) + (selectedText.length > 50 ? '...' : ''), '✓');
    });
  }
  window.getSelection().removeAllRanges();
}

// Save/load highlights per chapter
function saveHighlights(file) {
  const content = document.getElementById('content');
  if (!content) return;
  const highlights = [];
  const seen = new Set();
  content.querySelectorAll('mark.user-hl').forEach(m => {
    // Marks sharing an hlId belong to one selection — save the group once,
    // using the full selected text rather than the per-fragment text.
    const hlId = m.dataset.hlId || ('m-' + seen.size);
    if (seen.has(hlId)) return;
    seen.add(hlId);
    const text = m.dataset.hlText || m.textContent;
    const parent = m.parentNode;
    const context = parent ? parent.textContent.substring(0, 200) : '';
    highlights.push({ text, context });
  });
  const all = JSON.parse(localStorage.getItem('ml4-highlights') || '{}');
  all[file] = highlights;
  localStorage.setItem('ml4-highlights', JSON.stringify(all));
}

function loadHighlights(file) {
  const all = JSON.parse(localStorage.getItem('ml4-highlights') || '{}');
  const highlights = all[file] || [];
  if (!highlights.length) return;

  const content = document.getElementById('content');
  if (!content) return;
  // Restore each saved highlight by locating its text and re-wrapping it.
  highlights.forEach(h => {
    const searchText = typeof h === 'string' ? h : h.text;
    if (!searchText || searchText.length < 2) return;
    restoreHighlight(content, searchText, file);
  });
}

// Find `searchText` within `root` — even when it spans several inline elements —
// and re-wrap it using the same multi-node primitive as live highlighting.
function restoreHighlight(root, searchText, file) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
      const p = node.parentElement;
      if (p && p.closest('.comments-section, pre, code, script, .sel-popup, mark.user-hl'))
        return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });

  const nodes = [];
  const starts = [];
  let combined = '';
  let node;
  while ((node = walker.nextNode())) {
    starts.push(combined.length);
    nodes.push(node);
    combined += node.nodeValue;
  }
  if (!nodes.length) return false;

  const at = combined.indexOf(searchText);
  if (at < 0) return false;
  const endAt = at + searchText.length;

  const locate = (pos) => {
    for (let k = nodes.length - 1; k >= 0; k--) {
      if (pos >= starts[k]) return { node: nodes[k], offset: pos - starts[k] };
    }
    return { node: nodes[0], offset: 0 };
  };

  try {
    const s = locate(at);
    const e = locate(endAt);
    const range = document.createRange();
    range.setStart(s.node, s.offset);
    range.setEnd(e.node, e.offset);
    return wrapRangeInHighlights(range, file);
  } catch (e) {
    return false;
  }
}

// Save/load strikethroughs per chapter (kept in a separate localStorage key
// from highlights so the two annotation types don't collide).
function saveStrikes(file) {
  const content = document.getElementById('content');
  if (!content) return;
  const strikes = [];
  const seen = new Set();
  content.querySelectorAll('s.user-strike').forEach(m => {
    // Spans sharing an stId belong to one selection — save the group once,
    // using the full selected text rather than the per-fragment text.
    const stId = m.dataset.stId || ('m-' + seen.size);
    if (seen.has(stId)) return;
    seen.add(stId);
    const text = m.dataset.stText || m.textContent;
    const parent = m.parentNode;
    const context = parent ? parent.textContent.substring(0, 200) : '';
    strikes.push({ text, context });
  });
  const all = JSON.parse(localStorage.getItem('ml4-strikes') || '{}');
  all[file] = strikes;
  localStorage.setItem('ml4-strikes', JSON.stringify(all));
}

function loadStrikes(file) {
  const all = JSON.parse(localStorage.getItem('ml4-strikes') || '{}');
  const strikes = all[file] || [];
  if (!strikes.length) return;

  const content = document.getElementById('content');
  if (!content) return;
  // Restore each saved strikethrough by locating its text and re-wrapping it.
  strikes.forEach(st => {
    const searchText = typeof st === 'string' ? st : st.text;
    if (!searchText || searchText.length < 2) return;
    restoreStrike(content, searchText, file);
  });
}

// Find `searchText` within `root` — even when it spans several inline elements —
// and re-wrap it using the same multi-node primitive as live strikethroughs.
function restoreStrike(root, searchText, file) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
      const p = node.parentElement;
      if (p && p.closest('.comments-section, pre, code, script, .sel-popup, s.user-strike'))
        return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });

  const nodes = [];
  const starts = [];
  let combined = '';
  let node;
  while ((node = walker.nextNode())) {
    starts.push(combined.length);
    nodes.push(node);
    combined += node.nodeValue;
  }
  if (!nodes.length) return false;

  const at = combined.indexOf(searchText);
  if (at < 0) return false;
  const endAt = at + searchText.length;

  const locate = (pos) => {
    for (let k = nodes.length - 1; k >= 0; k--) {
      if (pos >= starts[k]) return { node: nodes[k], offset: pos - starts[k] };
    }
    return { node: nodes[0], offset: 0 };
  };

  try {
    const s = locate(at);
    const e = locate(endAt);
    const range = document.createRange();
    range.setStart(s.node, s.offset);
    range.setEnd(e.node, e.offset);
    return wrapRangeInStrikes(range, file);
  } catch (e) {
    return false;
  }
}

// Update addComment to include quote + optional anchor (for floating pins)
const _origAddComment = addComment;
addComment = function(file) {
  const input = document.getElementById('newCommentInput');
  const text = input.value.trim();
  if (!text) return;

  const all = getComments();
  if (!all[file]) all[file] = [];

  const comment = { text, date: new Date().toISOString(), replies: [] };
  // Attach quote if present
  if (input.dataset.quote) {
    comment.quote = input.dataset.quote;
    delete input.dataset.quote;
    input.placeholder = 'Write a note...';
  }
  // Attach anchor (for floating pin) if present
  if (input.dataset.anchor) {
    try { comment.anchor = JSON.parse(input.dataset.anchor); } catch (e) {}
    delete input.dataset.anchor;
  }
  all[file].unshift(comment);
  saveComments(all);
  input.value = '';
  renderComments(file);
  updateCommentFab(file);
  if (typeof renderPins === 'function') renderPins(file);
  addXP(2, 'Added a note');
};
