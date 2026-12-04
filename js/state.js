// ═══════════════════════════════════════════════════════════
// ═══  state.js — global state, storage helpers, gamification ═══
// ═══════════════════════════════════════════════════════════

// ─── One-time migration: chapter files moved from root → content/ folder ───
// User-saved data (read status, scores, comments, etc.) keys are file paths.
// Rewrite any old-format keys (e.g., "03_introduction.md") to new-format
// ("content/06_introduction.md") so existing progress survives the move.
(function migrateChapterPathsToContentFolder() {
  if (localStorage.getItem('ml4-migration-content-v1') === 'done') return;
  const moved = [
    '01_google_ai_engineer_strategy.md', '04_brain_training.md', '05_math_fundamentals.md',
    '06_introduction.md', '07_core_concepts.md', '08_data_preprocessing.md',
    '09_supervised_learning.md', '10_unsupervised_learning.md', '11_reinforcement_learning.md',
    '12_key_algorithms.md', '13_neural_networks.md', '14_model_evaluation.md',
    '15_deep_learning.md', '16_llm.md', '20_design_fundamentals.md',
    '29_interview_questions.md', '30_llm_interview_questions.md', '21_ml_system_design.md',
    '27_dsa_coding.md', '26_google_ml_ecosystem.md',
    '31_google_top10_ml_interview.md', '22_modern_system_design.md',
    '32_quick_reference_cheat_sheet.md',
    '28_behavioral_interview.md', '23_practical_ml.md', '23_practical_ml.ipynb',
    '02_staying_relevant_ai_era.md',
  ];
  const movedSet = new Set(moved);
  // These localStorage keys hold {fileName: ...} maps — need their keys rewritten
  const fileKeyedStores = [
    'ml4-read', 'ml4-quiz-scores', 'ml4-quiz-history',
    'ml4-chapter-track', 'ml4-comments', 'ml4-highlights', 'ml4-strikes',
  ];
  let touched = 0;
  for (const storeKey of fileKeyedStores) {
    const raw = localStorage.getItem(storeKey);
    if (!raw) continue;
    let obj;
    try { obj = JSON.parse(raw); } catch (e) { continue; }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) continue;
    let changed = false;
    const out = {};
    for (const k of Object.keys(obj)) {
      // If key is an old-format moved-file name and the new-format key isn't already taken, migrate
      if (movedSet.has(k) && !obj['content/' + k]) {
        out['content/' + k] = obj[k];
        changed = true;
      } else {
        out[k] = obj[k];
      }
    }
    if (changed) {
      localStorage.setItem(storeKey, JSON.stringify(out));
      touched++;
    }
  }
  localStorage.setItem('ml4-migration-content-v1', 'done');
  if (touched > 0) {
    console.log('[ml4] Migrated chapter-path keys in', touched, 'localStorage stores → content/ prefix');
  }
})();


// ─── Migration v2: chapter files renamed to sequential numbering ───
(function migrateChapterPathsV2() {
  if (localStorage.getItem('ml4-migration-rename-v2') === 'done') return;
  var remap = {
    'content/00_google_ai_engineer_strategy.md': 'content/01_google_ai_engineer_strategy.md',
    'content/staying_relevant_ai_era.md': 'content/02_staying_relevant_ai_era.md',
    'content/25_aptitude_mental_math.md': 'content/03_aptitude_mental_math.md',
    'content/01_brain_training.md': 'content/04_brain_training.md',
    'content/02_math_fundamentals.md': 'content/05_math_fundamentals.md',
    'content/03_introduction.md': 'content/06_introduction.md',
    'content/04_core_concepts.md': 'content/07_core_concepts.md',
    'content/05_data_preprocessing.md': 'content/08_data_preprocessing.md',
    'content/06_supervised_learning.md': 'content/09_supervised_learning.md',
    'content/07_unsupervised_learning.md': 'content/10_unsupervised_learning.md',
    'content/08_reinforcement_learning.md': 'content/11_reinforcement_learning.md',
    'content/09_key_algorithms.md': 'content/12_key_algorithms.md',
    'content/10_neural_networks.md': 'content/13_neural_networks.md',
    'content/11_model_evaluation.md': 'content/14_model_evaluation.md',
    'content/12_deep_learning.md': 'content/15_deep_learning.md',
    'content/13_llm.md': 'content/16_llm.md',
    'content/22_modern_ai_stack.md': 'content/17_ai_agents.md',
    'content/14_design_fundamentals.md': 'content/20_design_fundamentals.md',
    'content/17_ml_system_design.md': 'content/21_ml_system_design.md',
    'content/20_Modern System Design.md': 'content/22_modern_system_design.md',
    'content/practical_ml.md': 'content/23_practical_ml.md',
    'content/practical_ml.ipynb': 'content/23_practical_ml.ipynb',
    'content/23_semantic_search.md': 'content/24_semantic_search.md',
    'content/24_misc_topics.md': 'content/25_gpus_tpus_infrastructure.md',
    'content/19_google_ml_ecosystem.md': 'content/26_google_ml_ecosystem.md',
    'content/18_dsa_trees_graphs.md': 'content/27_dsa_coding.md',
    'content/behavioral_interview.md': 'content/28_behavioral_interview.md',
    'content/15_interview_questions.md': 'content/29_interview_questions.md',
    'content/16_llm_interview_questions.md': 'content/30_llm_interview_questions.md',
    'content/20_google_top10_ml_interview.md': 'content/31_google_top10_ml_interview.md',
    'content/21_quick_reference_cheat_sheet.md': 'content/32_quick_reference_cheat_sheet.md',
  };
  var storeKeys = ['ml4-read','ml4-quiz-scores','ml4-quiz-history','ml4-chapter-track','ml4-comments','ml4-highlights','ml4-strikes'];
  storeKeys.forEach(function(key) {
    var raw = localStorage.getItem(key);
    if (!raw) return;
    try {
      var obj = JSON.parse(raw);
      var changed = false;
      var out = {};
      Object.keys(obj).forEach(function(k) {
        if (remap[k] && !obj[remap[k]]) { out[remap[k]] = obj[k]; changed = true; }
        else { out[k] = obj[k]; }
      });
      if (changed) localStorage.setItem(key, JSON.stringify(out));
    } catch(e) {}
  });
  localStorage.setItem('ml4-migration-rename-v2', 'done');
})();

// ─── Migration v3: chapter resequencing (Quick Ref promoted, SD grouped, RL last) ───
// Files were renamed wholesale to give cleaner monotonic numbering and to
// group related sections. Walks the same fileKeyedStores and rewrites
// affected keys so per-user progress survives the renumbering.
(function migrateChapterPathsV3() {
  if (localStorage.getItem('ml4-migration-resequence-v3') === 'done') return;
  var remap = {
    'content/15p_dl_llm_playbook.md': 'content/00p_dl_llm_playbook.md',
    'content/32_quick_reference_cheat_sheet.md': 'content/00_quick_reference_cheat_sheet.md',
    'content/28_behavioral_interview.md': 'content/02_behavioral_interview.md',
    'content/02_staying_relevant_ai_era.md': 'content/03_staying_relevant_ai_era.md',
    'content/03_aptitude_mental_math.md': 'content/04_aptitude_mental_math.md',
    'content/04_brain_training.md': 'content/05_brain_training.md',
    'content/05_math_fundamentals.md': 'content/06_math_fundamentals.md',
    'content/06_introduction.md': 'content/07_introduction.md',
    'content/07_core_concepts.md': 'content/08_core_concepts.md',
    'content/08_data_preprocessing.md': 'content/09_data_preprocessing.md',
    'content/09_supervised_learning.md': 'content/10_supervised_learning.md',
    'content/10_unsupervised_learning.md': 'content/11_unsupervised_learning.md',
    'content/14_model_evaluation.md': 'content/13_model_evaluation.md',
    'content/13_neural_networks.md': 'content/14_neural_networks.md',
    'content/11_reinforcement_learning.md': 'content/15_reinforcement_learning.md',
    'content/15_deep_learning.md': 'content/16_deep_learning.md',
    'content/16_llm.md': 'content/17_llm.md',
    'content/17_ai_agents.md': 'content/18_ai_agents.md',
    'content/18_ai_frameworks.md': 'content/19_ai_frameworks.md',
    'content/19_2026_landscape.md': 'content/20_2026_landscape.md',
    'content/20_design_fundamentals.md': 'content/21_design_fundamentals.md',
    'content/33_engineering_tools.md': 'content/22_engineering_tools.md',
    'content/34_system_design_fundamentals_deep_dive.md': 'content/23_system_design_fundamentals_deep_dive.md',
    'content/35_system_design_data_distributed.md': 'content/24_system_design_data_distributed.md',
    'content/36_system_design_operations_case_studies.md': 'content/25_system_design_operations_case_studies.md',
    'content/21_ml_system_design.md': 'content/26_ml_system_design.md',
    'content/23_practical_ml.md': 'content/27_practical_ml.md',
    'content/23_practical_ml.ipynb': 'content/27_practical_ml.ipynb',
    'content/24_semantic_search.md': 'content/28_semantic_search.md',
    'content/25_gpus_tpus_infrastructure.md': 'content/29_gpus_tpus_infrastructure.md',
    'content/26_google_ml_ecosystem.md': 'content/30_google_ml_ecosystem.md',
    'content/27_dsa_coding.md': 'content/31_dsa_coding.md',
    'content/29_interview_questions.md': 'content/32_interview_questions.md',
    'content/30_llm_interview_questions.md': 'content/33_llm_interview_questions.md',
    'content/31_google_top10_ml_interview.md': 'content/34_google_top10_ml_interview.md',
  };
  var storeKeys = ['ml4-read','ml4-quiz-scores','ml4-quiz-history','ml4-chapter-track','ml4-comments','ml4-highlights','ml4-strikes'];
  storeKeys.forEach(function(key) {
    var raw = localStorage.getItem(key);
    if (!raw) return;
    try {
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return;
      var changed = false;
      var out = {};
      Object.keys(obj).forEach(function(k) {
        if (remap[k] && !obj[remap[k]]) { out[remap[k]] = obj[k]; changed = true; }
        else { out[k] = obj[k]; }
      });
      if (changed) localStorage.setItem(key, JSON.stringify(out));
    } catch(e) {}
  });
  localStorage.setItem('ml4-migration-resequence-v3', 'done');
})();

