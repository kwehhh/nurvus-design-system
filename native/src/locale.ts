/** The phone's own locale ('en-US', 'de-DE'), for days and times in the reader's own order and clock; en-US without Intl. */
export const locale = (() => {
  try {
    return new Intl.DateTimeFormat().resolvedOptions().locale || 'en-US';
  } catch {
    return 'en-US';
  }
})();
