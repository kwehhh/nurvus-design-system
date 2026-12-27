import React from 'react';

// On a phone a wide table would slide the page sideways and leave a white gap
// beside the header: so a table wider than the screen scrolls sideways in its own
// box, <div class="dx-table-scroll">, never the page. Markdown tables get the
// box too (markdown.js). A box that does scroll is a named region in the Tab
// order, so it can be scrolled from the keyboard (Tab to it, then ← →: WCAG
// 2.1.1) and screen readers say what it holds ("Props, region"). One that fits
// stays out of the Tab order. Its name: data-label, else the table's caption,
// the heading above it, or the bold lead-in of the paragraph that introduces it.

const BOX = '.dx-table-scroll';

function labelOf(box) {
  if (box.dataset.label) return box.dataset.label;
  const caption = box.querySelector('caption');
  if (caption) return caption.textContent.trim();
  for (let el = box.previousElementSibling; el; el = el.previousElementSibling) {
    if (/^H[2-6]$/.test(el.tagName)) return el.textContent.trim();
    const lead = el.tagName === 'P' && el.firstElementChild;
    if (lead && lead.tagName === 'STRONG' && el.textContent.startsWith(lead.textContent)) return lead.textContent.trim();
  }
  return 'Table';
}

function mark(box) {
  if (box.scrollWidth > box.clientWidth + 1) {
    box.tabIndex = 0;
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', labelOf(box));
  } else {
    box.removeAttribute('tabindex');
    box.removeAttribute('role');
    box.removeAttribute('aria-label');
  }
}

/** Watches every table box in `ref`'s element, as pages come and go and as the window resizes. */
export default function useScrollBoxes(ref) {
  React.useEffect(() => {
    const root = ref.current;
    if (!root || typeof ResizeObserver === 'undefined') return undefined;
    const sizes = new ResizeObserver(() => root.querySelectorAll(BOX).forEach(mark));
    const watch = () => {
      sizes.disconnect();
      root.querySelectorAll(BOX).forEach((box) => {
        sizes.observe(box);
        if (box.firstElementChild) sizes.observe(box.firstElementChild);
      });
    };
    const pages = new MutationObserver(watch);
    pages.observe(root, { childList: true, subtree: true });
    watch();
    return () => { pages.disconnect(); sizes.disconnect(); };
  }, [ref]);
}
