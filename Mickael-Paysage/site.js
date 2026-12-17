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

  const choices = all(".seasons button");
  if (choices.length) {
    const picture = $(".season-picture"), pic = picture.querySelector("img");
    const months = all(".calendar article");
    const effects = document.createElement("div");
    effects.className = "weather";
    effects.setAttribute("aria-hidden", "true");
    picture.append(effects);
    effects.addEventListener("animationend", (e) => {
      if (e.target === effects) effects.classList.remove("breeze");
    });
    for (let n = 0; n < 12; n++) {
      const mote = document.createElement("i");
      mote.style.left = ((n * 31) % 92) + 4 + "%";
      mote.style.setProperty("--delay", (n % 5) * 70 + "ms");
      mote.style.setProperty("--drift", (n % 2 ? 1 : -1) * (15 + 6 * (n % 4)) + "px");
      effects.append(mote);
    }
    let selected = -1;
    function clearTransition() {
      picture.querySelector(".last-season")?.remove();
      effects.classList.remove("breeze");
    }
    reduce.addEventListener("change", clearTransition);
    function show(i) {
      if (i === selected) return;
      clearTransition();
      if (!reduce.matches && selected >= 0) {
        // Keep the old crop over the new one until the circular reveal finishes.
        const previous = document.createElement("div");
        previous.append(pic.cloneNode());
        previous.setAttribute("aria-hidden", "true");
        previous.className = "last-season";
        previous.addEventListener("animationend", () => previous.remove(), { once: true });
        picture.insertBefore(previous, effects);
        effects.classList.add("breeze");
      }
      selected = i;
      choices.forEach((el, n) => el.setAttribute("aria-pressed", String(n === i)));
      pic.alt =
        ["Jardin au printemps", "Jardin en été", "Jardin en automne", "Jardin en hiver"][i] +
        ", illustration";
      pic.style.left = i % 2 ? "-102%" : "0";
      pic.style.top = i > 1 ? "-102%" : "0";
      document.body.dataset.season = i;
      months.forEach((el, n) => el.classList.toggle("selected", n === i));
    }
    choices.forEach((el, i) => {
      el.onclick = () => show(i);
      el.onkeydown = (e) => {
        const keys = { ArrowRight: (i + 1) % 4, ArrowLeft: (i + 3) % 4, Home: 0, End: 3 };
        if (!(e.key in keys) || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        choices[keys[e.key]].focus();
        show(keys[e.key]);
      };
    });
    let start;
    picture.onpointerdown = (e) => {
      if (e.pointerType !== "touch" || !e.isPrimary) return;
      start = e;
    };
    picture.onpointercancel = () => { start = null; };
    picture.onpointerup = (e) => {
      if (e.pointerId !== start?.pointerId) return;
      const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5))
        show((selected + (dx > 0 ? 3 : 1)) % 4);
    };
    show(0);
  }
})();
