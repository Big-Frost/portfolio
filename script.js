"use strict";

/**
 * Portfolio JS:
 * - Smooth scroll (Lenis)
 * - GSAP reveals + hero animation
 * - Scroll progress bar
 * - Mobile menu toggle
 * - Active nav link highlight
 * - Project filters
 * - Theme toggle w/ localStorage
 * - Contact form (demo only)
 */

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Theme ---------- */
const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("theme");
if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);

function updateThemeIcon() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  const icon = themeToggle?.querySelector(".theme__icon");
  if (!icon) return;
  icon.textContent = current === "light" ? "☀" : "☾";
}
updateThemeIcon();

themeToggle?.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  const next = current === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
  updateThemeIcon();
});

/* ---------- Mobile menu ---------- */
const navToggle = document.querySelector(".nav__toggle");
const navMenu = document.getElementById("navMenu");

navToggle?.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

// Close menu when clicking a link (mobile)
navMenu?.addEventListener("click", (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;
  if (target.classList.contains("nav__link") && navMenu.classList.contains("is-open")) {
    navMenu.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  }
});

/* ---------- Smooth scroll (Lenis) ---------- */
let lenis = null;

if (!prefersReducedMotion && window.Lenis) {
  lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: false
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Ensure anchor clicks use Lenis
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (ev) => {
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const el = document.querySelector(href);
      if (!el) return;
      ev.preventDefault();
      lenis.scrollTo(el, { offset: -80 });
    });
  });
}

/* ---------- Year ---------- */
document.getElementById("year").textContent = String(new Date().getFullYear());

/* ---------- Scroll progress bar ---------- */
const progressBar = document.querySelector(".progress__bar");

function updateProgress() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const p = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${p}%`;
}
window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

/* ---------- Active nav link (IntersectionObserver) ---------- */
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav__link");

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute("id");
      navLinks.forEach((link) => {
        const href = link.getAttribute("href");
        link.classList.toggle("is-active", href === `#${id}`);
      });
    });
  },
  { root: null, threshold: 0.55 }
);

sections.forEach((sec) => sectionObserver.observe(sec));

/* ---------- Project filters ---------- */
const filters = document.querySelectorAll(".filter");
const projects = document.querySelectorAll(".project");

filters.forEach((btn) => {
  btn.addEventListener("click", () => {
    filters.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");

    const filter = btn.getAttribute("data-filter");
    projects.forEach((card) => {
      const type = card.getAttribute("data-type");
      const show = filter === "all" || type === filter;

      // Smooth hide/show
      card.style.display = show ? "block" : "none";
    });

    // Re-trigger ScrollTrigger positions after layout changes
    if (window.ScrollTrigger) ScrollTrigger.refresh(true);
  });
});

/* ---------- Contact form (demo) ---------- */
"use strict";

/* ===== EmailJS Setup ===== */
const EMAILJS_PUBLIC_KEY = "spQqwsGcW8W6qpJHq7Bvo";
const EMAILJS_SERVICE_ID = "service_uqzirhf";
const TEMPLATE_TO_YOU = "template_qatu04k"; // sends messages to you

// Optional: add later when you create it
const TEMPLATE_AUTOREPLY = ""; // e.g. "template_xxxxxx"

/* Init EmailJS */
if (window.emailjs) {
  emailjs.init(EMAILJS_PUBLIC_KEY);
}

/* Contact form */
const contactForm = document.getElementById("contactForm");
const formNote = document.getElementById("formNote");

function setNote(text, type) {
  if (!formNote) return;
  formNote.textContent = text;

  if (type === "ok") formNote.style.color = "limegreen";
  else if (type === "error") formNote.style.color = "crimson";
  else formNote.style.color = "";
}

contactForm?.addEventListener("submit", async function (e) {
  e.preventDefault();

  if (!window.emailjs) {
    setNote("Email system not loaded. Check your EmailJS CDN.", "error");
    return;
  }

  setNote("Sending message...", "info");

  try {
    // 1) Send message to YOU
    await emailjs.sendForm(EMAILJS_SERVICE_ID, TEMPLATE_TO_YOU, this);

    // 2) Auto-reply to the user (only if you add the second template)
    if (TEMPLATE_AUTOREPLY.trim() !== "") {
      await emailjs.sendForm(EMAILJS_SERVICE_ID, TEMPLATE_AUTOREPLY, this);
    }

    setNote("Message sent successfully. I’ll reply shortly.", "ok");
    contactForm.reset();
  } catch (err) {
    console.error("EmailJS Error:", err);
    setNote("Failed to send. Please try again.", "error");
  }
});


/* ---------- GSAP animations ---------- */
if (!prefersReducedMotion && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  // Hero entrance
  gsap.from(".hero__left > *", {
    y: 18,
    opacity: 0,
    duration: 0.85,
    ease: "power3.out",
    stagger: 0.08
  });

  gsap.from(".portrait", {
    y: 18,
    opacity: 0,
    duration: 0.9,
    ease: "power3.out",
    delay: 0.1
  });

  // Section reveal
  document.querySelectorAll(".section").forEach((section) => {
    gsap.from(section.querySelectorAll(".section__title, .section__lead, .card, .service, .project, .panel, .contact__card, .form"), {
      scrollTrigger: {
        trigger: section,
        start: "top 78%",
        end: "bottom 10%",
        toggleActions: "play none none reverse"
      },
      y: 18,
      opacity: 0,
      duration: 0.75,
      ease: "power3.out",
      stagger: 0.06
    });
  });
}
