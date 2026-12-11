// =====================================
// EARTH PORTFOLIO
// =====================================

const filters = document.querySelectorAll(".filter");
const groups = document.querySelectorAll(".gallery-group");
const videoGroup = document.querySelector(".video-group");

const dialog = document.querySelector(".project-dialog");
const dialogContent = document.querySelector(".dialog-content");
const closeDialog = document.querySelector(".dialog-close");

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// =====================================
// CATEGORY FILTER
// =====================================

function filterGallery(category) {
  filters.forEach((filter) => {
    const active = filter.dataset.filter === category;

    filter.classList.toggle("active", active);
    filter.setAttribute("aria-pressed", String(active));
  });

  groups.forEach((group) => {
    const show =
      category === "all" ||
      group.dataset.category === category;

    group.hidden = !show;
  });

  if (videoGroup) {
    videoGroup.classList.toggle("is-grid", category === "video");
    syncVideoItemsVisibility();
  }

  if (category === "all") {
    renderCarouselDots();
    resetCarousel();
  }
}

filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    filterGallery(filter.dataset.filter);
  });
});

// =====================================
// VIDEO CAROUSEL
// =====================================

const videoCarousel = document.querySelector(".video-carousel");
const track = document.querySelector(".video-track");
const prevButton = document.querySelector(".carousel-prev");
const nextButton = document.querySelector(".carousel-next");
const progressBar = document.querySelector(".carousel-progress-bar");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

let carouselTimer = null;
let dotsContainer = document.querySelector(".carousel-dots");

if (videoCarousel && !dotsContainer) {
  dotsContainer = document.createElement("div");
  dotsContainer.className = "carousel-dots";
  dotsContainer.setAttribute("aria-label", "Video slide indicators");
  videoCarousel.insertAdjacentElement("afterend", dotsContainer);
}

function isCarouselVideo(item) {
  return (
    item.dataset.carousel === "true" &&
    !item.classList.contains("project-tall") &&
    !item.classList.contains("project-square")
  );
}

function syncVideoItemsVisibility() {
  if (!track || !videoGroup) return;

  const isGrid = videoGroup.classList.contains("is-grid");
  const allItems = Array.from(track.querySelectorAll(".project"));

  allItems.forEach((item) => {
    item.hidden = isGrid ? false : !isCarouselVideo(item);
  });
}

function getCarouselItems() {
  if (!track) return [];

  return Array.from(track.querySelectorAll(".project")).filter(
    (item) => !item.hidden && isCarouselVideo(item)
  );
}

function renderCarouselDots() {
  if (!dotsContainer) return;

  const items = getCarouselItems();
  dotsContainer.innerHTML = "";

  if (items.length <= 1) {
    dotsContainer.hidden = true;
    return;
  }

  dotsContainer.hidden = false;

  items.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `Go to video ${index + 1}`);
    dot.addEventListener("click", () => {
      goToSlide(index);
      restartAutoPlay();
    });
    dotsContainer.appendChild(dot);
  });
}

function getCarouselIndex() {
  if (!track) return 0;

  const items = getCarouselItems();
  const viewportCenter = track.scrollLeft + track.clientWidth / 2;

  let closestIndex = 0;
  let closestDistance = Infinity;

  items.forEach((item, index) => {
    const itemCenter = item.offsetLeft + item.offsetWidth / 2;
    const distance = Math.abs(itemCenter - viewportCenter);

    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  return closestIndex;
}

function updateProgress() {
  const items = getCarouselItems();
  const index = getCarouselIndex();

  if (progressBar) {
    const percentage = 100 / Math.max(items.length, 1);
    progressBar.style.width = percentage + "%";
    progressBar.style.transform = `translateX(${index * 100}%)`;
  }

  if (dotsContainer) {
    const dots = dotsContainer.querySelectorAll(".carousel-dot");
    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === index;
      dot.classList.toggle("active", isActive);
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
  }
}

function goToSlide(index) {
  if (!track) return;

  const items = getCarouselItems();
  if (!items.length) return;

  const safeIndex = (index + items.length) % items.length;
  const targetItem = items[safeIndex];
  const targetScrollLeft =
    targetItem.offsetLeft - (track.clientWidth - targetItem.offsetWidth) / 2;

  track.scrollTo({
    left: Math.max(0, targetScrollLeft),
    behavior: reducedMotion ? "auto" : "smooth"
  });

  updateProgress();
}

function nextSlide() {
  goToSlide(getCarouselIndex() + 1);
}

function previousSlide() {
  goToSlide(getCarouselIndex() - 1);
}

function resetCarousel() {
  goToSlide(0);
}

if (track) {
  syncVideoItemsVisibility();
  renderCarouselDots();

  if (nextButton) {
    nextButton.addEventListener("click", () => {
      nextSlide();
      restartAutoPlay();
    });
  }

  if (prevButton) {
    prevButton.addEventListener("click", () => {
      previousSlide();
      restartAutoPlay();
    });
  }

  track.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", () => {
    goToSlide(getCarouselIndex());
  });

  const observer = new MutationObserver(() => {
    syncVideoItemsVisibility();
    renderCarouselDots();
    updateProgress();
  });
  observer.observe(track, { childList: true });

  updateProgress();
}

