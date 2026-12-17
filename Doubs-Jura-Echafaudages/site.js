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

  const frame = $(".frame");
  if (!frame) return;
  const levels = all(".climb a");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context || !("ResizeObserver" in window)) return;
  canvas.setAttribute("aria-hidden", "true");
  frame.append(canvas);

  // Build a scaffold in model units. Project each rail and board into
  // the same camera, keeping the assembly clear of the frame edges.
  let width, height, target = 1, value = 1, yaw = 0, pointer = 0, pending = 0;
  const clamp = n => Math.max(0, Math.min(n, 1));
  function draw() {
    if (!width || !height) return;
    const ctx = context;
    ctx.clearRect(0, 0, width, height);
    const angle = -.61 + .52 * (value - 1) / 3 + yaw;
    const c = Math.cos(angle), s = Math.sin(angle);
    const unit = Math.min(width / 5.8, height / 5.95);
    function project([x,y,z]) {
      const depth = x * s + z * c;
      return [width/2 + (x*c - z*s)*unit, height/2 + ((2.02-y)*.96 + depth*.3)*unit];
    }
    function line(a,b,paint,weight) {
      ctx.beginPath();
      ctx.moveTo(...project(a));
      ctx.lineTo(...project(b));
      ctx.strokeStyle = paint;
      ctx.lineWidth = Math.max(.75, weight*unit);
      ctx.stroke();
    }
    ctx.lineCap = "round";
    for (const z of [-.6,.6]) {
      for (const x of [-2,0,2]) {
        line([x,-.14,z], [x,.05,z], "#adb8b9", .045);
        line([x-.12,-.14,z], [x+.12,-.14,z], "#edf0e6", .055);
      }
    }
    // Faint guides show where the remaining lifts will connect.
    for (const x of [-2,0,2]) {
      line([x,0,.6], [x,4,.6], "#ffffff26", .025);
    }
    for (let i=0; i<4; i++) {
      const load = clamp(value-i);
      if (!load) break;
      const high = i === Math.round(value)-1;
      const tubes = high ? "#ffdc00" : "#d2d7cd";
      const y = i + (1-load)*.28;
      const top = y + load;
      ctx.globalAlpha = load;
      for (const z of [-.6,.6]) {
        if (z > 0) {
          for (let j=0;j<6;j++) {
            const z0=-.6+j*.2, z1=z0+.18;
            ctx.beginPath();
            ctx.moveTo(...project([-2,y,z0]));
            ctx.lineTo(...project([2,y,z0]));
            ctx.lineTo(...project([2,y,z1]));
            ctx.lineTo(...project([-2,y,z1]));
            ctx.closePath();
            ctx.fillStyle = high ? "#e6bc17" : "#79817f";
            ctx.fill();
          }
        }
        const color = z < 0 ? "#838b88" : tubes;
        for (const x of [-2,0,2]) {
          line([x,y,z],[x,top,z], color,.046);
          if (z>0) line([x,top,-.6],[x,top,.6],color,.03);
        }
        for (const h of [y,top-.4*load,top]) line([-2,h,z],[2,h,z],color,.035);
        for (const x of [-2,0]) line([x,i%2 ? top : y,z],[x+2,i%2 ? y : top,z],color,.025);
      }
      for (const x of [-2,0,2]) {
        ctx.beginPath();
        ctx.arc(...project([x,y,.6]), .054*unit, 0, Math.PI*2);
        ctx.fillStyle="#ffda00";
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffda00";
    ctx.font = "bold " + Math.max(11,unit*.18) + "px monospace";
    ctx.fillText("NIVEAU 0" + Math.round(value) + " / 04", unit*.18, unit*.28);
  }
  function tick() {
    pending = 0;
    if (reduce.matches) return;
    value += (target-value)*.16;
    yaw += (pointer-yaw)*.14;
    if (Math.abs(target-value) < .002) value = target;
    if (Math.abs(pointer-yaw) < .001) yaw = pointer;
    draw();
    if (value !== target || pointer !== yaw) schedule();
  }
  function schedule() {
    if (!pending && !reduce.matches) pending = requestAnimationFrame(tick);
  }
  function activate(index) {
    levels.forEach((level,i) => level.classList.toggle("active",i===index));
    target = index + 1;
    schedule();
  }
  function follow() {
    const limit = innerWidth > 760 ? innerHeight*.56 : frame.offsetHeight+155;
    let selected = 0;
    levels.forEach((level,i) => {
      if (level.getBoundingClientRect().top <= limit) selected = i;
    });
    activate(selected);
  }
  new ResizeObserver(() => {
    const pixelRatio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width*pixelRatio);
    canvas.height = Math.round(height*pixelRatio);
    context.setTransform(pixelRatio,0,0,pixelRatio,0,0);
    schedule();
  }).observe(canvas);
  levels.forEach((level,i) => {
    level.onfocus = () => activate(i);
    level.onblur = follow;
    level.onpointerenter = e => {if (e.pointerType === "mouse") activate(i)};
    level.onpointerleave = follow;
  });
  frame.onpointermove = e => {
    if (e.pointerType !== "mouse" || reduce.matches) return;
    const bounds = frame.getBoundingClientRect();
    pointer = ((e.clientX-bounds.left)/bounds.width-.5)*.68;
    schedule();
  };
  frame.onpointerleave = () => {pointer = 0; schedule()};
  track(follow);
  frame.classList.add("modeled");
})();
