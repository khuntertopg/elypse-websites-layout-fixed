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

  const finishes = [
    "Le brossage souligne les veines de l’épicéa.",
    "Les bords irréguliers se recouvrent à la pose.",
    "La surface présente un relief marqué et irrégulier.",
  ];
  const samples = $(".samples");
  if (samples) {
    const selectors = all(".samples select");
    const zoom = document.createElement("button");
    zoom.type = "button";
    zoom.className = "detail-toggle";
    zoom.setAttribute("aria-pressed", "false");
    zoom.textContent = "Agrandir les deux échantillons";
    samples.before(zoom);
    const aim = (x,y) => {
      samples.style.setProperty("--aim-x", x * 100 + "%");
      samples.style.setProperty("--aim-y", y * 100 + "%");
    };
    function magnify(active) {
      samples.classList.toggle("magnified",active);
      zoom.setAttribute("aria-pressed",String(active));
      aim(.5,.5);
    }
    zoom.onclick = () => magnify(!samples.classList.contains("magnified"));
    zoom.onkeydown = e => {
      if (e.key === "Escape") magnify(false);
    };
    for (const select of selectors) {
      const img = select.nextElementSibling;
      const note = img.nextElementSibling;
      const frame = document.createElement("div");
      frame.className = "wood-detail";
      img.before(frame);
      frame.append(img);
      frame.onpointermove = e => {
        if (!samples.classList.contains("magnified") || e.pointerType !== "mouse") return;
        const rect = frame.getBoundingClientRect();
        aim((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
      };
      frame.onpointerleave = () => aim(.5,.5);
      frame.onclick = e => {
        if (!samples.classList.contains("magnified")) return;
        const rect = frame.getBoundingClientRect();
        aim((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
      };
      function show() {
        img.src = "assets/" + select.value + ".webp";
        img.alt = "Lambris " + select.selectedOptions[0].textContent.toLowerCase();
        note.textContent = finishes[select.selectedIndex];
      }
      select.onchange = () => {
        const other = selectors.find(el => el !== select);
        if (other && other.value === select.value && select.dataset.previous !== select.value) {
          other.value = select.dataset.previous;
          other.dispatchEvent(new Event("change"));
        }
        select.dataset.previous = select.value;
        show();
      };
      select.dataset.previous = select.value;
      show();
    }
  }
  if ($(".scale")) {
    const snow = $(".snow");
    const forest = snow.querySelector("img");
    const mist = document.createElement("div");
    mist.className = "winter-light";
    mist.setAttribute("aria-hidden", "true");
    snow.append(mist);
    snow.onpointermove = e => {
      if (reduce.matches || e.pointerType !== "mouse") return;
      const rect = snow.getBoundingClientRect();
      mist.style.setProperty("--light-x", (e.clientX-rect.left) + "px");
      mist.style.setProperty("--light-y", (e.clientY-rect.top) + "px");
    };
    track(() => {
      const limit = document.documentElement.scrollHeight - innerHeight;
      const progress = reduce.matches ? 150 / 550 : Math.max(0, Math.min(1, scrollY / Math.max(1, limit)));
      document.querySelector(".scale").classList.toggle("first", progress < 0.03);
      document.querySelector(".scale").classList.toggle("last", progress > 0.97);
      const meter = $(".scale span");
      meter.textContent = Math.round(800 + 550 * progress).toLocaleString("fr-FR") + " m";
      meter.style.setProperty("--progress", 10 + 80 * progress + "%");
      meter.style.bottom = progress * 100 + "%";
      const rect = snow.getBoundingClientRect();
      const travel = reduce.matches ? 0 : Math.max(0, Math.min(1,-rect.top/rect.height));
      forest.style.setProperty("--lift", (travel * 7) + "%");
      mist.style.setProperty("--drift", (travel * 24) + "%");
      $(".scale").classList.toggle("light", rect.bottom > innerHeight / 2);
      $("header").classList.toggle("solid", scrollY > 24);
    });
  }
})();

