/* ========================================
   Build With Claude Code
   Shared client-side logic
   ======================================== */

// ============ Modules data ============
const MODULES = [
  {
    num: '01',
    slug: '01-context',
    title: 'Context Engineering',
    desc: 'Treat the 200K window as a budget. Build a CLAUDE.md hierarchy with path-scoped rules. Move docs out of context into on-demand skills.',
    duration: '90 min',
    codelabs: '2 codelabs',
    available: true
  },
  {
    num: '02',
    slug: '02-skills',
    title: 'Automation with Skills',
    desc: 'Author your first SKILL.md from scratch. Build a changelog-writer, a PR-describer, a test-scaffolder. Trigger reliably without slash commands.',
    duration: '90 min',
    codelabs: '2 codelabs',
    available: true
  },
  {
    num: '03',
    slug: '03-mcp',
    title: 'MCP & Agentic Tooling',
    desc: 'Connect GitHub MCP. Build a custom MCP server in ~50 lines that exposes your team API. Wire a guardrail hook on tool use.',
    duration: '135 min',
    codelabs: '3 codelabs',
    available: true
  },
  {
    num: '04',
    slug: '04-subagents',
    title: 'Subagents & Agent Teams',
    desc: 'Build a three-agent pipeline: researcher → implementer → reviewer. Know when to upgrade to Agent Teams with shared task lists.',
    duration: '135 min',
    codelabs: '2 codelabs',
    available: true
  },
  {
    num: '05',
    slug: '05-parallel',
    title: 'Parallel Development',
    desc: 'Three features in three git worktrees, three Claude Code sessions, one CI gate. Merge validation that catches conflicts before they land.',
    duration: '90 min',
    codelabs: '2 codelabs',
    available: true
  },
  {
    num: '06',
    slug: '06-agentic',
    title: 'Agentic Engineering',
    desc: 'A nightly codebase auditor that opens GitHub issues for the top findings. A minimal eval framework with golden inputs and deterministic graders.',
    duration: '90 min',
    codelabs: '2 codelabs',
    available: true
  }
];

// ============ State ============
const STORAGE_KEY = 'bwcc-progress-v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { completed: [], checks: {} };
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
  updateProgress();
}

let state = loadState();

// ============ Path helpers ============
// Detect whether we're at site root or inside /modules/
function pathTo(target) {
  const isInModules = window.location.pathname.includes('/modules/');
  if (target.startsWith('modules/')) {
    return isInModules ? target.replace('modules/', '') : target;
  }
  if (target === 'index.html' || target === '') {
    return isInModules ? '../index.html' : 'index.html';
  }
  return target;
}

// ============ Module grid render ============
function renderModules(elementId) {
  const grid = document.getElementById(elementId || 'modulesGrid');
  if (!grid) return;

  grid.innerHTML = MODULES.map((m, i) => {
    const num = i + 1;
    const isDone = state.completed.includes(num);
    const isLocked = !m.available;
    const statusLabel = isDone ? 'Complete' : (isLocked ? 'Soon' : 'Available');
    const statusClass = isDone ? 'done' : (isLocked ? '' : 'active');
    const href = isLocked ? '#' : pathTo(`modules/${m.slug}.html`);
    const onClick = isLocked ? 'event.preventDefault(); return false;' : '';

    return `
      <a href="${href}" onclick="${onClick}" class="module-card ${isLocked ? 'locked' : ''}">
        <div class="module-card-top">
          <div class="module-num ${isDone ? 'completed' : ''}">${m.num}</div>
          <div class="module-status ${statusClass}">${statusLabel}</div>
        </div>
        <h3 class="module-title">${m.title}</h3>
        <p class="module-desc">${m.desc}</p>
        <div class="module-meta">
          <span>${m.duration}</span>
          <span>·</span>
          <span>${m.codelabs}</span>
        </div>
      </a>
    `;
  }).join('');
}

// ============ Progress bar ============
function updateProgress() {
  const total = MODULES.length;
  const done = state.completed.length;
  const pct = (done / total) * 100;
  const fill = document.getElementById('progressFill');
  const label = document.getElementById('progressLabel');
  if (fill) fill.style.width = pct + '%';
  if (label) label.textContent = `${done} / ${total}`;
}

// ============ Code copy ============
function copyCode(btn) {
  const codeEl = btn.closest('.codeblock').querySelector('pre');
  const text = codeEl.innerText;
  navigator.clipboard.writeText(text).then(() => {
    btn.classList.add('copied');
    const original = btn.textContent;
    btn.textContent = 'Copied';
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.textContent = original;
    }, 1800);
  }).catch(() => {
    btn.textContent = 'Err';
    setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
  });
}

// ============ Checkpoint interactions ============
function toggleCheck(el) {
  el.classList.toggle('checked');
  const moduleId = document.body.dataset.moduleNum;
  if (!moduleId) return;
  const idx = Array.from(el.parentElement.parentElement.children).indexOf(el.parentElement);
  if (!state.checks[moduleId]) state.checks[moduleId] = {};
  state.checks[moduleId][idx] = el.classList.contains('checked');
  saveState(state);
}

function simulateValidate(btn) {
  btn.disabled = true;
  const originalText = btn.textContent;
  btn.textContent = '⟳ Running checks...';
  const checks = document.querySelectorAll('.check-list .check-mark');
  const moduleId = document.body.dataset.moduleNum;
  let i = 0;

  const interval = setInterval(() => {
    if (i >= checks.length) {
      clearInterval(interval);
      btn.disabled = false;
      btn.textContent = '✓ All checks passed';
      btn.style.background = 'var(--moss)';
      btn.style.borderColor = 'var(--moss)';
      showToast('Validator passed · ready to complete');
      return;
    }
    checks[i].classList.add('checked');
    if (!state.checks[moduleId]) state.checks[moduleId] = {};
    state.checks[moduleId][i] = true;
    i++;
  }, 380);
  saveState(state);
}

function completeModule(num) {
  if (!state.completed.includes(num)) {
    state.completed.push(num);
    saveState(state);
    const btn = document.getElementById('completeBtn');
    if (btn) {
      btn.classList.add('done');
      btn.textContent = '✓ Module complete';
    }
    showToast(`Module ${String(num).padStart(2, '0')} complete · keep going`);
  }
}

// ============ Toast ============
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

// ============ Restore UI state on module page ============
function restoreModuleState() {
  const moduleId = document.body.dataset.moduleNum;
  if (!moduleId) return;

  const moduleChecks = state.checks[moduleId] || {};
  const checks = document.querySelectorAll('.check-list .check-mark');
  checks.forEach((el, idx) => {
    if (moduleChecks[idx]) el.classList.add('checked');
  });

  if (state.completed.includes(parseInt(moduleId, 10))) {
    const btn = document.getElementById('completeBtn');
    if (btn) {
      btn.classList.add('done');
      btn.textContent = '✓ Module complete';
    }
  }
}

// ============ Init ============
document.addEventListener('DOMContentLoaded', () => {
  renderModules();
  updateProgress();
  restoreModuleState();
});
