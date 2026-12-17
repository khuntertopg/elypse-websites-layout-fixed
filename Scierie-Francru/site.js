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

const form=$('.dimensions');
const types={claire:'Caisse à claire-voie',marine:'Caisse maritime'};
const format=v=>v.toLocaleString('fr-FR',{maximumFractionDigits:1});
const valid=v=>Number.isFinite(v)&&v>0&&v<1e7&&Number.isSafeInteger(v*10);
if($('#produit')){
 const search=new URLSearchParams(location.search);
 const values=['L','l','H'].map(key=>Number(search.get(key)));
 const type=search.get('type');
 if(Object.hasOwn(types,type)&&values.every(valid))$('#produit').value=types[type]+' · L × l × H : '+values.map(format).join(' × ')+' cm';
}
if(form){
 const fields=all('.dimensions input[type=number]');
 const values=()=>fields.map(el=>el.valueAsNumber);
 const model=$('#model');
 const checked=()=>form.elements.type.value;
 const angle = document.createElement('label');
 angle.className = 'crate-angle';
 angle.innerHTML = 'Rotation <input type="range" min="20" max="70" value="39" aria-label="Angle de vue de la caisse"><span aria-hidden="true"></span>';
 model.after(angle);
 const slider = angle.querySelector('input');
 const readout = angle.querySelector('span');
 let rotate = null;
 let lastType = null;
 function draw(){
 const dims=values();
 const okay=dims.every(valid);
 form.querySelector('[role=status]').textContent=okay?'':'Indiquez trois valeurs positives en cm, avec une décimale au maximum.';
 model.style.opacity=okay?1:.3;
 slider.disabled=!okay;
 if(!okay) {
  rotate = null;
  model.setAttribute('aria-label','Dimensions à corriger');
  return;
 }
 const [l,w,h]=dims;
 const closed=checked()==='marine';
 // Build the boards once in model space. Rotation only changes the face matrices.
 const scale=350/Math.max(l,w,h);
 const L=l*scale,W=w*scale,H=h*scale;
 let seed=318;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function face(width,height,palette,braces){
  const [light,shade,border]=palette;
  const t=Math.min(18,width*.12,height*.14);
  const gap=closed?Math.min(1,height*.01):Math.min(10,height*.05);
  let svg='<g><rect width="'+width+'" height="'+height+'" fill="'+border+'"/>';
  function board(a,b,u,v){
   if(u<=0||v<=0)return;
   svg+='<g transform="translate('+a+' '+b+')"><rect width="'+u+'" height="'+v+'" fill="'+(rand()>.5?light:shade)+'" stroke="'+border+'" stroke-width=".8"/>';
   for(let i=0;i<10;i++){
    const line=rand()*v, delta=Math.min(2,line,v-line);
    svg+='<path d="M0 '+line+'q'+(u*.4)+' '+delta+' '+u+' 0" fill="none" stroke="'+border+'" stroke-width=".55" opacity=".28"/>';
   }
   svg+='<path d="M0 0H'+u+'" stroke="white" opacity=".6"/></g>';
  }
  const count=Math.min(14,Math.max(4,Math.round(height/26)));
  for(let i=0;i<count;i++)board(0,i*height/count,width,height/count-gap);
  if(braces){
   const posts=width>210?[0,(width-t)/2,width-t]:[0,width-t];
   for(const a of posts){
    board(a,0,t,height);
    for(const b of [8,height/2,height-8])if(b>0&&b<height)svg+='<circle cx="'+(a+t/2)+'" cy="'+b+'" r="1.6" fill="#49321f"/>';
   }
   board(0,height-t,width,t);board(0,0,width,t);
   if(width>120&&height>60)svg+='<path d="M'+(t+8)+' '+(height-t-9)+'v-22l-5 6m5-6 5 6m7 16v-22l-5 6m5-6 5 6" stroke="#332211" stroke-width="2.5" fill="none"/>';
  }
  return svg+'</g>';
 }
 const faces = [
  face(L,H,['#eac28c','#e3b77b','#674525'],true),
  face(W,H,['#be884f','#c4955e','#52351e'],true),
  face(L,W,['#f9dbab','#f2d19e','#845225'],false)
 ];
 model.innerHTML = '<ellipse fill="#6d4a15" opacity=".17" cx="300" ry="22" style="filter:blur(12px)"/>'+
   faces.map(s=>'<g class="panel">'+s+'</g>').join('')+'<g class="rulers"></g>';
 const panels = [...model.querySelectorAll('.panel')];
 const shadow = model.querySelector('ellipse');
 const rulers = model.querySelector('.rulers');
 function dimension(x,y,X,Y,value) {
  const deg = Math.atan2(Y-y,X-x)*180/Math.PI;
  const label = Math.hypot(X-x,Y-y) > 6*value.length+34 ?
    '<text transform="translate('+((x+X)/2)+' '+((y+Y)/2)+') rotate('+deg+')" text-anchor="middle" y="-8" font-size="16" font-weight="700">'+value+' cm</text>' : '';
  return '<g stroke="#292615" stroke-width="1.2"><path d="M'+x+' '+y+'L'+X+' '+Y+'"/><circle cx="'+x+'" cy="'+y+'" r="2"/><circle cx="'+X+'" cy="'+Y+'" r="2"/></g>'+label;
 }
 rotate = () => {
  const yaw = slider.valueAsNumber*Math.PI/180;
  const c=Math.cos(yaw), s=Math.sin(yaw), rise=.43;
  // Fit the projected bounds with room for measurements on every side.
  const k=Math.min(438/(c*L+s*W),305/(H+rise*(s*L+c*W)));
  const a=c*k,b=s*rise*k,d=s*k,e=-c*rise*k;
  const x=300-(a*L+d*W)/2, y=218-(b*L+e*W+k*H)/2;
  const bottom=y+k*H+b*L;
  const transforms=[[a,b,0,k,x,y],[d,e,0,k,x+a*L,y+b*L],[a,b,d,e,x,y]];
  panels.forEach((g,i)=>g.setAttribute('transform','matrix('+transforms[i].join(' ')+')'));
  shadow.setAttribute('cy',bottom-20);
  shadow.setAttribute('rx',(a*L+d*W)*.48);
  rulers.innerHTML =
    dimension(x,y+k*H+43,x+a*L,bottom+43,format(l))+
    dimension(x+a*L+10,bottom+43,x+a*L+d*W+10,bottom+e*W+43,format(w))+
    dimension(x-26,y+k*H,x-26,y,format(h));
  readout.textContent=slider.value+'°';
  slider.setAttribute('aria-valuetext',slider.value+' degrés');
 };
 rotate();
 if(lastType!==checked()&&!reduce.matches&&model.animate) {
  const offsets=['translate(-24px, 12px)','translate(24px, 12px)','translateY(-40px)'];
  panels.forEach((g,i)=>g.firstElementChild.animate(
   [{transform:offsets[i],opacity:0},{transform:'translate(0px,0px)',opacity:1}],
   {duration:450,delay:i*90,fill:'backwards',easing:'cubic-bezier(.2,.78,.28,1)'}
  ));
  rulers.animate([{opacity:0},{opacity:1}],{duration:240,delay:430,fill:'backwards'});
 }
 lastType=checked();
 model.setAttribute('aria-label',types[checked()]+', '+dims.map(format).join(' par ')+' centimètres');
 }
 fields.forEach(el=>el.addEventListener('input',()=>el.setCustomValidity('')));
 form.oninput=draw;
 form.onsubmit=e=>{
  e.preventDefault();
  if(!values().every(valid)){draw();return}
  const [L,l,H]=values();
  location.href='devis.html?'+new URLSearchParams({type:checked(),L,l,H});
 };
 form.querySelector('button').disabled=false;
 slider.oninput = () => rotate?.();
 let drag = null;
 model.addEventListener('pointerdown', e => {
  if (e.button!==0 || !e.isPrimary || !rotate) return;
  drag = {x:e.clientX, value:slider.valueAsNumber, width:Math.max(1,model.clientWidth)};
  model.setPointerCapture(e.pointerId);
 });
 model.addEventListener('pointermove', e => {
  if (!drag || !model.hasPointerCapture(e.pointerId)) return;
  slider.value = String(drag.value + 95*(e.clientX-drag.x)/drag.width);
  rotate?.();
 });
 model.addEventListener('lostpointercapture', () => {drag=null});
 reduce.addEventListener('change', () => {
  if(reduce.matches)model.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
 });
 draw();addEventListener('pageshow',e=>{if(e.persisted)draw()});
}

})();
