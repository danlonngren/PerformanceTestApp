// performance.js
export class PerformanceTracker {
  constructor({ trackFPS = true, trackMemory = true, trackLongTasks = true } = {}) {
    this.marks = new Map();
    this.measures = [];
    this.appStartTime = performance.now(); // 🔑 JS execution start
    this.lastPageLoad = 0;
    this.fps = {
      frames: 0,
      drops: 0,
      lastTime: performance.now(),
    };

    if (trackFPS) this.startFPSMonitor();
    if (trackLongTasks) this.trackLongTasks();
    if (trackMemory) this.trackMemory();
  }

  /* --------------------------
     MARKS & MEASURES
  -------------------------- */

  start(name) {
    performance.mark(`${name}-start`);
    this.marks.set(name, true);
  }

  end(name) {
    if (!this.marks.has(name)) return;

    performance.mark(`${name}-end`);
    performance.measure(name, `${name}-start`, `${name}-end`);

    const entries = performance.getEntriesByName(name);
    const entry = entries[entries.length - 1];

    this.measures.push(entry);
    this.marks.delete(name);

    return entry;
  }

  log(name) {
    const entry = this.end(name);

    document.getElementById("animTime").textContent =
      entry.duration.toFixed(2);

    if (entry) {
      console.log(`[Perf] ${name}: ${entry.duration.toFixed(2)} ms`);
    }
  }

  markAppReady() {
    const duration = performance.now() - this.appStartTime;
    console.log(`[Perf] App ready in ${duration.toFixed(2)} ms`);
    return duration;
  }

  /* --------------------------
     PAGE LOAD METRICS
  -------------------------- */

  logPageLoad() {
    const nav = performance.getEntriesByType("navigation")[0];
      if (!nav) return;
    
    let launchTime = performance.now() - this.appStartTime;
    let pageLoadTime = performance.now() - this.lastPageLoad;
    console.log(`[Perf] App ready in ${launchTime.toFixed(2)} ms`);

    console.table({
      DNS: nav.domainLookupEnd - nav.domainLookupStart,
      TCP: nav.connectEnd - nav.connectStart,
      TTFB: nav.responseStart - nav.requestStart,
      DOM_Interactive: nav.domInteractive,
      Page_Load: nav.loadEventEnd,
      App_Start: launchTime.toFixed(2).toString() + " s",
    });

    // Launch Time
    document.getElementById("pageLoadTime").textContent =
        pageLoadTime.toFixed(2);
    document.getElementById("launchTime").textContent =
        launchTime.toFixed(2);
  }

  /* --------------------------
     FPS & JANK TRACKING
  -------------------------- */

  startFPSMonitor() {
    const loop = (now) => {
      const delta = now - this.fps.lastTime;

      if (delta > 20) this.fps.drops++;
      this.fps.frames++;

      this.fps.lastTime = now;
      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);

  }

  getFPS(durationMs = 1000) {
    const frames = this.fps.frames;
    const fps = Math.round((frames / durationMs) * 1000);

    this.fps.frames = 0;
    this.fps.drops = 0;

    return { fps, drops: this.fps.drops };
  }

  /* --------------------------
     LONG TASKS (JANK)
  -------------------------- */

  trackLongTasks() {
    if (!("PerformanceObserver" in window)) return;

    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        console.warn("[Perf] Long task:", entry.duration.toFixed(2), "ms");
      });
    });

    observer.observe({ entryTypes: ["longtask"] });
  }

  /* --------------------------
     MEMORY (CHROME ONLY)
  -------------------------- */

  trackMemory(interval = 5000) {
    if (!performance.memory) return;

    setInterval(() => {
      const mem = performance.memory;
      let usedHeapSize = performance.memory.usedJSHeapSize / 1048576; // MB
      let totalHeapSize = performance.memory.totalJSHeapSize / 1048576; // MB
      document.getElementById("memUsage").textContent =
            usedHeapSize.toFixed(2);
      console.log("[Perf] Memory:", {
        usedMB: usedHeapSize.toFixed(2),
        totalMB: totalHeapSize.toFixed(2),
      });
    }, interval);
  }
}
// focusManager.js