const menu = document.querySelector('header button');
const nav = document.querySelector('nav');
function toggle(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Fermer' : 'Menu';
}
menu.hidden = false;
document.querySelector('header').classList.add('ready');
menu.onclick = () => toggle(!nav.classList.contains('open'));
nav.onclick = () => toggle(false);
function dismiss(event) {
  if (!nav.contains(event.target) && !menu.contains(event.target)) toggle(false);
}
document.addEventListener('click', dismiss);
document.addEventListener('focusin', dismiss);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggle(false);
    menu.focus();
  }
});
matchMedia('(max-width:1000px)').addEventListener('change', () => toggle(false));
const slider = document.querySelector('[type=range]');
if (slider) {
  slider.closest('.patina').hidden = false;
  const surface = document.querySelector('.s3');
  function update() {
    const value = Number(slider.value);
    const label = value < 20 ? 'Cuivre neuf' : value < 55 ? 'Cuivre bruni' : value < 85 ? 'Patine naissante' : 'Vert-de-gris';
    surface.style.setProperty('--patina', Math.max(0, (value - 35) / 65));
    surface.style.filter = 'brightness(' + (1 - .32 * Math.sin(value / 100 * Math.PI)) + ')';
    slider.setAttribute('aria-valuetext', label + ' · ' + value + ' %');
    document.querySelector('output').textContent = label;
  }
  slider.oninput = update;
  update();
}
const form = document.querySelector('form');
if (form) {
  const status = form.querySelector('[role=status]');
  form.oninput = ({target}) => {
    status.textContent = '';
    target.setCustomValidity(target.value.trim() ? '' : 'Saisissez du texte.');
  };
  form.onsubmit = e => {
    e.preventDefault();
    if (form.reportValidity()) status.textContent = 'Champs valides. Aucune demande envoyée. Pour nous joindre, utilisez le téléphone ou le courriel.';
  };
  form.querySelector('button').disabled = false;
}
const samples = document.querySelector('.samples');
if (samples) {
  const controls = document.createElement('div');
  controls.className = 'compare';
  const cards = Array.from(samples.children);
  const choices = cards.map((card, index) => new Option(card.querySelector('h3').textContent, index));
  const selectors = ['Comparer', 'avec'].map((caption, index) => {
    const label = document.createElement('label');
    label.textContent = caption;
    const select = document.createElement('select');
    choices.forEach(choice => select.add(choice.cloneNode(true)));
    select.selectedIndex = index ? 3 : 0;
    label.append(select);
    controls.append(label);
    return select;
  });
  const reset = document.createElement('button');
  reset.textContent = 'Tout afficher';
  controls.append(reset);
  samples.before(controls);
  function compare() {
    const pair = selectors.map(s => s.selectedIndex);
    selectors.forEach((select, j) => Array.from(select.options).forEach((opt, k) => {
      opt.disabled = k === pair[1-j];
    }));
    samples.classList.add('dual');
    cards.forEach((card, k) => {
      card.hidden = !pair.includes(k);
      card.style.order = pair.indexOf(k);
    });
  }
  reset.onclick = () => {
    cards.forEach(card => { card.hidden = false; card.style.order = ''; });
    samples.classList.remove('dual');
    reset.textContent = 'Comparer les deux';
    reset.onclick = activate;
  };
  const showAll = reset.onclick;
  function activate() {
    compare();
    reset.textContent = 'Tout afficher';
    reset.onclick = showAll;
  }
  selectors.forEach(select => select.onchange = activate);
  activate();
}
// Axonometric roof study. Coordinates are in model space, Y points up.
(() => {
  const section = document.querySelector('#metiers');
  if (!section) return;
  const rows = [...section.querySelectorAll('.row')];
  if (rows.length !== 4) return;
  const stage = document.createElement('div');
  stage.className = 'roof-stage';
  stage.setAttribute('aria-hidden','true');
  stage.innerHTML = '<canvas></canvas><div class="roof-caption"><b></b><span>Vue de principe</span></div><div class="roof-track"></div>';
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !('ResizeObserver' in window)) return;
  const labels = ['Couverture','Charpente','Isolation','Ossature bois'];
  const colors = ['#cc6e43','#ecb573','#a9c1a1','#daaa77'];
  const captions = [
    'La peau du toit et ses raccords en métal.',
    'Les pièces de bois qui portent la couverture.',
    'La couche isolante sous les pans du toit.',
    'Les montants qui dessinent les murs.'
  ];
  const list = document.createElement('div');
  list.className = 'roof-list';
  rows.forEach((row,i) => {
    const title = document.createElement('div');
    title.append([...row.childNodes].find(node=>node.nodeType===3 && node.textContent.trim()));
    const description = document.createElement('p');
    description.textContent = captions[i];
    title.append(description);
    row.insertBefore(title,row.lastElementChild);
    list.append(row);
  });
  section.append(stage,list);
  section.classList.add('roof');
  const motion = matchMedia('(prefers-reduced-motion: reduce), (max-height:459px)');
  const clamp = x => Math.max(0,Math.min(x,1));
  const ramp = x => {const t = clamp(x); return t*t*(3-2*t)};
  let width,height,frame=0,progress=0,goal=0,tilt=0,targetTilt=0,active=-1;
  function draw(p) {
    if (!width || !height) return;
    const yaw = .42 + .58*p + tilt;
    const pitch = .42 + .12*Math.sin(Math.PI*p);
    const c=Math.cos(yaw), s=Math.sin(yaw), u=Math.cos(pitch), v=Math.sin(pitch);
    const scale = Math.min(width/10.3,height/9.65);
    const faces=[];
    function project([x,y,z]) {
      const d=x*s+z*c;
      return [width/2+scale*(x*c-z*s),height*.5+scale*(d*v-(y-2.68)*u),d*u+y*v];
    }
    function beam(x,y,z,w,h,l,angle,color) {
      const a=Math.cos(angle), b=Math.sin(angle);
      const points=Array.from({length:8},(_,i)=>{
        const dx=(i&1?w:-w)/2,dy=(i&2?h:-h)/2;
        return project([x+dx*a-dy*b,y+dx*b+dy*a,z+(i&4?l:-l)/2]);
      });
      for(const [ids,light] of [[[4,5,7,6],.85],[[1,3,7,5],.69],[[2,6,7,3],1.07],[[0,4,6,2],.62],[[0,1,5,4],.52],[[0,2,3,1],.6]]) {
        const pts=ids.map(i=>points[i]);
        const [A,B,C]=pts;
        if((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])>=0) continue;
        const fill='rgb('+color.map(n=>Math.min(255,Math.round(n*light))).join(',')+')';
        faces.push({pts,fill,depth:pts.reduce((sum,pt)=>sum+pt[2],0)/4});
      }
    }
    const wood=[215,157,99],oak=[167,104,62],metal=[101,120,124];
    const lift=ramp(p*4.1),split=ramp((p-.34)*3.4),base=ramp((p-.69)*3.3);
    const y0=1.65+base*.56;
    const slope=Math.atan(.68);
    for(const side of [-1,1]){
      for(let i=0;i<7;i++) beam(2.15*side,.7,-2.52+i*.84,.16,1.56,.16,0,wood);
      for(const y of [0,1.46])beam(side*2.15,y,0,.22,.18,5.3,0,oak);
      for(let i=0;i<7;i++){
        const z=-2.52+i*.84;
        beam(1.13*side,y0+.71,z,2.82,.2,.15,-side*slope,wood);
        if(side===1)beam(0,y0-.05,z,4.52,.14,.14,0,oak);
      }
      const insulation=y0+1.01+split*.48;
      for(let i=0;i<6;i++){
        beam(1.19*side,insulation,-2.1+i*.84,2.85,.16,.81,-side*slope,[164,177,132]);
      }
      const roof=insulation+.24+lift*.92;
      for(let j=0;j<8;j++){
        const x=(j+.5)*.32;
        for(let i=0;i<12;i++){
          const tone=(i*17+j*31)%21;
          beam(side*x,roof+.81-.68*x,-2.64+i*.48,.394,.075,.472,-side*slope+.045*side,[184+tone,80+tone,46+tone]);
        }
      }
      beam(2.58*side,roof-.97,0,.14,.15,5.84,0,metal);
      if(side===1)beam(0,roof+.83,0,.16,.13,5.8,0,[209,110,62]);
    }
    ctx.clearRect(0,0,width,height);
    faces.sort((a,b)=>a.depth-b.depth);
    for(const {pts,fill} of faces){
      ctx.beginPath();
      pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle=fill;
      ctx.fill();
      ctx.strokeStyle='rgba(25,16,8,.28)';
      ctx.lineWidth=.55;
      ctx.stroke();
    }
  }
  function tick(){
    frame=0;
    progress+=(goal-progress)*.16;
    tilt+=(targetTilt-tilt)*.14;
    const moving = Math.abs(goal-progress)+Math.abs(tilt-targetTilt)>.001;
    if (!moving) { progress=goal; tilt=targetTilt; }
    draw(progress);
    if (moving) schedule();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(tick)}
  let hover = -1, focused = -1;
  function update(){
    if(motion.matches){
      section.classList.remove('animated');
      cancelAnimationFrame(frame); frame=0;
      return;
    }
    section.classList.add('animated');
    const box=list.getBoundingClientRect();
    const narrow=innerWidth<=800;
    if (!box.height) return;
    const start=box.height/8;
    goal=clamp(((narrow?innerHeight*.67:innerHeight*.5)-box.top-start)/(box.height-2*start));
    if (focused >= 0) goal = focused/3;
    else if (hover >= 0) goal = hover/3;
    const index=Math.round(goal*3);
    if(index!==active){
      active=index;
      stage.querySelector('b').textContent='0'+(index+1)+' / '+labels[index];
      stage.style.setProperty('--accent',colors[index]);
      rows.forEach((row,i)=>row.classList.toggle('current',i===index));
    }
    stage.style.setProperty('--progress',String(.25+goal*.75));
    if (box.bottom>0 && box.top<innerHeight*1.5) schedule();
    else { cancelAnimationFrame(frame); frame=0; progress=goal; }
  }
  rows.forEach((row, index) => {
    row.addEventListener('focus', () => {
      if (row.matches(':focus-visible')) { focused = index; update(); }
    });
    row.addEventListener('blur', () => { focused = -1; update(); });
    row.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') { hover = index; update(); }
    });
    row.addEventListener('pointerleave', () => { hover = -1; update(); });
  });
  const observer=new ResizeObserver(()=>{
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    update();
  });
  observer.observe(canvas);
  stage.onpointermove=e=>{
    if(motion.matches||e.pointerType!=='mouse')return;
    const r=stage.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width;
    targetTilt=(x-.5)*.45;
    stage.style.setProperty('--x',x*100+'%');
    stage.style.setProperty('--y',(e.clientY-r.top)/r.height*100+'%');
    schedule();
  };
  stage.onpointerleave=()=>{targetTilt=0;if(!motion.matches)schedule()};
  addEventListener('scroll', () => {
    hover = -1;
    if (focused >= 0 && !rows[focused].matches(':focus-visible')) focused = -1;
    update();
  },{passive:true});
  addEventListener('resize',update);
  motion.addEventListener('change',update);
  update();
})();