// ─── Migration v4: Chapter 31 split into four chapters (31/31b/31c/31d) ───
// "DSA & ML Coding" grew to 288 KB (mostly Dynamic Programming); split into
// Foundations & Search, Graphs, Dynamic Programming, and Advanced Patterns &
// ML Coding. Prior read/quiz/comment/highlight progress against the single
// old file is carried onto the first of the four new files so it isn't lost.
(function migrateChapterPathsV4() {
  if (localStorage.getItem('ml4-migration-dsa-split-v4') === 'done') return;
  var remap = {
    'content/31_dsa_coding.md': 'content/31_dsa_foundations.md',
  };
  var storeKeys = ['ml4-read','ml4-quiz-scores','ml4-quiz-history','ml4-chapter-track','ml4-comments','ml4-highlights','ml4-strikes'];
  storeKeys.forEach(function(key) {
    var raw = localStorage.getItem(key);
    if (!raw) return;
    try {
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return;
      var changed = false;
      var out = {};
      Object.keys(obj).forEach(function(k) {
        if (remap[k] && !obj[remap[k]]) { out[remap[k]] = obj[k]; changed = true; }
        else { out[k] = obj[k]; }
      });
      if (changed) localStorage.setItem(key, JSON.stringify(out));
    } catch(e) {}
  });
  localStorage.setItem('ml4-migration-dsa-split-v4', 'done');
})();

// ─── State ───
let currentIndex = -1;
let readChapters = JSON.parse(localStorage.getItem('ml4-read') || '{}');
let cachedContent = {};
const FONT_SIZES = [10, 10.75, 11.5, 12.25, 13, 14, 16, 18, 20, 22, 24, 26, 28];
const FONT_SIZE_MIN = -6;
const FONT_SIZE_MAX = FONT_SIZE_MIN + FONT_SIZES.length - 1;
let fontSize = Math.max(FONT_SIZE_MIN, Math.min(FONT_SIZE_MAX, parseInt(localStorage.getItem('ml4-fontsize'), 10) || 0));

// ─── Marked Config ───
// Java/Python standard library types not recognized by hljs — post-process to colorize them
var _javaTypes = 'String|Integer|Long|Double|Float|Boolean|Character|Byte|Short|Object|Number|Math|System|Arrays|Collections|Map|HashMap|TreeMap|LinkedHashMap|Set|HashSet|TreeSet|LinkedHashSet|List|ArrayList|LinkedList|Queue|Deque|ArrayDeque|PriorityQueue|Stack|Vector|StringBuilder|StringBuffer|Optional|Stream|Collectors|Iterator|Comparator|Comparable|Iterable|Map\\.Entry|Random|Scanner|BufferedReader|InputStreamReader|PrintWriter|File|Path|Paths|Files|Pattern|Matcher|Thread|Runnable|Future|CompletableFuture|ExecutorService|Executors|AtomicInteger|ConcurrentHashMap|CountDownLatch|Exception|RuntimeException|IOException|NullPointerException|IllegalArgumentException|IndexOutOfBoundsException|TreeNode|ListNode|Node';
var _javaTypeRe = new RegExp('(^|[^\\w.])(' + _javaTypes + ')(?=[^\\w]|$)', 'g');

// Inline `highlight` callback only does the FAST path (explicit lang that
// hljs has registered). The expensive `highlightAuto` (O(n × languages))
// used to run synchronously here for every untagged code block during
// `marked.parse()`, which blocked the main thread for many seconds on big
// chapters — on iOS PWAs the OS watchdog would then kill the renderer and
// leave the chapter stuck on "Loading…". Auto-detection now happens after
// first paint in chunked `requestIdleCallback` passes via
// `lazyHighlightCodeBlocks` (see chapter.js loadChapter).
function _applyJavaTypeColor(html) {
  html = html.replace(/>([^<]+)</g, function(match, text) {
    return '>' + text.replace(_javaTypeRe, '$1<span class="hljs-type">$2</span>') + '<';
  });
  if (html.charAt(0) !== '<') {
    var firstTag = html.indexOf('<');
    if (firstTag === -1) firstTag = html.length;
    var prefix = html.substring(0, firstTag);
    html = prefix.replace(_javaTypeRe, '$1<span class="hljs-type">$2</span>') + html.substring(firstTag);
  }
  return html;
}

marked.setOptions({
  highlight: function(code, lang) {
    if (lang === 'chart' || lang === 'mermaid') return code;
    if (lang && typeof hljs !== 'undefined' && hljs.getLanguage(lang)) {
      var html = hljs.highlight(code, { language: lang }).value;
      if (lang === 'java') html = _applyJavaTypeColor(html);
      return html;
    }
    // Unknown / unlabeled language: return null so marked uses its default
    // escape (safe HTML), and let `lazyHighlightCodeBlocks` colorize it
    // asynchronously after first paint.
    return null;
  },
  breaks: false,
  gfm: true,
});

// ─── Post-render syntax highlighting (chunked, async) ───
// Walks `pre code` blocks that marked left un-highlighted (unknown/unlabeled
// language) and applies `hljs.highlightAuto` in small time-budgeted batches
// so the main thread can stay responsive. This is the iOS-PWA-friendly
// replacement for doing all the work inside `marked.parse()`.
var _asciiIndicators = /[┌┐└┘├┤─│═║╔╗╚╝╠╣╦╩┬┴▼▲►◄●○★☆✓✗→←↑↓]/;
function _highlightOneBlock(codeEl) {
  if (codeEl.dataset.hl === '1' || codeEl.classList.contains('hljs')) return;
  codeEl.dataset.hl = '1';
  if (typeof hljs === 'undefined') return;
  var cls = codeEl.className.match(/language-(\w+)/);
  var lang = cls ? cls[1] : null;
  if (lang === 'chart' || lang === 'mermaid') return;
  // marked 12 no longer calls the `highlight` option passed to
  // marked.setOptions above, so every block — labelled or not — is
  // highlighted here.
  var code = codeEl.textContent;
  // A fence with a registered language is highlighted as that language. The
  // ASCII-art and size guards below only protect *unlabelled* blocks from
  // auto-detection — Java comments like `// → ✓` or `// ── Sort ──` banners
  // must not make a ```java block render as plain text.
  var known = !!(lang && hljs.getLanguage(lang));
  if (!known) {
    // Skip ASCII-art / box-drawing diagrams — hljs would mangle them.
    var dashHeavy = (code.match(/[-─═|│┌┐└┘├┤]/g) || []).length > code.length * 0.08;
    if (_asciiIndicators.test(code) || dashHeavy) return;
    // Very long blocks are rare in practice but extremely expensive to
    // highlightAuto; cap to protect against the worst cases.
    if (code.length > 20000) return;
  }
  var html;
  try {
    if (known) {
      html = hljs.highlight(code, { language: lang }).value;
    } else {
      var result = hljs.highlightAuto(code);
      if (result.relevance < 5) return;
      html = result.value;
    }
  } catch (e) { return; }
  if (lang === 'java' || (!lang && html.indexOf('hljs-keyword') !== -1)) {
    html = _applyJavaTypeColor(html);
  }
  codeEl.innerHTML = html;
  codeEl.classList.add('hljs');
}

