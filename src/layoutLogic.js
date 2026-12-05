export const BREAKPOINTS = Object.freeze({
  sm: 640,
  md: 768,
  lg: 1024,
});

export const MIN_VIEWPORT_WIDTH = 280;
export const MAX_VIEWPORT_WIDTH = 1440;
export const MAX_SEARCH_LENGTH = 80;
export const ALLOWED_CATEGORIES = Object.freeze(['all', 'layout', 'touch', 'navigation']);
export const ALLOWED_POINTER_TYPES = Object.freeze(['fine', 'coarse', 'none']);

/**
 * Determine the mobile-first layout profile for a given viewport width in pixels.
 * @param {number} width
 */
export function getBreakpointProfile(width) {
  if (typeof width !== 'number' || !Number.isFinite(width) || width <= 0) {
    throw new RangeError('Viewport width must be a positive finite number.');
  }

  if (width >= BREAKPOINTS.lg) {
    return {
      tier: 'desktop',
      columns: 3,
      usesDrawerNav: false,
      label: `Desktop (>=${BREAKPOINTS.lg}px)`,
    };
  }

  if (width >= BREAKPOINTS.md) {
    return {
      tier: 'tablet',
      columns: 2,
      usesDrawerNav: false,
      label: `Tablet (>=${BREAKPOINTS.md}px)`,
    };
  }

  if (width >= BREAKPOINTS.sm) {
    return {
      tier: 'sm',
      columns: 2,
      usesDrawerNav: true,
      label: `Small (>=${BREAKPOINTS.sm}px)`,
    };
  }

  return {
    tier: 'mobile',
    columns: 1,
    usesDrawerNav: true,
    label: `Mobile (<${BREAKPOINTS.sm}px)`,
  };
}

/**
 * Validate interactive width simulator input (280px - 1440px).
 * @param {unknown} rawValue
 */
export function validatePreviewWidth(rawValue) {
  const parsed = typeof rawValue === 'string' ? Number(rawValue.trim()) : rawValue;

  if (typeof rawValue === 'string' && rawValue.trim() === '') {
    throw new RangeError(
      `Enter a viewport width between ${MIN_VIEWPORT_WIDTH} and ${MAX_VIEWPORT_WIDTH} px.`,
    );
  }

  if (typeof parsed !== 'number' || !Number.isFinite(parsed)) {
    throw new TypeError('Viewport width must be a valid number.');
  }

  if (parsed < MIN_VIEWPORT_WIDTH || parsed > MAX_VIEWPORT_WIDTH) {
    throw new RangeError(
      `Viewport width must be between ${MIN_VIEWPORT_WIDTH} and ${MAX_VIEWPORT_WIDTH} px.`,
    );
  }

  return Math.round(parsed);
}

/**
 * Determine interaction adaptations for hover-capable pointers vs touch screens.
 * @param {{ canHover: boolean, pointerType: 'fine' | 'coarse' | 'none' }} input
 */
export function getInteractionMode(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('Interaction capability object is required.');
  }

  const { canHover, pointerType } = input;
  if (typeof canHover !== 'boolean') {
    throw new TypeError('canHover must be a boolean.');
  }

  if (!ALLOWED_POINTER_TYPES.includes(pointerType)) {
    throw new RangeError(
      `Unsupported pointerType "${pointerType}". Expected one of: ${ALLOWED_POINTER_TYPES.join(', ')}.`,
    );
  }

  const isFineHover = canHover && pointerType === 'fine';
  return {
    mode: isFineHover ? 'pointer' : 'touch',
    enableHoverLift: isFineHover,
    alwaysShowActions: !isFineHover,
    minTargetPx: 44,
  };
}

/**
 * Validate category filter and search query inputs.
 * @param {{ category?: unknown, query?: unknown }} [input]
 */
export function validateFilterInput(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('Filter input must be an object.');
  }

  const category = input.category ?? 'all';
  const query = input.query ?? '';

  if (typeof category !== 'string' || !ALLOWED_CATEGORIES.includes(category)) {
    throw new RangeError(
      `Invalid category "${category}". Allowed: ${ALLOWED_CATEGORIES.join(', ')}.`,
    );
  }

  if (typeof query !== 'string') {
    throw new TypeError('Search query must be a string.');
  }

  const normalizedQuery = query.trim();
  if (normalizedQuery.length > MAX_SEARCH_LENGTH) {
    throw new RangeError(`Search query cannot exceed ${MAX_SEARCH_LENGTH} characters.`);
  }

  return {
    category,
    query: normalizedQuery.toLowerCase(),
  };
}

/**
 * Filter pattern items using validated category and query inputs.
 * @param {Array<{ id: string, title: string, category: string, description: string }>} items
 * @param {{ category?: unknown, query?: unknown }} [filterInput]
 */
export function filterPatterns(items, filterInput = {}) {
  if (!Array.isArray(items)) {
    throw new TypeError('Patterns collection must be an array.');
  }

  const { category, query } = validateFilterInput(filterInput);

  return items.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });
}
