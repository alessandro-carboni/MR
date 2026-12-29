(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const random = (a,b) => a + Math.random()*(b-a);
  const pick = list => list[Math.floor(Math.random()*list.length)];
  const clamp = (x,lo,hi) => Math.max(lo,Math.min(x,hi));
  const rect = el => el.getBoundingClientRect();
  const here = el => {
    const {x,y,width,height} = rect(el);
    return {x:x+width/2,y:y+height/2};
  };
  document.querySelectorAll('[data-icon]').forEach(e => e.innerHTML=icons[e.dataset.icon]);
  $('cat1').innerHTML=cat(false);
  $('cat2').innerHTML=cat(true);
  const panel=$('window'), shell=$('shell'), no=$('no');
  const cats=[$('cat1'),$('cat2')];
  let page='invite', tries=0, prize='', busy=false;
  let scanFrame=0, timer=0, pending=0, surpriseTimer=0, nextHit=0;
  let sound=false, audio;
  const intro=$('line').innerHTML;

  // Short, user-enabled arcade button effects.
  function blip(from,to,duration=.12,type='square') {
    if (!audio || !sound) return;
    if (audio.state==='suspended') audio.resume().catch(()=>{});
    const now=audio.currentTime, tone=audio.createOscillator(), gain=audio.createGain();
    tone.type=type;
    tone.frequency.setValueAtTime(from,now);
    tone.frequency.exponentialRampToValueAtTime(to,now+duration);
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.exponentialRampToValueAtTime(type==='square'?.035:.105,now+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    tone.connect(gain); gain.connect(audio.destination);
    tone.start(now); tone.stop(now+duration+.01);
  }
  $('sound').addEventListener('click',()=>{
    try {
      if (!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
      sound=!sound;
      $('sound').setAttribute('aria-pressed',String(sound));
      $('sound').title=(sound?'Disattiva':'Attiva')+' gli effetti sonori';
      blip(290,970,.19,'triangle');
    } catch { $('sound').hidden=true; }
  });
  const bounce='cubic-bezier(.18,.95,.32,1.34)';
  function tween(el,frames,duration,easing='ease-out',delay=0) {
    if (reduce.matches || !el.animate) return;
    return el.animate(frames,{duration,easing,delay,fill:'backwards'});
  }
  function lift(el,side=1) {
    tween(el,[
      {transform:'scale(1)'},{transform:'scale(1.09,.86)',offset:.15},
      {transform:'translateY(-21%) rotate('+(side*7)+'deg)',offset:.47},
      {transform:'scale(1.09,.91)',offset:.79},{transform:'none'}
    ],440,'ease-in-out');
  }
  function shake(el) {
    tween(el,[0,-6,5,-4,3,-2,0].map(x=>({transform:'translateX('+x+'px)'})),310,'linear');
  }
  function unseal() {
    tween(shell,[{opacity:0,transform:'translateY(45px) scale(.74,.67)'},{opacity:1,transform:'none'}],530,bounce);
    cats.forEach((el,i)=>tween(el,[{opacity:0,transform:'translateX('+(i?32:-32)+'px) scale(.5)'},{opacity:1,transform:'none'}],400,bounce,160+i*95));
    tween($('love'),[{opacity:0,transform:'scale(0)'},{opacity:1,transform:'scale(1)'}],460,bounce,360);
    [...$('lives').children].forEach((el,i)=>tween(el,[{transform:'scale(0)'},{transform:'none'}],380,bounce,180+i*120));
  }

  // The sky and the foreground have separate layers so petals never obscure
  // the text. A single animation loop handles sparks, particles and gravity.
  const back=$('sky').getContext('2d'), front=$('fx').getContext('2d');
  const colors=['#ff6297','#fff2c0','#ffb8d2','#ffd564','#b392ff','#7ad5ff'];
  const heartBits=['0110110','1111111','1111111','0111110','0011100','0001000'];
  let W=0,H=0,scale=1,stars=[],petals=[],particles=[],last=0,frames=0;
  function fit() {
    W=innerWidth; H=innerHeight; scale=Math.min(devicePixelRatio||1,1.65);
    for(const ctx of [back,front]) {
      ctx.canvas.width=Math.round(W*scale);
      ctx.canvas.height=Math.round(H*scale);
      ctx.setTransform(scale,0,0,scale,0,0);
    }
    const count=Math.floor(clamp(W/21,18,85));
    stars=Array.from({length:count},()=>({x:random(0,W),y:random(0,H*.47),k:random(0,8),s:pick([1,1,1.5,2])}));
    petals=Array.from({length:Math.floor(count*.56)},()=>({
      x:random(-10,W+20),y:random(-20,H+10),s:random(1.1,2.4),v:random(28,78),k:random(0,10)
    }));
    if(no.classList.contains('flying')) placeNo();
  }
  function spark(ctx,x,y,s,c) {
    ctx.fillStyle=c;
    ctx.fillRect(x-2*s,y,s*5,s); ctx.fillRect(x,y-s*2,s,s*5);
    ctx.fillRect(x-s,y-s,3*s,3*s);
  }
  function hearts(ctx,x,y,s,c) {
    ctx.fillStyle=c;
    heartBits.forEach((row,j)=>{
      const start=row.indexOf('1'),end=row.lastIndexOf('1');
      if(j===0) {ctx.fillRect(x-2*s,y-3*s,2*s,s);ctx.fillRect(x+s,y-3*s,2*s,s)}
      else ctx.fillRect(x+(start-3)*s,y+(j-3)*s,(end-start+1)*s,s);
    });
    ctx.fillStyle='#ffefdf';ctx.fillRect(x-s,y-2*s,s,s);
  }
  function sky(t,dt) {
    back.clearRect(0,0,W,H);
    for(const p of stars) {
      const alpha=.5+.5*Math.sin(t*1.6+p.k*17);
      back.globalAlpha=alpha*.94;
      if(alpha>.85) spark(back,Math.round(p.x),Math.round(p.y),p.s,'#fffae5');
      else {back.fillStyle='#fff9de';back.fillRect(p.x,p.y,2*p.s,2*p.s)}
    }
    const comet=(t+2.7)%9.5;
    if (comet<1.46) {
      const x=W*(.88-comet*.65),y=H*(.015+.245*comet);
      for(let i=0;i<32;i++) {
        back.globalAlpha=(1-i/32)*Math.min(1,comet*4,(1.46-comet)*4);
        back.fillStyle=i<3?'#fffad9':'#ffd4eb';
        back.fillRect(Math.floor(x+i*5),Math.floor(y-i*1.4),6,2);
      }
    }
    for (const p of petals) {
      p.x-=dt*p.v*(.62+Math.sin(t*1.15+p.k)*.68);
      p.y+=dt*p.v*(.79+.15*Math.cos(t*2+p.k));
      if(p.x<-20) p.x=W+14;
      if(p.y>H+18){p.x=random(0,W+20);p.y=-10}
      const sw=Math.cos(t*2.35+p.k);
      back.save();
      back.globalAlpha=.52+.35*Math.abs(sw);
      back.translate(Math.round(p.x),Math.round(p.y));
      back.rotate(Math.round((p.k+t*.9)*6)/6);
      back.scale(p.s,p.s*sw);
      back.fillStyle='#f47ba8';back.fillRect(-2,-1,5,3);
      back.fillStyle='#ffbcd2';back.fillRect(-3,-1,5,2);back.fillRect(-2,-2,3,1);
      back.fillStyle='#ffebde';back.fillRect(-2,-1,2,1);back.restore();
    }
    back.globalAlpha=1;
  }
  function burst(pos,count=15,kind='love') {
    if(reduce.matches) return;
    const conf=kind==='confetti';
    for(let i=0;i<count;i++) {
      const angle=random(-2.87,-.27), v=random(75,conf?510:260);
      const particle={
        x:pos.x+random(-7,7),y:pos.y+random(-5,5),vx:Math.cos(angle)*v,vy:Math.sin(angle)*v,
        g:conf?415:kind==='love'?104:310,
        s:random(1.1,conf?3.5:2.7),age:0, life:random(.6,conf?2.45:1.55),
        type:kind==='love'?(i%4?'heart':'star'):conf?pick(['heart','chip','chip','star']):'star',
        c:kind==='love'?pick(['#fa4c85','#ff7daa','#de487d']):pick(colors),spin:random(-8,8)
      };
      particles.push(particle);
    }
    if(particles.length>220) particles.splice(0,particles.length-220);
  }
  function loop(now) {
    const elapsed=now-last;
    if(elapsed>=(particles.length?13:29)) {
      const dt=Math.min(.045,elapsed/1000); last=now;
      sky(now/1000,dt);
      front.clearRect(0,0,W,H);
      for(let i=particles.length-1;i>=0;i--) {
        const p=particles[i]; p.age+=dt;
        if(p.age>=p.life){particles.splice(i,1);continue}
        p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=p.g*dt; p.vx*=Math.exp(-dt*.54);
        front.globalAlpha=Math.min(1,(p.life-p.age)*3.1);
        const s=p.s, x=Math.round(p.x), y=Math.round(p.y);
        if(p.type==='heart') hearts(front,x,y,s,p.c);
        else if(p.type==='star') spark(front,x,y,s,p.c);
        else {
          front.save(); front.translate(x,y); front.rotate(p.age*p.spin);
          front.fillStyle=p.c;
          front.fillRect(-2*s,-s,4*s,Math.sin(p.age*11)*3*s);
          front.restore();
        }
      }
      front.globalAlpha=1;
    }
    frames=requestAnimationFrame(loop);
  }
  function motion() {
    cancelAnimationFrame(frames);
    if(!reduce.matches && !document.hidden) frames=requestAnimationFrame(loop);
    else {back.clearRect(0,0,W,H);front.clearRect(0,0,W,H);particles=[]}
  }
  function celebrate() {
    const p=here($('love'));
    burst({x:p.x-100,y:p.y+70},50,'confetti');
    burst({x:p.x+100,y:p.y+70},50,'confetti');
    [0,1,2].forEach(i=>{
      const life=$('lives').children[i];
      life.classList.remove('lost');
      tween(life,[{transform:'scale(.7)'},{transform:'scale(1.5)'},{transform:'none'}],540,'ease-out',120*i);
    });
  }

  // Small interactions on the illustration.
  function pet(el,i) {
    const player=el.parentNode;
    player.classList.add('happy');
    clearTimeout(player.smile);
    player.smile=setTimeout(()=>player.classList.remove('happy'),1150);
    lift(el,i?-1:1);
    const p=here(el); p.y-=rect(el).height*.29;
    burst(p,8);
    blip(i?520:385,i?1180:900,.16,'triangle');
  }
  cats.forEach((el,i)=>el.addEventListener('click',()=>pet(el,i)));
  $('love').addEventListener('click',()=>{
    cats.forEach(pet);
    burst(here($('love')),15);
    tween($('love').firstElementChild,[{transform:'scale(.7)'},{transform:'scale(1.45)'},{transform:'scale(1)'}],460,bounce);
  });

  // Moving the actual control to the page keeps it inside the viewport
  // even when a narrow screen leaves no room beside the window.
  function placeNo() {
    const win=rect(shell),scene=rect($('scene')),r=rect(no);
    const right=tries===1;
    const roomy=win.left>r.width+46;
    const x=roomy?(right?win.right+22:win.left-22-r.width):(right?win.right-13-r.width:win.left+13);
    const y=roomy?(right?win.top+win.height*.46:win.top+win.height*.29):scene.top+6;
    no.style.left=clamp(x,8,W-r.width-8)+'px';
    no.style.top=clamp(y,7,H-r.height-10)+'px';
  }
  function land(locked=false) {
    no.classList.remove('flying');
    no.classList.toggle('locked',locked);
    no.style.left='';no.style.top='';
    no.firstElementChild.hidden=!locked;
    $('noSlot').classList.remove('evaded');
    if(no.parentNode!==$('noSlot')) $('noSlot').append(no);
  }
  const excuses=[
    'Il «No» ha schivato.<br>Già gioca meglio di me.',
    'Dai, ho fatto un sito intero<br>per non scriverti «ehi, ci sei?»',
    'Il «No» è in ricarica.<br>Tempo stimato: 84 anni.',
    'Lo ammetto, il gioco è una scusa.<br>Mi piace la tua voce.',
    'Se vuoi davvero scappare c’è la X.<br>Quella funziona, promesso.',
    'Io posso curarti in partita.<br>Per la mia cotta temo sia tardi.'
  ];
  const reviews=['Controlla il mio curriculum','Vediamo se sei forte','Fammi vedere le stats','Ma sai almeno mirare?'];
  function dodge(e) {
    if(page!=='invite' || busy || shell.hidden || performance.now()<nextHit) return;
    if(e.type==='pointerenter' && (e.pointerType!=='mouse'||tries>=3||reduce.matches)) return;
    nextHit=performance.now()+360;
    const old=rect(no),keys=e.type==='click' && e.detail===0;
    tries++;
    blip(420,tries>=3?65:175,.14);
    if (tries<=3) {
      const life=$('lives').children[3-tries];
      burst(here(life),8,'stars');
      life.classList.add('lost');
      tween(life,[{transform:'scale(1.3)'},{transform:'scale(.5)'},{transform:'none'}],310);
    }
    $('scene').classList.add('shocked');
    clearTimeout(surpriseTimer);
    surpriseTimer=setTimeout(()=>$('scene').classList.remove('shocked'),920);
    const i=tries<=excuses.length?tries-1:3+(tries-4)%3;
    $('line').innerHTML=excuses[i];
    $('quip').textContent=pick(reviews.filter(item=>item!==$('quip').textContent));
    tween($('line'),[{opacity:.15,transform:'translateY(5px)'},{opacity:1,transform:'none'}],205);
    burst({x:old.x+old.width/2,y:old.y+10},11,'stars');
    if(tries<3 && !reduce.matches) {
      $('noSlot').classList.add('evaded');
      $('miss').textContent=tries===1?'MISS!':'MISS ×2';
      tween($('miss'),[{transform:'rotate(-14deg) scale(1.4)'},{transform:'rotate(-8deg) scale(1)'}],360,bounce);
      no.classList.add('flying');
      if(no.parentNode!==document.body) document.body.append(no);
      placeNo();
    } else land(true);
    if(keys) no.focus({preventScroll:true});
    const pos=rect(no),dx=old.left-pos.left,dy=old.top-pos.top;
    if(tries<=3 && !reduce.matches) {
      tween(no,[
        {transform:'translate('+dx+'px,'+dy+'px) scaleX(1.12)'},
        {transform:'translate('+(dx*.42)+'px,'+(dy*.45-28)+'px) rotate('+(tries===2?10:-10)+'deg) scale(.88)'},
        {transform:'translate(0,0) rotate(0) scale(1)'}
      ],330,'cubic-bezier(.21,.7,.32,1)');
      if(tries===3) shake(shell);
    } else shake(no);
  }
  no.addEventListener('pointerenter',dodge);
  no.addEventListener('click',dodge);
  addEventListener('scroll',()=>{if(no.classList.contains('flying')) placeNo()},{passive:true});

  // The three scenes share the same window and retain keyboard focus.
  function scene(next,title,line,caption) {
    page=next; panel.dataset.page=next;
    $('caption').textContent=caption;
    $('question').textContent=title;
    $('line').innerHTML=line;
    for(const id of ['invite','bet','scan','done']) $(id).hidden=next!==id;
    $('profile').hidden=next==='scan'||next==='done';
    $('loading').hidden=next!=='scan';
    $('countdown').hidden=next!=='done';
    $('scene').classList.remove('shocked');
    $('question').focus({preventScroll:true});
    tween($('content'),[{opacity:.08,transform:'translateY(12px) scale(.96)'},{opacity:1,transform:'none'}],360,bounce);
    tween(shell,[{transform:'scale(.97)'},{transform:'scale(1.018)'},{transform:'none'}],390);
  }
  $('yes').addEventListener('click',()=>{
    if(busy||page!=='invite') return;
    land();blip(280,1020,.23,'triangle');
    $('quip').textContent=pick(['Fammi studiare l’avversario','Ma tu quanto sei forte?','Controllo le tue stats']);
    scene('bet','Facciamo un patto?','Chi muore per primo offre…<br>Ho già preso il portafoglio.','Posta in gioco');
    cats.forEach(pet);celebrate();
  });
  const checks=[
    'Confronto le nostre skill…',
    'Le mie non le trova.',
    'Vabbè, uso il tuo sorriso.'
  ];
  function stake(choice) {
    if(busy||page!=='bet')return;
    prize=choice;
    scene('scan','Calcolo intesa…',checks[0],'Test di compatibilità');
    burst(here($('love')),10);
    blip(160,840,.32,'triangle');
    const start=performance.now();
    let step=-1;
    function frame(now) {
      if(page!=='scan'||shell.hidden||busy)return;
      const t=clamp((now-start)/3250,0,1),k=Math.min(2,Math.floor(t*3));
      if(k!==step) {
        step=k; $('line').textContent=checks[k];
        tween($('line'),[{opacity:0},{opacity:1}],160);
        if(k===1) {shake($('scan'));blip(270,78,.2)}
        if(k===2) {cats.forEach(pet);blip(390,980,.19,'triangle')}
      }
      const amount=Math.round(t<.34?147*t:t<.65?50-(t-.34)*86:Math.min(100,23+(t-.65)*270));
      $('bar').style.transform='scaleX('+amount/100+')';
      $('bar').parentNode.setAttribute('aria-valuenow',String(amount));
      $('percent').textContent=amount+'%';
      if(t<1) scanFrame=requestAnimationFrame(frame);
      else matched();
    }
    scanFrame=requestAnimationFrame(frame);
  }
  $('ice').addEventListener('click',()=>stake('gelato'));
  $('pizza').addEventListener('click',()=>stake('pizza'));
  function matched() {
    const food=prize==='pizza'?'la pizza':'quel gelato';
    scene('done','È un match!','Se mi vedi correre da solo contro sei nemici, è perché voglio offrirti <strong>'+food+'</strong>.','Duo trovato!');
    celebrate();
    blip(210,1330,.38,'triangle');
    $('cancel').hidden=false; $('remaining').hidden=false; $('again').hidden=true;
    $('secs').textContent='10';
    pending=10000;
    let lastTick=performance.now();
    clearInterval(timer);
    timer=setInterval(()=>{
      const now=performance.now();
      if(!document.hidden) pending-=Math.min(250,now-lastTick);
      lastTick=now;
      $('secs').textContent=String(Math.max(0,Math.ceil(pending/1000)));
      if(pending<=0 && !document.hidden && page==='done') {
        stopCountdown();
        location.assign($('steam').href);
      }
    },100);
  }
  function stopCountdown() {
    clearInterval(timer);timer=0;
    $('cancel').hidden=true;$('remaining').hidden=true;$('again').hidden=false;
  }
  $('cancel').addEventListener('click',()=>{
    stopCountdown(); $('again').focus({preventScroll:true});blip(390,220);
  });
  $('steam').addEventListener('click',stopCountdown);
  $('profile').addEventListener('click',()=>{blip(390,680);burst(here($('profile')),7,'stars')});
  function reset() {
    cancelAnimationFrame(scanFrame);stopCountdown();clearTimeout(surpriseTimer);
    tries=0;nextHit=0;prize='';land();
    [...$('lives').children].forEach(h=>h.classList.remove('lost'));
    $('quip').textContent='Ma almeno sei forte?';
    scene('invite','Giochi con me?',intro,'Invito di gioco');
  }
  $('again').addEventListener('click',()=>{reset();blip(220,520)});
  function closeInvite() {
    if(shell.hidden||busy)return;
    busy=true;stopCountdown();cancelAnimationFrame(scanFrame);land();
    blip(360,96,.23,'triangle');
    const ending=tween(shell,[{transform:'scale(1)',opacity:1},{transform:'scale(1,.05)',opacity:1,offset:.55},{transform:'scale(.08,.02)',opacity:0}],310,'ease-in');
    function hide() {
      shell.hidden=true;$('reopen').hidden=false;busy=false;
      $('reopen').focus({preventScroll:true});
      tween($('reopen'),[{transform:'scale(.5)'},{transform:'none'}],380,bounce);
    }
    if(ending)ending.finished.then(hide,hide);else hide();
  }
  $('close').addEventListener('click',closeInvite);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeInvite()});
  $('reopen').addEventListener('click',()=>{
    $('reopen').hidden=true;shell.hidden=false;reset();unseal();blip(320,670,.18);
  });
  addEventListener('resize',fit,{passive:true});
  addEventListener('pagehide',stopCountdown);
  document.addEventListener('visibilitychange',motion);
  if(reduce.addEventListener)reduce.addEventListener('change',motion);
  fit();motion();unseal();
})();
