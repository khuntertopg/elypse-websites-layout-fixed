(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const nav = $("nav"),
    menu = $(".menu");
  function toggleMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
  }
  menu.onclick = () => toggleMenu(!nav.classList.contains("open"));
  function closeOutside(e) {
    if (!nav.contains(e.target) && !menu.contains(e.target)) toggleMenu(false);
  }
  document.addEventListener("click", closeOutside);
  document.addEventListener("focusin", closeOutside);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      toggleMenu(false);
      menu.focus();
    }
  });
  matchMedia("(max-width:1100px)").addEventListener("change", () => toggleMenu(false));
  const dialog = $("dialog");
  if (dialog) {
    const photos = all(".photo");
    let current = 0;
    function display(i) {
      current = (i + photos.length) % photos.length;
      const photo = photos[current].querySelector("img").cloneNode();
      photo.loading = "eager";
      dialog.querySelector("div").replaceChildren(photo);
      dialog.querySelector("p").textContent = photo.alt;
    }
    photos.forEach(
      (el, i) =>
        (el.onclick = () => {
          display(i);
          dialog.showModal();
        }),
    );
    $(".next").onclick = () => display(current + 1);
    $(".previous").onclick = () => display(current - 1);
    dialog.onkeydown = (e) => {
      if (e.key === "ArrowRight") display(current + 1);
      if (e.key === "ArrowLeft") display(current - 1);
    };
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.close();
    };
  }
  const demo = $("#demo");
  if (demo) {
    const status = demo.querySelector("[role=status]");
    const check = (el) => el.setCustomValidity(el.value && !el.value.trim() ? "Saisissez du texte." : "");
    demo.oninput = (e) => {
      check(e.target);
      status.textContent = "";
    };
    demo.onsubmit = (e) => {
      e.preventDefault();
      all("#demo input,#demo textarea").forEach(check);
      if (demo.reportValidity())
        status.textContent =
          "Champs valides. Aucune demande n’a été envoyée. Pour joindre l’entreprise, utilisez ses coordonnées.";
    };
    demo.querySelector("button").disabled = false;
  }
  function track(fn) {
    let queued = false;
    function update() {
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          fn();
        });
      }
    }
    addEventListener("resize", update);
    addEventListener("scroll", update, { passive: true });
    reduce.addEventListener("change", update);
    document.fonts.ready.then(update);
    update();
  }
  if (!reduce.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("seen");
          observer.unobserve(e.target);
        }
      }),
    );
    all(".cards a,.photo,.rows article,.firm,.cta").forEach((el) => observer.observe(el));
  }

  const slider = $(".slider");
  if (slider) {
    const slides = [
      [66, "Maison individuelle", "Maison individuelle à façade blanche et rouge"],
      [63, "Perspective du projet"],
      [69, "Bureaux de Rixheim"],
    ];
    const pic = slider.querySelector("img");
    let index = 0;
    function change(direction) {
      index = (index + direction + slides.length) % slides.length;
      const [id, caption, alt] = slides[index];
      pic.alt = alt || caption;
      pic.src = "assets/" + id + ".webp";
      slider.querySelector("span").textContent = caption;
      if (!reduce.matches && pic.animate) {
        pic.animate([
          {clipPath: direction > 0 ? "inset(0 0 0 35%)" : "inset(0 35% 0 0)", transform: "scale(1.04)"},
          {clipPath: "inset(0)", transform: "scale(1)"}
        ], {duration: 460, easing: "cubic-bezier(.22,.8,.3,1)"});
      }
    }
    all(".slider button").forEach((button, i) => button.onclick = () => change(i ? 1 : -1));
    slider.onkeydown = event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      change(event.key === "ArrowLeft" ? -1 : 1);
    };
    let startX = null;
    pic.onpointerdown = event => {
      if (event.pointerType === "touch" && event.isPrimary) {
        startX = event.clientX;
        pic.setPointerCapture(event.pointerId);
      }
    };
    pic.onpointercancel = () => startX = null;
    pic.onpointerup = event => {
      if (event.isPrimary && startX !== null && Math.abs(startX - event.clientX) > 50) {
        change(event.clientX < startX ? 1 : -1);
      }
      startX = null;
    };
    slider.classList.add("ready");
  }

  const plan = $(".plan");
  if (plan) {
    const steps = all(".steps a"), layers = all(".plan .layer");
    const svg = plan.querySelector("svg");
    // Keep the faint outline of the whole plan underneath the completed work.
    for (const layer of layers) {
      const sketch = layer.cloneNode(true);
      sketch.setAttribute("class", "sketch");
      sketch.setAttribute("aria-hidden", "true");
      svg.insertBefore(sketch, layers[0]);
    }
    const cursor = document.createElementNS(svg.namespaceURI, "g");
    cursor.setAttribute("aria-hidden", "true");
    cursor.setAttribute("class", "datum");
    cursor.innerHTML = '<path d="M24 0H576" stroke-dasharray="6 5"/><path d="M24 0l-14 -7v14zM576 0l14 -7v14z" fill="currentColor"/>';
    svg.append(cursor);
    const badge = document.createElement("div");
    badge.className = "phase";
    badge.setAttribute("aria-hidden", "true");
    plan.append(badge);
    const names = ["Sol et réseaux", "Structure", "Maison"];
    const heights = [350, 214, 64];
    let active = -1;
    function select(index) {
      if (active === index) return;
      active = index;
      steps.forEach((step, i) => step.classList.toggle("current", i === index));
      layers.forEach((layer, i) => layer.classList.toggle("built", i <= index));
      cursor.style.transform = "translateY(" + heights[index] + "px)";
      badge.textContent = "0" + (index + 1) + " / " + names[index];
      plan.style.setProperty("--stage", (index + 1) / steps.length);
    }
    function update() {
      const threshold = innerWidth <= 760 ? plan.offsetHeight + 160 : innerHeight * .55;
      let index = 0;
      steps.forEach((step, i) => {
        if (step.getBoundingClientRect().top <= threshold) index = i;
      });
      select(index);
    }
    steps.forEach((step, i) => {
      step.onfocus = () => select(i);
      step.onblur = update;
      step.onpointerenter = event => {if (event.pointerType === "mouse") select(i)};
      step.onpointerleave = update;
    });
    update();
    plan.classList.add("ready");
    track(update);
  }
})();