function lazyHighlightCodeBlocks(rootEl) {
  if (!rootEl) return;
  var blocks = rootEl.querySelectorAll('pre code');
  if (!blocks.length) return;
  var i = 0;
  function tick(deadline) {
    var hasTime = function() {
      return deadline && typeof deadline.timeRemaining === 'function'
        ? deadline.timeRemaining() > 4
        : true;
    };
    var endBy = performance.now() + 20;
    while (i < blocks.length && (hasTime() || performance.now() < endBy)) {
      _highlightOneBlock(blocks[i]);
      i++;
      if (!deadline && performance.now() >= endBy) break;
    }
    if (i < blocks.length) {
      if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(tick, { timeout: 500 });
      } else {
        setTimeout(function() { tick(null); }, 0);
      }
    }
  }
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(tick, { timeout: 500 });
  } else {
    setTimeout(function() { tick(null); }, 0);
  }
}

// ─── Math Protection: extract LaTeX before marked.js can corrupt it ───
function protectMath(md) {
  var store = [];
  // Protect display math $$...$$ first (may span multiple lines)
  md = md.replace(/\$\$([\s\S]*?)\$\$/g, function(m) {
    store.push(m);
    return '\n\nXMATHBLOCKX' + (store.length - 1) + 'XENDMATHX\n\n';
  });
  // Protect inline math $...$ (single line only)
  md = md.replace(/\$([^\$\n]+?)\$/g, function(m) {
    store.push(m);
    return 'XMATHINLINEX' + (store.length - 1) + 'XENDMATHX';
  });
  return { md: md, store: store };
}
function restoreMath(html, store) {
  return html.replace(/XMATH(?:BLOCK|INLINE)X(\d+)XENDMATHX/g, function(_, id) {
    return store[parseInt(id)];
  });
}

// ─── Lazy external-script loader ───
// Injects a CDN <script> on demand (deduped by URL) so heavy libraries that
// only a few pages need — mermaid (~2.7MB), chart.js — stay off the initial
// load path and are fetched the first time a page actually uses them.
const _extScriptPromises = {};
function loadExternalScript(url, integrity) {
  if (_extScriptPromises[url]) return _extScriptPromises[url];
  _extScriptPromises[url] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = url;
    if (integrity) s.integrity = integrity;
    s.crossOrigin = 'anonymous';
    s.referrerPolicy = 'no-referrer';
    s.onload = () => resolve();
    s.onerror = () => { delete _extScriptPromises[url]; reject(new Error('Failed to load ' + url)); };
    document.head.appendChild(s);
  });
  return _extScriptPromises[url];
}

// ─── Theme ───
function initTheme() {
  const saved = localStorage.getItem('ml4-theme');
  if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.getElementById('hljs-theme').href =
      'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/vs2015.min.css';
  } else {
    document.getElementById('hljs-theme').href =
      'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/vs.min.css';
  }
  document.getElementById('themeBtn')?.setAttribute('aria-pressed', String(document.documentElement.getAttribute('data-theme') === 'dark'));
}

function toggleTheme() {
  const root = document.documentElement;
  // Suppress the transition storm: flipping CSS variables would otherwise make
  // every element with a transition animate its color at once. Disable
  // transitions for the swap, then re-enable on the next frame.
  root.classList.add('theme-switching');
  const isDark = root.getAttribute('data-theme') === 'dark';
  root.setAttribute('data-theme', isDark ? '' : 'dark');
  document.getElementById('hljs-theme').href = isDark
    ? 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/vs.min.css'
    : 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/vs2015.min.css';
  localStorage.setItem('ml4-theme', isDark ? 'light' : 'dark');
  document.getElementById('themeBtn')?.setAttribute('aria-pressed', String(!isDark));
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
}

// ─── Font Size ───
function applyFontSize() {
  const index = fontSize - FONT_SIZE_MIN;
  const el = document.getElementById('content');
  if (el) {
    el.style.setProperty('--reading-font-size', `${FONT_SIZES[index]}px`);
    el.classList.toggle('font-adjusted', fontSize !== 0);
  }
  const display = document.getElementById('headerFontSize');
  if (display) display.textContent = `${FONT_SIZES[index]} px`;
  document.querySelectorAll('button[onclick^="changeFontSize("]').forEach(btn => {
    const smaller = btn.getAttribute('onclick').includes('-1');
    btn.disabled = smaller ? fontSize <= FONT_SIZE_MIN : fontSize >= FONT_SIZE_MAX;
    btn.title = (smaller ? 'Smaller text' : 'Larger text') + ` (size ${index + 1} of ${FONT_SIZES.length})`;
  });
}
function changeFontSize(delta) {
  fontSize = Math.max(FONT_SIZE_MIN, Math.min(FONT_SIZE_MAX, fontSize + delta));
  applyFontSize();
  localStorage.setItem('ml4-fontsize', fontSize);
}


// ─── Interactive Mode ───
let interactiveMode = localStorage.getItem('ml4-interactive') !== 'false';

let currentPage = 'welcome'; // 'welcome', 'dashboard', 'motivation', 'goals', 'chapter', 'dsa', 'dsa-problem'

function toggleInteractiveMode() {
  interactiveMode = !interactiveMode;
  localStorage.setItem('ml4-interactive', interactiveMode);
  applyInteractiveMode();
  // Re-render current page without breaking it
  if (currentPage === 'dashboard') showDashboard();
  else if (currentPage === 'motivation') showMotivation();
  else if (currentPage === 'goals') showGoals();
  else if (currentPage === 'dsa') showDSAPractice();
  else if (currentIndex >= 0 && !chapters[currentIndex].section) enhanceContent();
  else renderWelcome();
}

function applyInteractiveMode() {
  document.body.classList.toggle('interactive', interactiveMode);
  updateXPDisplay();
}

// ─── Safe storage reads ───
// Every dashboard/welcome stat is derived from localStorage. A single malformed
// value used to throw mid-render, which left `content` empty with no way back —
// the reset controls live *on* the dashboard. These helpers degrade to the
// default instead, so one corrupt key costs one widget, not the whole page.
function safeParseObject(raw, fallback) {
  if (raw == null) return fallback;
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== 'object' || Array.isArray(v)) return fallback;
    return v;
  } catch (e) { return fallback; }
}
function safeParseArray(raw, fallback) {
  if (raw == null) return fallback;
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : fallback;
  } catch (e) { return fallback; }
}
// Object-of-arrays stores (comments/highlights/strikes): total the entries
// without assuming every value survived intact.
function countStoredEntries(store) {
  return Object.values(store || {}).reduce((s, a) => s + (Array.isArray(a) ? a.length : 0), 0);
}

// ─── Gamification: XP + Levels + Streaks ───
function getXP() {
  const d = safeParseObject(localStorage.getItem('ml4-xp'), {});
  return {
    xp: typeof d.xp === 'number' && isFinite(d.xp) ? d.xp : 0,
    streak: typeof d.streak === 'number' && isFinite(d.streak) ? d.streak : 0,
    lastDate: typeof d.lastDate === 'string' ? d.lastDate : '',
    lastActive: d.lastActive,
    achievements: Array.isArray(d.achievements) ? d.achievements : [],
  };
}
function saveXP(data) { localStorage.setItem('ml4-xp', JSON.stringify(data)); updateXPDisplay(); }

// ─── Study Time Tracker ───
// "totalMinutes" is added to ONLY by the manual Start/Stop timer; auto-tracked
// per-chapter reading time (ml4-chapter-track) is combined with it separately
// wherever "Time Studied" is displayed. "sessions" and "lastActivityAt" are
// shared between both sources via _markStudyActivity() below.
function getStudyData() {
  const d = safeParseObject(localStorage.getItem('ml4-study'), {});
  if (typeof d.totalMinutes !== 'number' || !isFinite(d.totalMinutes)) d.totalMinutes = 0;
  if (typeof d.sessions !== 'number' || !isFinite(d.sessions)) d.sessions = 0;
  if (typeof d.startDate !== 'string') d.startDate = '';
  if (typeof d.completionDate !== 'string') d.completionDate = '';
  return d;
}
function saveStudyData(d) { localStorage.setItem('ml4-study', JSON.stringify(d)); }

