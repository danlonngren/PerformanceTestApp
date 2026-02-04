/**
 * Manages keyboard focus and navigation across carousel rows
 */
export function createCarouselFocusManager(carouselInstances) {
  let activeRow = 0;                   // Currently focused row
  let queue = Promise.resolve();       // Action queue (prevents overlap)

  // Queue key actions to run sequentially
  function enqueue(key) {
    queue = queue.then(() =>
      navigateMenu(key) ?? Promise.resolve()
    );
  }

  // Map keyboard keys to navigation actions
  function keyToAction(key) {
    switch (key) {
      case "ArrowRight": return "right";
      case "ArrowLeft":  return "left";
      case "ArrowUp":    return "up";
      case "ArrowDown":  return "down";
      default:           return null;
    }
  }

  // Set active row and update carousel states
  function setActiveRow(index) {
    activeRow = Math.max(0, Math.min(index, carouselInstances.length - 1));
    carouselInstances.forEach((c, i) => c.setActive?.(i === activeRow));
  }

  // Execute navigation for a single key press
  function navigateMenu(key) {
    const carousel = carouselInstances[activeRow];
    console.log("Handling key:", key, "on row", activeRow);

    switch (key) {
      case "ArrowRight":
      case "ArrowLeft":
        return carousel.navigate(keyToAction(key)); // async animation

      case "ArrowDown":
        setActiveRow(activeRow + 1);
        return Promise.resolve();

      case "ArrowUp":
        setActiveRow(activeRow - 1);
        return Promise.resolve();

      case "Enter": {
        const tile = carousel.getFocusedTile();
        tile?.asset?.select?.(tile.asset);
        return Promise.resolve();
      }

      default:
        return Promise.resolve();
    }
  }

  // Key handler (ignores held keys)
  function handleKey(e) {
    if (e.repeat) return;
    enqueue(e.key);
  }

  window.addEventListener("keydown", handleKey);
  setActiveRow(0);

  return { setActiveRow };
}
