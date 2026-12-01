/* carrossel de vídeos */
(()=>{
  const stage=document.querySelector('.stage'),slides=[...stage.children],vids=slides.map(s=>s.firstElementChild),
        dots=document.querySelector('.dots'),sound=document.querySelector('.sound'),n=slides.length;
  let cur=0,muted=true,visible=false;
  slides.forEach((_,i)=>{const d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Vídeo '+(i+1));d.onclick=()=>go(i);dots.appendChild(d)});
  function play(){
    vids.forEach((v,i)=>{
      if(i===cur&&visible){v.muted=muted;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})})}else v.pause();
    });
  }
  function draw(){
    const w=slides[0].offsetWidth,step=w*(innerWidth<760?.72:.84);
    slides.forEach((s,i)=>{
      let o=((i-cur)%n+n)%n;if(o>n/2)o-=n;
      const a=Math.abs(o);
      s.style.transform=`translateX(${o*step}px) scale(${a===0?1:a===1?.82:.68})`;
      s.style.zIndex=10-a;
      /* laterais com blur de 50% até chegarem ao centro */
      s.style.filter=a?'blur(5px)':'none';
      s.style.opacity=a>2?0:a===2?.55:a===1?.85:1;
      s.style.pointerEvents=a>2?'none':'auto';
      s.classList.toggle('on',a===0);
      if(a<=1&&visible)vids[i].preload='auto';
    });
    [...dots.children].forEach((d,i)=>d.classList.toggle('on',i===cur));
  }
  function go(i){const next=(i+n)%n;if(next!==cur)vids[next].currentTime=0;cur=next;draw();play()}
  vids.forEach(v=>v.addEventListener('ended',()=>go(cur+1)));
  document.querySelector('.prev').onclick=()=>go(cur-1);
  document.querySelector('.next').onclick=()=>go(cur+1);
  sound.onclick=()=>{muted=!muted;sound.textContent=muted?'Ativar som':'Desativar som';sound.setAttribute('aria-pressed',!muted);play()};
  let x0=null,moved=false;
  stage.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false});
  addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40){moved=true;go(cur+(dx<0?1:-1))}});
  addEventListener('pointercancel',()=>x0=null);
  slides.forEach((s,i)=>s.addEventListener('click',()=>{if(moved)return;if(i!==cur)go(i);else{const v=vids[i];v.paused?v.play():v.pause()}}));
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;draw();play()},{threshold:.35}).observe(stage);
  addEventListener('resize',draw);draw();
})();
/* ampliar fotos */
(()=>{
  const l=document.querySelector('.light'),img=l.querySelector('img');
  document.querySelectorAll('.shot').forEach(b=>b.onclick=()=>{const i=b.firstElementChild;img.src=i.src;img.alt=i.alt;l.hidden=false});
  l.onclick=()=>l.hidden=true;addEventListener('keydown',e=>{if(e.key==='Escape')l.hidden=true});
})();
/* partículas douradas */
(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const c=document.getElementById('sparks'),x=c.getContext('2d');let W,H,P=[];
  const rs=()=>{W=c.width=innerWidth;H=c.height=innerHeight};rs();addEventListener('resize',rs);
  for(let i=0,n=Math.min(22,innerWidth/30|0);i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.5+.4,v:Math.random()*.2+.08,a:Math.random()*6.28});
  (function f(){x.clearRect(0,0,W,H);P.forEach(p=>{p.y-=p.v;p.a+=.01;p.x+=Math.sin(p.a)*.25;if(p.y<-5){p.y=H+5;p.x=Math.random()*W}
    x.beginPath();x.arc(p.x,p.y,p.r,0,6.28);x.fillStyle='rgba(190,148,70,'+(.22+.12*Math.sin(p.a*3))+')';x.fill()});requestAnimationFrame(f)})();
})();

/* agendamento: envia os dados para o WhatsApp */
(()=>{
  const f=document.querySelector('.agenda'),{nome,procedimento,data,horario}=f.elements;
  const d=new Date(),p=v=>String(v).padStart(2,'0');
  data.min=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
  function check(){
    nome.setCustomValidity(nome.value.trim().split(/\s+/).length<2?'Digite seu nome e sobrenome.':'');
    data.setCustomValidity(data.value&&new Date(data.value+'T12:00').getDay()===0?'Domingo não há atendimento. Escolha de segunda a sábado.':'');
  }
  f.addEventListener('input',check);f.addEventListener('change',check);
  f.addEventListener('submit',e=>{
    e.preventDefault();check();
    if(!f.reportValidity())return;
    const dia=data.value.split('-').reverse().join('/');
    const msg=`Olá, vim pela sua LinkPage e desejo agendamento para data ${dia} e horário ${horario.value}.\n\nNome completo: ${nome.value.trim()}\nProcedimento desejado: ${procedimento.value}`;
    location.href='https://wa.me/5573999154463?text='+encodeURIComponent(msg);
  });
  check();
})();
