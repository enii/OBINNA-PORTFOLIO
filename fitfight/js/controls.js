// Fit Fight — input. Keyboard + mouse on desktop; a thumbstick, look-drag and buttons on touch screens.
export class Controls {
  constructor(el, ui) {
    this.el = el;
    this.keys = new Set();
    this.move = { x: 0, y: 0 };            // stick, -1..1 (y forward)
    this.look = { dx: 0, dy: 0 };          // accumulated camera drag, in pixels
    this.zoom = 0;
    this.pressed = new Set();              // one-shot actions this frame: jump punch kick wave flex
    this.enabled = false;
    this.touch = matchMedia('(pointer: coarse)').matches;

    addEventListener('keydown', (e) => {
      if (!this.enabled || e.target.closest?.('input, textarea')) return;
      const k = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(k);
      if (k === 'Space') this.pressed.add('jump');
      if (k === 'KeyJ') this.pressed.add('punch');
      if (k === 'KeyK' || k === 'KeyL') this.pressed.add('kick');
      if (k === 'KeyE') this.pressed.add('wave');
      if (k === 'KeyF') this.pressed.add('flex');
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());

    // mouse: drag to look around; a click (no drag) punches, right click kicks
    let down = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || !this.enabled) return;
      down = { x: e.clientX, y: e.clientY, moved: 0, button: e.button };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!down || e.pointerType !== 'mouse') return;
      this.look.dx += e.movementX; this.look.dy += e.movementY;
      down.moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    });
    el.addEventListener('pointerup', (e) => {
      if (!down || e.pointerType !== 'mouse') return;
      if (down.moved < 6) this.pressed.add(down.button === 2 ? 'kick' : 'punch');
      down = null;
    });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('wheel', (e) => { if (this.enabled) { this.zoom += Math.sign(e.deltaY); e.preventDefault(); } }, { passive: false });

    // touch: left half is a floating thumbstick, right half drags the camera
    const stick = ui.stick, knob = ui.knob;
    let stickId = null, lookId = null, origin = null, lastLook = null;
    el.addEventListener('touchstart', (e) => {
      if (!this.enabled) return;
      for (const t of e.changedTouches) {
        if (t.clientX < innerWidth * 0.45 && stickId === null) {
          stickId = t.identifier; origin = { x: t.clientX, y: t.clientY };
          stick.style.transform = `translate(${t.clientX - 60}px, ${t.clientY - 60}px)`; stick.classList.add('on');
          knob.style.transform = 'translate(0px, 0px)';
        } else if (lookId === null) { lookId = t.identifier; lastLook = { x: t.clientX, y: t.clientY }; }
      }
      e.preventDefault();
    }, { passive: false });
    el.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === stickId) {
          let dx = t.clientX - origin.x, dy = t.clientY - origin.y;
          const d = Math.hypot(dx, dy), max = 52;
          if (d > max) { dx *= max / d; dy *= max / d; }
          knob.style.transform = `translate(${dx}px, ${dy}px)`;
          this.move.x = dx / max; this.move.y = -dy / max;
        } else if (t.identifier === lookId) {
          this.look.dx += (t.clientX - lastLook.x) * 1.4; this.look.dy += (t.clientY - lastLook.y) * 1.4;
          lastLook = { x: t.clientX, y: t.clientY };
        }
      }
      e.preventDefault();
    }, { passive: false });
    const end = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === stickId) { stickId = null; this.move.x = this.move.y = 0; stick.classList.remove('on'); }
        if (t.identifier === lookId) lookId = null;
      }
    };
    el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
    for (const b of ui.buttons) {
      b.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); this.pressed.add(b.dataset.act); b.classList.add('down'); }, { passive: false });
      b.addEventListener('touchend', () => b.classList.remove('down'));
      b.addEventListener('click', () => this.pressed.add(b.dataset.act));
    }
  }

  /** movement for this frame: {x, y} in -1..1 (y = forward) and whether to walk */
  axis() {
    const k = this.keys;
    let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    let y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    if (x || y) { const d = Math.hypot(x, y); x /= d; y /= d; return { x, y, mag: 1, walk: k.has('ShiftLeft') || k.has('ShiftRight') }; }
    const mag = Math.min(1, Math.hypot(this.move.x, this.move.y));
    return { x: this.move.x, y: this.move.y, mag, walk: mag < 0.6 };
  }

  take(action) { const had = this.pressed.has(action); this.pressed.delete(action); return had; }
  endFrame() { this.pressed.clear(); this.look.dx = this.look.dy = 0; this.zoom = 0; }
}