// =====================================
// AUTO PLAY
// =====================================

function startAutoPlay() {
  if (reducedMotion || carouselTimer || !track) return;
  if (getCarouselItems().length <= 1) return;

  carouselTimer = setInterval(() => {
    if (
      document.hidden ||
      dialog?.open ||
      !videoGroup ||
      videoGroup.hidden ||
      videoGroup.classList.contains("is-grid") ||
      videoCarousel?.matches(":hover") ||
      dotsContainer?.matches(":hover") ||
      videoGroup.contains(document.activeElement)
    ) {
      return;
    }

    nextSlide();
  }, 4000);
}

function stopAutoPlay() {
  if (carouselTimer) {
    clearInterval(carouselTimer);
    carouselTimer = null;
  }
}

function restartAutoPlay() {
  stopAutoPlay();
  startAutoPlay();
}

if (videoGroup) {
  startAutoPlay();

  if (videoCarousel) {
    videoCarousel.addEventListener("mouseenter", stopAutoPlay);
    videoCarousel.addEventListener("mouseleave", startAutoPlay);
  }

  videoGroup.addEventListener("focusin", stopAutoPlay);
  videoGroup.addEventListener("focusout", startAutoPlay);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopAutoPlay();
  } else {
    startAutoPlay();
  }
});

// =====================================
// PROJECT POPUP
// =====================================

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function safeURL(value) {
  if (!value || value.startsWith("ใส่ลิงก์")) return "";

  try {
    const url = new URL(value, window.location.href);

    if (
      url.protocol === "https:" ||
      url.protocol === "http:" ||
      url.protocol === "file:"
    ) {
      return url.href;
    }
  } catch (error) {
    console.error("Invalid URL:", value);
  }

  return "";
}

document.querySelectorAll(".project").forEach((project) => {
  project.addEventListener("click", () => {
    const title = project.dataset.title || "Untitled";
    const category = project.dataset.category || "PROJECT";
    const description = project.dataset.description || "";

    const image = safeURL(
      project.dataset.image ||
      project.querySelector("img")?.src
    );

    const video = safeURL(project.dataset.video);
    const link = safeURL(project.dataset.link);

    let media = "";

    if (video) {
      media = `
        <iframe
          src="${video}"
          title="${escapeHTML(title)}"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen>
        </iframe>
      `;
    } else if (image) {
      let imgClass = "";
      if (project.classList.contains("project-wide")) {
        imgClass = 'class="dialog-wide"';
      } else if (project.classList.contains("project-43")) {
        imgClass = 'class="dialog-43"';
      } else if (project.classList.contains("project-square")) {
        imgClass = 'class="dialog-square"';
      }

      media = `
        <img
          ${imgClass}
          src="${image}"
          alt="${escapeHTML(title)}">
      `;
    }

    let action = "";

    if (link) {
      action = `
        <a
          class="text-link"
          href="${link}"
          target="_blank"
          rel="noopener noreferrer">
          WATCH FULL VIDEO <span>↗</span>
        </a>
      `;
    }

    dialogContent.innerHTML = `
      ${media}

      <p class="eyebrow">
        ${escapeHTML(category)}
      </p>

      <h3>${escapeHTML(title)}</h3>

      <p>${escapeHTML(description)}</p>

      ${action}
    `;

    if (!dialog.open) {
      dialog.showModal();
    }
  });
});

// =====================================
// CLOSE POPUP
// =====================================

function closeProjectDialog() {
  if (dialog && dialog.open) {
    dialog.close();
  }

  if (dialogContent) {
    dialogContent.innerHTML = "";
  }
}

if (closeDialog) {
  closeDialog.addEventListener("click", closeProjectDialog);
}

if (dialog) {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      closeProjectDialog();
    }
  });

  dialog.addEventListener("close", () => {
    dialogContent.innerHTML = "";
  });
}

// =====================================
// MOBILE NAVIGATION
// =====================================

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );

    menuToggle.textContent = isOpen ? "×" : "☰";
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");

      menuToggle.setAttribute(
        "aria-expanded",
        "false"
      );

      menuToggle.textContent = "☰";
    });
  });
}