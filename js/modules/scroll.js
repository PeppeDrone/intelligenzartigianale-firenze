/** Lusion-style ScrollManager: exponential wheel easing + touch inertia.
 *  On mobile / coarse pointers, `enabled` stays false and we sync to native
 *  `window.scrollY` so iOS/Android momentum scrolling stays intact.
 */

const WHEEL_EASE = 12;
const DRAG_HISTORY_MAX = 0.1;
const FRICTION_FROM = 2.1;
const FRICTION_TO = 1.9;
const FRICTION_DIV = 5;
const MIN_SCROLL = 0.1;
const WHEEL_CLAMP = 200;

export class ScrollManager {
  constructor({ ui, indicator, reducedMotion = false, enabled } = {}) {
    this.ui = ui;
    this.indicator = indicator;
    this.bar = indicator?.querySelector(".bar");
    this.reducedMotion = reducedMotion;
    this.enabled = enabled != null ? !!enabled : !reducedMotion;

    this.scrollPixel = 0;
    this.targetScrollPixel = 0;
    this.maxScroll = 0;
    this.velocity = 0;
    this.dragging = false;
    this.dragStartY = 0;
    this.dragStartScroll = 0;
    this.dragHistory = [];
    this.lastInputAt = 0;
    this.inputLocked = false;
    this.listeners = new Set();
    this._onResize = () => this.measure();
    this._onNativeScroll = () => {
      if (this.enabled || this.inputLocked) return;
      this.scrollPixel = window.scrollY || document.documentElement.scrollTop || 0;
      this.targetScrollPixel = this.scrollPixel;
      this.emit();
    };
    this._bound = false;
  }

  setInputLocked(locked) {
    this.inputLocked = !!locked;
    if (locked) {
      this.velocity = 0;
      this.dragging = false;
      this.targetScrollPixel = this.scrollPixel;
    }
  }

  on(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    const p = this.maxScroll > 0 ? this.scrollPixel / this.maxScroll : 0;
    for (const fn of this.listeners) fn(this.scrollPixel, p);
  }

  measure() {
    const page = document.getElementById("page-container");
    if (!page) return;
    const h = page.scrollHeight;
    this.maxScroll = Math.max(0, h - window.innerHeight);

    if (!this.enabled) {
      this.scrollPixel = window.scrollY || document.documentElement.scrollTop || 0;
      this.targetScrollPixel = this.scrollPixel;
      this.emit();
      return;
    }

    this.targetScrollPixel = Math.min(this.targetScrollPixel, this.maxScroll);
    this.scrollPixel = Math.min(this.scrollPixel, this.maxScroll);
    this.applyTransform();
  }

  applyTransform() {
    if (!this.enabled) return;
    if (this.ui) {
      this.ui.style.transform = `translate3d(0, ${-this.scrollPixel}px, 0)`;
    }
    if (this.bar && this.maxScroll > 0) {
      const track = this.indicator.clientHeight;
      const barH = Math.max(24, track * 0.18);
      const travel = track - barH;
      const t = this.scrollPixel / this.maxScroll;
      this.bar.style.height = `${barH}px`;
      this.bar.style.transform = `translateY(${t * travel}px)`;
    }
  }

  showIndicator() {
    if (!this.enabled || !this.indicator) return;
    this.indicator.classList.add("is-visible");
    this.lastInputAt = performance.now();
  }

