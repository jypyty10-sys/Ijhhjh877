/**
 * Manually controlled Santa clip.
 *
 * The clip NEVER plays on its own: it stays paused and only a pointer drag
 * changes the displayed frame, exactly like orbiting a 3D model with a finger.
 *
 * The drag drives an unbounded virtual timeline in seconds. That value is
 * folded onto the clip with a modulo, so the user can keep dragging in either
 * direction forever without hitting an end. Every frame request is funnelled
 * through one in-flight seek (plus the latest pending target), so a fast drag
 * can never flood the decoder.
 */

const SECONDS_PER_PIXEL = 0.02; // ~400px of travel for a full turn of the clip
const MIN_STEP = 1 / 96; // a quarter frame at 24fps — smaller moves are noise
const SEEK_WATCHDOG = 400; // ms before a lost `seeked` event is forgiven

export function mountSantaVideo(container) {
  const video = container ? container.querySelector('video') : null;
  if (!video) return () => {};

  video.muted = true;
  video.autoplay = false;
  video.loop = false;
  video.pause();

  let duration = 0;
  let virtual = 0; // unbounded drag position, in seconds
  let target = 0; // latest requested time, folded into the clip
  let dragging = false;
  let pointerId = null;
  let lastX = 0;
  let seeking = false;
  let frame = 0;
  let watchdog = 0;
  let disposed = false;

  const wrap = (time) => {
    if (!duration) return 0;
    return ((time % duration) + duration) % duration;
  };

  const clearWatchdog = () => {
    if (watchdog) {
      clearTimeout(watchdog);
      watchdog = 0;
    }
  };

  // Single in-flight seek: anything newer is remembered in `target` and applied
  // as soon as the current seek reports back.
  const seekTarget = () => {
    if (disposed || seeking || !duration) return;
    if (Math.abs(target - video.currentTime) < MIN_STEP) return;
    seeking = true;
    try {
      video.currentTime = target;
    } catch {
      seeking = false;
      return;
    }
    clearWatchdog();
    watchdog = setTimeout(() => {
      watchdog = 0;
      seeking = false;
      seekTarget();
    }, SEEK_WATCHDOG);
  };

  const tick = () => {
    frame = 0;
    seekTarget();
  };

  const requestFrame = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const onSeeked = () => {
    seeking = false;
    clearWatchdog();
    seekTarget(); // pick up whatever the pointer asked for mid-seek
  };

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (pointerId !== null) return;
    pointerId = event.pointerId;
    dragging = true;
    lastX = event.clientX;
    video.pause();
    // Continue from the frame that is actually on screen (or the one the last
    // drag asked for, when a seek is still in flight).
    virtual = seeking ? target : wrap(video.currentTime || 0);
    target = virtual;
    try {
      container.setPointerCapture(event.pointerId);
    } catch {
      /* pointer capture is a nicety; dragging still works without it */
    }
    container.classList.add('is-dragging');
    event.preventDefault();
  };

  const onPointerMove = (event) => {
    if (!dragging || event.pointerId !== pointerId) return;
    const delta = event.clientX - lastX;
    if (!delta) return;
    lastX = event.clientX;
    virtual += delta * SECONDS_PER_PIXEL;
    target = wrap(virtual);
    requestFrame();
    event.preventDefault();
  };

  const endDrag = (event) => {
    if (!dragging || (event && event.pointerId !== pointerId)) return;
    dragging = false;
    container.classList.remove('is-dragging');
    if (pointerId !== null) {
      try {
        if (container.hasPointerCapture && container.hasPointerCapture(pointerId)) {
          container.releasePointerCapture(pointerId);
        }
      } catch {
        /* already released */
      }
    }
    pointerId = null;
    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    // Settle on the exact frame the finger stopped at, then stay frozen there.
    seekTarget();
  };

  const onLoadedMetadata = () => {
    duration = video.duration && Number.isFinite(video.duration) ? video.duration : 0;
    virtual = 0;
    target = 0;
    try {
      video.currentTime = 0; // paint the opening frame while paused
    } catch {
      /* nothing to paint yet */
    }
  };

  // Defensive: some mobile browsers ignore `autoplay=false` heuristics.
  const keepPaused = () => {
    if (!video.paused) video.pause();
  };

  const preventDrag = (event) => event.preventDefault();

  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', endDrag);
  container.addEventListener('pointercancel', endDrag);
  container.addEventListener('lostpointercapture', endDrag);
  container.addEventListener('dragstart', preventDrag);
  container.addEventListener('contextmenu', preventDrag);
  video.addEventListener('seeked', onSeeked);
  video.addEventListener('play', keepPaused);
  if (video.readyState >= 1) onLoadedMetadata();
  else video.addEventListener('loadedmetadata', onLoadedMetadata, { once: true });

  return () => {
    disposed = true;
    clearWatchdog();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    container.removeEventListener('pointerdown', onPointerDown);
    container.removeEventListener('pointermove', onPointerMove);
    container.removeEventListener('pointerup', endDrag);
    container.removeEventListener('pointercancel', endDrag);
    container.removeEventListener('lostpointercapture', endDrag);
    container.removeEventListener('dragstart', preventDrag);
    container.removeEventListener('contextmenu', preventDrag);
    video.removeEventListener('seeked', onSeeked);
    video.removeEventListener('play', keepPaused);
    video.removeEventListener('loadedmetadata', onLoadedMetadata);
    video.pause();
  };
}
