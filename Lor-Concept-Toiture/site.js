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

  const roof = $(".roofmodel");
  if (!roof) return;
  const parts = all(".part").reverse();
  const choices = all(".layers button");
  const restore = $(".restore");
  const projection = roof.querySelector("g");
  const range = document.createElement("input");
  range.type = "range";
  range.min = "0";
  range.max = "100";
  range.value = "100";
  const spread = document.createElement("label");
  spread.className = "spread";
  spread.append("Écartement des couches", range);
  restore.before(spread);
  const limits = [-150, -73, 4, 82];
  let selected = 0, amount = 1, yaw = 0, targetYaw = 0, pending = 0;
  let revealed = false;
  function render() {
    // Maintain a fixed centre and project each layer along the vertical
    // axis, regardless of the viewing angle.
    const a = .95 + yaw*.05, b = .28 - yaw*.09, c = -.58 + yaw*.12, d = .66;
    const x = 270 - 170*a - 109*c;
    const y = 264 - 170*b - 109*d;
    projection.setAttribute("transform", "matrix(" + [a,b,c,d,x,y].join(" ") + ")");
    const determinant = a*d-b*c;
    parts.forEach((part,i) => {
      const shift = (limits[i] + Math.sign(i-selected)*6)*amount;
      const dx = -c*shift/determinant;
      const dy = a*shift/determinant;
      part.setAttribute("transform","translate(" + dx + " " + dy + ")");
      part.style.opacity = i < selected ? 1 - .74*amount : 1;
    });
  }
  function tick() {
    pending = 0;
    const target = revealed ? range.valueAsNumber/100 : 0;
    if (reduce.matches) {
      amount = target;
      yaw = 0;
    } else {
      amount += (target-amount)*.18;
      yaw += (targetYaw-yaw)*.14;
      if (Math.abs(target-amount)<.001) amount = target;
      if (Math.abs(targetYaw-yaw)<.001) yaw = targetYaw;
    }
    render();
    if (!reduce.matches && (target !== amount || yaw !== targetYaw)) schedule();
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(tick);
  }
  function select(index) {
    selected = index;
    choices.forEach((button,i) => {
      button.setAttribute("aria-expanded", String(i===index));
      $("#panel"+i).hidden = i!==index;
      parts[i].classList.toggle("chosen",i===index);
    });
    restore.textContent = index < 0 ? "Ouvrir la toiture" : "Refermer la toiture";
    schedule();
  }
  function open(index) {
    revealed = true;
    range.value = index < 0 ? "0" : "100";
    select(index);
  }
  choices.forEach((button,index) => {
    button.onclick = () => open(index===selected ? -1 : index);
    button.onkeydown = event => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        choices[(index+(event.key === "ArrowDown" ? 1 : -1)+choices.length)%choices.length].focus();
      }
    };
    parts[index].onclick = () => open(index);
  });
  restore.onclick = () => open(selected < 0 ? 0 : -1);
  range.oninput = () => {
    revealed = true;
    select(range.valueAsNumber ? Math.max(selected,0) : -1);
  };
  roof.onpointermove = event => {
    if (event.pointerType !== "mouse" || reduce.matches) return;
    const bounds = roof.getBoundingClientRect();
    targetYaw = 2*(event.clientX-bounds.left)/bounds.width-1;
    schedule();
  };
  roof.onpointerleave = () => {targetYaw=0; schedule()};
  reduce.addEventListener("change", () => {
    targetYaw = 0;
    if (reduce.matches) revealed = true;
    schedule();
  });
  $(".exploded").classList.add("interactive");
  if (reduce.matches || !("IntersectionObserver" in window)) {
    revealed = true;
  } else {
    amount = 0;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry=>entry.isIntersecting)) {
        revealed = true;
        observer.disconnect();
        schedule();
      }
    }, {threshold:.3});
    observer.observe(roof);
  }
  select(0);
})();
