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

  const types = ["Rond", "Fendu", "Appointi", "Chanfreiné", "Percé"];
  if ($("#choix")) {
    const q = new URLSearchParams(location.search);
    const d = Number(q.get("d")),
      f = q.get("f");
    if (Number.isInteger(d) && d >= 6 && d <= 20 && types.includes(f))
      $("#choix").value = "Rondin · Ø " + d + " cm · " + f;
  }
  if ($("#diam")) {
    const diameter = $("#diam"),
      shape = $("#forme");
    const notes = [
      "Une section circulaire sur toute la longueur.",
      "Une demi-section avec une face plane.",
      "Une extrémité taillée en pointe.",
      "Une arête biseautée à l’extrémité du rondin.",
      "Une ouverture transversale, à positionner selon le projet.",
    ];
    const diagram = $(".wood svg");
    const svgNS = diagram.namespaceURI;
    function addPath(id,fill,before) {
      const path = document.createElementNS(svgNS,"path");
      path.id = id;
      path.setAttribute("fill",fill);
      before.before(path);
      return path;
    }
    // The end face keeps the scale of the two fixed reference circles.
    const cut = addPath("cut","#d59b5e",$("#face"));
    const edge = addPath("edge","none",$("#face"));
    const depth = addPath("depth","#ab6639",$("#hole"));
    const shadow = document.createElementNS(svgNS,"ellipse");
    shadow.setAttribute("cx",273);
    shadow.setAttribute("rx",188);
    shadow.setAttribute("ry",6);
    shadow.setAttribute("fill","#74583225");
    $("#bodywood").parentNode.before(shadow);
    const drawWood = (cm,n) => {
      const r = cm*4.5, y=140-r, z=n===1 ? 140 : 140+r;
      const taper=n===2, chamfer=n===3;
      const end=taper ? 370 : chamfer ? 433 : 445;
      const nose=taper ? "L478 140 370 "+z : chamfer ? "l14 14V"+(z-14)+"l-14 14" : "V"+z;
      $("#bodywood").setAttribute("d","M110 "+y+"H"+end+nose+"H110Z");
      shadow.setAttribute("cy",Math.min(251,z+18));
      cut.setAttribute("d",taper ? "M370 "+y+"L478 140 370 "+z+"Q398 140 370 "+y+"Z" :
        chamfer ? "M433 "+y+"l14 14V"+(z-14)+"l-14 14Q451 140 433 "+y+"Z" : "");
      edge.setAttribute("d",taper ? "M384 140H478M380 "+(140+r*.52)+"L478 140" : "");
      let grain="", rings="";
      for(let j=1;j<15;j++){
        const t=y+((z-y)*j)/15;
        grain+="M111 "+t+"q64 "+(j%2?-2:2)+" 155 0T"+end+" "+t+" ";
      }
      function face(a) {
        if(n===1) return "M"+(110-a)+" 140a"+a+" "+a+" 0 0 1 "+(2*a)+" 0Z";
        return "M110 "+(140-a)+"a"+a+" "+a+" 0 1 1 0 "+(2*a)+"a"+a+" "+a+" 0 1 1 0 "+(-2*a);
      }
      // Slightly eccentric rings grow from the pith. Split timber has a level base.
      for(let radius=4;radius<r-2;radius+=5.5) {
        const count=n===1?30:60;
        for(let j=0;j<=count;j++){
          const a=Math.PI+j*Math.PI/30;
          const grainRadius=radius*(1+.013*Math.cos(5*a+radius*.04)+.011*Math.sin(8*a));
          const x=110+grainRadius*Math.cos(a)+(r-radius)*.06;
          rings+=(j?"L":"M")+x.toFixed(2)+" "+(140+grainRadius*Math.sin(a)).toFixed(2);
        }
      }
      $("#grain").setAttribute("d",grain);
      $("#rings").setAttribute("d",rings);
      $("#face").setAttribute("d",face(r));
      $("#hole").style.display=n===4?"":"none";
      depth.setAttribute("d",n===4?"M335 140a16 20 0 1 0 32 0a16 20 0 1 0 -32 0":"");
    };
    let frame, current = 6;
    function draw() {
      const d=diameter.valueAsNumber, n=shape.selectedIndex;
      $("output").textContent=d+" cm";
      diameter.setAttribute("aria-valuetext",d+" centimètres");
      if ($("#description").textContent!==notes[n]) $("#description").textContent=notes[n];
      $(".tools a").href="prix.html?d="+d+"&f="+encodeURIComponent(shape.value);
      cancelAnimationFrame(frame);
      const start = current;
      const t0 = performance.now();
      function grow(time) {
        const t = reduce.matches || start===d ? 1 : Math.max(0,Math.min(1,(time-t0)/260));
        current = d + (start-d)*Math.pow(1-t,3);
        drawWood(current,n);
        if(t<1) frame=requestAnimationFrame(grow);
      }
      grow(t0);
    }
    diameter.oninput=draw;
    shape.onchange=draw;
    addEventListener("pageshow",e=>{if(e.persisted)draw()});
    reduce.addEventListener("change",draw);
    draw();
    const hero=$(".chestnut");
    if(hero) {
      const engraving=document.createElementNS(svgNS,"svg");
      engraving.setAttribute("aria-hidden","true");
      engraving.setAttribute("viewBox","0 0 300 300");
      engraving.classList.add("annual-rings");
      const ring=document.createElementNS(svgNS,"path");
      let curve="";
      for(let j=0;j<510;j++){
        const a=j*.18, r=4+j*.267+1.4*Math.sin(3*a)+1.8*Math.cos(7*a);
        curve+=(j?"L":"M")+(150+r*Math.cos(a)).toFixed(2)+" "+(150+r*Math.sin(a)).toFixed(2);
      }
      ring.setAttribute("d",curve);
      ring.setAttribute("pathLength","1");
      engraving.append(ring);
      hero.append(engraving);
      track(()=>{
        const rect=hero.getBoundingClientRect();
        const p=reduce.matches?1:Math.max(0,Math.min(1,-rect.top/rect.height));
        ring.style.strokeDashoffset=String((1-p)*.66);
        engraving.style.setProperty("--turn",p*30+"deg");
      });
    }
  }
})();

