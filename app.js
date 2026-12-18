(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var reduce=window.matchMedia('(prefers-reduced-motion:reduce)');

/* Menú móvil (se cierra con Esc) */
var bg=$('bg'),nav=$('nav');
function tog(o){nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Cerrar menú':'Abrir menú')}
bg.addEventListener('click',function(){tog(!nav.classList.contains('open'))});
nav.addEventListener('click',function(e){if(e.target.tagName==='A')tog(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){tog(false);bg.focus()}});

/* Aviso legal desplegable */
['la','lp'].forEach(function(i){var a=$(i);if(a)a.addEventListener('click',function(){$('aviso').classList.add('show')})});

/* Acordeón: abre uno y cierra el resto */
var ds=document.querySelectorAll('.faq details');
ds.forEach(function(d){d.addEventListener('toggle',function(){if(d.open)ds.forEach(function(o){if(o!==d)o.open=false})})});

/* Aparición suave al hacer scroll */
var rv=document.querySelectorAll('.rv');
if('IntersectionObserver' in window){
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});
rv.forEach(function(e,i){e.style.transitionDelay=(i%3)*80+'ms';io.observe(e)});
}else{rv.forEach(function(e){e.classList.add('in')})}

/* Barra de novedades: de izquierda a derecha, con frenado suave al pasar el cursor */
var tk=$('tk'),tt=$('tkt');
if(tt&&tt.animate&&!reduce.matches){
tt.style.animation='none';
var an=tt.animate([{transform:'translateX(-50%)'},{transform:'translateX(0)'}],{duration:90000,iterations:Infinity,easing:'linear'});
var rate=1,target=1,raf=0;
var step=function(){rate+=(target-rate)*.12;if(Math.abs(target-rate)<.01)rate=target;an.playbackRate=rate;raf=rate===target?0:requestAnimationFrame(step)};
var go=function(t){target=t;if(!raf)raf=requestAnimationFrame(step)};
tk.addEventListener('mouseenter',function(){go(0)});tk.addEventListener('mouseleave',function(){go(1)});
tk.addEventListener('focusin',function(){go(0)});tk.addEventListener('focusout',function(){go(1)});
}

/* Música frecuencial suave (Web Audio): 432 Hz con armónicos muy bajos */
var mu=$('mu'),mt=$('mut'),AC=window.AudioContext||window.webkitAudioContext;
var ctx=null,master=null,on=false,wanted=true,KEY='tsp_musica',VOL=.045;
try{wanted=localStorage.getItem(KEY)!=='off'}catch(e){}
function ui(){mu.setAttribute('aria-pressed',on);mt.textContent='Música: '+(on?'ON':'OFF');mu.title=on?'Silenciar la música':(wanted?'Se activará con tu primer toque':'Activar la música')}
function build(){
ctx=new AC();master=ctx.createGain();master.gain.value=0;
var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;
var mix=ctx.createGain();mix.gain.value=.85;
mix.connect(master);master.connect(lp);lp.connect(ctx.destination);
[[432,1],[216,.55],[648,.12],[864,.05]].forEach(function(p){
var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=p[0];g.gain.value=p[1];o.connect(g);g.connect(mix);o.start();
});
var l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=.07;lg.gain.value=.12;l.connect(lg);lg.connect(mix.gain);l.start(); /* vaivén lento de volumen */
}
function fade(to,s){var t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(to,t+s)}
function start(){
if(!AC||on)return;
try{if(!ctx)build();
ctx.resume().then(function(){if(ctx.state==='running'&&!on){fade(VOL,3);on=true;ui()}}).catch(function(){});
}catch(e){}
}
function stop(){if(!ctx||!on)return;on=false;fade(0,.8);ui();setTimeout(function(){if(!on)ctx.suspend()},900)}
function save(){try{localStorage.setItem(KEY,wanted?'on':'off')}catch(e){}}
var evs=['pointerdown','keydown','touchstart'];
function first(e){if(e.target.closest&&e.target.closest('#mu'))return;disarm();if(wanted)start()}
function disarm(){evs.forEach(function(n){document.removeEventListener(n,first,true)})}
if(!AC){mt.textContent='Música: no disponible';mu.disabled=true}
else{
mu.addEventListener('click',function(){disarm();if(on){wanted=false;stop()}else{wanted=true;start()}save();ui()});
document.addEventListener('visibilitychange',function(){if(!ctx||!on)return;if(document.hidden)ctx.suspend();else ctx.resume()});
ui();
if(wanted){start();evs.forEach(function(n){document.addEventListener(n,first,true)})}
}

