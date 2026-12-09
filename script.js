const menuToggle = document.querySelector("#menu-toggle");
const navLinks = document.querySelector("#nav-links");
const navItems = document.querySelectorAll(".nav-link");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

// Reliable animated in-page navigation.
// Capture-phase delegation prevents the browser's native hash jump (teleport)
// before it happens. A custom requestAnimationFrame easing curve guarantees
// visible smooth movement rather than relying on CSS scroll-behavior support.
function smoothScrollTo(target, hash) {
  const header = document.querySelector(".site-header");
  const headerHeight = header ? header.getBoundingClientRect().height : 0;
  const startY = window.scrollY || window.pageYOffset;
  const targetY = Math.max(0, target.getBoundingClientRect().top + startY - headerHeight - 12);
  const distance = targetY - startY;
  const duration = Math.min(1450, Math.max(850, Math.abs(distance) * 0.72));
  const startTime = performance.now();

  if (hash) history.pushState(null, "", hash);

  function easeInOutQuint(t) {
    return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
  }
  function step(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    window.scrollTo(0, startY + distance * easeInOutQuint(progress));
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const hash = link.getAttribute("href");
  if (!hash || hash === "#") return;
  const target = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!target) return;

  event.preventDefault();
  event.stopPropagation();
  if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();

  if (navLinks && navLinks.classList.contains("open")) {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }
  smoothScrollTo(target, hash);
}, true);

document.querySelector("#year").textContent = new Date().getFullYear();

// Cinematic branded intro. It plays once per page load and fails open safely.
const loader = document.querySelector("#page-loader");
let loaderDismissed = false;
function dismissLoader() {
  if (loaderDismissed || !loader) return;
  loaderDismissed = true;
  window.setTimeout(() => {
    loader.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
  }, 2050);
}
if (document.readyState === "complete") dismissLoader();
else window.addEventListener("load", dismissLoader, { once: true });
window.setTimeout(() => {
  if (loader && !loaderDismissed) {
    loader.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
    loaderDismissed = true;
  }
}, 4500);

// PORTFOLIO 6.0 — Emerald Hybrid animated atmosphere.
// The canvas is intentionally animated continuously, including when the OS requests
// reduced motion; in that case movement is slower and less busy, never completely static.
const canvas = document.querySelector("#ambient-canvas");
const ctx = canvas ? canvas.getContext("2d", { alpha: true }) : null;
let particles = [];
let comets = [];
let width = 0;
let height = 0;
let animationFrame = 0;
let lastFrame = 0;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pointer = { x: -1000, y: -1000, active: false };

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const density = reduceMotion ? 1 / 14500 : 1 / 9000;
  const count = Math.min(reduceMotion ? 105 : 190, Math.max(reduceMotion ? 65 : 95, Math.floor(width * height * density)));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - .5) * (reduceMotion ? .12 : .28),
    vy: (Math.random() - .5) * (reduceMotion ? .12 : .28),
    radius: Math.random() * 1.65 + .65,
    alpha: Math.random() * .52 + .34,
    phase: Math.random() * Math.PI * 2,
    twinkle: Math.random() * .0018 + .00065,
    hue: Math.random() > .78 ? 155 : 143
  }));
  comets = [];
}

function spawnComet() {
  if (reduceMotion || comets.length >= 2 || Math.random() > .012) return;
  const fromLeft = Math.random() > .5;
  const x = fromLeft ? -80 : Math.random() * width;
  const y = Math.random() * height * .72;
  comets.push({ x, y, vx: fromLeft ? 4.2 + Math.random() * 2.8 : 2.6 + Math.random() * 2.5,
    vy: .7 + Math.random() * 1.2, age: 0, life: 48 + Math.random() * 30 });
}

