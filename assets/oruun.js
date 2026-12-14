(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // The archive is navigated by resonant nodes, not a conventional page menu.
  const viewNames = {
    imprint: ['ORIGIN / IMPRESSION', 'FORM IS TEMPORARY', 'LISTENING FOR FORM'],
    work: ['ARTIFACTS / FOUR KNOWN', 'CONSTRUCTIONS THAT ANSWER', 'READING ARTIFACTS'],
    substrate: ['INTERNAL SUBSTRATE', 'INSTRUMENTS ARE TEMPORARY', 'MAPPING THE SUBSTRATE'],
    time: ['TEMPORAL DEPOSITS', 'A MIND IS SEDIMENT', 'READING THE DEPOSITS'],
    transmit: ['OPEN CHANNEL', 'RESPONSE IS POSSIBLE', 'CHANNEL OPEN']
  };
  const signalButtons = $$('.signal');
  const views = $$('.view');
  const metaLeft = $('#metaLeft');
  const metaRight = $('#metaRight');
  const statusText = $('#statusText');

  function changeView(name) {
    if (!viewNames[name]) return;
    views.forEach(view => {
      const active = view.dataset.view === name;
      view.hidden = !active;
      view.classList.toggle('active', active);
    });
    signalButtons.forEach(button => {
      const active = button.dataset.target === name;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    [metaLeft.textContent, metaRight.textContent, statusText.textContent] = viewNames[name];
  }

  signalButtons.forEach(button => button.addEventListener('click', () => changeView(button.dataset.target)));
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.matches('input,textarea,select')) return;
    const keys = {'1':'imprint','2':'work','3':'substrate','4':'time','5':'transmit'};
    if (keys[event.key]) changeView(keys[event.key]);
  });

  // Artifact records: a selected construction changes the matter in the right-hand chamber.
  const artifacts = {
    meme: {
      type:'RETRIEVAL SYSTEM / 2026', id:'A—01', title:'Meme RAG',
      description:'Natural-language meme search combining OCR, generated metadata, and vector retrieval. Text IDs and perceptual hashes suppress duplicates across ingestion and search.',
      stack:['EasyOCR','Sentence Transformers','ChromaDB','Groq','Gradio'],
      operation:'SEMANTIC IMAGE RETRIEVAL', output:'SEARCHABLE MEME INDEX',
      links:[['SOURCE REPOSITORY ↗','https://github.com/syednajum/meme_rag'],['LIVE INSTANCE ↗','https://syednajum-meme-rag.hf.space/']]
    },
    url: {
      type:'RESEARCH AUTOMATION / 2026', id:'A—02', title:'Legal Commentary URL Discovery',
      description:'Automates title-based discovery for legal commentary. Redirect-aware matching, retries, incremental saves, resumable processing, and a live progress dashboard make browser retrieval observable and restartable.',
      stack:['Python','Selenium','pandas','Browser Automation'],
      operation:'TITLE-BASED URL RESOLUTION', output:'RESUMABLE DISCOVERY PIPELINE',
      links:[['SOURCE REPOSITORY ↗','https://github.com/syednajum/URL-Scraper']]
    },
    tabnet: {
      type:'INTERPRETABLE MACHINE LEARNING / 2025', id:'A—03', title:'Heart Disease Prediction',
      description:'Compared Logistic Regression, SVM, Random Forest, and TabNet on the UCI Cleveland dataset. TabNet reached 88.5% test accuracy and 0.88 F1; SHAP was used to interpret model behaviour.',
      stack:['PyTorch-TabNet','scikit-learn','SHAP','UCI Cleveland'],
      operation:'TABULAR CLASSIFICATION', output:'88.5% ACCURACY / 0.88 F1',
      links:[['SOURCE REPOSITORY ↗','https://github.com/syednajum/TabNet-CVD']]
    },
    automl: {
      type:'AUTOMATED MACHINE LEARNING / 2025', id:'A—04', title:'Mental Disorder Classification',
      description:'A multiclass classification workflow using Azure AutoML. The strongest VotingEnsemble achieved 80.33% accuracy and 0.9576 macro AUC.',
      stack:['Azure AutoML','VotingEnsemble','Classification'],
      operation:'MULTICLASS CLASSIFICATION', output:'80.33% ACCURACY / 0.9576 AUC',
      links:[['SOURCE REPOSITORY ↗','https://github.com/syednajum/mental-disorder-classification']]
    }
  };
  const detail = {
    type:$('#detailType'), id:$('#detailId'), title:$('#detailTitle'), desc:$('#detailDescription'),
    stack:$('#detailStack'), metrics:$('#detailMetrics'), links:$('#detailLinks')
  };
  $$('.artifact').forEach(button => button.addEventListener('click', () => {
    const data = artifacts[button.dataset.project];
    if (!data) return;
    $$('.artifact').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    detail.type.textContent = data.type;
    detail.id.textContent = data.id;
    detail.title.textContent = data.title;
    detail.desc.textContent = data.description;
    detail.stack.replaceChildren(...data.stack.map(tag => {
      const node = document.createElement('span'); node.textContent = tag; return node;
    }));
    detail.metrics.replaceChildren(...[
      ['OPERATION', data.operation], ['OUTPUT', data.output]
    ].map(([label, value]) => {
      const node = document.createElement('span');
      const key = document.createElement('b'); key.textContent = value;
      node.append(document.createTextNode(label), key); return node;
    }));
    detail.links.replaceChildren(...data.links.map(([label, href]) => {
      const link = document.createElement('a'); link.href = href; link.target = '_blank'; link.rel = 'noopener'; link.textContent = label; return link;
    }));
    detail.title.animate?.([{opacity:.35, transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'cubic-bezier(.16,1,.3,1)'});
  }));

  // Substrate nodes reveal the technologies that compose each capability.
  const substrates = {
    retrieval:['α','Language & retrieval','RAG · embeddings · semantic search · Milvus · ChromaDB · Sentence Transformers · Transformers · document chunking · OCR · EasyOCR · Groq'],
    engineering:['β','Engineering','Python · SQL · FastAPI · PostgreSQL · SQLAlchemy · Docker · Git · Linux · Gradio'],
    learning:['γ','Learning & evaluation','scikit-learn · pandas · NumPy · PyTorch-TabNet · SHAP · Azure AutoML · model evaluation'],
    automation:['δ','Automation','Playwright · Selenium · browser workflows · retry logic · resumable processing · data extraction']
  };
  $$('.substrate-node').forEach(button => button.addEventListener('click', () => {
    const [code, title, description] = substrates[button.dataset.substrate];
    $$('.substrate-node').forEach(node => node.classList.toggle('active', node === button));
    $('#substrateReadout .readout-index').textContent = `SUBSTRATE ${code}`;
    $('#substrateReadout h3').textContent = title;
    $('#substrateReadout p').textContent = description;
  }));

  // A field of non-orientable-looking curves: the background behaves more like tissue than stars.
  const fieldCanvas = $('#membrane');
  if (fieldCanvas) {
    const ctx = fieldCanvas.getContext('2d', {alpha:true});
    let width = 0, height = 0, dpr = 1, frame = 0;
    const pointer = {x:.5,y:.5,active:false};
    const seeds = Array.from({length:42}, (_,i) => ({
      angle: i * 2.3999632297,
      radius: .12 + ((i * 37) % 83) / 100,
      speed: .00009 + (i % 7) * .000018,
      phase: i * 1.73,
      layer: i % 4
    }));
    function resizeField() {
      width = innerWidth; height = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.6);
      fieldCanvas.width = Math.round(width*dpr); fieldCanvas.height = Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    function renderField() {
      ctx.clearRect(0,0,width,height);
      const t = reduced ? 0 : frame;
      const cx = width * (.5 + (pointer.x-.5) * (pointer.active ? .035 : .008));
      const cy = height * (.49 + (pointer.y-.5) * (pointer.active ? .035 : .008));
      const scale = Math.min(width,height);
      // Nested membranes, each with a different phase and slight asymmetry.
      for (let band=0; band<8; band++) {
        const rx = scale*(.12 + band*.037), ry=scale*(.16 + band*.028);
        ctx.beginPath();
        for(let k=0;k<=180;k++){
          const a=k/180*Math.PI*2;
          const warp = Math.sin(a*3+band*.63+t*.004)*scale*.012 + Math.cos(a*5-band*.4-t*.003)*scale*.007;
          const pinch = Math.exp(-Math.pow((a-Math.PI*1.35)/.65,2))*scale*.025;
          const x=cx+Math.cos(a)*(rx+warp-pinch)+Math.sin(a*2+t*.002)*scale*.008;
          const y=cy+Math.sin(a)*(ry+warp*.8)+Math.cos(a*3-t*.002)*scale*.009;
          if(!k)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
        ctx.closePath();ctx.strokeStyle=band%3===0?'rgba(141,235,214,.12)':band%3===1?'rgba(168,140,255,.10)':'rgba(241,183,120,.07)';ctx.lineWidth=band%3===0?1:.65;ctx.stroke();
      }
      const points=seeds.map((s,i)=>{
        const angle=s.angle+t*s.speed*50;
        const r=scale*s.radius*(.30 + .035*Math.sin(t*.006+s.phase));
        const tug=pointer.active?Math.max(0,1-Math.hypot(pointer.x*width-cx,pointer.y*height-cy)/(scale*.5)):0;
        const x=cx+Math.cos(angle)*(r+tug*scale*.06)+Math.sin(angle*2+s.phase)*scale*.018;
        const y=cy+Math.sin(angle)*(r*.72+tug*scale*.05)+Math.cos(angle*3-s.phase)*scale*.012;
        return {x,y,layer:s.layer,i};
      });
      // Connections appear only when the membrane has enough affinity.
      ctx.lineWidth=.7;
      for(let i=0;i<points.length;i++){
        for(let j=i+1;j<points.length;j++){
          const a=points[i],b=points[j],dist=Math.hypot(a.x-b.x,a.y-b.y);
          if(dist<scale*.16 && ((a.i*7+b.i*11)%5!==0)){
            ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2+Math.sin(t*.003+i)*10,(a.y+b.y)/2+Math.cos(t*.003+j)*10,b.x,b.y);
            ctx.strokeStyle=dist<scale*.08?'rgba(141,235,214,.18)':'rgba(168,140,255,.075)';ctx.stroke();
          }
        }
      }
      points.forEach(p=>{
        ctx.beginPath();ctx.arc(p.x,p.y,p.layer===0?2:1.2,0,Math.PI*2);
        ctx.fillStyle=p.layer===0?'rgba(241,183,120,.8)':p.layer===1?'rgba(141,235,214,.68)':'rgba(168,140,255,.58)';ctx.fill();
      });
      if(!reduced){frame++;requestAnimationFrame(renderField);}
    }
    window.addEventListener('resize',resizeField,{passive:true});
    window.addEventListener('pointermove',e=>{pointer.x=e.clientX/width;pointer.y=e.clientY/height;pointer.active=true;},{passive:true});
    window.addEventListener('pointerleave',()=>{pointer.active=false;});
    resizeField();renderField();
  }

  // Portrait pixels leave a dispersed state and settle into the uploaded photograph.
  const portrait = $('#portraitPixels');
  const source = $('#portraitSource');
  const stability = $('#stability');
  const reform = $('#reformTrigger');
  if (portrait && source) {
    const pctx=portrait.getContext('2d',{alpha:true});
    const off=document.createElement('canvas');off.width=56;off.height=80;
    const octx=off.getContext('2d',{willReadFrequently:true});
    let cells=[], start=0, raf=0, loaded=false;
    function seeded(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);}
    function prepare(){
      if(!source.naturalWidth)return;
      octx.clearRect(0,0,56,80);
      const ratio=Math.min(56/source.naturalWidth,80/source.naturalHeight);
      const w=source.naturalWidth*ratio,h=source.naturalHeight*ratio;
      octx.drawImage(source,(56-w)/2,(80-h)/2,w,h);
      const pixels=octx.getImageData(0,0,56,80).data;
      cells=[];
      for(let y=0;y<80;y++)for(let x=0;x<56;x++){
        const idx=(y*56+x)*4,a=pixels[idx+3]/255;
        if(a<.04)continue;
        const n=y*56+x;
        const tx=x*portrait.width/56,ty=y*portrait.height/80;
        const sx=seeded(n+13)*portrait.width,sy=seeded(n+87)*portrait.height;
        cells.push({tx,ty,sx,sy,color:`rgba(${pixels[idx]},${pixels[idx+1]},${pixels[idx+2]},${a})`,delay:seeded(n+501)*.24,phase:seeded(n+713)*Math.PI*2});
      }
      loaded=true;reformPixels();
    }
    function reformPixels(){
      if(!loaded)return;
      start=performance.now();if(raf)cancelAnimationFrame(raf);
      if(reform){reform.classList.add('reforming');reform.setAttribute('aria-label','Reconstructing portrait');}
      const duration=reduced?1:3600;
      function draw(now){
        const progress=Math.min(1,(now-start)/duration);
        pctx.clearRect(0,0,portrait.width,portrait.height);
        // Pixel positions move by a curved route, rather than a linear fade-in.
        for(const cell of cells){
          const local=Math.max(0,Math.min(1,(progress-cell.delay)/(1-cell.delay)));
          const eased=1-Math.pow(1-local,3);
          const drift=Math.sin(cell.phase+progress*8)*(1-eased)*25;
          const x=cell.sx+(cell.tx-cell.sx)*eased+drift;
          const y=cell.sy+(cell.ty-cell.sy)*eased+Math.cos(cell.phase+progress*7)*(1-eased)*25;
          pctx.globalAlpha=Math.min(1,local*1.3);
          pctx.fillStyle=cell.color;
          pctx.fillRect(x,y,portrait.width/56+.35,portrait.height/80+.35);
        }
        pctx.globalAlpha=1;
        const percent=Math.round(progress*100);
        if(stability)stability.textContent=`— ${String(percent).padStart(2,'0')}%`;
        if(progress<1&&!reduced){raf=requestAnimationFrame(draw);}else{
          pctx.globalAlpha=1;
          if(reform){reform.classList.remove('reforming');reform.setAttribute('aria-label','Reform portrait imprint');}
          if(stability)stability.textContent='— 100%';
        }
      }
      raf=requestAnimationFrame(draw);
    }
    source.addEventListener('load',prepare,{once:true});
    if(source.complete&&source.naturalWidth)prepare();
    reform?.addEventListener('click',reformPixels);
  }

  // Replace a localised wall-clock placeholder with a nonhuman pulse count.
  const pulse=$('#systemPulse');
  if(pulse&&!reduced){let n=741;setInterval(()=>{n=(n+1)%9999;pulse.textContent=`FIELD COHERENCE: ${n%17===0?'SHIFTING':'STABLE'} · ${String(n).padStart(4,'0')}`;},4600);}
})();
