const nav = document.getElementById('nav');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.querySelector('.nav-links');
const backTop = document.getElementById('backTop');
const scrollProgress = document.getElementById('scrollProgress');

const SLIDE_DURATION = 3000; // 3 seconds

function toggleNav() {
  const isOpen = navLinks.classList.toggle('open');
  if (isOpen) {
    navLinks.style.display = 'flex';
    navLinks.style.position = 'fixed';
    navLinks.style.inset = 'calc(var(--nav-h) + 0.5rem) 1rem auto 1rem';
    navLinks.style.flexDirection = 'column';
    navLinks.style.padding = '1rem';
    navLinks.style.background = 'rgba(6,6,6,0.96)';
    navLinks.style.border = '1px solid rgba(255,255,255,0.12)';
    navLinks.style.borderRadius = '16px';
  } else {
    navLinks.removeAttribute('style');
  }
}

menuToggle?.addEventListener('click', toggleNav);

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 30);

  const percent =
    window.scrollY /
    (document.documentElement.scrollHeight - window.innerHeight);

  scrollProgress.style.transform = `scaleX(${Math.max(
    0,
    Math.min(1, percent)
  )})`;

  backTop.classList.toggle('visible', window.scrollY > 500);
});

const revealItems = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('in');
    });
  },
  { threshold: 0.12 }
);

revealItems.forEach((item) => revealObserver.observe(item));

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
    dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
    dot.classList.toggle("active", index === currentSlide);
    dot.addEventListener("click", () => showSlide(index));
    heroDots.appendChild(dot);
  });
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

  heroProgress.style.transition = "none";
  heroProgress.style.width = "0%";

  void heroProgress.offsetWidth;

  heroProgress.style.transition = `width ${SLIDE_DURATION}ms linear`;
  heroProgress.style.width = "100%";
}

function showSlide(index) {
  currentSlide = (index + heroSlides.length) % heroSlides.length;
  updateHero();
  resetTimer();
}

function resetTimer() {
  clearInterval(slideTimer);

  heroProgress.style.transition = "none";
  heroProgress.style.width = "0%";

  void heroProgress.offsetWidth;

  heroProgress.style.transition = `width ${SLIDE_DURATION}ms linear`;
  heroProgress.style.width = "100%";

  slideTimer = setInterval(() => {
    showSlide(currentSlide + 1);
  }, SLIDE_DURATION);
}

heroPrev?.addEventListener("click", () => showSlide(currentSlide - 1));
heroNext?.addEventListener("click", () => showSlide(currentSlide + 1));

const heroSection = document.querySelector(".hero");

heroSection?.addEventListener("mouseenter", () =>
  clearInterval(slideTimer)
);

heroSection?.addEventListener("mouseleave", resetTimer);

renderDots();
updateHero();
resetTimer();

const counters = document.querySelectorAll(".count");

const counterObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const counter = entry.target;
      const target = Number(counter.dataset.target);

      let current = 0;

      const step = Math.max(1, Math.ceil(target / 60));

      const timer = setInterval(() => {
        current += step;

        if (current >= target) {
          current = target;
          clearInterval(timer);
        }

        counter.textContent = current.toString();
      }, 20);

      observer.unobserve(counter);
    });
  },
  { threshold: 0.6 }
);

counters.forEach((counter) => counterObserver.observe(counter));

const rail = document.getElementById("projectRail");
const railPrev = document.getElementById("railPrev");
const railNext = document.getElementById("railNext");

railPrev?.addEventListener("click", () =>
  rail?.scrollBy({
    left: -320,
    behavior: "smooth",
  })
);

railNext?.addEventListener("click", () =>
  rail?.scrollBy({
    left: 320,
    behavior: "smooth",
  })
);

const contactForm = document.getElementById("contactForm");

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const button = contactForm.querySelector("button");

  button.textContent = "Inquiry Sent";
  button.disabled = true;
});

backTop?.addEventListener("click", () =>
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  })
);
const gallery = document.getElementById("gallery");
const galleryImage = document.getElementById("galleryImage");
const closeGallery = document.querySelector(".close-gallery");
const prevBtn = document.querySelector(".gallery-btn.prev");
const nextBtn = document.querySelector(".gallery-btn.next");

let galleryImages = [];
let currentIndex = 0;

function openGallery(images,index){
    galleryImages = images;
    currentIndex = index;
    galleryImage.src = galleryImages[currentIndex];
    gallery.classList.add("show");
}

function showImage(index){

    if(index<0)
        index = galleryImages.length-1;

    if(index>=galleryImages.length)
        index = 0;

    currentIndex = index;
    galleryImage.src = galleryImages[currentIndex];
}

nextBtn.onclick=()=>showImage(currentIndex+1);
prevBtn.onclick=()=>showImage(currentIndex-1);

closeGallery.onclick=()=>{
    gallery.classList.remove("show");
};

gallery.onclick=(e)=>{
    if(e.target===gallery)
        gallery.classList.remove("show");
};

document.addEventListener("keydown",(e)=>{

    if(!gallery.classList.contains("show"))
        return;

    if(e.key==="ArrowRight")
        showImage(currentIndex+1);

    if(e.key==="ArrowLeft")
        showImage(currentIndex-1);

    if(e.key==="Escape")
        gallery.classList.remove("show");
});

const cards = document.querySelectorAll(".project-card");

cards.forEach(card=>{

    let timer;

    card.addEventListener("click",function(){

        timer=setTimeout(()=>{

            const img=this.querySelector("img").src;

            openGallery([img],0);

        },250);

    });

    card.addEventListener("dblclick",function(){

        clearTimeout(timer);

        const category=this.dataset.category;

        const categoryCards=document.querySelectorAll(
            `.project-card[data-category="${category}"]`
        );

        const images=[];

        categoryCards.forEach(c=>{
            images.push(c.querySelector("img").src);
        });

        openGallery(images,0);

    });

});