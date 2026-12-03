/* Ідеальний рух матеріальної точки в однорідному полі тяжіння. */
(function(root){
'use strict';
const RAD=Math.PI/180;
function solve({angle,speed,gravity}){
 if(![angle,speed,gravity].every(Number.isFinite)||angle<0||angle>90||speed<=0||gravity<=0)throw new RangeError('Некоректні параметри');
 const a=angle*RAD, vx=speed*Math.cos(a), vy=speed*Math.sin(a);
 // Нульовий рівень: точка вильоту та точка падіння розташовані на однаковій висоті.
 const duration=2*vy/gravity, range=vx*duration, height=vy*vy/(2*gravity);
 return {angle,speed,gravity,vx,vy,duration,range,height};
}
function position(m,t){const q=Math.max(0,Math.min(t,m.duration));return {x:m.vx*q,y:Math.max(0,m.vy*q-m.gravity*q*q/2),t:q};}
function path(m,count=120,end=m.duration){return Array.from({length:count+1},(_,i)=>position(m,end*i/count));}
const api={solve,position,path};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Physics=api;
})(globalThis);
