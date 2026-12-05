import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
  BREAKPOINTS,
  filterPatterns,
  getBreakpointProfile,
  getInteractionMode,
  validateFilterInput,
  validatePreviewWidth,
} from '../src/layoutLogic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

describe('Mobile-First Breakpoints (getBreakpointProfile)', () => {
  it('classifies mobile (<640px), sm (640px-767px), tablet (768px-1023px), and desktop (>=1024px)', () => {
    assert.deepEqual(getBreakpointProfile(375), {
      tier: 'mobile',
      columns: 1,
      usesDrawerNav: true,
      label: 'Mobile (<640px)',
    });

    assert.deepEqual(getBreakpointProfile(BREAKPOINTS.sm), {
      tier: 'sm',
      columns: 2,
      usesDrawerNav: true,
      label: 'Small (>=640px)',
    });

    assert.deepEqual(getBreakpointProfile(BREAKPOINTS.md), {
      tier: 'tablet',
      columns: 2,
      usesDrawerNav: false,
      label: 'Tablet (>=768px)',
    });

    assert.deepEqual(getBreakpointProfile(BREAKPOINTS.lg), {
      tier: 'desktop',
      columns: 3,
      usesDrawerNav: false,
      label: 'Desktop (>=1024px)',
    });
  });

  it('rejects non-positive, NaN, or non-number viewport widths', () => {
    assert.throws(() => getBreakpointProfile(0), RangeError);
    assert.throws(() => getBreakpointProfile(-320), RangeError);
    assert.throws(() => getBreakpointProfile(Number.NaN), RangeError);
    assert.throws(() => getBreakpointProfile('640'), RangeError);
    assert.throws(() => getBreakpointProfile(null), RangeError);
  });
});

describe('Simulator Width Input Checks (validatePreviewWidth)', () => {
  it('accepts numeric and trimmed string widths within 280-1440px', () => {
    assert.equal(validatePreviewWidth(280), 280);
    assert.equal(validatePreviewWidth(' 768 '), 768);
    assert.equal(validatePreviewWidth(1440), 1440);
  });

  it('rejects empty, non-numeric, or out-of-range widths', () => {
    assert.throws(() => validatePreviewWidth(''), RangeError);
    assert.throws(() => validatePreviewWidth('abc'), TypeError);
    assert.throws(() => validatePreviewWidth(200), RangeError);
    assert.throws(() => validatePreviewWidth(1800), RangeError);
  });
});

describe('Touch Gesture & Hover Adaptations (getInteractionMode)', () => {
  it('enables hover lift only for fine hover-capable pointers', () => {
    assert.deepEqual(getInteractionMode({ canHover: true, pointerType: 'fine' }), {
      mode: 'pointer',
      enableHoverLift: true,
      alwaysShowActions: false,
      minTargetPx: 44,
    });
  });

  it('disables sticky hover lift and keeps actions visible for touch devices', () => {
    assert.deepEqual(getInteractionMode({ canHover: false, pointerType: 'coarse' }), {
      mode: 'touch',
      enableHoverLift: false,
      alwaysShowActions: true,
      minTargetPx: 44,
    });
  });

  it('rejects invalid interaction capability inputs', () => {
    assert.throws(() => getInteractionMode(null), TypeError);
    assert.throws(() => getInteractionMode({ canHover: 'yes', pointerType: 'fine' }), TypeError);
    assert.throws(() => getInteractionMode({ canHover: true, pointerType: 'stylus' }), RangeError);
  });
});

describe('Pattern Filtering & Input Validation', () => {
  const sampleItems = [
    { id: '1', title: 'Mobile Grid', category: 'layout', description: 'Single column base' },
    { id: '2', title: 'Touch Guard', category: 'touch', description: 'No sticky hover' },
  ];

  it('filters by category and trimmed case-insensitive query', () => {
    assert.deepEqual(validateFilterInput({ category: 'touch', query: '  GUARD ' }), {
      category: 'touch',
      query: 'guard',
    });

    const matches = filterPatterns(sampleItems, { category: 'touch', query: 'sticky' });
    assert.equal(matches.length, 1);
    assert.equal(matches[0].id, '2');
  });

  it('rejects invalid categories, oversized queries, and non-array collections', () => {
    assert.throws(() => validateFilterInput({ category: 'unknown' }), RangeError);
    assert.throws(() => validateFilterInput({ query: 123 }), TypeError);
    assert.throws(() => validateFilterInput({ query: 'x'.repeat(81) }), RangeError);
    assert.throws(() => filterPatterns('not-an-array', {}), TypeError);
  });
});

describe('HTML & Mobile-First CSS Contract', () => {
  const html = readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const css = readFileSync(path.join(rootDir, 'styles.css'), 'utf8');

  it('includes responsive viewport meta tag and modular stylesheet/script links', () => {
    assert.match(html, /<meta\s+name="viewport"\s+content="width=device-width,\s*initial-scale=1\.0">/i);
    assert.match(html, /<link\s+rel="stylesheet"\s+href="styles\.css">/i);
    assert.match(html, /<script\s+type="module"\s+src="src\/main\.js"><\/script>/i);
  });

  it('enforces ascending mobile-first min-width breakpoints (640px, 768px, 1024px)', () => {
    const idx640 = css.indexOf('@media (min-width: 640px)');
    const idx768 = css.indexOf('@media (min-width: 768px)');
    const idx1024 = css.indexOf('@media (min-width: 1024px)');

    assert.ok(idx640 !== -1, 'Expected @media (min-width: 640px)');
    assert.ok(idx768 !== -1, 'Expected @media (min-width: 768px)');
    assert.ok(idx1024 !== -1, 'Expected @media (min-width: 1024px)');
    assert.ok(idx640 < idx768 && idx768 < idx1024, 'Breakpoints must appear in ascending mobile-first order');
  });

  it('includes pointer/hover adaptations and 44px touch targets', () => {
    assert.match(css, /@media\s*\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)/);
    assert.match(css, /@media\s*\(hover:\s*none\),\s*\(pointer:\s*coarse\)/);
    assert.match(css, /touch-action:\s*manipulation/);
    assert.match(css, /min-height:\s*44px/);
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  });
});
