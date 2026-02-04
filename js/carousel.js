export class Carousel {
  constructor({
    carouselContainer,
    visibleCount = 5,
    gap = 20,
    tileHeight = 200,
    animationSpeed = 200,
    assets = [],
    perfTracker = null,
  }) {
    console.log("Initializing carousel with", assets.length, "assets");

    this.perfTracker = perfTracker;

    this.carouselContainer = carouselContainer;
    this.carousel = carouselContainer.querySelector(".carousel");
    this.visibleCount = visibleCount;
    this.gap = gap;
    this.tileHeight = tileHeight;
    this.animationSpeed = animationSpeed;
    this.assets = assets;

    // Layout setup
    this.carousel.style.display = "flex";
    this.carousel.style.willChange = "transform";
    this.carousel.style.margin = `${gap / 2}px`;

    // Tile sizing
    const containerWidth = this.carouselContainer.clientWidth - gap * 2;
    this.tileWidth =
      (containerWidth - gap * (visibleCount - 1)) / visibleCount;
    this.tileTransitionStep = this.tileWidth + gap;

    this.listOfVisibleTiles = [];
    this.firstVisibleTileIdx = 0;
    this.isActive = false;

    this.initCarousel();
  }

  // Create initial visible tiles
  initCarousel() {
    for (let i = 0; i < this.visibleCount; i++) {
      if (i < this.assets.length) {
        const tile = this.createTile(this.assets[i]);
        this.carousel.appendChild(tile);
        this.listOfVisibleTiles.push(tile);
      }
    }

    this.firstVisibleTileIdx = 0;
    this.updateTiles();
    this.carousel.style.transform = "translateX(0px)";
  }

  // Create a single tile element
  createTile(asset) {
    const tile = document.createElement("div");
    tile.className = "tile";
    tile.asset = asset;

    tile.style.flex = "0 0 auto";
    tile.style.height = `${this.tileHeight}px`;
    tile.style.width = `${this.tileWidth}px`;
    tile.style.marginRight = `${this.gap / 2}px`;
    tile.style.marginLeft = `${this.gap / 2}px`;
    tile.style.fontSize = `${this.tileWidth / 15}px`;
    tile.style.transition =
      `transform ${this.animationSpeed}ms ease, background ${this.animationSpeed}ms ease`;

    if (asset.image) {
      tile.style.backgroundImage = `url('${asset.image}')`;
      tile.style.backgroundSize = "cover";
      tile.style.backgroundPosition = "center";
    }

    tile.innerHTML = `<div class="tile-title">${asset.title || ""}</div>`;

    // In Carousel constructor, add once
    this.carousel.addEventListener("click", e => {
      const tile = e.target.closest(".tile");
      if (!tile) return;
      tile.asset?.select?.(tile.asset);
    });

    console.log("Created tile for asset:", asset.title);
    return tile;
  }

  // Leftmost tile is always focused
  getFocusedTile() {
    return this.listOfVisibleTiles[0];
  }

  // Set focus state from focus manager
  setActive(active) {
    this.isActive = active;
    this.updateTiles();
  }

  // Update tile content and focus state
  updateTiles() {
    console.log(
      "Updating tiles:",
      this.firstVisibleTileIdx,
      "active:",
      this.isActive
    );

    this.listOfVisibleTiles.forEach((tile, i) => {
      const index = this.firstVisibleTileIdx + i;

      if (index < this.assets.length) {
        tile.innerHTML =
          `<div class="tile-title">${this.assets[index].title || ""}</div>`;
        tile.style.display = "block";
      } else {
        tile.style.display = "none";
      }

      tile.classList.toggle("focused", this.isActive && i === 0);
    });
  }

  // Animate transform with transitionend fallback
  animateTransform(element, from, to, duration = 300, easing = "ease") {
    return new Promise(resolve => {
      element.style.transition = "none";
      element.style.transform = from;
      element.getBoundingClientRect();

      requestAnimationFrame(() => {
        element.style.transition = `transform ${duration}ms ${easing}`;
        element.style.transform = to;

        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          element.style.transition = "none";
          resolve();
        };

        element.addEventListener("transitionend", e => {
          if (e.target === element) finish();
        }, { once: true });

        setTimeout(finish, duration + 50);
      });
    });
  }

  // Navigate carousel left or right
  async navigate(direction) {
    this.perfTracker?.start("carousel:navigate");

    // Clamp navigation
    if (direction === "right" &&
        this.firstVisibleTileIdx >= this.assets.length - 1) return;
    if (direction === "left" && this.firstVisibleTileIdx <= 0) return;

    console.log("Navigate", direction, "from", this.firstVisibleTileIdx);

    // Preload next tile
    if (direction === "right") {
      const next = this.firstVisibleTileIdx + this.visibleCount;
      if (next < this.assets.length) {
        const tile = this.createTile(this.assets[next]);
        this.carousel.appendChild(tile);
        this.listOfVisibleTiles.push(tile);
      }
    } else {
      const prev = this.firstVisibleTileIdx - 1;
      if (prev >= 0) {
        const tile = this.createTile(this.assets[prev]);
        this.carousel.insertBefore(tile, this.carousel.firstChild);
        this.listOfVisibleTiles.unshift(tile);
      }
    }

    const from =
      direction === "right"
        ? "translateX(0px)"
        : `translateX(-${this.tileTransitionStep}px)`;
    const to =
      direction === "right"
        ? `translateX(-${this.tileTransitionStep}px)`
        : "translateX(0px)";

    this.perfTracker?.start("carousel:animation");
    await this.animateTransform(this.carousel, from, to, this.animationSpeed);
    this.perfTracker?.log("carousel:animation");

    // Cleanup tiles
    if (direction === "right") {
      this.carousel.removeChild(this.listOfVisibleTiles.shift());
      this.firstVisibleTileIdx++;
    } else {
      if (this.listOfVisibleTiles.length > this.visibleCount) {
        this.carousel.removeChild(this.listOfVisibleTiles.pop());
      }
      this.firstVisibleTileIdx--;
    }

    this.carousel.style.transform = "translateX(0px)";
    this.updateTiles();

    this.perfTracker?.log("carousel:navigate");
  }
}
