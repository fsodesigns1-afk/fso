/* ---------- Nav + scroll progress ---------- */
const nav = document.getElementById('nav');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.querySelector('.nav-links');
const backTop = document.getElementById('backTop');
const scrollProgress = document.getElementById('scrollProgress');

const SLIDE_DURATION = 3000; // 3 seconds
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function toggleNav(force) {
  const isOpen = typeof force === 'boolean' ? force : !navLinks.classList.contains('open');
  navLinks.classList.toggle('open', isOpen);
  menuToggle?.setAttribute('aria-expanded', String(isOpen));
}

menuToggle?.setAttribute('aria-expanded', 'false');
menuToggle?.addEventListener('click', () => toggleNav());

// Close the mobile menu once a link is picked, and on Escape.
navLinks?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => toggleNav(false));
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggleNav(false);
});

let scrollTicking = false;

function handleScroll() {
  nav.classList.toggle('scrolled', window.scrollY > 30);

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollable > 0 ? window.scrollY / scrollable : 0;

  scrollProgress.style.transform = `scaleX(${Math.max(0, Math.min(1, percent))})`;

  backTop.classList.toggle('visible', window.scrollY > 500);
  scrollTicking = false;
}

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    requestAnimationFrame(handleScroll);
    scrollTicking = true;
  }
}, { passive: true });

/* ---------- Scroll reveals ---------- */
const revealItems = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealItems.forEach((item) => revealObserver.observe(item));

/* ---------- Hero slider ---------- */
const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
const heroTitle = document.getElementById('heroTitle');
const heroCopy = document.getElementById('heroCopy');
const heroDots = document.getElementById('heroDots');
const heroProgress = document.getElementById('heroProgress');
const heroPrev = document.getElementById('heroPrev');
const heroNext = document.getElementById('heroNext');

let currentSlide = 0;
let slideTimer;

function renderDots() {
  heroDots.innerHTML = "";

  heroSlides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
    dot.classList.toggle("active", index === currentSlide);
    dot.addEventListener("click", () => showSlide(index));
    heroDots.appendChild(dot);
  });
}

function playProgress() {
  if (prefersReducedMotion) return;
  heroProgress.style.transition = "none";
  heroProgress.style.width = "0%";
  void heroProgress.offsetWidth;
  heroProgress.style.transition = `width ${SLIDE_DURATION}ms linear`;
  heroProgress.style.width = "100%";
}

function updateHero() {
  heroSlides.forEach((slide, index) =>
    slide.classList.toggle("active", index === currentSlide)
  );

  const activeSlide = heroSlides[currentSlide];

  heroTitle.textContent = activeSlide.dataset.title;
  heroCopy.textContent = activeSlide.dataset.copy;

  Array.from(heroDots.children).forEach((dot, index) =>
    dot.classList.toggle("active", index === currentSlide)
  );

  playProgress();
}

function showSlide(index) {
  currentSlide = (index + heroSlides.length) % heroSlides.length;
  updateHero();
  resetTimer();
}

function resetTimer() {
  clearInterval(slideTimer);
  if (prefersReducedMotion) return;

  slideTimer = setInterval(() => {
    showSlide(currentSlide + 1);
  }, SLIDE_DURATION);
}

heroPrev?.addEventListener("click", () => showSlide(currentSlide - 1));
heroNext?.addEventListener("click", () => showSlide(currentSlide + 1));

const heroSection = document.querySelector(".hero");
heroSection?.addEventListener("mouseenter", () => clearInterval(slideTimer));
heroSection?.addEventListener("mouseleave", resetTimer);

if (heroSlides.length) {
  renderDots();
  updateHero();
  resetTimer();
}

/* ---------- Animated stat counters (eased, not linear) ---------- */
const counters = document.querySelectorAll(".count");

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function animateCounter(counter) {
  const target = Number(counter.dataset.target);

  if (prefersReducedMotion) {
    counter.textContent = target.toString();
    return;
  }

  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min(1, (now - start) / duration);
    const value = Math.round(target * easeOutCubic(progress));
    counter.textContent = value.toString();
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

const counterObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.6 }
);

counters.forEach((counter) => counterObserver.observe(counter));

/* ---------- Project rail: scrolling, edge-aware buttons ---------- */
const rail = document.getElementById("projectRail");
const railPrev = document.getElementById("railPrev");
const railNext = document.getElementById("railNext");

