// ImageViewer framing a surface that is drawn on (a blank picture, a canvas among its layers, press="layers"), in
// React and in Respawn: the canvas gets the presses in the drawing's own pixels, the viewer is told where the picture is
// (onViewChange), two fingers pinch and move it, one finger never does, and a button of the app's own sits in the bar.
import { test, expect } from '../support/test.mjs';

for (const [name, query] of [['Respawn', ''], ['React', '?react']]) {
  test(`${name}: a surface drawn on, told its view, pinched with two fingers`, async ({ page }) => {
    await page.goto(`/pages/image-viewer-surface.html${query}`);
    const stage = page.locator('.image-viewer-stage');
    await expect(stage).toHaveAttribute('data-press', 'layers');
    await expect.poll(() => page.evaluate(() => window.views.length)).toBeGreaterThan(0);
    const first = await page.evaluate(() => window.views[window.views.length - 1]);
    expect([first.width, first.height, first.zoom]).toEqual([1200, 800, 1]);
    const box = await page.locator('.image-viewer-picture:not(.image-viewer-copy) canvas').boundingBox();
    // Told where the canvas really is.
    expect(Math.abs(first.x + (await stage.boundingBox()).x - box.x)).toBeLessThan(1);
    expect(Math.abs(first.scale - box.width / 1200)).toBeLessThan(0.002);

    // One finger: the canvas's own, in the drawing's pixels; the viewer neither zooms nor moves.
    const cx = box.x + box.width / 2; const cy = box.y + box.height / 2;
    await page.evaluate(([x, y]) => { window.finger('pointerdown', 1, x, y); window.finger('pointermove', 1, x + 30, y); }, [cx, cy]);
    const one = await page.evaluate(() => ({ strokes: window.strokes, zoom: window.views[window.views.length - 1].zoom, pinching: document.querySelector('.image-viewer-stage').hasAttribute('data-pinching') }));
    expect(one.strokes.down).toBe(1);
    expect(Math.abs(one.strokes.points[0][0] - 600)).toBeLessThanOrEqual(1);
    expect(Math.abs(one.strokes.points[0][1] - 400)).toBeLessThanOrEqual(1);
    expect([one.zoom, one.pinching]).toEqual([1, false]);

    // A second finger: the viewer takes over. Spread to twice as far apart, the zoom doubles about their middle.
    await page.evaluate(([x, y]) => { window.finger('pointermove', 1, x - 50, y); window.finger('pointerdown', 2, x + 50, y); }, [cx, cy]);
    await expect(stage).toHaveAttribute('data-pinching', '');
    await page.evaluate(([x, y]) => { window.finger('pointermove', 1, x - 100, y); window.finger('pointermove', 2, x + 100, y); }, [cx, cy]);
    await page.waitForTimeout(300);
    const pinched = await page.evaluate(() => window.views[window.views.length - 1]);
    expect(Math.abs(pinched.zoom - 2)).toBeLessThan(0.01);
    expect(Math.abs(pinched.scale - first.scale * 2)).toBeLessThan(0.01);
    const mid = await page.locator('.image-viewer-picture:not(.image-viewer-copy) canvas').boundingBox();
    expect(Math.abs(mid.x + mid.width / 2 - cx)).toBeLessThan(2); // still about the fingers' middle
    // Both moved 40 to the right: the picture goes with them.
    await page.evaluate(([x, y]) => { window.finger('pointermove', 1, x - 60, y); window.finger('pointermove', 2, x + 140, y); }, [cx, cy]);
    await page.waitForTimeout(300);
    const moved = await page.evaluate(() => window.views[window.views.length - 1]);
    expect(Math.abs(moved.x - pinched.x - 40)).toBeLessThan(1);
    // Fingers lifted: no click-zoom, the zoom stays.
    await page.evaluate(([x, y]) => { window.finger('pointerup', 2, x + 140, y); window.finger('pointerup', 1, x - 60, y); }, [cx, cy]);
    await page.waitForTimeout(300);
    await expect(stage).not.toHaveAttribute('data-pinching', '');
    expect((await page.evaluate(() => window.views[window.views.length - 1])).zoom).toBeCloseTo(2, 2);
    await expect(page.getByLabel('Zoom percent')).toHaveValue(/%$/);

    // The app's own button in the bar, before Keys and Close.
    const names = await page.evaluate(() => [...document.querySelectorAll('.image-viewer-tools button')].map((b) => b.getAttribute('aria-label') || b.textContent.trim()));
    expect(names.slice(-3)).toEqual(['Done', 'Keys', 'Close']);
    await page.getByRole('button', { name: 'Done' }).click();
    expect(await page.evaluate(() => window.done)).toBe(1);
  });
}