// A gap of 25+ minutes since the last recorded activity (auto-tracked reading
// OR the manual timer) starts a new "session". Without this, "Sessions" only
// ever counted manual-timer stops, so it stayed at 0 for anyone who just reads
// chapters — misleadingly implying no study activity next to a real "Time
// Studied" total.
const SESSION_GAP_MS = 25 * 60 * 1000;
function _markStudyActivity() {
  const d = getStudyData();
  const now = Date.now();
  const lastMs = d.lastActivityAt ? new Date(d.lastActivityAt).getTime() : 0;
  if (!lastMs || isNaN(lastMs) || (now - lastMs) > SESSION_GAP_MS) d.sessions = (d.sessions || 0) + 1;
  d.lastActivityAt = new Date(now).toISOString();
  saveStudyData(d);
}

// Derive the earliest real "started" moment from any available signal
// (explicit study.startDate, per-chapter first-open dates, or the activity
// log) and persist it. Fixes "Started: Not started" and broken pace/ETA math
// when ml4-study was cleared mid-session (e.g. after a progress reset — the
// first-visit init only re-seeds on a full reload) while real activity remains,
// and corrects a startDate that is later than the user's earliest activity.
function ensureStudyStartDate() {
  const d = getStudyData();
  let earliest = d.startDate ? new Date(d.startDate).getTime() : Infinity;
  if (isNaN(earliest)) earliest = Infinity;
  try {
    const track = getChapterTrack();
    Object.values(track).forEach(t => {
      if (t && t.startDate) { const ms = new Date(t.startDate).getTime(); if (!isNaN(ms) && ms < earliest) earliest = ms; }
    });
    const act = getActivityLog();
    Object.keys(act).forEach(day => { const ms = new Date(day).getTime(); if (!isNaN(ms) && ms < earliest) earliest = ms; });
  } catch (e) { /* corrupt store — keep whatever we already have */ }
  if (earliest === Infinity) return '';
  const iso = new Date(earliest).toISOString();
  if (iso !== d.startDate) { d.startDate = iso; saveStudyData(d); }
  return iso;
}

// Record first visit date
(function() {
  const d = getStudyData();
  if (!d.startDate) { d.startDate = new Date().toISOString(); saveStudyData(d); }
})();

// ─── Reading-time estimates ───
// Study pace ≈ 55 words/min (reading + working through code, math, and diagrams).
// CHAPTER_MINUTES is the baseline derived from each file's word count, rounded to
// the nearest 5 min. It is GENERATED — run `node tools/update-reading-times.js`
// after substantial content edits to refresh it (keys between the @generated
// markers are rewritten in place).
const READING_WPM = 55;
function wordsToMinutes(words) {
  return Math.max(5, Math.round(words / READING_WPM / 5) * 5);
}
function formatStudyMinutes(mins) {
  const total = Math.round(mins);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return hours ? `${hours}h${minutes ? ` ${minutes}m` : ''}` : `${minutes}m`;
}
const CHAPTER_MINUTES = { /* @generated-reading-times:start */
  'content/00p_dl_llm_playbook.md': 160,
  'content/00_quick_reference_cheat_sheet.md': 190,
  'content/01_google_ai_engineer_strategy.md': 140,
  'README.md': 75,
  'content/02_behavioral_interview.md': 460,
  'content/03_staying_relevant_ai_era.md': 385,
  'content/04_aptitude_mental_math.md': 365,
  'content/05_brain_training.md': 410,
  'content/05b_brain_upgrade_30_days.md': 210,
  'content/06_math_fundamentals.md': 995,
  'content/07_introduction.md': 190,
  'content/08_core_concepts.md': 640,
  'content/09_data_preprocessing.md': 165,
  'content/10_supervised_learning.md': 575,
  'content/11_unsupervised_learning.md': 615,
  'content/12_key_algorithms.md': 385,
  'content/13_model_evaluation.md': 395,
  'content/14_neural_networks.md': 660,
  'content/15_reinforcement_learning.md': 135,
  'content/15s_ml_curriculum_recap.md': 225,
  'content/16_deep_learning.md': 1720,
  'content/17_llm.md': 905,
  'content/17b_llm_applications.md': 860,
  'content/17c_llm_systems.md': 605,
  'content/18_ai_agents.md': 585,
  'content/18b_agents_in_production.md': 380,
  'content/18c_agentic_factories.md': 385,
  'content/19_ai_frameworks.md': 430,
  'content/19b_hands_on_lab.md': 1030,
  'content/19c_microsoft_365_agents.md': 345,
  'content/20_2026_landscape.md': 390,
  'content/20s_deep_learning_llms_recap.md': 520,
  'content/21_design_fundamentals.md': 460,
  'content/22_engineering_tools.md': 475,
  'content/23_system_design_fundamentals_deep_dive.md': 380,
  'content/24_system_design_data_distributed.md': 480,
  'content/25_system_design_operations_case_studies.md': 335,
  'content/26_ml_system_design.md': 130,
  'content/26s_system_design_recap.md': 225,
  'content/35_system_design_cases_realtime.md': 790,
  'content/36_system_design_cases_search_media.md': 1725,
  'content/37_system_design_cases_scale_infra.md': 2600,
  'content/41_system_design_cases_ai.md': 1975,
  'content/40_python_ml_ai.md': 110,
  'content/27_practical_ml.md': 440,
  'content/27_practical_ml.ipynb': 440,
  'content/28_semantic_search.md': 255,
  'content/29_gpus_tpus_infrastructure.md': 480,
  'content/30_google_ml_ecosystem.md': 455,
  'content/38_java_refresher.md': 495,
  'content/38b_java_modern.md': 495,
  'content/39_python_refresher.md': 360,
  'content/31_dsa_foundations.md': 770,
  'content/31b_dsa_graphs.md': 285,
  'content/31c_dynamic_programming.md': 830,
  'content/31d_dsa_advanced_ml_coding.md': 520,
  'content/32_interview_questions.md': 980,
  'content/33_llm_interview_questions.md': 715,
  'content/33b_llm_interview_questions_part2.md': 795,
  'content/34_mongodb_ea_interview_prep.md': 1360,
  'content/34b_nvidia_agentic_ai_interview_prep.md': 1495,
/* @generated-reading-times:end */ };

// Per-user self-correction: when a chapter is opened we measure its real word
// count (see loadChapter → recordChapterWords) and cache it here, so estimates
// track the live content even if the generated baseline above drifts.
// Keyed by file path → { w: word count, b: CHAPTER_MINUTES[file] when measured }.
// Notebooks (.ipynb) are JSON, not prose, so they are never measured and always
// fall back to the baseline.
//
// The `b` stamp is what keeps a measurement honest. A count is only taken when
// the chapter is opened, so after a chapter is rewritten the old count used to
// win forever — 33 of one reader's 52 cached counts were stale, e.g. a chapter
// that grew to 16h still estimated at 4h, skewing the ring, hours and pace.
// When the baseline is regenerated for new content its value changes, which
// retires older measurements until the chapter is opened again.
function getMeasuredWords() {
  return safeParseObject(localStorage.getItem('ml4-chapter-words'), {});
}
function recordChapterWords(file, words) {
  if (!file || !words || /\.ipynb$/.test(file)) return;
  const m = getMeasuredWords();
  const b = CHAPTER_MINUTES[file] || 0;
  const cur = m[file];
  if (cur && cur.w === words && cur.b === b) return; // unchanged — skip the write
  m[file] = { w: words, b };
  safeSetItem('ml4-chapter-words', JSON.stringify(m));
}
// Best estimate of study minutes for a chapter: the live measured word count
// if it was taken against the current baseline, else the generated baseline,
// else a legacy (unstamped) count, else a 30-min default for unknown files.
function chapterEstMinutes(file) {
  const measured = getMeasuredWords()[file];
  const baseline = CHAPTER_MINUTES[file];
  if (measured && typeof measured === 'object' && measured.w > 0 && measured.b === (baseline || 0)) {
    return wordsToMinutes(measured.w);
  }
  if (baseline) return baseline;
  if (typeof measured === 'number' && measured > 0) return wordsToMinutes(measured);
  return 30;
}

// ─── Countable chapters ───
// The chapters that make up "the curriculum" for every progress figure:
// excludes section dividers, reference material (including the roadmap), and
// notebooks (27b re-renders chapter 27 as runnable cells).
function countableChapters() {
  return (typeof chapters !== 'undefined' ? chapters : []).filter(c => !c.section && !c.ref && !c.notebook);
}

// Stamp the completion date the moment every countable chapter is read.
function markCurriculumCompleteIfDone() {
  const realCh = countableChapters();
  if (!realCh.length || !realCh.every(c => readChapters[c.file])) return;
  const sd = getStudyData();
  if (!sd.completionDate) { sd.completionDate = new Date().toISOString(); saveStudyData(sd); }
}

