(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  // Pointer aura and page progress.
  const aura = $('.cursor-aura');
  if (aura && matchMedia('(pointer:fine)').matches) {
    let ax = -300, ay = -300;
    window.addEventListener('pointermove', e => { ax = e.clientX; ay = e.clientY; aura.style.opacity = '.9'; aura.style.left = `${ax}px`; aura.style.top = `${ay}px`; }, {passive:true});
    document.addEventListener('pointerleave', () => aura.style.opacity = '0');
  }
  const progress = $('.scroll-progress span');
  let scrollQueued = false;
  const updateProgress = () => {
    if (scrollQueued) return; scrollQueued = true;
    requestAnimationFrame(() => { const max = document.documentElement.scrollHeight - innerHeight; if (progress) progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`; scrollQueued = false; });
  };
  addEventListener('scroll', updateProgress, {passive:true}); updateProgress();

  // Constellation atmosphere: softly connected points react to pointer position.
  function constellation(canvas, options = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let w=0,h=0,dpr=1,raf=0,points=[],mouse={x:-1000,y:-1000};
    const count = options.count || 76, distance = options.distance || 115, color = options.color || '114,227,210';
    function resize(){ const rect=canvas.getBoundingClientRect(); w=rect.width;h=rect.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);points=Array.from({length:Math.round(w*h/15000)+count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.18,vy:(Math.random()-.5)*.18,r:Math.random()*1.5+.4,phase:Math.random()*6}));draw(true); }
    function draw(staticFrame=false){ctx.clearRect(0,0,w,h);points.forEach(p=>{if(!staticFrame&&!reduced){p.x+=p.vx;p.y+=p.vy;p.phase+=.006;}if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;const dx=p.x-mouse.x,dy=p.y-mouse.y,d=Math.hypot(dx,dy);if(d<130&&!staticFrame){p.x+=dx/d*(130-d)*.0012;p.y+=dy/d*(130-d)*.0012;}});for(let i=0;i<points.length;i++){for(let j=i+1;j<points.length;j++){const a=points[i],b=points[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<distance){ctx.strokeStyle=`rgba(${color},${(1-d/distance)*.22})`;ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}}points.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=i%13===0?'rgba(255,120,104,.8)':`rgba(${color},.65)`;ctx.fill();});if(!staticFrame&&!reduced)raf=requestAnimationFrame(()=>draw(false));}
    canvas.parentElement?.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top;},{passive:true});canvas.parentElement?.addEventListener('pointerleave',()=>{mouse.x=-1000;mouse.y=-1000;});const ro=new ResizeObserver(()=>{cancelAnimationFrame(raf);resize();});ro.observe(canvas.parentElement||canvas);resize();
  }
  constellation($('#atmosphere'),{count:100,distance:130,color:'114,227,210'});
  constellation($('#contactField'),{count:70,distance:105,color:'128,174,252'});

  // Pixel reconstruction of the portrait. Tile positions resolve from a dispersed field.
  const portraitCanvas=$('#portraitPixels'), portraitImage=new Image(); portraitImage.src='assets/img/najum-portrait.webp';
  const shell=$('.portrait-shell'); let buildFrame=0, buildRAF=0, portraitTiles=[];
  function buildPortrait(){ if(!portraitCanvas||!shell||!portraitImage.complete||!portraitImage.naturalWidth)return;cancelAnimationFrame(buildRAF);shell.classList.remove('complete');portraitCanvas.style.opacity='1';const rect=shell.getBoundingClientRect();const cssW=Math.max(1,rect.width),cssH=Math.max(1,rect.height),dpr=Math.min(devicePixelRatio||1,2);portraitCanvas.width=Math.round(cssW*dpr);portraitCanvas.height=Math.round(cssH*dpr);portraitCanvas.style.width=`${cssW}px`;portraitCanvas.style.height=`${cssH}px`;const ctx=portraitCanvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);const tile=7,gap=1.2,cols=Math.ceil(cssW/tile),rows=Math.ceil(cssH/tile);const crop=Math.max(cssW/portraitImage.naturalWidth,cssH/portraitImage.naturalHeight),sw=cssW/crop,sh=cssH/crop,sx=(portraitImage.naturalWidth-sw)/2,sy=(portraitImage.naturalHeight-sh)*.22;const temp=document.createElement('canvas');temp.width=cols;temp.height=rows;const tctx=temp.getContext('2d',{willReadFrequently:true});tctx.drawImage(portraitImage,sx,sy,sw,sh,0,0,cols,rows);const pixels=tctx.getImageData(0,0,cols,rows).data;portraitTiles=[];for(let y=0;y<rows;y++){for(let x=0;x<cols;x++){const i=(y*cols+x)*4;const alpha=pixels[i+3]/255;if(alpha<.1)continue;const delay=Math.random()*.52+(Math.hypot(x-cols/2,y-rows/2)/Math.hypot(cols/2,rows/2))*.24;portraitTiles.push({x:x*tile,y:y*tile,c:`rgba(${pixels[i]},${pixels[i+1]},${pixels[i+2]},${alpha})`,delay,scatter:(Math.random()-.5)*cssW*.9,scatterY:(Math.random()-.5)*cssH*.9});}}portraitTiles.sort(()=>Math.random()-.5);const start=performance.now();const duration=1500;function frame(now){const p=Math.min(1,(now-start)/duration);const ease=1-Math.pow(1-p,3);ctx.clearRect(0,0,cssW,cssH);for(const t of portraitTiles){const local=Math.max(0,Math.min(1,(p-t.delay*.5)/(1-t.delay*.5)));const e=1-Math.pow(1-local,3);const x=t.x+(t.scatter*(1-e)),y=t.y+(t.scatterY*(1-e));ctx.globalAlpha=Math.max(0,Math.min(1,local*1.5));ctx.fillStyle=t.c;ctx.fillRect(Math.round(x),Math.round(y),tile-gap,tile-gap);}ctx.globalAlpha=1;if(p<1){buildRAF=requestAnimationFrame(frame);}else{ctx.clearRect(0,0,cssW,cssH);shell.classList.add('complete');portraitCanvas.classList.add('built');}}buildRAF=requestAnimationFrame(frame);}
  if(portraitImage.complete)buildPortrait();else portraitImage.addEventListener('load',buildPortrait,{once:true});
  $('#rebuildPortrait')?.addEventListener('click',()=>{portraitCanvas?.classList.remove('built');buildPortrait();});
  const shellObserver=new ResizeObserver(()=>{if(portraitImage.complete)buildPortrait();});if(shell)shellObserver.observe(shell);

  // Project archive filter.
  const filterButtons=$$('.filter'),projectCards=$$('.project-card');
  filterButtons.forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.filter;filterButtons.forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});projectCards.forEach(card=>{const show=key==='all'||card.dataset.category===key;card.hidden=!show;});}));

  // Interactive capability map.
  const capabilities={
    retrieval:{code:'01',name:'Language & retrieval',description:'Connecting language models to the right source material through semantic chunking, embeddings, and retrieval.',tags:['RAG','Embeddings','Semantic Search','Milvus','ChromaDB','Sentence Transformers','OCR','EasyOCR','Groq']},
    engineering:{code:'02',name:'Engineering & systems',description:'Building the services and data foundations that keep AI workflows usable, maintainable, and observable.',tags:['Python','SQL','FastAPI','PostgreSQL','SQLAlchemy','Docker','Git','Linux','Gradio']},
    learning:{code:'03',name:'Machine learning & evaluation',description:'Training, comparing, and interpreting models with an emphasis on evidence, baselines, and meaningful metrics.',tags:['scikit-learn','pandas','NumPy','PyTorch-TabNet','SHAP','Azure AutoML','Model Evaluation']},
    automation:{code:'04',name:'Browser automation & data acquisition',description:'Automating real-world information retrieval with robust navigation, retries, incremental persistence, and resumability.',tags:['Playwright','Selenium','Browser Automation','Retries','Resumable Workflows','Data Validation']}
  };
  $$('.cap-node').forEach(button=>button.addEventListener('click',()=>{const item=capabilities[button.dataset.cap];if(!item)return;$$('.cap-node').forEach(n=>n.classList.toggle('active',n===button));$('#capCode').textContent=item.code;$('#capName').textContent=item.name;$('#capDescription').textContent=item.description;$('#capTags').innerHTML=item.tags.map(tag=>`<span>${tag}</span>`).join('');}));

  // Mobile navigation.
  const menu=$('.menu-button'),nav=$('.nav');menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');});$$('.nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');}));

  // Scroll reveal; reduced-motion preference disables the transition entirely.
  const revealTargets=$$('.intro-grid,.signal-strip,.work-heading,.project-card,.stack-heading,.capability-map,.capability-detail,.journey-heading,.timeline-entry,.education-footer,.contact-heading');
  if('IntersectionObserver'in window&&!reduced){revealTargets.forEach((el,i)=>{el.classList.add('reveal');if(el.classList.contains('project-card'))el.style.transitionDelay=`${(i%2)*80}ms`;});const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');io.unobserve(entry.target);}}),{threshold:.12});revealTargets.forEach(el=>io.observe(el));}

  // Subtle pointer tilt on wide screens, no forced motion on touch devices.
  if(matchMedia('(pointer:fine)').matches){projectCards.forEach(card=>{card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.setProperty('--mx',`${x*100}%`);card.style.setProperty('--my',`${y*100}%`);card.style.transform=`perspective(900px) rotateX(${(0.5-y)*2.2}deg) rotateY(${(x-.5)*2.5}deg) translateY(-2px)`;});card.addEventListener('pointerleave',()=>{card.style.transform='';});});}
})();
