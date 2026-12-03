/* Canvas: масштабована траєкторія; гармата — умовна піктограма. */
(function(root){'use strict';
const TAU=Math.PI*2;
function nice(x){const b=10**Math.floor(Math.log10(Math.max(x,1e-9)));return [1,2,5,10].map(n=>n*b).find(n=>n>=x)||10*b;}
class Scene{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.w=0;this.h=0;this.dpr=1;new ResizeObserver(()=>{this.resize();if(this.model)this.draw(this.model,this.time,this.active);}).observe(canvas);this.resize();}
 resize(){const r=this.canvas.getBoundingClientRect();this.w=r.width;this.h=r.height;this.dpr=Math.min(window.devicePixelRatio||1,2);this.canvas.width=Math.round(this.w*this.dpr);this.canvas.height=Math.round(this.h*this.dpr);}
 draw(m,t=0,active=false){this.model=m;this.time=t;this.active=active;const c=this.ctx,w=this.w,h=this.h;if(w<20||h<20)return;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,w,h);
 const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#112235');bg.addColorStop(1,'#142b36');c.fillStyle=bg;c.fillRect(0,0,w,h);
 const mobile=w<600,left=mobile?83:112,right=mobile?21:40,top=mobile?88:96,bottom=h-(mobile?70:90),pw=w-left-right,ph=Math.max(25,bottom-top);
 const scale=Math.min(pw/Math.max(m.range*1.13,3),ph/Math.max(m.height*1.18,1));const xMax=pw/scale,yMax=ph/scale;const X=x=>left+x*scale,Y=y=>bottom-y*scale;
 // Ground perspective strip, behind the launch plane.
 c.fillStyle='#152e37';c.beginPath();c.moveTo(0,bottom);c.lineTo(w,bottom);c.lineTo(w,h);c.lineTo(0,h);c.fill();
 c.strokeStyle='#294551';c.lineWidth=1;for(let j=1;j<=3;j++){const yy=bottom+(h-bottom)*(j/3)**1.45;c.beginPath();c.moveTo(0,yy);c.lineTo(w,yy);c.stroke();}
 for(let j=-5;j<=14;j++){const xx=left+j*Math.max(45,pw/8);c.beginPath();c.moveTo(xx,bottom);c.lineTo(left+(xx-left)*1.55,h);c.stroke();}
 const sx=nice(xMax/(mobile?4:8)),sy=nice(yMax/(mobile?4:6));c.font='11px system-ui';c.fillStyle='#91a7b5';c.textBaseline='middle';
 for(let x=sx;x<=xMax+1e-7;x+=sx){const xx=X(x);c.strokeStyle='#263d4b';c.beginPath();c.moveTo(xx,top);c.lineTo(xx,bottom);c.stroke();c.fillStyle='#91a7b5';c.textAlign='center';c.fillText(this.fmt(x),xx,bottom+16);}
 for(let y=sy;y<=yMax+1e-7;y+=sy){const yy=Y(y);c.strokeStyle='#263d4b';c.beginPath();c.moveTo(left,yy);c.lineTo(w-right,yy);c.stroke();c.fillStyle='#91a7b5';c.textAlign='right';c.fillText(this.fmt(y),left-8,yy);}
 c.strokeStyle='#78949f';c.lineWidth=1.2;c.beginPath();c.moveTo(left,top);c.lineTo(left,bottom);c.lineTo(w-right,bottom);c.stroke();c.fillStyle='#aebfc9';c.textAlign='left';c.fillText('y, м',left+5,top-11);c.textAlign='right';c.fillText('x, м',w-right,bottom+32);c.fillText('0',left-6,bottom+15);
 const path=(pts)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(X(p.x),Y(p.y)):c.moveTo(X(p.x),Y(p.y)));};
 c.save();c.lineCap='round';c.strokeStyle='#63baa9';c.globalAlpha=.76;c.lineWidth=2;c.setLineDash([5,7]);path(Physics.path(m));c.stroke();c.restore();
 const apex=Physics.position(m,m.duration/2);c.fillStyle='#88b9b1';c.beginPath();c.arc(X(apex.x),Y(apex.y),3,0,TAU);c.fill();
 const endX=X(m.range);c.strokeStyle='#74c8b1';c.lineWidth=1.5;c.beginPath();c.moveTo(endX,bottom-5);c.lineTo(endX,bottom+5);c.stroke();
 if(t>0){c.save();c.strokeStyle='#6de1bd';c.lineWidth=3;c.lineCap='round';path(Physics.path(m,Math.max(2,Math.ceil(120*t/m.duration)),t));c.stroke();c.restore();}
 this.cannon(c,left,bottom,m.angle,mobile?.83:1);
 const p=Physics.position(m,t);const px=X(p.x),py=Y(p.y),rad=mobile?6:8;const ball=c.createRadialGradient(px-2,py-3,1,px,py,rad);ball.addColorStop(0,'#e3edf1');ball.addColorStop(.42,'#8999a5');ball.addColorStop(1,'#273b49');c.fillStyle=ball;c.strokeStyle='#a4b7c0';c.lineWidth=.7;c.beginPath();c.arc(px,py,rad,0,TAU);c.fill();c.stroke();
 if(active&&t>0&&t<.14){c.save();c.globalAlpha=1-t/.14;c.fillStyle='#ffd28b';c.beginPath();c.arc(left,bottom,12+15*t,0,TAU);c.fill();c.restore();}
 }
 fmt(n){return new Intl.NumberFormat('uk-UA',{maximumFractionDigits:2}).format(n);}
 cannon(c,x,y,angle,s){c.save();c.translate(x,y);c.scale(s,s);const a=angle*Math.PI/180;const L=46,px=-L*Math.cos(a),py=L*Math.sin(a);const wy=py+13,wx=px-6;
 // carriage and wheels; icon intentionally not to physical scale.
 c.fillStyle='#0b1623aa';c.beginPath();c.ellipse(wx+2,wy+19,34,7,0,0,TAU);c.fill();
 c.strokeStyle='#795d45';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(px,py+3);c.lineTo(px-27,wy+12);c.stroke();
 c.fillStyle='#6b533c';c.strokeStyle='#ae8860';c.lineWidth=2;c.beginPath();c.moveTo(px-18,wy+1);c.lineTo(px+15,wy+1);c.lineTo(px+9,py-3);c.lineTo(px-7,py-3);c.closePath();c.fill();c.stroke();
 c.save();c.translate(px,py);c.rotate(-a);const metal=c.createLinearGradient(0,-11,0,11);metal.addColorStop(0,'#b7c5cc');metal.addColorStop(.33,'#657b88');metal.addColorStop(1,'#283e4a');c.fillStyle=metal;c.strokeStyle='#9caeb8';c.lineWidth=1;c.beginPath();c.roundRect(-12,-10,L+12,20,5);c.fill();c.stroke();c.fillStyle='#a6b4bc';c.fillRect(L-8,-12,7,24);c.fillStyle='#243744';c.fillRect(L-1,-8,2,16);c.restore();
 for(const [dx,dy,rr] of [[10,-3,13],[0,0,16]]){c.beginPath();c.arc(wx+dx,wy+dy,rr,0,TAU);c.fillStyle='#3e3027';c.fill();c.lineWidth=2.5;c.strokeStyle='#a27d56';c.stroke();for(let j=0;j<8;j++){const b=j*TAU/8;c.beginPath();c.moveTo(wx+dx,wy+dy);c.lineTo(wx+dx+Math.cos(b)*(rr-3),wy+dy+Math.sin(b)*(rr-3));c.strokeStyle='#98724e';c.lineWidth=2;c.stroke();}c.fillStyle='#a2aeb0';c.beginPath();c.arc(wx+dx,wy+dy,4,0,TAU);c.fill();}c.restore();}
}
root.BallisticScene=Scene;
})(globalThis);