// ─── Personalized pace & ETA ───
// Derives the reader's real speed from time actually spent (auto-tracked per
// chapter) vs the estimates, then projects remaining time and a finish date
// from their study throughput so far. Pure function over localStorage — safe to
// call repeatedly during a dashboard render.
function computePaceStats() {
  const track = getChapterTrack();
  const study = getStudyData();
  const realCh = countableChapters();

  // 1. Reading-speed calibration. Only count chapters the reader marked read AND
  //    spent a meaningful in-app stretch on. Each chapter's actual/estimated
  //    ratio is clamped to 0.25×–4× so a glance-and-mark or a left-open tab
  //    can't dominate; the factor is estimate-weighted (long chapters matter
  //    more). Needs ≥3 calibration chapters before we trust it.
  let weightedActual = 0, estTotal = 0, calib = 0;
  realCh.forEach(c => {
    const t = track[c.file];
    if (!t || !readChapters[c.file]) return;
    const spent = t.seconds || 0;
    const estSec = chapterEstMinutes(c.file) * 60;
    if (spent < 120 || estSec <= 0) return;
    const ratio = Math.min(4, Math.max(0.25, spent / estSec));
    weightedActual += ratio * estSec;
    estTotal += estSec;
    calib++;
  });
  const paceFactor = (calib >= 3 && estTotal > 0) ? weightedActual / estTotal : null;

  // 2. Remaining work — raw estimate and adjusted to the reader's pace.
  let remEstMin = 0;
  realCh.forEach(c => { if (!readChapters[c.file]) remEstMin += chapterEstMinutes(c.file); });
  const remAtPaceMin = Math.round(remEstMin * (paceFactor || 1));

  // 3. Throughput (study minutes per calendar day since starting) and ETA.
  const trackedMin = Object.values(track).reduce((s, t) => s + ((t && t.seconds) || 0), 0) / 60;
  const totalStudyMin = (study.totalMinutes || 0) + trackedMin;
  let daysSinceStart = 0, throughputPerDay = 0;
  if (study.startDate) {
    daysSinceStart = Math.max(1, Math.round((Date.now() - new Date(study.startDate).getTime()) / 86400000));
    throughputPerDay = totalStudyMin / daysSinceStart;
  }
  const allRead = realCh.length > 0 && realCh.every(c => readChapters[c.file]);
  let projectedFinish = null, daysLeft = null;
  if (!allRead && throughputPerDay > 1 && remAtPaceMin > 0) {
    daysLeft = remAtPaceMin / throughputPerDay;
    projectedFinish = new Date(Date.now() + daysLeft * 86400000);
  }
  return {
    paceFactor, calib, remEstMin, remAtPaceMin,
    throughputPerDay, daysSinceStart, totalStudyMin,
    projectedFinish, daysLeft, allRead,
  };
}

// ─── Interview-date target ───
// Stored as `interviewDate` ('YYYY-MM-DD') on the ml4-goals record, so it is
// exported, imported and reset together with the user's other goals.
function getInterviewDate() {
  const g = safeParseObject(localStorage.getItem('ml4-goals'), {});
  return (typeof g.interviewDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(g.interviewDate)) ? g.interviewDate : '';
}

// Average study minutes per day over the last `windowDays` local days
// (including today), from the daily activity log. Shortened to the days since
// starting, so a new user's first week isn't averaged over empty days.
// Returns { perDay, days } — `days` is the window actually averaged over.
function recentStudyPace(windowDays) {
  const log = getActivityLog();
  const study = getStudyData();
  const day = new Date(); day.setHours(0, 0, 0, 0);
  let span = windowDays;
  const startMs = study.startDate ? new Date(study.startDate).getTime() : NaN;
  if (!isNaN(startMs)) {
    const start = new Date(startMs); start.setHours(0, 0, 0, 0);
    span = Math.max(1, Math.min(windowDays, Math.round((day - start) / 86400000) + 1));
  }
  let secs = 0;
  for (let i = 0; i < span; i++) {
    secs += Number(log[localDayKey(day)]) || 0;
    day.setDate(day.getDate() - 1);
  }
  return { perDay: secs / 60 / span, days: span };
}

// What it takes to finish the remaining curriculum before the interview,
// measured against the reader's recent pace. Remaining work is the time left
// at their calibrated reading speed (computePaceStats().remAtPaceMin). The
// recent 14-day pace is used rather than the all-time average, because what
// matters for a deadline is how much the reader is studying now.
const INTERVIEW_PACE_WINDOW_DAYS = 14;
function computeInterviewPlan(pace) {
  const dateStr = getInterviewDate();
  if (!dateStr) return null;
  pace = pace || computePaceStats();
  const DAY = 86400000;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const date = new Date(dateStr + 'T00:00:00');
  if (isNaN(date.getTime())) return null;
  // Study days before the interview: today up to the day before it.
  const daysLeft = Math.round((date - today) / DAY);
  const remMin = pace.remAtPaceMin;
  const recent = recentStudyPace(INTERVIEW_PACE_WINDOW_DAYS);
  const recentPerDay = recent.perDay;
  const plan = { dateStr, date, daysLeft, remMin, recentPerDay, recentDays: recent.days, needPerDay: 0, ratio: null, coverPct: 0, finishAtRecent: null, status: '' };
  if (pace.allRead || remMin <= 0) { plan.status = 'done'; plan.coverPct = 100; return plan; }
  if (daysLeft < 0) { plan.status = 'past'; return plan; }
  if (daysLeft === 0) { plan.status = 'today'; return plan; }
  plan.needPerDay = remMin / daysLeft;
  if (recentPerDay > 0) {
    plan.ratio = plan.needPerDay / recentPerDay;
    plan.coverPct = Math.min(100, Math.round(recentPerDay * daysLeft / remMin * 100));
    plan.finishAtRecent = new Date(today.getTime() + Math.ceil(remMin / recentPerDay) * DAY);
  }
  plan.status = plan.ratio === null ? 'behind' : plan.ratio <= 1 ? 'ontrack' : plan.ratio <= 1.25 ? 'close' : 'behind';
  return plan;
}

// ─── Daily activity log (for the contribution heatmap) ───
// Seconds of study credited to each LOCAL calendar day, keyed 'YYYY-MM-DD'.
// Written as study time accrues (chapter reading + the manual timer). Stored as
// seconds so sub-minute reads aren't lost to rounding.
function localDayKey(d) {
  d = d || new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + mm + '-' + dd;
}
function getActivityLog() {
  try { return JSON.parse(localStorage.getItem('ml4-activity') || '{}'); }
  catch (e) { return {}; }
}
function logActivitySeconds(secs) {
  if (!secs || secs <= 0) return;
  const log = getActivityLog();
  const k = localDayKey();
  log[k] = (log[k] || 0) + Math.round(secs);
  safeSetItem('ml4-activity', JSON.stringify(log));
}

// Merge logged study minutes with derived events (quiz attempts, chapters
// started/completed) so the heatmap shows historical active days from before
// per-day logging existed. Returns { 'YYYY-MM-DD': { minutes, events } }.
function getActivityMap() {
  const out = {};
  const add = (key, minutes, events) => {
    if (!key) return;
    if (!out[key]) out[key] = { minutes: 0, events: 0 };
    out[key].minutes += minutes || 0;
    out[key].events += events || 0;
  };
  const log = getActivityLog();
  Object.keys(log).forEach(k => add(k, (log[k] || 0) / 60, 0));
  const qh = getQuizHistory();
  Object.values(qh).forEach(h => {
    (h && h.scores || []).forEach(s => { if (s && s.date) add(localDayKey(new Date(s.date)), 0, 1); });
  });
  const track = getChapterTrack();
  Object.values(track).forEach(t => {
    if (t && t.startDate) add(localDayKey(new Date(t.startDate)), 0, 1);
    if (t && t.completedDate) add(localDayKey(new Date(t.completedDate)), 0, 1);
  });
  // DSA solves and mock tests log no study seconds, but they are study days too.
  const dsa = (typeof getDSAProgress === 'function') ? getDSAProgress() : {};
  Object.values(dsa).forEach(p => { if (p && p.solved && p.solvedDate) add(localDayKey(new Date(p.solvedDate)), 0, 1); });
  safeParseArray(localStorage.getItem('ml4-mock-history'), []).forEach(m => {
    if (m && m.date) add(localDayKey(new Date(m.date)), 0, 1);
  });
  return out;
}

// Same rule the heatmap uses for its "active days" total.
function isActiveDay(a) { return !!a && (a.minutes > 0 || a.events > 0); }

