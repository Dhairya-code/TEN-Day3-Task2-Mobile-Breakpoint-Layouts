import {
  filterPatterns,
  getBreakpointProfile,
  getInteractionMode,
  validatePreviewWidth,
} from './layoutLogic.js';

const PATTERNS = [
  {
    id: 'mobile-first-grid',
    title: 'Mobile-First Grid Progression',
    category: 'layout',
    description: 'Starts as a single-column or horizontal snap strip and expands cleanly at 640px and 1024px.',
  },
  {
    id: 'drawer-to-inline-nav',
    title: 'Drawer to Inline Navigation',
    category: 'navigation',
    description: 'Uses a 44px menu toggle below 768px and promotes inline links at tablet and desktop widths.',
  },
  {
    id: 'sticky-hover-guard',
    title: 'Sticky Hover Guard',
    category: 'touch',
    description: 'Applies lift hover effects only inside @media (hover: hover) and (pointer: fine).',
  },
  {
    id: 'touch-target-sizing',
    title: '44px Touch Targets',
    category: 'touch',
    description: 'Enforces minimum 44x44px hit areas, touch-action: manipulation, and :active press scale.',
  },
  {
    id: 'horizontal-scroll-snap',
    title: 'Swipe Scroll-Snap Cards',
    category: 'layout',
    description: 'Enables smooth horizontal touch swiping on narrow screens before switching to grid rows.',
  },
  {
    id: 'safe-area-padding',
    title: 'Safe-Area Viewport Insets',
    category: 'navigation',
    description: 'Preserves comfortable horizontal and bottom spacing around notched mobile screens.',
  },
];

const state = {
  category: 'all',
  query: '',
};

const viewportBadgeEl = document.getElementById('viewport-badge');
const pointerBadgeEl = document.getElementById('pointer-badge');
const metricTierEl = document.getElementById('metric-tier');
const metricColumnsEl = document.getElementById('metric-columns');
const metricInputEl = document.getElementById('metric-input');
const navToggleBtn = document.getElementById('nav-toggle');
const primaryNavEl = document.getElementById('primary-nav');
const widthForm = document.getElementById('width-form');
const widthInput = document.getElementById('width-input');
const widthErrorEl = document.getElementById('width-error');
const simulatorOutputEl = document.getElementById('simulator-output');
const patternSearchInput = document.getElementById('pattern-search');
const filterTabs = document.querySelectorAll('.filter-tab');
const filterErrorEl = document.getElementById('filter-error');
const patternGridEl = document.getElementById('pattern-grid');

function detectInteraction() {
  const hoverMatch = window.matchMedia('(hover: hover)').matches;
  const fineMatch = window.matchMedia('(pointer: fine)').matches;
  const interaction = getInteractionMode({
    canHover: hoverMatch,
    pointerType: fineMatch ? 'fine' : 'coarse',
  });

  pointerBadgeEl.textContent =
    interaction.mode === 'pointer' ? 'Fine Pointer + Hover' : 'Touch / Coarse Input';
  metricInputEl.textContent =
    interaction.mode === 'pointer' ? 'Hover + Fine Pointer' : 'Touch / No Hover Lift';
}

function updateViewportTelemetry() {
  const profile = getBreakpointProfile(window.innerWidth);
  viewportBadgeEl.textContent = profile.label;
  metricTierEl.textContent = profile.tier.charAt(0).toUpperCase() + profile.tier.slice(1);
  metricColumnsEl.textContent = `${profile.columns} Column${profile.columns === 1 ? '' : 's'}`;
}

function renderSimulation(width) {
  const validWidth = validatePreviewWidth(width);
  const profile = getBreakpointProfile(validWidth);
  simulatorOutputEl.textContent =
    `At ${validWidth}px: ${profile.label} · ${profile.columns} grid column${profile.columns === 1 ? '' : 's'} · ` +
    `${profile.usesDrawerNav ? 'Collapsed mobile menu' : 'Inline desktop/tablet nav'}.`;
}

function renderPatterns() {
  try {
    filterErrorEl.hidden = true;
    const filtered = filterPatterns(PATTERNS, state);
    patternGridEl.innerHTML = '';

    if (filtered.length === 0) {
      const emptyMsg = document.createElement('p');
      emptyMsg.className = 'panel-subtitle';
      emptyMsg.textContent = 'No matching patterns found for this filter.';
      patternGridEl.appendChild(emptyMsg);
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'pattern-card';

      const tag = document.createElement('span');
      tag.className = 'pattern-tag';
      tag.textContent = item.category;

      const title = document.createElement('h3');
      title.className = 'pattern-title';
      title.textContent = item.title;

      const desc = document.createElement('p');
      desc.className = 'pattern-desc';
      desc.textContent = item.description;

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'card-action-btn touch-target';
      actionBtn.textContent = 'Inspect Breakpoint';
      actionBtn.addEventListener('click', () => {
        const targetWidth = item.category === 'navigation' ? 768 : item.category === 'layout' ? 1024 : 375;
        widthInput.value = String(targetWidth);
        widthErrorEl.hidden = true;
        renderSimulation(targetWidth);
      });

      card.append(tag, title, desc, actionBtn);
      patternGridEl.appendChild(card);
    });
  } catch (err) {
    filterErrorEl.textContent = err.message;
    filterErrorEl.hidden = false;
  }
}

navToggleBtn.addEventListener('click', () => {
  const isOpen = primaryNavEl.classList.toggle('is-open');
  navToggleBtn.setAttribute('aria-expanded', String(isOpen));
});

widthForm.addEventListener('submit', (e) => {
  e.preventDefault();
  try {
    widthErrorEl.hidden = true;
    renderSimulation(widthInput.value);
  } catch (err) {
    widthErrorEl.textContent = err.message;
    widthErrorEl.hidden = false;
  }
});

document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = btn.getAttribute('data-preset');
    widthInput.value = preset;
    widthErrorEl.hidden = true;
    renderSimulation(preset);
  });
});

patternSearchInput.addEventListener('input', (e) => {
  state.query = e.target.value;
  renderPatterns();
});

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    state.category = tab.getAttribute('data-category');
    filterTabs.forEach((btn) => {
      const active = btn === tab;
      btn.setAttribute('aria-selected', String(active));
      btn.classList.toggle('is-active', active);
    });
    renderPatterns();
  });
});

window.addEventListener('resize', updateViewportTelemetry);
window.matchMedia('(hover: hover)').addEventListener('change', detectInteraction);
window.matchMedia('(pointer: fine)').addEventListener('change', detectInteraction);

detectInteraction();
updateViewportTelemetry();
renderSimulation(widthInput.value);
renderPatterns();
