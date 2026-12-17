(() => {
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const header = $("header"),
    menu = $(".menu"),
    nav = $("#nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  }
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menu.focus();
    }
  });
  function dismiss(e) {
    if (!nav.contains(e.target) && !menu.contains(e.target)) setMenu(false);
  }
  document.addEventListener("click", dismiss);
  document.addEventListener("focusin", dismiss);
  nav.addEventListener("click", () => setMenu(false));
  matchMedia("(max-width:1000px)").addEventListener("change", () => setMenu(false));

  const slides = all(".slides img");
  let slide = 0;
  all(".controls button").forEach((button, i) => {
    button.addEventListener("click", () => {
      slide = (slide + (i ? 1 : -1) + slides.length) % slides.length;
      slides.forEach((img, n) => {
        img.classList.toggle("active", n === slide);
        img.setAttribute("aria-hidden", String(n !== slide));
      });
      $(".counter strong").textContent = "0" + (slide + 1);
      $(".counter").style.setProperty("--ratio", (slide + 1) / slides.length);
      $(".caption span").textContent = [
        "Soudure en atelier",
        "Escalier sur mesure",
        "Portail en fer forgé",
      ][slide];
    });
  });

  if (slides.length) {
    const hero = $(".hero");
    const arrows = all(".controls button");
    hero.addEventListener("keydown", (event) => {
      if (!event.target.closest(".controls") || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        arrows[Number(event.key === "ArrowRight")].click();
      }
    });
    let touch;
    hero.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" && event.isPrimary && !event.target.closest("a,button"))
        touch = event;
    });
    hero.addEventListener("pointercancel", () => { touch = null; });
    hero.addEventListener("pointerup", (event) => {
      if (event.pointerId !== touch?.pointerId) return;
      const dx = event.clientX - touch.clientX;
      const dy = event.clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) > Math.max(48, 1.5 * Math.abs(dy))) arrows[Number(dx < 0)].click();
    });
  }

  const form = $("form");
  if (form) {
    const result = $(".result");
    function check(field) {
      const blank = field.value && !field.value.trim();
      field.setCustomValidity(blank ? "Saisissez du texte, sans vous limiter aux espaces." : "");
    }
    form.addEventListener("input", (event) => {
      check(event.target);
      result.textContent = "";
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      all("input,textarea").forEach(check);
      if (form.reportValidity())
        result.textContent = "Champs valides. Démonstration terminée, aucune demande n’a été envoyée.";
    });
    form.querySelector("button").disabled = false;
  }

  const trades = all(".trade"),
    stage = $(".stage"),
    bar = $(".progress");
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const mix = (a, b, t) => a + (b - a) * t;
  // Chaque profil garde les mêmes sommets pendant le pliage.
  function profile(index) {
    const points = [
      [0, 290],
      [70, 290],
    ];
    for (let j = 0; j < 10; j++) {
      const x = 70 + 46 * j;
      const arch = (u) => 117 - 56 * Math.sin((Math.PI * u) / 10);
      const y = [290, 106, 267 - 23 * j, arch(j)][index + 1];
      points.push([x, y], [x + 46, index === 2 ? arch(j + 1) : y]);
    }
    points.push([530, 290], [600, 290]);
    return points;
  }
  const profiles = [-1, 0, 1, 2].map(profile);
  let lastFigure = -2;
  function details(i) {
    let d = "";
    if (i === 0) {
      d = "M70 129H530M70 266H530M70 111H530M295 106V290H305V106";
      for (let j = 1; j < 20; j++) d += "M" + (70 + 23 * j) + " 129V266";
    } else if (i === 1) {
      d = "M70 290L530 60V74L98 290ZM70 267V202L420 27H530M70 213L420 38H530";
      for (let j = 1; j <= 10; j++) {
        const x = 70 + 46 * j;
        d += "M" + x + " " + Math.max(27, 202 - j * 23) + "V" + (267 - 23 * (j - 1));
      }
    } else if (i === 2) {
      d =
        "M70 267H530M70 278H530M70 200H530M70 209H530M295 62V290M305 62V290M70 146Q300 34 530 146M275 177H293";
      for (let j = 1; j < 20; j++) {
        const x = 70 + 23 * j,
          y = 117 - 56 * Math.sin((Math.PI * j) / 20);
        if (j !== 10) d += "M" + x + " " + y + "V267";
      }
    }
    return d;
  }
  const structure = $("#structure"),
    metal = $("#metal");
  const detailPaths = trades.map((row, i) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", details(i));
    structure.append(path);
    return path;
  });
  // The luminous edge follows the outline, including the steps on the staircase.
  let glint;
  if (stage) {
    glint = metal.cloneNode();
    glint.removeAttribute("id");
    glint.setAttribute("class", "glint");
    glint.setAttribute("pathLength", "1");
    glint.setAttribute("stroke", "#ffd898");
    metal.after(glint);
    let pointerFrame;
    const reset = () => {
      cancelAnimationFrame(pointerFrame);
      stage.style.removeProperty("--angle-x");
      stage.style.removeProperty("--angle-y");
    };
    stage.addEventListener("pointermove", (event) => {
      if (reduced.matches || event.pointerType !== "mouse") return;
      cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        const bounds = stage.getBoundingClientRect();
        stage.style.setProperty("--angle-x", ((event.clientX - bounds.left) / bounds.width - .5) * 14 + "deg");
        stage.style.setProperty("--angle-y", (.5 - (event.clientY - bounds.top) / bounds.height) * 10 + "deg");
      });
    });
    stage.addEventListener("pointerleave", reset);
    reduced.addEventListener("change", reset);
  }
  let lastValue;
  function bend(v) {
    if (lastValue === v) return;
    lastValue = v;
    const a = Math.min(1, Math.floor(v)),
      t = v - a;
    const points = profiles[a + 1].map(([x, y], i) => [x, mix(y, profiles[a + 2][i][1], t)]);
    const outline = "M" + points.join("L");
    metal.setAttribute("d", outline);
    glint.setAttribute("d", outline);
    // One pass per bend, fading at the ends of the profile.
    const hotSpot = v - Math.floor(v);
    glint.style.strokeDashoffset = .045 - hotSpot;
    glint.style.opacity = Math.sin(Math.PI * hotSpot);
    detailPaths.forEach((path, i) => path.setAttribute("opacity", clamp(1 - Math.abs(i - v) * 2.4)));
    const current = Math.max(0, Math.round(v));
    if (lastFigure === current) return;
    lastFigure = current;
    trades.forEach((row, n) => row.classList.toggle("active", current === n));
    $(".drawing-label small").textContent = "Fig. 0" + (1 + current);
    $(".drawing-label b").textContent = trades[current].dataset.label;
  }
  let pending = false;
  const narrow = matchMedia("(max-width:760px)");
  function draw() {
    pending = false;
    header.classList.toggle("scrolled", scrollY > 32);
    if (!reduced.matches) {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? clamp(scrollY / max) : 0) + ")";
    }
    if (!stage) return;
    if (reduced.matches) {
      bend(0);
      return;
    }
    const focused = trades.indexOf(document.activeElement);
    if (focused !== -1 && document.activeElement.matches(":focus-visible")) {
      bend(focused);
      return;
    }
    const rects = trades.map((row) => row.getBoundingClientRect());
    const target =
      narrow.matches && innerHeight > 520
        ? header.offsetHeight + stage.offsetHeight + 110
        : innerHeight * 0.54;
    let value = -1;
    rects.forEach((rect, i) => {
      const progress = clamp(0.5 + ((target - rect.top) / rect.height) * 1.4);
      value += progress * progress * (3 - 2 * progress);
    });
    bend(value);
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(draw);
  }
  trades.forEach((row, i) => {
    row.addEventListener("blur", schedule);
    row.addEventListener("focus", () => {
      if (!reduced.matches) bend(i);
    });
  });
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  addEventListener("pageshow", schedule);
  reduced.addEventListener("change", schedule);
  document.fonts.ready.then(schedule);
  draw();
  if (!reduced.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add("reveal");
          observer.unobserve(e.target);
        }
    });
    all(".cta,.feature:not(.inner)>div,article,.archives>div").forEach((el) => observer.observe(el));
  }
})();