// Consecutive active days ending today — or yesterday, since a streak stays
// alive until midnight. Derived from real activity, so days spent reading
// without earning XP (or with Gamify off) count. The stored XP streak is only
// bumped by XP earns, so it used to show "1 day" after several reading days and
// never dropped after missed days. It is kept as a floor while still alive.
function getCurrentStreak() {
  const map = getActivityMap();
  const day = new Date(); day.setHours(0, 0, 0, 0);
  if (!isActiveDay(map[localDayKey(day)])) day.setDate(day.getDate() - 1);
  let n = 0;
  while (isActiveDay(map[localDayKey(day)])) { n++; day.setDate(day.getDate() - 1); }
  const xp = getXP();
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const xpAlive = xp.lastDate === today || xp.lastDate === yesterday;
  return Math.max(n, xpAlive ? xp.streak : 0);
}

// ─── Spaced-repetition review queue ───
// Derives a "due date" for each read/quizzed chapter from its last quiz (date +
// score) using an SM-2-lite interval: strong recall pushes the next review
// further out along a ladder, a fail (<70%) brings it back to tomorrow, and a
// read-but-never-quizzed chapter is due for a first self-test. Pure function
// over existing data — no extra storage or migration needed.
function getReviewQueue() {
  const qh = getQuizHistory();
  const track = getChapterTrack();
  const now = Date.now();
  const DAY = 86400000;
  // Good-recall interval ladder (days), indexed by trailing-pass streak.
  const LADDER = [3, 7, 16, 35, 70, 120];
  const realCh = countableChapters();
  const items = [];
  realCh.forEach(c => {
    const read = !!readChapters[c.file];
    const h = qh[c.file];
    const hasScores = !!(h && Array.isArray(h.scores) && h.scores.length);
    if (!read && !hasScores) return; // not started — not in the review system yet
    // A read chapter that ships no quiz can never be cleared from the queue —
    // its "Review" button only ever toasts "No quiz yet". Skip it rather than
    // leaving a permanently-due item the user can't action.
    if (!hasScores && typeof chapterHasQuiz === 'function' && !chapterHasQuiz(c.file)) return;
    let lastDate, lastScore, intervalDays, tested;
    if (hasScores) {
      const sc = h.scores;
      const last = sc[sc.length - 1];
      lastDate = new Date(last.date).getTime();
      lastScore = (typeof h.lastScore === 'number') ? h.lastScore : last.pct;
      tested = true;
      // Count trailing passes (≥70%) for a true consecutive-success streak,
      // so a string of fails can't inflate the interval.
      let streak = 0;
      for (let i = sc.length - 1; i >= 0 && sc[i].pct >= 70; i--) streak++;
      if (streak === 0) {
        intervalDays = 1; // last recall failed → review tomorrow
      } else {
        const base = LADDER[Math.min(streak, LADDER.length) - 1];
        const q = lastScore >= 90 ? 1 : lastScore >= 80 ? 0.85 : 0.7;
        intervalDays = Math.max(1, Math.round(base * q));
      }
    } else {
      // read but never quizzed → nudge a first self-test ~3 days after reading
      const ct = track[c.file] || {};
      lastDate = ct.completedDate ? new Date(ct.completedDate).getTime()
        : ct.startDate ? new Date(ct.startDate).getTime() : now;
      lastScore = -1;
      tested = false;
      intervalDays = 3;
    }
    const dueDate = lastDate + intervalDays * DAY;
    const daysUntil = Math.round((dueDate - now) / DAY);
    items.push({ file: c.file, title: c.title, id: c.id, lastScore, tested, dueDate, daysUntil, intervalDays });
  });
  items.sort((a, b) => a.dueDate - b.dueDate);
  return {
    items,
    due: items.filter(i => i.dueDate <= now),
    upcoming: items.filter(i => i.dueDate > now),
  };
}

// ─── Storage usage ───
// Sizes localStorage by category. Bytes ≈ (key + value) length × 2 (strings are
// UTF-16, which is how browsers meter the localStorage quota). The trailing
// catch-all group must stay last so every key lands somewhere.
function formatBytes(b) {
  if (b < 1024) return b + ' B';
  if (b < 1024 * 1024) return (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB';
  return (b / (1024 * 1024)).toFixed(2) + ' MB';
}
function getStorageStats() {
  const groups = [
    { name: 'Notes, highlights & strikethroughs', match: k => k === 'ml4-comments' || k === 'ml4-highlights' || k === 'ml4-strikes' },
    { name: 'DSA solutions', match: k => k === 'ml4-dsa' || k === 'ml4-dsa-custom' },
    { name: 'Quiz history', match: k => k === 'ml4-quiz-scores' || k === 'ml4-quiz-history' },
    { name: 'Reading & activity', match: k => ['ml4-read', 'ml4-chapter-track', 'ml4-chapter-words', 'ml4-activity'].indexOf(k) !== -1 },
    { name: 'Progress & goals', match: k => ['ml4-xp', 'ml4-study', 'ml4-goals'].indexOf(k) !== -1 },
    { name: 'Preferences & other', match: () => true }, // catch-all — keep last
  ];
  const result = groups.map(g => ({ name: g.name, bytes: 0 }));
  let total = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const v = localStorage.getItem(k) || '';
      const bytes = (k.length + v.length) * 2;
      total += bytes;
      for (let gi = 0; gi < groups.length; gi++) {
        if (groups[gi].match(k)) { result[gi].bytes += bytes; break; }
      }
    }
  } catch (e) { /* private mode / disabled storage */ }
  // Nominal per-origin localStorage budget (most browsers allow ~5 MB).
  const quota = 5 * 1024 * 1024;
  return {
    total,
    quota,
    pct: Math.min(100, Math.round(total / quota * 1000) / 10),
    groups: result.filter(g => g.bytes > 0).sort((a, b) => b.bytes - a.bytes),
  };
}

// ─── Quiz Tracking (per chapter) ───
function getQuizHistory() { return safeParseObject(localStorage.getItem('ml4-quiz-history'), {}); }
function saveQuizHistory(h) { localStorage.setItem('ml4-quiz-history', JSON.stringify(h)); }

// ─── Per-Chapter Tracking (start date, completed date, time spent) ───
function getChapterTrack() { return safeParseObject(localStorage.getItem('ml4-chapter-track'), {}); }
function saveChapterTrack(t) { localStorage.setItem('ml4-chapter-track', JSON.stringify(t)); }
let activeChapterFile = null;
let activeChapterOpenedAt = null;   // Date.now() of the current running segment, or null while paused
let activeChapterAccumSeconds = 0;  // seconds already banked from earlier segments of this same chapter-open
const MAX_TRACKED_SESSION_SECONDS = 3 * 60 * 60; // safety clamp against clock skew — not a cap on real reading

// A chapter only "counts" as being read while its tab is both visible and
// focused — this is what keeps "Time Studied" honest when a tab is left open
// in the background (another tab, another app, screen locked, etc).
function _isTabActive() {
  return !document.hidden && document.hasFocus();
}

function trackChapterOpen(file) {
  // Save time on previous chapter
  trackChapterClose();
  // Record start date (first time only) and mark as active
  const t = getChapterTrack();
  if (!t[file]) t[file] = { startDate: null, completedDate: null, seconds: 0 };
  if (!t[file].startDate) t[file].startDate = new Date().toISOString();
  t[file].lastOpenedAt = Date.now();
  saveChapterTrack(t);
  activeChapterFile = file;
  activeChapterAccumSeconds = 0;
  // Don't start the clock if the tab isn't actually active right now (e.g. a
  // chapter loaded while backgrounded) — wait for the next focus/visible event.
  activeChapterOpenedAt = _isTabActive() ? Date.now() : null;
}

// Bank the elapsed time of the current running segment (if any) without
// ending the chapter — called on blur/hide so idle time is never counted.
function _pauseChapterTracking() {
  if (activeChapterFile && activeChapterOpenedAt) {
    activeChapterAccumSeconds += Math.max(0, Math.floor((Date.now() - activeChapterOpenedAt) / 1000));
    activeChapterOpenedAt = null;
  }
}

// Start a fresh segment when the tab becomes active again.
function _resumeChapterTracking() {
  if (activeChapterFile && !activeChapterOpenedAt) {
    activeChapterOpenedAt = Date.now();
  }
}

// Pause/resume tracking whenever the tab is hidden or the window loses focus,
// so time spent in another tab/app/meeting is never counted as study time.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) _pauseChapterTracking(); else if (_isTabActive()) _resumeChapterTracking();
});
window.addEventListener('blur', _pauseChapterTracking);
window.addEventListener('focus', () => { if (_isTabActive()) _resumeChapterTracking(); });

