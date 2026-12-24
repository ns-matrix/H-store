/* H-store: photographic 2D studio. Every product and packaging image is a
   locally stored camera photograph / hand-masked photograph. No image generation,
   meshes, 3D reconstructions, or remote image services are used. */
(function(global){
'use strict';
const catalog=global.HSTORE_PRODUCT_PHOTOS;
const asset=(name)=>'assets/photos/'+name+'.webp';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const hexRgb=hex=>{let x=parseInt(hex.slice(1),16);return[x>>16&255,x>>8&255,x&255]};
function contain(img,x,y,w,h){let scale=Math.min(w/img.naturalWidth,h/img.naturalHeight);let iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;return[x+(w-iw)/2,y+(h-ih)/2,iw,ih]}
function cover(ctx,img,x,y,w,h){let iw=img.naturalWidth,ih=img.naturalHeight,f=Math.max(w/iw,h/ih),sw=w/f,sh=h/f;ctx.drawImage(img,(iw-sw)*.5,(ih-sh)*.5,sw,sh,x,y,w,h)}
class GiftViewer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:true});if(!this.ctx)throw Error('Canvas image preview unavailable');this.mode='hamper';this.id=0;this.items=[];this.images={};this.custom={};this.pending={};this.cache=new Map();this.wrapProgress=0;this.wrapGoal=0;this.zoom=1;this.panX=0;this.panY=0;this.original=false;this.angle='front';this.angleImages={};this.angleSources={};this.photoURL='';this.photo=null;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(const name of [...catalog.flatMap(item=>['front','right','back','left'].map(a=>item[a]).filter(Boolean)),'open-box','lid','wrapped'])this.load(name);
 this.bind();this.invalidate();}
 load(name){if(this.images[name]||this.pending[name])return;this.pending[name]=true;const i=new Image();i.onload=()=>{this.images[name]=i;delete this.pending[name];this.cache.clear();this.invalidate()};i.onerror=()=>{this.pending[name]='error';this.invalidate()};i.src=asset(name)}
 bind(){const c=this.canvas;let last=null,origin=null;
  c.addEventListener('pointerdown',e=>{last=origin=[e.clientX,e.clientY];if(c.setPointerCapture)c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(!last)return;if(this.zoom<.99){this.panX+=e.clientX-last[0];this.panY+=e.clientY-last[1];this.clampPan();this.invalidate()}last=[e.clientX,e.clientY]});
  c.addEventListener('pointerup',e=>{if(origin&&this.mode==='gift'&&this.zoom>=.99){const dx=e.clientX-origin[0],dy=e.clientY-origin[1];if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.25)this.onAngleSwipe?.(dx<0?1:-1)}last=origin=null});
  c.addEventListener('pointercancel',()=>last=origin=null);
  c.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();this.changeZoom(e.deltaY>0?.1:-.1)},{passive:false});
  c.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='='){e.preventDefault();this.changeZoom(-.12)}else if(e.key==='-'){e.preventDefault();this.changeZoom(.12)}else if(e.key==='0'){this.reset()}else if(e.key.startsWith('Arrow')&&this.zoom<.99){e.preventDefault();this.panX+=e.key==='ArrowLeft'?-18:e.key==='ArrowRight'?18:0;this.panY+=e.key==='ArrowUp'?-18:e.key==='ArrowDown'?18:0;this.clampPan();this.invalidate()}else if(this.mode==='gift'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();this.onAngleSwipe?.(e.key==='ArrowRight'?1:-1)}});
  new ResizeObserver(()=>this.invalidate()).observe(c)}
 clampPan(){let px=Math.max(0,this.canvas.clientWidth*(1/this.zoom-1)*.5),py=Math.max(0,this.canvas.clientHeight*(1/this.zoom-1)*.5);this.panX=clamp(this.panX,-px,px);this.panY=clamp(this.panY,-py,py)}
 invalidate(){if(this.raf)return;this.raf=requestAnimationFrame(now=>{this.raf=0;this.tick(now)})}
 tick(now){if(this.motion){let p=clamp((now-this.motion.start)/this.motion.duration);this.wrapProgress=this.motion.from+(this.motion.to-this.motion.from)*smooth(p);if(p===1)this.motion=null}
 if(this.incoming&&now-this.incoming.start>=this.incoming.duration)this.incoming=null;
 let done=false;if(this.turn&&now>=this.turn.start+this.turn.duration){this.turn=null;done=true}
 this.render(now);if(done)this.onAngleSettled?.(this.angle);if(this.motion||this.incoming||this.turn)this.invalidate()}
 showGift(id){this.mode='gift';this.id=id;this.original=false;this.turn=null;this.angle='front';this.angleImages={};this.angleSources={};this.clearWrap();this.reset();this.invalidate()}
 showHamper(items,box,ribbon,reset=false){this.mode='hamper';this.turn=null;this.items=items.map(i=>({...i}));this.box=box;this.ribbon=ribbon;this.original=false;if(reset)this.reset();if(this.pendingTag){this.incoming={tag:this.pendingTag,start:performance.now(),duration:this.reduced?1:900};this.pendingTag=null}this.invalidate()}
 showOriginal(on){this.original=!!on;this.turn=null;this.angle='front';if(this.original)this.load(catalog[this.id].original||catalog[this.id].front);this.reset();this.invalidate()}
 // Only independently captured photos are shown for different angles. No mirrored front photo.
 setAnglePhotos(photos){for(const a of ['front','right','back','left']){const src=photos[a]||'';if(src===this.angleSources[a])continue;this.angleSources[a]=src;delete this.angleImages[a];if(!src)continue;const img=new Image();img.onload=()=>{if(this.angleSources[a]===src){this.angleImages[a]=img;this.invalidate()}};img.src=src}this.invalidate()}
 showAngle(angle,animate=true){if(!['front','right','back','left'].includes(angle)||this.mode!=='gift')return;const old=this.turn?(performance.now()-this.turn.start<this.turn.duration/2?this.turn.from:this.turn.to):this.angle;this.original=false;this.angle=angle;this.reset();this.turn=animate&&!this.reduced&&old!==angle?{from:old,to:angle,start:performance.now(),duration:540}:null;this.invalidate();if(!this.turn)this.onAngleSettled?.(angle)}
 drawAngle(angle,x,y,w,h){const custom=this.angleImages[angle];const img=custom||this.images[catalog[this.id]?.[angle]];
 if(angle==='front'&&(this.original||!this.angleSources.front)){this.drawProduct(this.id,x,y,w,h,{original:this.original,shadow:!this.original});return}
 if(!img)return;
 const ctx=this.ctx,[a,b,c,d]=contain(img,x,y,w,h);ctx.save();ctx.shadowColor='rgba(74,35,25,.23)';ctx.shadowBlur=10;ctx.shadowOffsetY=6;ctx.drawImage(img,a,b,c,d);ctx.restore()}
 setPhoto(value){value=value||'';if(this.photoURL===value)return;this.photoURL=value;this.photo=null;this.invalidate();if(value){let i=new Image();i.onload=()=>{if(this.photoURL===value){this.photo=i;this.invalidate()}};i.onerror=()=>{if(this.photoURL===value)this.invalidate()};i.src=value}}
 animateAdd(id,qty){this.pendingTag=id+':'+(qty-1);this.clearWrap()}
 clearWrap(){this.wrapGoal=0;this.wrapProgress=0;this.motion=null;this.invalidate()}
 setWrapped(on){if(this.mode!=='hamper')return;this.wrapGoal=on?1:0;this.incoming=null;this.motion={from:this.wrapProgress,to:this.wrapGoal,start:performance.now(),duration:this.reduced?1:1550};this.invalidate()}
 reset(){this.zoom=1;this.panX=this.panY=0;this.invalidate()}
 changeZoom(delta){this.zoom=clamp(this.zoom+delta,.46,1.45);this.clampPan();this.invalidate()}
 setCustomPhoto(id,src){const img=new Image();img.onload=()=>{this.custom[id]=img;this.invalidate()};img.src=src}
 drawProduct(id,x,y,w,h,{original=false,shadow=true}={}){
 const item=catalog[id],picture=item?this.images[original?(item.original||item.front):item.front]:this.custom[id];if(!picture)return;
 const ctx=this.ctx,[a,b,c,d]=contain(picture,x,y,w,h);
 ctx.save();
 if(shadow&&!original){ctx.shadowColor='rgba(74,35,25,.23)';ctx.shadowBlur=10;ctx.shadowOffsetY=6;}
 ctx.drawImage(picture,a,b,c,d);ctx.shadowColor='transparent';
 // Photo is clipped into the photographed wood frame opening, not a drawn illustration.
 if(!original&&id===6&&this.photo){const ix=a+c*.092,iy=b+d*.126,iw=c*.808,ih=d*.746;ctx.save();ctx.beginPath();ctx.rect(ix,iy,iw,ih);ctx.clip();cover(ctx,this.photo,ix,iy,iw,ih);ctx.restore()}
 ctx.restore();
 }
 tintedPackaging(name){const img=this.images[name];if(!img)return null;const key=[name,this.box?.id,this.ribbon?.id].join(':');if(this.cache.has(key))return this.cache.get(key);
 const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;let ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);const m=ctx.getImageData(0,0,c.width,c.height),d=m.data,bc=hexRgb(this.box?.color||'#cb9272'),rc=hexRgb(this.ribbon?.color||'#a52f4a');
 // Non-generative color grading of photographed cardboard/cloth: luminance and
 // highlights remain from the photograph; only selectable packaging colors change.
 for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];if(!d[i+3])continue;const l=.299*r+.587*g+.114*b;
  let target,ref=130,strength=.84;
  if(name==='wrapped'){
   // red paper is highly saturated, satin bow is mostly pale pink
   const paper=smooth(((r-g)/Math.max(r,1)-.22)/.45);
   target=rc.map((v,j)=>v*(1-paper)+bc[j]*paper);ref=185-85*paper;strength=.79;
  }else{
   const pos=(i/4)%c.width,py=Math.floor(i/4/c.width),u=pos/c.width,v=py/c.height;
   if(name==='open-box'&&u>.14&&u<.875&&v>.19&&v<.85)continue;
   if(name==='lid'&&l<30)continue;
   target=bc;ref=133;strength=this.box?.id==='kraft'?.18:.82;
  }
  const scale=clamp(l/ref,.20,1.85);for(let j=0;j<3;j++)d[i+j]=clamp(d[i+j]*(1-strength)+target[j]*scale*strength,0,255);
 }
 ctx.putImageData(m,0,0);this.cache.set(key,c);return c;
 }
 drawHamper(w,h,now){
 const ctx=this.ctx;if(!this.box)return;const n=this.items.reduce((a,i)=>a+i.qty,0),capacity=this.box.capacity;let entries=[];for(const row of this.items)for(let q=0;q<row.qty;q++)entries.push({id:row.id,tag:row.id+':'+q});const p=this.wrapProgress;
 // Arrange real hand-masked photographs inside an actual photographed box,
 // so the view remains an honest 2D layout, not a simulated product scan.
 let bw=Math.min(w*.84,h*1.31)*(capacity===4?.91:capacity===8?1.03:1),bh=bw*.619,bx=(w-bw)/2,by=(h-bh)/2+5;
 const box=this.tintedPackaging('open-box');const closed=this.tintedPackaging('wrapped');
 const fadeClosed=smooth((p-.66)/.30),openAlpha=1-fadeClosed;
 ctx.save();ctx.globalAlpha=openAlpha;
 if(box){ctx.shadowColor='rgba(71,35,22,.25)';ctx.shadowBlur=22;ctx.shadowOffsetY=10;ctx.drawImage(box,bx,by,bw,bh);ctx.shadowColor='transparent';}
 else {ctx.fillStyle='#f3dfd2';ctx.fillRect(bx,by,bw,bh)}
 const ix=bx+bw*.095,iy=by+bh*.115,iw=bw*.81,ih=bh*.78;
 let rows=n<=3?1:2,split=rows===1?n:Math.ceil(n/2),cursor=0;
 for(let row=0;row<rows;row++){let cols=row===0?split:n-split;if(!cols)continue;let slotW=iw/cols,slotH=ih/rows;for(let col=0;col<cols;col++){let entry=entries[cursor++],x=ix+slotW*col,y=iy+slotH*row,progress=1;if(this.incoming?.tag===entry.tag)progress=clamp((now-this.incoming.start)/this.incoming.duration);
 const a=smooth(progress),lift=-(1-a)*Math.min(110,h*.31),zoom=.72+.28*a,settle=progress<1?Math.sin(progress*Math.PI*3)*5*(1-progress):0;
 ctx.save();ctx.translate(x+slotW/2,y+slotH/2+lift+settle);ctx.scale(zoom,zoom);ctx.rotate((col%2?1:-1)*.035);ctx.globalAlpha*=.65+.35*a;
 this.drawProduct(entry.id,-slotW*.47,-slotH*.52,slotW*.94,slotH*1.04,{shadow:true});ctx.restore()}}
 if(!n){ctx.fillStyle='#75584f';ctx.textAlign='center';ctx.font='500 13px system-ui';ctx.fillText('Choose gifts to fill your box',w/2,by+bh/2)}
 // Ribbon selection is shown with the actual photo's ribbon on the closed view.
 // The photographic lid moves across the packing preview before the final
 // wrapped-product photograph is revealed.
 const lid=this.tintedPackaging('lid');if(lid&&p>.06&&p<.96){let close=smooth((p-.06)/.59),lx=bx+bw*.5,ly=by+bh*.5-(1-close)*h*.95;
 ctx.save();ctx.globalAlpha*=Math.min(1,close*2.4);ctx.translate(lx,ly);ctx.rotate(-.77*(1-close));ctx.shadowColor='rgba(68,31,24,.21)';ctx.shadowBlur=13;ctx.shadowOffsetY=7;
 ctx.drawImage(lid,-bw*.52,-bh*.55,bw*1.04,bh*1.10);ctx.restore();}
 ctx.restore();
 if(closed&&fadeClosed>0){ctx.save();ctx.globalAlpha=fadeClosed;let cw=Math.min(w*.59,h*1.06),ch=cw*closed.height/closed.width,offset=(1-fadeClosed)*-h*.11;ctx.shadowColor='rgba(75,36,28,.28)';ctx.shadowBlur=24;ctx.shadowOffsetY=12;ctx.drawImage(closed,w/2-cw/2,h/2-ch/2+offset,cw,ch);ctx.restore()}
 }
 render(now){const c=this.canvas,ratio=Math.min(devicePixelRatio||1,2),w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight),pw=Math.round(w*ratio),ph=Math.round(h*ratio);if(c.width!==pw||c.height!==ph){c.width=pw;c.height=ph}const ctx=this.ctx;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.save();ctx.translate(w/2+this.panX,h/2+this.panY);ctx.scale(1/this.zoom,1/this.zoom);ctx.translate(-w/2,-h/2);
 if(this.mode==='gift'){const gap=Math.min(55,w*.12);let angle=this.angle,scale=1;
 if(this.turn){const p=smooth((now-this.turn.start)/this.turn.duration);angle=p<.5?this.turn.from:this.turn.to;scale=Math.max(.025,Math.abs(Math.cos(p*Math.PI)))}
 ctx.save();ctx.translate(w/2,0);ctx.scale(scale,1);ctx.translate(-w/2,0);this.drawAngle(angle,gap,h*.10,w-gap*2,h*.79);ctx.restore()}
 else this.drawHamper(w,h,now);ctx.restore();}
}
global.GiftViewer=GiftViewer;
})(window);