  bind() {
    if (this._bound) return;
    this._bound = true;

    window.addEventListener("resize", this._onResize, { passive: true });

    if (!this.enabled) {
      window.addEventListener("scroll", this._onNativeScroll, { passive: true });
      this.measure();
      return;
    }

    window.addEventListener(
      "wheel",
      (e) => {
        if (this.inputLocked) {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        let dy = e.deltaY;
        if (e.deltaMode === 1) dy *= 16;
        if (e.deltaMode === 2) dy *= window.innerHeight;
        dy = Math.max(-WHEEL_CLAMP, Math.min(WHEEL_CLAMP, dy));
        this.targetScrollPixel = Math.max(
          0,
          Math.min(this.maxScroll, this.targetScrollPixel + dy)
        );
        this.velocity = 0;
        this.showIndicator();
      },
      { passive: false }
    );

    const onPointerDown = (e) => {
      if (this.inputLocked) return;
      if (e.target.closest("a,button,input,textarea,select,label,.interactive")) return;
      this.dragging = true;
      this.dragStartY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
      this.dragStartScroll = this.targetScrollPixel;
      this.dragHistory = [];
      this.velocity = 0;
    };

    const onPointerMove = (e) => {
      if (this.inputLocked || !this.dragging) return;
      const y = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
      const dy = this.dragStartY - y;
      this.targetScrollPixel = Math.max(
        0,
        Math.min(this.maxScroll, this.dragStartScroll + dy)
      );
      const now = performance.now() / 1000;
      this.dragHistory.push({ t: now, y });
      while (
        this.dragHistory.length &&
        now - this.dragHistory[0].t > DRAG_HISTORY_MAX
      ) {
        this.dragHistory.shift();
      }
      this.showIndicator();
      if (e.cancelable) e.preventDefault();
    };

    const onPointerUp = () => {
      if (!this.dragging) return;
      this.dragging = false;
      if (this.dragHistory.length >= 2) {
        const a = this.dragHistory[0];
        const b = this.dragHistory[this.dragHistory.length - 1];
        const dt = Math.max(0.001, b.t - a.t);
        this.velocity = (a.y - b.y) / dt;
      }
      this.dragHistory = [];
    };

    // Desktop Lusion drag: mouse only — touch stays with native OS scrolling
    // when this manager is enabled (fine pointer / wide screens).
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("mouseup", onPointerUp);

    window.addEventListener("keydown", (e) => {
      if (this.inputLocked) return;
      const page = window.innerHeight * 0.85;
      let dy = 0;
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") dy = e.key === " " && e.shiftKey ? -page : page * (e.key === "ArrowDown" ? 0.15 : 1);
      if (e.key === "ArrowUp" || e.key === "PageUp") dy = e.key === "ArrowUp" ? -page * 0.15 : -page;
      if (e.key === "Home") {
        this.scrollTo(0);
        return;
      }
      if (e.key === "End") {
        this.scrollTo(this.maxScroll);
        return;
      }
      if (!dy) return;
      e.preventDefault();
      this.targetScrollPixel = Math.max(
        0,
        Math.min(this.maxScroll, this.targetScrollPixel + dy)
      );
      this.showIndicator();
    });

    this.measure();
  }

  scrollTo(pixel, immediate = false) {
    const target = Math.max(0, Math.min(this.maxScroll, pixel));
    this.targetScrollPixel = target;
    if (!this.enabled) {
      window.scrollTo({ top: target, behavior: immediate ? "auto" : "smooth" });
      this.scrollPixel = immediate ? target : this.scrollPixel;
      this.emit();
      return;
    }
    if (immediate) {
      this.scrollPixel = target;
      this.applyTransform();
      this.emit();
    }
    this.showIndicator();
  }

  scrollToElement(el, offset = 0) {
    if (!el) return;
    if (!this.enabled) {
      const top =
        el.getBoundingClientRect().top +
        (window.scrollY || document.documentElement.scrollTop || 0) +
        offset;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      return;
    }
    const page = document.getElementById("page-container");
    const top = el.getBoundingClientRect().top - page.getBoundingClientRect().top;
    this.scrollTo(top + offset);
  }

  update(dt) {
    if (!this.enabled) {
      this.scrollPixel = window.scrollY || document.documentElement.scrollTop || 0;
      this.maxScroll = Math.max(
        0,
        (document.getElementById("page-container")?.scrollHeight || 0) -
          window.innerHeight
      );
      this.emit();
      return;
    }

    if (!this.dragging && Math.abs(this.velocity) > 1) {
      const progress =
        this.maxScroll > 0 ? this.scrollPixel / this.maxScroll : 0;
      const friction =
        FRICTION_FROM + (FRICTION_TO - FRICTION_FROM) * Math.min(1, progress);
      const damp = Math.exp((-friction / FRICTION_DIV) * dt * 60);
      this.velocity *= damp;
      this.targetScrollPixel += this.velocity * dt;
      this.targetScrollPixel = Math.max(
        0,
        Math.min(this.maxScroll, this.targetScrollPixel)
      );
      if (Math.abs(this.velocity) < 8) this.velocity = 0;
    }

    const k = 1 - Math.exp(-WHEEL_EASE * dt);
    this.scrollPixel += (this.targetScrollPixel - this.scrollPixel) * k;
    if (Math.abs(this.targetScrollPixel - this.scrollPixel) < MIN_SCROLL) {
      this.scrollPixel = this.targetScrollPixel;
    }

    this.applyTransform();
    this.emit();

    if (this.indicator && performance.now() - this.lastInputAt > 500) {
      this.indicator.classList.remove("is-visible");
    }
  }
}