/* Médico acompañante (solo en index.html): alterna derecha/izquierda según la sección activa */
var doc=$('doc'),mq=window.matchMedia('(min-width:1360px) and (prefers-reduced-motion:no-preference)');
if(doc&&'IntersectionObserver' in window){
var secs=[].slice.call(document.querySelectorAll('main section'));
var so=new IntersectionObserver(function(es){
if(!mq.matches)return;
es.forEach(function(x){if(x.isIntersecting){doc.dataset.side=secs.indexOf(x.target)%2===0?'right':'left'}});
},{rootMargin:'-45% 0px -50% 0px'});
secs.forEach(function(s){so.observe(s)});
}

/* Formulario (solo en index.html): valida, envía a enviar.php y confirma */
var f=$('f');
if(f){
var err=$('err'),sb=$('sb');
$('ts').value=Date.now();
var fail=function(m){err.textContent=m;err.style.display='block'};
f.addEventListener('submit',function(e){
e.preventDefault();
if(sb.disabled)return;
if(!['n','c','t'].every(function(i){return $(i).value.trim()}))return fail('Faltan datos por rellenar. Solo necesitamos nombre, clínica y correo.');
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('t').value.trim()))return fail('Escribe un correo electrónico válido, por ejemplo nombre@clinica.es');
if(!$('p').checked)return fail('Para continuar, marca que has leído la política de privacidad.');
err.style.display='none';sb.disabled=true;sb.textContent='Enviando…';
fetch(f.action,{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'}})
.then(function(r){return r.json().then(function(j){return{ok:r.ok&&j.ok,m:j.mensaje,c:j.correo_enviado}})})
.then(function(r){
if(!r.ok)throw new Error(r.m||'');
$('okmsg').textContent=r.c?'Te hemos enviado un correo de confirmación. Te contactaremos pronto para organizar la demo.':'Te contactaremos pronto para organizar la demo.';
f.style.display='none';var o=$('ok');o.style.display='block';o.focus();
})
.catch(function(x){sb.disabled=false;sb.textContent='Quiero una demo';fail(x.message||'No hemos podido enviar tu mensaje. Inténtalo de nuevo en unos minutos.')});
});
}

/* Casos prácticos (solo en experiencia.html): pestañas */
var tabs=[].slice.call(document.querySelectorAll('.tab'));
function pick(i){tabs.forEach(function(t,k){var s=k===i,p=$(t.getAttribute('aria-controls'));t.setAttribute('aria-selected',s);t.tabIndex=s?0:-1;p.hidden=!s;p.classList.toggle('on',s)});tabs[i].focus()}
tabs.forEach(function(t,i){
t.addEventListener('click',function(){pick(i)});
t.addEventListener('keydown',function(e){if(e.key==='ArrowRight')pick((i+1)%tabs.length);else if(e.key==='ArrowLeft')pick((i+tabs.length-1)%tabs.length)});
});

/* Simulador (solo en experiencia.html) */
if($('sim')){
var num=function(id){var v=parseFloat(String($(id).value).replace(',','.'));return isNaN(v)||v<0?0:v};
var fmt=function(n,d){return n.toLocaleString('es-ES',{maximumFractionDigits:d||0})};
var calc=function(){
var mes=num('vo')*4.33,perd=mes*num('au')/100,evit=perd*Math.min(num('ef'),100)/100,resto=perd-evit;
var horas=mes*Math.min(num('on'),100)/100*num('mi')/60,val=num('va');
$('vov').textContent=fmt(num('vo'));$('auv').textContent=fmt(num('au'))+' %';
$('r1').textContent=fmt(mes);
$('r2').textContent=fmt(perd);$('r3').textContent=fmt(resto);
$('b1').style.width=perd>0?'100%':'0%';$('b2').style.width=perd>0?(resto/perd*100)+'%':'0%';
$('r4').textContent=val>0?fmt(evit*val)+' €':'Añade el valor de una cita';
$('r5').textContent=fmt(horas,1)+' h';
};
$('tp').addEventListener('change',function(){$('vo').value=this.value;calc()});
['vo','au','va','ef','mi','on'].forEach(function(i){$(i).addEventListener('input',calc)});
calc();
}
})();
