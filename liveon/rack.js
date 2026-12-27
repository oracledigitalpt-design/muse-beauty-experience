// LIVEON layer composition and critically damped interpolation adapted for a garment rail.
export function mountRack(root, layers, { initial, onSelect, onOpen, reduced }) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let index = initial;
  let position = initial;
  let velocity = 0;
  let frame = 0;
  let lastFrame = 0;
  let drag;
  let suppressClick = false;
  let stride = 150;
  const end = layers.length - 1;
  const clamp = (value) => Math.min(end, Math.max(0, value));

  function render() {
    const activeDrag = !!drag?.moving;
    for (const [layerIndex, layer] of layers.entries()) {
      const offset = layerIndex - position;
      const distance = Math.min(3, Math.abs(offset));
      const tilt = Math.max(-14, Math.min(14, offset * 8));
      const scale = 1 - distance * .083;
      layer.style.setProperty('--rail-offset', (-offset * stride * .031) + 'px');
      layer.style.transform = `translateX(calc(-50% + ${offset * stride}px)) translateZ(${-distance * 24}px) scale(${scale}) rotateY(${-tilt}deg) rotateZ(${activeDrag && !reduced.matches ? Math.max(-3, Math.min(3, drag.speed)) : -offset * .55}deg)`;
      layer.style.zIndex = String(20 - Math.floor(distance * 5));
    }
  }

  function tick(timestamp) {
    const dt = lastFrame ? Math.min((timestamp - lastFrame) / 1000, .04) : .016;
    lastFrame = timestamp;
    // Critically damped spring, matching the LIVEON film interpolation.
    const delta = position - index;
    const decay = Math.exp(-13 * dt);
    const step = (velocity + 13 * delta) * dt;
    velocity = (velocity - 13 * step) * decay;
    position = index + (delta + step) * decay;
    if (Math.abs(position - index) < .001 && Math.abs(velocity) < .005) {
      position = index;
      velocity = 0;
      frame = 0;
      lastFrame = 0;
    } else {
      frame = requestAnimationFrame(tick);
    }
    render();
  }

  function select(next, audible = true) {
    next = clamp(next);
    const direction = Math.sign(next - index);
    index = next;
    onSelect(index, audible ? direction : 0);
    if (reduced.matches || root.offsetWidth === 0) {
      cancelAnimationFrame(frame);
      position = index;
      frame = lastFrame = velocity = 0;
      render();
    } else if (!frame) {
      frame = requestAnimationFrame(tick);
    }
  }

  const sizing = new ResizeObserver(() => {
    const width = root.clientWidth;
    if (width) stride = width * (width <= 700 ? .57 : .225);
    render();
  });
  sizing.observe(root);
  const width = root.clientWidth;
  if (width) stride = width * (width <= 700 ? .57 : .225);
  render();

  root.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    cancelAnimationFrame(frame);
    frame = lastFrame = velocity = 0;
    suppressClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, last: event.clientX, time: performance.now(), speed: 0, position, moving: false };
  }, options);
  root.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moving && (Math.abs(dx) < 8 || Math.abs(dy) > Math.abs(dx))) return;
    if (!drag.moving) {
      drag.moving = true;
      root.setPointerCapture(event.pointerId);
      root.dataset.dragging = '';
    }
    const now = performance.now();
    const speed = (event.clientX - drag.last) / Math.max(12, now - drag.time);
    drag.speed = .35 * drag.speed + .65 * speed;
    drag.last = event.clientX;
    drag.time = now;
    const requested = drag.position - dx / stride;
    const withinRail = clamp(requested);
    position = withinRail + (requested - withinRail) * .14;
    render();
  }, options);

  function release(event, canceled) {
    if (drag?.id !== event.pointerId) return;
    const projected = performance.now() - drag.time > 90 ? 0 : -drag.speed * 105 / stride;
    suppressClick = drag.moving;
    const target = !canceled && drag.moving ? Math.round(position + Math.max(-1, Math.min(1, projected))) : index;
    drag = undefined;
    delete root.dataset.dragging;
    select(target);
  }

  window.addEventListener('pointerup', (event) => release(event, false), options);
  window.addEventListener('pointercancel', (event) => release(event, true), options);
  layers.forEach((layer, layerIndex) => layer.addEventListener('click', (event) => {
    if (suppressClick && event.detail !== 0) return;
    if (index === layerIndex) onOpen();
    else select(layerIndex);
  }, options));
  root.addEventListener('keydown', (event) => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    select(index + direction);
  }, options);
  select(initial, false);
  return { select, dispose() { listeners.abort(); sizing.disconnect(); cancelAnimationFrame(frame); } };
}
