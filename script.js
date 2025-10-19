// Heart particle explosion + floating words + music control
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d', { alpha: true });
let W = canvas.width = innerWidth;
let H = canvas.height = innerHeight;
window.addEventListener('resize', ()=>{W=canvas.width=innerWidth;H=canvas.height=innerHeight;setupParticles()})

const particles = [];
const floatingTexts = [];
const phrases = ["20/10 vui vẻ","Yêu em nhiều","Forever Xi","Chill thôi","Anh ở đây"];
const center = ()=>({x: W/2, y: H/2});
const rand = (a,b)=> Math.random()*(b-a)+a;

function heartPoint(t, scale=1){
  // parametric heart (classic)
  const x = 16*Math.pow(Math.sin(t),3);
  const y = 13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);
  return {x: scale*x, y: -scale*y};
}

function setupParticles(){
  particles.length=0;
  // create radial particles along heart shape
  const s = Math.min(W,H)/28;
  for(let i=0;i<600;i++){
    const t = (Math.PI*2)*(i/600);
    const p = heartPoint(t, s);
    const cx = W/2 + p.x + rand(-6,6);
    const cy = H/2 + p.y + rand(-6,6);
    const speed = rand(0.4,2.8);
    const angle = Math.atan2(cy - H/2, cx - W/2) + rand(-0.8,0.8);
    particles.push({
      x: W/2, y: H/2,
      tx: cx, ty: cy,
      vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed,
      r: rand(0.8,2.6), life: rand(90,240),
      hue: Math.floor(rand(320,350))
    });
  }
  // floating text bursts
  floatingTexts.length=0;
  for(let i=0;i<12;i++){
    floatingTexts.push({
      text: phrases[i%phrases.length],
      x: W/2 + rand(-220,220),
      y: H/2 + rand(-160,160),
      a: 1, vy: rand(-0.3,-1.0), scale: rand(0.9,1.5),
      life: rand(160,380)
    });
  }
}

let tick=0;
function draw(){
  tick++;
  ctx.clearRect(0,0,W,H);
  // soft background glow
  const g = ctx.createRadialGradient(W/2,H/2,10,W/2,H/2,Math.max(W,H)/1.1);
  g.addColorStop(0,'rgba(255,60,140,0.06)');
  g.addColorStop(0.5,'rgba(0,0,0,0.9)');
  ctx.fillStyle=g;
  ctx.fillRect(0,0,W,H);

  // draw particles
  for(let i=particles.length-1;i>=0;i--){
    const p = particles[i];
    // move
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.995; p.vy *= 0.995;
    p.life--;
    // color and size pulse
    const alpha = Math.max(0, Math.min(1, p.life/220));
    ctx.beginPath();
    ctx.fillStyle = `hsla(${p.hue},85%,60%,${0.95*alpha})`;
    ctx.arc(p.x, p.y, p.r*(1+Math.sin(tick*0.06+p.r)), 0, Math.PI*2);
    ctx.fill();
    if(p.life<=0) particles.splice(i,1);
  }

  // heartbeat core (growing/contracting)
  const pulse = 1 + 0.08*Math.sin(tick*0.25);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(W/2,H/2);
  ctx.scale(pulse,pulse);
  // draw many small strokes to make 3D-ish heart
  for(let t=0;t<Math.PI*2;t+=0.14){
    const pt = heartPoint(t, Math.min(W,H)/28);
    ctx.beginPath();
    ctx.strokeStyle = `hsla(${320+30*Math.sin(tick*0.05+t)},80%,60%,0.12)`;
    ctx.lineWidth = 1.2;
    ctx.moveTo(pt.x*0.98, pt.y*0.98);
    ctx.lineTo(pt.x*1.12, pt.y*1.12);
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';

  // draw floating texts
  ctx.font = `${Math.max(12, Math.floor(Math.min(W,H)/35))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  for(let i=floatingTexts.length-1;i>=0;i--){
    const f = floatingTexts[i];
    f.y += f.vy;
    f.life--;
    f.a = Math.max(0, f.life/300);
    ctx.save();
    ctx.globalAlpha = f.a*0.95;
    ctx.fillStyle = `rgba(255,255,255,${0.85*f.a})`;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
    if(f.life<=0) floatingTexts.splice(i,1);
  }

  // occasionally spawn sparkles
  if(Math.random()<0.08 && particles.length<1200){
    for(let i=0;i<12;i++){
      const angle = Math.random()*Math.PI*2;
      particles.push({
        x: W/2 + Math.cos(angle)*rand(10,30),
        y: H/2 + Math.sin(angle)*rand(10,30),
        vx: Math.cos(angle)*rand(1.8,4.2),
        vy: Math.sin(angle)*rand(1.8,4.2),
        r: rand(0.7,1.6),
        life: rand(40,160),
        hue: Math.floor(rand(320,360))
      });
    }
  }

  // keep some heart outline strokes for depth
  ctx.save();
  ctx.translate(W/2,H/2);
  ctx.beginPath();
  for(let t=0;t<Math.PI*2;t+=0.05){
    const pt = heartPoint(t, Math.min(W,H)/28);
    ctx.lineTo(pt.x, pt.y);
  }
  ctx.closePath();
  ctx.lineWidth=1;
  ctx.strokeStyle = 'rgba(255,120,170,0.06)';
  ctx.stroke();
  ctx.restore();

  requestAnimationFrame(draw);
}

// music control + autoplay attempt
const bgm = document.getElementById('bgm');
const playBtn = document.getElementById('playBtn');
function tryAutoplay(){
  // try to play (some browsers block autoplay with audio unmuted)
  bgm.play().then(()=>{
    playBtn.style.display='none';
  }).catch(()=>{
    // show play button so user can start audio
    playBtn.style.display='inline-block';
  });
}
playBtn.addEventListener('click', ()=>{
  bgm.play();
  playBtn.style.display='none';
});

// init
setupParticles();
draw();
tryAutoplay();