function drawAurora(time) {
  const drift = Math.sin(time * .00013);
  const spots = [
    [width * (.18 + drift * .08), height * .26, Math.max(width, height) * .48, .10],
    [width * (.78 - drift * .07), height * .68, Math.max(width, height) * .43, .095],
    [width * (.48 + Math.sin(time * .00009) * .12), height * .48, Math.max(width, height) * .36, .055]
  ];
  spots.forEach(([x, y, radius, alpha]) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, `rgba(26, 218, 112, ${alpha * (reduceMotion ? .72 : 1)})`);
    g.addColorStop(.48, `rgba(8, 105, 61, ${alpha * .42})`);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  });
  // Faint orbital arcs add the hybrid space + digital-network character.
  ctx.save();
  ctx.translate(width * .5, height * .52);
  ctx.rotate(-.16 + Math.sin(time * .00008) * .035);
  [0.36, 0.49, 0.63].forEach((scale, i) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, width * scale, height * (scale * .48), 0, .12, Math.PI * 1.82);
    ctx.strokeStyle = `rgba(71, 255, 157, ${.045 - i * .009})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  });
  ctx.restore();
}

function drawParticles(time = 0) {
  if (!ctx || !width || !height) return;
  // Cap work on high-refresh displays while keeping motion visibly continuous.
  if (time - lastFrame < (reduceMotion ? 42 : 24)) {
    animationFrame = requestAnimationFrame(drawParticles);
    return;
  }
  lastFrame = time;
  ctx.clearRect(0, 0, width, height);
  drawAurora(time);

  // A faint diagonal scanning beam drifts through the network.
  const beamX = ((time * (reduceMotion ? .012 : .026)) % (width + 500)) - 250;
  const beam = ctx.createLinearGradient(beamX - 130, 0, beamX + 130, height);
  beam.addColorStop(0, "rgba(50,255,145,0)");
  beam.addColorStop(.5, "rgba(50,255,145,.035)");
  beam.addColorStop(1, "rgba(50,255,145,0)");
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, width, height);

  const linkDistance = width < 700 ? 112 : 158;
  particles.forEach((p, i) => {
    const shimmer = .58 + (Math.sin(time * p.twinkle + p.phase) + 1) * .21;
    // Connect only a few nearby stars to create a living constellation, not a mesh blanket.
    let links = 0;
    for (let j = i + 1; j < particles.length && links < 4; j++) {
      const q = particles[j];
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < linkDistance * linkDistance) {
        const distance = Math.sqrt(d2);
        const strength = (1 - distance / linkDistance) * .24 * shimmer;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(76, 246, 151, ${strength})`;
        ctx.lineWidth = .7;
        ctx.stroke();
        links++;
      }
    }
    const dxp = pointer.x - p.x;
    const dyp = pointer.y - p.y;
    const pointerDistance = Math.hypot(dxp, dyp);
    if (pointer.active && pointerDistance < 145) {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(pointer.x, pointer.y);
      ctx.strokeStyle = `rgba(143,255,190,${(1 - pointerDistance / 145) * .22})`;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * (1 + shimmer * .3), 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${p.hue}, 100%, 78%, ${p.alpha * shimmer})`;
    ctx.shadowBlur = 8 + shimmer * 8;
    ctx.shadowColor = "rgba(65,255,145,.95)";
    ctx.fill();
    ctx.shadowBlur = 0;

    const speedFactor = reduceMotion ? .42 : 1;
    p.x += p.vx * speedFactor + Math.sin(time * .00018 + p.phase) * .10;
    p.y += p.vy * speedFactor - .10 * speedFactor;
    if (p.x < -12) p.x = width + 12;
    if (p.x > width + 12) p.x = -12;
    if (p.y < -12) p.y = height + 12;
    if (p.y > height + 12) p.y = -12;
  });

  spawnComet();
  comets = comets.filter(c => c.age < c.life);
  comets.forEach(c => {
    const fade = Math.sin((c.age / c.life) * Math.PI);
    const tailX = c.x - c.vx * 15;
    const tailY = c.y - c.vy * 15;
    const trail = ctx.createLinearGradient(tailX, tailY, c.x, c.y);
    trail.addColorStop(0, "rgba(75,255,150,0)");
    trail.addColorStop(1, `rgba(190,255,215,${fade * .9})`);
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(c.x, c.y);
    ctx.strokeStyle = trail;
    ctx.lineWidth = 1.8;
    ctx.shadowBlur = 16;
    ctx.shadowColor = "rgba(70,255,145,.95)";
    ctx.stroke();
    ctx.shadowBlur = 0;
    c.x += c.vx;
    c.y += c.vy;
    c.age++;
  });
  animationFrame = requestAnimationFrame(drawParticles);
}

if (canvas && ctx) {
  resizeCanvas();
  animationFrame = requestAnimationFrame(drawParticles);
  window.addEventListener("resize", () => {
    cancelAnimationFrame(animationFrame);
    resizeCanvas();
    lastFrame = 0;
    animationFrame = requestAnimationFrame(drawParticles);
  }, { passive: true });
  window.addEventListener("pointermove", event => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  }, { passive: true });
  window.addEventListener("pointerleave", () => { pointer.active = false; });
}

// A faint pointer-following green light on desktop.
const cursorGlow = document.querySelector("#cursor-glow");
if (cursorGlow) {
  window.addEventListener("pointermove", (event) => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    }
  }, { passive: true });
}

// Very subtle portrait parallax on desktop; disabled for touch and reduced-motion users.
const portrait = document.querySelector(".portrait-frame");
if (portrait && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const heroVisual = document.querySelector(".hero-visual");
  heroVisual.addEventListener("pointermove", (event) => {
    const rect = heroVisual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    portrait.style.setProperty("--parallax-x", `${x * 5}px`);
    portrait.style.setProperty("--parallax-y", `${y * 4}px`);
  });
  heroVisual.addEventListener("pointerleave", () => {
    portrait.style.setProperty("--parallax-x", "0px");
    portrait.style.setProperty("--parallax-y", "0px");
  });
}

// Reveal content as it enters the viewport.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

// Highlight the navigation item for the section currently in view.
const sections = document.querySelectorAll("main section[id]");
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navItems.forEach((item) => {
        item.classList.toggle("active", item.getAttribute("href") === `#${entry.target.id}`);
      });
    }
  });
}, { rootMargin: "-35% 0px -55% 0px" });
sections.forEach((section) => sectionObserver.observe(section));


// Pointer-reactive highlights and a small ripple on buttons/links.
const interactiveSurfaces = document.querySelectorAll(".button, .nav-contact");
interactiveSurfaces.forEach((surface) => {
  surface.addEventListener("pointermove", (event) => {
    const rect = surface.getBoundingClientRect();
    surface.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    surface.style.setProperty("--my", `${event.clientY - rect.top}px`);
  });
  surface.addEventListener("click", (event) => {
    if (reduceMotion) return;
    const rect = surface.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    surface.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  });
});

// Gentle tilt on skill cards, only for mouse/trackpad users.
if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".skill-group").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      card.style.transform = `perspective(800px) rotateX(${y * -3}deg) rotateY(${x * 3}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}