function updateRailButtons() {
  if (!rail || !railPrev || !railNext) return;
  const maxScroll = rail.scrollWidth - rail.clientWidth - 1;
  railPrev.disabled = rail.scrollLeft <= 0;
  railNext.disabled = rail.scrollLeft >= maxScroll;
}

railPrev?.addEventListener("click", () =>
  rail?.scrollBy({ left: -320, behavior: prefersReducedMotion ? "auto" : "smooth" })
);

railNext?.addEventListener("click", () =>
  rail?.scrollBy({ left: 320, behavior: prefersReducedMotion ? "auto" : "smooth" })
);

rail?.addEventListener("scroll", () => {
  requestAnimationFrame(updateRailButtons);
}, { passive: true });

window.addEventListener("resize", () => updateRailButtons());
updateRailButtons();

/* ---------- Project category filters ---------- */
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.dataset.filter;

    projectCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("filtered-out", !matches);
    });

    if (rail) rail.scrollLeft = 0;
    requestAnimationFrame(updateRailButtons);
  });
});

/* ---------- Contact form (front-end only demo state) ---------- */
const contactForm = document.getElementById("contactForm");

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const button = contactForm.querySelector("button");
  const originalLabel = button.textContent;

  button.textContent = "Inquiry Sent";
  button.disabled = true;

  setTimeout(() => {
    contactForm.reset();
    button.textContent = originalLabel;
    button.disabled = false;
  }, 3200);
});

backTop?.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" })
);

/* ---------- Lightbox gallery ---------- */
const gallery = document.getElementById("gallery");
const galleryImage = document.getElementById("galleryImage");
const galleryTitle = document.getElementById("galleryTitle");
const galleryCounter = document.getElementById("galleryCounter");
const closeGallery = document.querySelector(".close-gallery");
const prevBtn = document.querySelector(".gallery-btn.prev");
const nextBtn = document.querySelector(".gallery-btn.next");

let galleryItems = []; // [{ src, title }]
let currentIndex = 0;
let lastFocusedElement = null;

function openGallery(items, index, triggerEl) {
  if (!items.length) return;
  galleryItems = items;
  currentIndex = index;
  lastFocusedElement = triggerEl || document.activeElement;
  renderGalleryItem();
  gallery.classList.add("show");
  closeGallery.focus();
}

function renderGalleryItem() {
  const item = galleryItems[currentIndex];
  galleryImage.src = item.src;
  galleryImage.alt = item.title || "Project image";
  galleryTitle.textContent = item.title || "";
  galleryCounter.textContent = galleryItems.length > 1
    ? `${currentIndex + 1} / ${galleryItems.length}`
    : "";
}

function showImage(index) {
  if (index < 0) index = galleryItems.length - 1;
  if (index >= galleryItems.length) index = 0;
  currentIndex = index;
  renderGalleryItem();
}

function closeLightbox() {
  gallery.classList.remove("show");
  lastFocusedElement?.focus();
}

nextBtn.onclick = () => showImage(currentIndex + 1);
prevBtn.onclick = () => showImage(currentIndex - 1);
closeGallery.onclick = closeLightbox;

gallery.onclick = (e) => {
  if (e.target === gallery) closeLightbox();
};

document.addEventListener("keydown", (e) => {
  if (!gallery.classList.contains("show")) return;

  if (e.key === "ArrowRight") showImage(currentIndex + 1);
  if (e.key === "ArrowLeft") showImage(currentIndex - 1);
  if (e.key === "Escape") closeLightbox();
});

/* Card interactions: click the photo for a single view, or "view all" for the category */
projectCards.forEach((card) => {
  const mediaBtn = card.querySelector(".card-media");
  const viewCategoryBtn = card.querySelector(".view-category");
  const title = card.querySelector(".project-info h3")?.textContent || "";
  const img = card.querySelector("img");

  mediaBtn?.addEventListener("click", () => {
    openGallery([{ src: img.src, title }], 0, mediaBtn);
  });

  viewCategoryBtn?.addEventListener("click", () => {
    const category = card.dataset.category;
    const categoryCards = Array.from(
      document.querySelectorAll(`.project-card[data-category="${category}"]`)
    ).filter((c) => !c.classList.contains("filtered-out"));

    const items = categoryCards.map((c) => ({
      src: c.querySelector("img").src,
      title: c.querySelector(".project-info h3")?.textContent || "",
    }));

    const startIndex = categoryCards.indexOf(card);
    openGallery(items, Math.max(0, startIndex), viewCategoryBtn);
  });
});