function trackChapterClose() {
  if (activeChapterFile) {
    _pauseChapterTracking(); // bank any still-running segment first
    // Clamp (rather than discard) — guards against clock skew without
    // throwing away legitimate long reads the old ">= 2h ⇒ 0 credit" rule did.
    const elapsed = Math.min(activeChapterAccumSeconds, MAX_TRACKED_SESSION_SECONDS);
    if (elapsed > 0) {
      const t = getChapterTrack();
      if (!t[activeChapterFile]) t[activeChapterFile] = { startDate: null, completedDate: null, seconds: 0 };
      t[activeChapterFile].seconds += elapsed;
      saveChapterTrack(t);
      logActivitySeconds(elapsed); // credit today's heatmap cell
      _markStudyActivity(); // so "Sessions" reflects real reading, not just the manual timer
    }
  }
  activeChapterFile = null;
  activeChapterOpenedAt = null;
  activeChapterAccumSeconds = 0;
}

function trackChapterComplete(file) {
  const t = getChapterTrack();
  if (!t[file]) t[file] = { startDate: new Date().toISOString(), completedDate: null, seconds: 0 };
  if (!t[file].completedDate) t[file].completedDate = new Date().toISOString();
  saveChapterTrack(t);
}

function resetChapter(file, title) {
  if (!confirm(`Reset "${title}"?\n\nThis clears: read status, quiz scores, time tracking.\nComments & highlights are kept.`)) return;

  // Read status
  delete readChapters[file];
  localStorage.setItem('ml4-read', JSON.stringify(readChapters));

  // Chapter tracking (start/complete dates, time spent)
  const ct = getChapterTrack();
  delete ct[file];
  saveChapterTrack(ct);

  // Quiz history
  const qh = getQuizHistory();
  delete qh[file];
  saveQuizHistory(qh);

  // Quiz scores
  const qs = JSON.parse(localStorage.getItem('ml4-quiz-scores') || '{}');
  delete qs[file];
  localStorage.setItem('ml4-quiz-scores', JSON.stringify(qs));

  const scrollPos = document.getElementById('contentWrapper').scrollTop;
  showToast('Reset', title + ' progress cleared', '↺');
  showDashboard();
  document.getElementById('contentWrapper').scrollTop = scrollPos;
}

// Save on page unload
window.addEventListener('beforeunload', trackChapterClose);

// Keep the in-memory read map in sync with other tabs/windows. Without this a
// second tab kept showing a stale copy — and re-saved it on its next mark-read,
// silently undoing chapters marked read elsewhere. (key === null ⇒ storage cleared.)
window.addEventListener('storage', (e) => {
  if (e.key !== null && e.key !== 'ml4-read') return;
  readChapters = safeParseObject(localStorage.getItem('ml4-read'), {});
  if (typeof renderSidebar === 'function') renderSidebar();
  if (typeof refreshDashboard === 'function') refreshDashboard();
});

function addXP(amount, reason) {
  if (!interactiveMode) return;
  if (!amount) return;
  const data = getXP();
  const oldXp = data.xp;
  data.xp = Math.max(0, data.xp + amount);
  // Streak tracking — only on positive earns. Also detect "streak break":
  // returning after skipping at least one day when the previous streak was ≥7
  // triggers a silent −5 XP penalty fired right after the earn-toast.
  let streakBreakPenalty = null;
  if (amount > 0) {
    const today = new Date().toDateString();
    if (data.lastDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const skipped = data.lastDate && data.lastDate !== yesterday;
      if (skipped && data.streak >= 7) streakBreakPenalty = data.streak;
      data.streak = (data.lastDate === yesterday) ? data.streak + 1 : 1;
      data.lastDate = today;
    }
  }
  // Refresh idle-decay baseline on every earn/deduction
  data.lastActive = new Date().toISOString();
  saveXP(data);
  const icon = amount < 0 ? '🔻' : (amount >= 50 ? '🏆' : '⚡');
  const label = (amount > 0 ? '+' : '') + amount + ' XP';
  showToast(label, reason, icon);
  // Check level up (only meaningful when amount > 0)
  const oldLevel = getLevel(oldXp);
  const newLevel = getLevel(data.xp);
  if (newLevel > oldLevel) {
    setTimeout(() => {
      showToast('🎉 LEVEL UP!', `You reached Level ${newLevel}!`, '🚀');
      fireConfetti();
    }, 600);
  }
  // Check achievements
  checkAchievements(data);
  // Fire streak-break penalty after this toast settles so both are visible
  if (streakBreakPenalty != null) {
    setTimeout(() => addXP(-5, `Streak broken (${streakBreakPenalty}-day streak ended)`), 1200);
  }
}

function getLevel(xp) { return Math.floor(xp / 100) + 1; }
function getLevelXP(xp) { return xp % 100; }

function updateXPDisplay() {
  // XP display is now on the Dashboard page — nothing to update in sidebar
}

function checkAchievements(data) {
  const a = data.achievements || [];
  const realCh = countableChapters();
  const rch = realCh.filter(c => readChapters[c.file]).length;
  const totalCh = realCh.length;
  const scores = JSON.parse(localStorage.getItem('ml4-quiz-scores') || '{}');
  const quizCount = Object.keys(scores).length;
  const perfectQuizzes = Object.values(scores).filter(s => s >= 90).length;
  const passedQuizzes = Object.values(scores).filter(s => s >= 70).length;
  const perfectScore = Object.values(scores).some(s => s === 100);
  const quizHist = getQuizHistory();
  const totalAttempts = Object.values(quizHist).reduce((s,h) => s + (h.attempts||0), 0);
  const study = getStudyData();
  // Manual timer + auto-tracked reading — the same total "Time Studied" shows.
  // The timer alone is rarely used, so the study-hour badges never unlocked.
  const trackedSecs = Object.values(getChapterTrack()).reduce((s, t) => s + ((t && t.seconds) || 0), 0);
  const studyMins = (study.totalMinutes || 0) + Math.floor(trackedSecs / 60);
  const sessions = study.sessions || 0;
  const streak = getCurrentStreak();
  const allComments = typeof getComments === 'function' ? getComments() : {};
  const totalComments = Object.values(allComments).reduce((s, arr) => s + arr.reduce((s2, c) => s2 + 1 + (c.replies ? c.replies.length : 0), 0), 0);
  const chaptersWithComments = Object.keys(allComments).filter(k => allComments[k].length > 0).length;
  const level = getLevel(data.xp);
  const checks = [
    // ── Reading (4) ──
    { id: 'first_read', cond: rch >= 1, text: 'First Steps', desc: 'Read your first chapter', icon: '📖', tier: 'common' },
    { id: 'five_read', cond: rch >= 5, text: 'Getting Serious', desc: 'Read 5 chapters', icon: '📚', tier: 'common' },
    { id: 'ten_read', cond: rch >= 10, text: 'Bookworm', desc: 'Read 10 chapters', icon: '🐛', tier: 'rare' },
    { id: 'all_read', cond: rch >= totalCh, text: 'Scholar', desc: 'Read every chapter', icon: '🏛️', tier: 'epic' },
    // ── Streaks (3) ──
    { id: 'streak7', cond: streak >= 7, text: 'Dedicated', desc: '7-day streak', icon: '💪', tier: 'common' },
    { id: 'streak14', cond: streak >= 14, text: 'Unstoppable', desc: '14-day streak', icon: '⚡', tier: 'rare' },
    { id: 'streak30', cond: streak >= 30, text: 'Iron Will', desc: '30-day streak', icon: '🛡️', tier: 'epic' },
    // ── XP & Levels (4) ──
    { id: 'xp100', cond: data.xp >= 100, text: 'Centurion', desc: 'Earn 100 XP', icon: '💎', tier: 'common' },
    { id: 'xp500', cond: data.xp >= 500, text: 'XP Hunter', desc: 'Earn 500 XP', icon: '🏆', tier: 'rare' },
    { id: 'xp1000', cond: data.xp >= 1000, text: 'XP Legend', desc: 'Earn 1000 XP', icon: '👑', tier: 'epic' },
    { id: 'level10', cond: level >= 10, text: 'Double Digits', desc: 'Reach Level 10', icon: '🌟', tier: 'rare' },
    // ── Quizzes (4) ──
    { id: 'first_quiz', cond: quizCount >= 1, text: 'Quiz Taker', desc: 'Complete a quiz', icon: '📝', tier: 'common' },
    { id: 'quiz10', cond: quizCount >= 10, text: 'Quiz Warrior', desc: 'Complete 10 quizzes', icon: '⚔️', tier: 'rare' },
    { id: 'quiz_perfect', cond: perfectScore, text: 'Flawless', desc: 'Score 100% on a quiz', icon: '💯', tier: 'epic' },
    { id: 'quiz_master', cond: perfectQuizzes >= 5, text: 'Quiz Master', desc: '90%+ on 5 quizzes', icon: '🧠', tier: 'epic' },
    // ── Study Time (3) ──
    { id: 'study5h', cond: studyMins >= 300, text: 'Deep Focus', desc: '5 hours of study', icon: '🧘', tier: 'common' },
    { id: 'study10h', cond: studyMins >= 600, text: 'Marathon Learner', desc: '10 hours of study', icon: '🏅', tier: 'rare' },
    { id: 'study25h', cond: studyMins >= 1500, text: 'Grinder', desc: '25 hours of study', icon: '⛏️', tier: 'epic' },
    // ── Notes (1) ──
    { id: 'first_note', cond: totalComments >= 1, text: 'Note Taker', desc: 'Write your first note', icon: '🗒️', tier: 'common' },
    // ── DSA (1) ──
    { id: 'dsa10', cond: Object.values(getDSAProgress()).filter(p => p.solved).length >= 10, text: 'Algorithm Pro', desc: 'Solve 10 DSA problems', icon: '💻', tier: 'rare' },
    // ── New additions (v2) ──
    { id: 'ch20_read', cond: rch >= 20, text: 'Devoted Reader', desc: 'Read 20 chapters', icon: '📚', tier: 'rare' },
    { id: 'ch30_read', cond: rch >= 30, text: 'True Scholar', desc: 'Read 30 chapters', icon: '🎓', tier: 'epic' },
    { id: 'dsa1',
      cond: Object.values(getDSAProgress()).filter(p => p.solved).length >= 1,
      text: 'First Solve', desc: 'Solve your first DSA problem', icon: '✨', tier: 'common' },
    { id: 'dsa50',
      cond: Object.values(getDSAProgress()).filter(p => p.solved).length >= 50,
      text: 'Algorithm Maestro', desc: 'Solve 50 DSA problems', icon: '🦾', tier: 'epic' },
    { id: 'dsa_hard',
      cond: (() => {
        const pr = getDSAProgress();
        const all = typeof DSA_PROBLEMS !== 'undefined' ? DSA_PROBLEMS : [];
        const diffMap = Object.fromEntries(all.map(p => [p.id, p.difficulty]));
        return Object.entries(pr).filter(([id, p]) => p.solved && diffMap[id] === 'Hard').length >= 5;
      })(),
      text: 'Hard Mode', desc: 'Solve 5 Hard DSA problems', icon: '🔥', tier: 'rare' },
    { id: 'notes10', cond: totalComments >= 10, text: 'Prolific Annotator', desc: 'Write 10 notes', icon: '🗂️', tier: 'rare' },
    { id: 'notes_pin',
      cond: Object.values(allComments).some(arr => arr.some(c => c && c.anchor)),
      text: 'Pin Master', desc: 'Pin a note to a chapter spot', icon: '📍', tier: 'common' },
    { id: 'quiz20', cond: quizCount >= 20, text: 'Quiz Champion', desc: 'Complete 20 quizzes', icon: '🎯', tier: 'epic' },
    { id: 'session20', cond: sessions >= 20, text: 'Consistent Studier', desc: '20 study sessions', icon: '🗓️', tier: 'rare' },
    { id: 'streak90', cond: streak >= 90, text: 'Relentless', desc: '90-day streak', icon: '🔱', tier: 'epic' },
  ];
  let unlockDelay = 1200;
  checks.forEach(ch => {
    if (ch.cond && !a.includes(ch.id)) {
      a.push(ch.id);
      const isEpic = ch.tier === 'epic';
      const tierTag = ch.tier !== 'common' ? ` [${ch.tier.toUpperCase()}]` : '';
      setTimeout(() => {
        showAchievementToast(ch.icon, ch.text, ch.desc, ch.tier);
        if (isEpic) setTimeout(fireConfetti, 200);
      }, unlockDelay);
      unlockDelay += 1800; // stagger multiple unlocks
    }
  });
  data.achievements = a;
  saveXP(data);
}

