import { Carousel } from "./carousel.js";
import { createCarouselFocusManager } from "./focusManager.js";
import { tileAssets } from "./assets.js";
import { PerformanceTracker } from "./Performance.js";

// Performance tracking
const perfTracker = new PerformanceTracker(false, true, true);

// Log FPS periodically
// const fpsInterval = setInterval(() => {
//   const { fps, drops } = perfTracker.getFPS(5000);
//   console.log(`[Perf] FPS: ${fps}, Drops: ${drops}`);
// }, 5000);

// Config
const TILE_GAP = 20;
const TILE_HEIGHT = 180;
const VISIBLE_COUNT = 4;
const ANIMATION_SPEED = 200;

// State
let animStart = 0;

// Carousel rows
const rows = document.querySelectorAll(".carousel-row");

// Create carousel instances per row
const carouselInstances = Array.from(rows).map((row, index) => {
  console.log("Creating carousel for row", index);

  return new Carousel({
    carouselContainer: row,
    totalTiles: tileAssets[index].length,
    visibleCount: VISIBLE_COUNT,
    gap: TILE_GAP,
    tileHeight: TILE_HEIGHT,
    animationSpeed: ANIMATION_SPEED,
    assets: tileAssets[index],
    perfTracker,
  });
});

// Keyboard focus & navigation manager
createCarouselFocusManager(carouselInstances);

// Listen for carousel transition completion
rows.forEach(row => {
  const carousel = row.querySelector(".carousel");

  carousel.addEventListener("transitionend", e => {
    if (e.propertyName !== "transform") return;
    // Hook for animation metrics
  });
});

// Measure input-to-animation latency
document.addEventListener("keydown", e => {
  if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key)) return;

  animStart = performance.now();
  document.getElementById("navLatency").textContent =
    (performance.now() - animStart).toFixed(2);
});

// Page load metrics
window.addEventListener("load", () => {
  perfTracker.logPageLoad();
  console.log("All resources finished loading");

  document.getElementById("pageLoadTime").textContent =
    performance.now().toFixed(2);
});
