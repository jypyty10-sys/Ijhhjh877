/**
 * Interactive Santa video.
 *
 * The 8 second clip loops on its own. Touching or dragging the character
 * pauses playback and scrubs the timeline in either direction, wrapping around
 * endlessly. Seeks are funnelled through a single in-flight request so a fast
 * drag can never queue hundreds of them.
 */

const DURATION = 8;
const SECONDS_PER_PIXEL = 0.02; // ~400px of travel for a full turn
const MIN_STEP = 1 / 48; // half a frame at 24fps — smaller moves are noise

export function mountSantaVideo(container) {
  const video = container ? container.querySelector('video') : null;
  if (!video) return;

  video.muted = true;

  let dragging = false;
  let pointerId = null;
  let lastX = 0;
  let targetTime = 0;
  let isSeeking = false;
  let pendingTime = null;
  let frame = 0;
  let resumeAfterSeek = false;

  const wrap = (time) => ((time % DURATION) + DURATION) % DURATION;

  const play = () => {
    const started = video.play();
    if (started && typeof started.catch === 'function') started.catch(() => {});
  };

  const seek = (time) => {
    if (video.readyState === 0) return;
    if (isSeeking) {
      pendingTime = time;
      return;
    }
    isSeeking = true;
    video.currentTime = time;
  };

  const onSeeked = () => {
    isSeeking = false;
    if (pendingTime !== null) {
      const next = pendingTime;
      pendingTime = null;
      if (Math.abs(next - video.currentTime) >= MIN_STEP) {
        isSeeking = true;
        video.currentTime = next;
        return;
      }
    }
    if (resumeAfterSeek && !dragging) {
      resumeAfterSeek = false;
      play();
    }
  };

  const flush = () => {
    frame = 0;
    if (!dragging) return;
    if (Math.abs(targetTime - video.currentTime) < MIN_STEP) return;
    seek(targetTime);
  };

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragging = true;
    pointerId = event.pointerId;
    lastX = event.clientX;
    targetTime = wrap(video.currentTime);
    resumeAfterSeek = false;
    try {
      container.setPointerCapture(event.pointerId);
    } catch {
      /* pointer capture is a nicety, dragging still works without it */
    }
    video.pause();
    container.classList.add('is-dragging');
    event.preventDefault();
  };

  const onPointerMove = (event) => {
    if (!dragging || event.pointerId !== pointerId) return;
    const delta = event.clientX - lastX;
    if (Math.abs(delta) < 0.4) return;
    lastX = event.clientX;
    targetTime = wrap(targetTime + delta * SECONDS_PER_PIXEL);
    if (!frame) frame = requestAnimationFrame(flush);
    event.preventDefault();
  };

  const endDrag = (event) => {
    if (!dragging || (event && event.pointerId !== pointerId)) return;
    dragging = false;
    container.classList.remove('is-dragging');
    if (pointerId !== null && container.hasPointerCapture && container.hasPointerCapture(pointerId)) {
      try {
        container.releasePointerCapture(pointerId);
      } catch {
        /* already released */
      }
    }
    pointerId = null;
    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (Math.abs(targetTime - video.currentTime) >= MIN_STEP) {
      resumeAfterSeek = true;
      seek(targetTime);
    }
    if (!resumeAfterSeek) play();
  };

  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', endDrag);
  container.addEventListener('pointercancel', endDrag);
  container.addEventListener('lostpointercapture', endDrag);
  container.addEventListener('dragstart', (event) => event.preventDefault());
  video.addEventListener('seeked', onSeeked);
  video.addEventListener('loadedmetadata', () => seek(targetTime), { once: true });

  // Browsers may refuse autoplay until the visitor interacts: retry once.
  const gestures = ['pointerdown', 'touchstart', 'keydown', 'click'];
  const stopRetrying = () => gestures.forEach((type) => window.removeEventListener(type, onGesture));
  const onGesture = () => {
    if (!video.isConnected) {
      stopRetrying();
      return;
    }
    if (!dragging && video.paused) play();
    if (!video.paused) stopRetrying();
  };
  gestures.forEach((type) => window.addEventListener(type, onGesture, { passive: true }));
  video.addEventListener('playing', stopRetrying, { once: true });

  play();
}