// ─── Toast Notifications ───
function showToast(title, subtitle, icon = '⚡') {
  if (!interactiveMode) return;
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span class="toast-icon">${icon}</span><div><strong>${title}</strong><br><small style="color:var(--text-secondary)">${subtitle}</small></div>`;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('out'); }, 2800);
  setTimeout(() => { toast.remove(); }, 3200);
}

// Quota-safe localStorage write. Surfaces a toast once per session on quota error
// so the user knows they need to export-and-reset instead of silently losing data.
let _quotaWarned = false;
function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (e) {
    if (e && (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014)) {
      if (!_quotaWarned) {
        _quotaWarned = true;
        showToast('💾 Storage full', 'Export your data from Dashboard, then reset old progress.', '⚠️');
      }
    } else {
      console.error('localStorage write failed:', e);
    }
    return false;
  }
}

function showAchievementToast(icon, name, desc, tier) {
  if (!interactiveMode) return;
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  const tierColors = { common: '#059669', rare: '#2563eb', epic: '#7c3aed' };
  const tierBg = { common: 'rgba(5,150,105,0.1)', rare: 'rgba(37,99,235,0.1)', epic: 'rgba(124,58,237,0.1)' };
  const color = tierColors[tier] || tierColors.common;
  const bg = tierBg[tier] || tierBg.common;
  const tierTag = tier !== 'common' ? `<span style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:${color};background:${bg};padding:2px 6px;border-radius:4px;margin-left:6px;">${tier}</span>` : '';
  toast.className = 'toast toast-achievement';
  toast.innerHTML = `
    <div style="font-size:36px;line-height:1;">${icon}</div>
    <div style="flex:1;">
      <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:${color};margin-bottom:2px;">Achievement Unlocked!</div>
      <div style="font-size:15px;font-weight:800;">${name}${tierTag}</div>
      <div style="font-size:12px;color:var(--text-secondary);margin-top:1px;">${desc}</div>
    </div>`;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('out'); }, 4500);
  setTimeout(() => { toast.remove(); }, 5000);
}


// ─── Confetti Effect ───
function fireConfetti() {
  if (!interactiveMode) return;
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const pieces = [];
  const colors = ['#6366f1', '#8b5cf6', '#a78bfa', '#c084fc', '#f472b6', '#fb923c', '#34d399'];
  for (let i = 0; i < 150; i++) {
    pieces.push({
      x: canvas.width * 0.5 + (Math.random() - 0.5) * 200,
      y: canvas.height * 0.4,
      w: 5 + Math.random() * 7, h: 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 15, vy: -8 - Math.random() * 12,
      rotation: Math.random() * 360, rotSpeed: (Math.random() - 0.5) * 15, opacity: 1,
    });
  }
  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); frame++;
    let alive = false;
    pieces.forEach(p => {
      if (p.opacity <= 0) return; alive = true;
      p.x += p.vx; p.y += p.vy; p.vy += 0.3; p.vx *= 0.99;
      p.rotation += p.rotSpeed;
      if (frame > 40) p.opacity -= 0.02;
      ctx.save(); ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation * Math.PI / 180);
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      ctx.restore();
    });
    if (alive) requestAnimationFrame(animate);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  animate();
}

// ─── Study Timer (counts UP) ───
let timerInterval = null;
let timerSeconds = 0;
let timerRunning = false;

function toggleStudyTimer() {
  if (timerRunning) {
    // Stop
    clearInterval(timerInterval);
    timerRunning = false;
    document.getElementById('studyTimer').classList.remove('running');
    // Save time to study data
    if (timerSeconds > 0) {
      const d = getStudyData();
      d.totalMinutes += Math.floor(timerSeconds / 60);
      saveStudyData(d);
      _markStudyActivity();
      logActivitySeconds(timerSeconds); // credit today's heatmap cell
      const mins = Math.floor(timerSeconds / 60);
      if (mins >= 1) {
        addXP(Math.min(mins, 30), `Studied for ${mins} min`);
        showToast('⏱️ Timer stopped', `${formatTimer(timerSeconds)} recorded`, '📚');
      }
    }
    timerSeconds = 0;
    document.getElementById('timerDisplay').textContent = '▶ Start';
    document.getElementById('studyTimer').title = 'Click to start study timer';
  } else {
    // Start
    timerRunning = true;
    timerSeconds = 0;
    document.getElementById('studyTimer').classList.add('running');
    document.getElementById('studyTimer').title = 'Timer running — click to stop';
    timerInterval = setInterval(() => {
      timerSeconds++;
      document.getElementById('timerDisplay').textContent = formatTimer(timerSeconds);
    }, 1000);
  }
}

function formatTimer(secs) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
  return `${m}:${s.toString().padStart(2,'0')}`;
}

// Save running timer on page unload
window.addEventListener('beforeunload', () => {
  if (timerRunning && timerSeconds > 0) {
    const d = getStudyData();
    d.totalMinutes += Math.floor(timerSeconds / 60);
    saveStudyData(d);
    _markStudyActivity();
    logActivitySeconds(timerSeconds);
  }
});
