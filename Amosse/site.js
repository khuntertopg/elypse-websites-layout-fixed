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
    if (photos.length < 2) {
      $(".previous").hidden = true;
      $(".next").hidden = true;
    }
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

  const cable = $(".wire");
  if (cable) {
    const zone = $(".blue");
    const [base, live] = all(".wire path");
    const links = all(".services a");
    const spark = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    spark.setAttribute("r", "5");
    cable.append(spark);
    live.setAttribute("pathLength", "1");
    let animation, destination, length, stops = [];

    function draw() {
      const rect = zone.getBoundingClientRect();
      const ratio = (innerHeight - rect.top - rect.height * .4) / (rect.height * .63);
      live.style.strokeDashoffset = 1 - (reduce.matches ? 1 : Math.min(1, Math.max(.05, ratio)));
    }

    function stopSpark() {
      cancelAnimationFrame(animation);
      spark.style.opacity = "0";
      destination = undefined;
    }
    // Connect the round icons using the space above each row, never crossing a label.
    function route() {
      stopSpark();
      const box = zone.getBoundingClientRect();
      const pic = $(".blue figure").getBoundingClientRect();
      const x = pic.left - box.left + pic.width * .30;
      const y = pic.top - box.top + pic.height * .5;
      const anchors = links.map((link) => {
        const icon = link.querySelector("span").getBoundingClientRect();
        return {
          x: icon.left - box.left + icon.width / 2,
          y: icon.top - box.top + icon.height / 2,
          rail: link.getBoundingClientRect().top - box.top + 5,
        };
      });
      let rail = anchors[0].rail;
      let d = "M" + x + " " + y + " C" + x + " " + (y + 48) + " " + (x + 42) + " " + (rail - 14) + " " + x + " " + (rail - 14);
      d += " H" + (anchors[0].x + 14);
      stops = anchors.map((anchor, i) => {
        if (anchor.rail > rail + 8) {
          const edge = box.width - 9;
          d += " H" + (edge - 9) + " q9 0 9 9 V" + (anchor.rail - 23) + " q0 9 -9 9";
          rail = anchor.rail;
          d += " H" + (anchor.x + 12);
        }
        if (i === 0 || anchor.rail !== anchors[i - 1].rail) {
          d += " Q" + anchor.x + " " + (rail - 14) + " " + anchor.x + " " + rail;
        } else {
          d += " H" + (anchor.x - 8) + " q8 0 8 8";
        }
        d += " V" + anchor.y;
        base.setAttribute("d", d);
        const stop = base.getTotalLength();
        if (i < anchors.length - 1) d += " V" + (rail + 8) + " q0 -8 8 -8";
        return stop;
      });
      live.setAttribute("d", d);
      length = base.getTotalLength();
      draw();
    }

    function power(index) {
      if (reduce.matches || !length || index === destination) return;
      stopSpark();
      destination = index;
      const start = performance.now();
      const duration = 360 + 360 * (stops[index] / length);
      function travel(now) {
        const progress = Math.max(0, Math.min(1, (now - start) / duration));
        const point = base.getPointAtLength(progress * stops[index]);
        spark.setAttribute("cx", point.x);
        spark.setAttribute("cy", point.y);
        spark.style.opacity = Math.min(1, (1 - progress) * 10);
        if (progress < 1) animation = requestAnimationFrame(travel);
        else stopSpark();
      }
      animation = requestAnimationFrame(travel);
    }
    links.forEach((link, i) => {
      link.addEventListener("focus", () => power(i));
      link.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") power(i);
      });
    });
    route();
    if ("ResizeObserver" in window) new ResizeObserver(route).observe(zone);
    else addEventListener("resize", route);
    document.fonts.ready.then(route);
    reduce.addEventListener("change", stopSpark);
    track(draw);
  }
})();
