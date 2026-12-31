// Shared by window-swap.html (Respawn) and window-swap-react.html: the notes a window swaps between, and the watch
// that reads the window in every frame.
window.NOTES = [
  { id: 'trip', title: 'Trip ideas', size: 'medium', footer: true, lines: ['Lisbon in May.', 'Book the night train.'] },
  { id: 'lake', title: 'By the lake', size: 'medium', footer: false, lines: ['Swim before breakfast.', 'Bring the red canoe.', 'Ask Dana about the cabin.', 'Charge the camera.', 'Leave by nine.', 'Pick up bread on the way.', 'Call when we arrive.'] },
  { id: 'list', title: 'Groceries', size: 'large', footer: true, lines: ['Eggs, bread, coffee, lemons, olive oil, tomatoes, basil, rice and the good butter.'] },
];

/**
 * Reads the window in every frame until stop(): how strong the dimmed page is, how solid each pane is, how big the box
 * is. A frame with no content is one where no pane is at all solid (their opacities add up to under 0.5: mid-swap they
 * add up to one).
 */
window.watch = () => {
  const frames = [];
  let on = true;
  const start = performance.now();
  const read = () => {
    const portal = document.querySelector('.modal-portal, .sheet-portal');
    const scrim = portal.querySelector('.modal-scrim, .sheet-scrim');
    const box = portal.querySelector('.modal-box, .sheet');
    const panes = [...box.querySelectorAll(':scope > [data-pane]')];
    const solid = panes.map((p) => Number(getComputedStyle(p).opacity));
    const at = box.getBoundingClientRect();
    frames.push({
      t: Math.round(performance.now() - start),
      dim: Number(getComputedStyle(scrim).opacity) * (parseFloat((getComputedStyle(scrim).backgroundColor.match(/[\d.]+\)$/) || ['1'])[0]) || 1),
      scrims: document.querySelectorAll('.modal-scrim, .sheet-scrim').length,
      panes: panes.length,
      solid: Math.round(solid.reduce((a, b) => a + b, 0) * 1000) / 1000,
      width: Math.round(at.width * 10) / 10,
      height: Math.round(at.height * 10) / 10,
      swapping: box.hasAttribute('data-swapping'),
    });
    if (on) requestAnimationFrame(read);
  };
  read();
  return () => { on = false; return frames; };
};
window.addEventListener('error', (e) => console.error(e.message));
