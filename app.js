(function(){'use strict';
const $=id=>document.getElementById(id), inputs=['angle','speed','gravity'].map($),scene=new BallisticScene($('scene'));
const fmt=(n,d=2)=>new Intl.NumberFormat('uk-UA',{minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
let m,t=0,mode='idle',last=null,raf=0;
function read(){return Physics.solve({angle:+inputs[0].value,speed:+inputs[1].value,gravity:+inputs[2].value});}
function update(){m=read();$('angleOut').textContent=m.angle+'°';$('speedOut').textContent=fmt(m.speed,1)+' м/с';$('gravityOut').textContent=fmt(m.gravity)+' м/с²';$('range').textContent=fmt(m.range)+' м';$('height').textContent=fmt(m.height)+' м';$('duration').textContent=fmt(m.duration)+' с';document.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',String(Math.abs(+b.dataset.g-m.gravity)<.005)));$('equations').innerHTML=`<div>vₓ = v₀ cos α = ${fmt(m.vx)} м/с; vᵧ = v₀ sin α = ${fmt(m.vy)} м/с</div><div>T = 2v₀ sin α / g = ${fmt(m.duration)} с</div><div>L = v₀² sin(2α) / g = ${fmt(m.range)} м</div><div>H = v₀² sin² α / (2g) = ${fmt(m.height)} м</div><div>x(t) = vₓt; y(t) = vᵧt − gt²/2</div><div class="subtle">Без опору повітря. Висоти вильоту та падіння однакові. g вважаємо сталим; g = GM/r².</div>`;}
function paint(){$('elapsed').textContent=fmt(t)+' с';scene.draw(m,t,mode==='running');}
function buttons(){$('pause').disabled=mode!=='running'&&mode!=='paused';$('pause').textContent=mode==='paused'?'▶ Продовжити':'Ⅱ Пауза';$('fire').textContent=mode==='running'||mode==='paused'?'▶ Знову':'▶ Постріл';}
function stop(){cancelAnimationFrame(raf);last=null;}
function reset(){stop();mode='idle';t=0;update();buttons();paint();}
function loop(now){if(mode!=='running')return;if(last!==null)t=Math.min(m.duration,t+(now-last)/1000);last=now;if(t>=m.duration){mode='done';last=null;buttons();paint();return;}paint();raf=requestAnimationFrame(loop);}
function fire(){stop();t=0;mode='running';buttons();paint();raf=requestAnimationFrame(loop);}
function pause(){if(mode==='running'){stop();mode='paused';}else if(mode==='paused'){mode='running';last=null;raf=requestAnimationFrame(loop);}buttons();paint();}
inputs.forEach(el=>el.addEventListener('input',reset));document.querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click',()=>{inputs[2].value=b.dataset.g;reset();}));$('fire').addEventListener('click',fire);$('pause').addEventListener('click',pause);$('reset').addEventListener('click',reset);
function notice(msg){$('notice').textContent=msg;$('notice').hidden=!msg;}
$('ar').addEventListener('click',async()=>{try{await BallisticAR.start({getState:()=>({model:m,time:t}),fire,reset,pause,notice});}catch(e){notice(e.message||'AR недоступна на цьому пристрої.');}});
reset();
})();
