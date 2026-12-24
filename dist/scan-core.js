/* Deterministic, client-side visual-hull reconstruction with multi-view photo textures.
   No generative model, inferred hidden surfaces, or network service is involved. */
(function(g){'use strict';
const TAU=2*Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
const VIEWS=[
 {id:'front',label:'Front',deg:0,required:true},
 {id:'front-right',label:'Front right',deg:45},
 {id:'right',label:'Right',deg:90,required:true},
 {id:'back-right',label:'Back right',deg:135},
 {id:'back',label:'Back',deg:180,required:true},
 {id:'back-left',label:'Back left',deg:225},
 {id:'left',label:'Left',deg:270,required:true},
 {id:'front-left',label:'Front left',deg:315},
 {id:'top',label:'Top',deg:0,top:true}
];
function median(a){a.sort((x,y)=>x-y);return a[Math.floor(a.length/2)]||0}
function largestComponent(mask,w,h){const seen=new Uint8Array(mask.length),queue=new Int32Array(mask.length);let largest=[],num=0;for(let i=0;i<mask.length;i++){if(!mask[i]||seen[i])continue;let head=0,tail=1;queue[0]=i;seen[i]=1;while(head<tail){const p=queue[head++],x=p%w;for(const q of [x>0?p-1:-1,x<w-1?p+1:-1,p-w,p+w])if(q>=0&&q<mask.length&&mask[q]&&!seen[q]){seen[q]=1;queue[tail++]=q}}if(tail>num){largest=Array.from(queue.subarray(0,tail));num=tail}}const result=new Uint8Array(mask.length);for(const i of largest)result[i]=1;return result}
function segment(rgba,w,h,tolerance=38){
 const border=[];let transparent=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(x<3||x>=w-3||y<3||y>=h-3){const i=(y*w+x)*4;border.push([rgba[i],rgba[i+1],rgba[i+2]]);if(rgba[i+3]<40)transparent++}}
 const alphaMode=transparent>border.length*.35;
 const bg=[0,1,2].map(c=>median(border.map(v=>v[c])));const candidate=new Uint8Array(w*h),mask=new Uint8Array(w*h);
 for(let i=0;i<w*h;i++){const p=i*4,r=rgba[p],gr=rgba[p+1],b=rgba[p+2];
  if(alphaMode){mask[i]=rgba[p+3]>=100?1:0;continue}
  const dist=Math.sqrt((r-bg[0])**2+(gr-bg[1])**2+(b-bg[2])**2)/Math.sqrt(3);
  candidate[i]=dist<=tolerance?1:0;
 }
 if(!alphaMode){
  const found=new Uint8Array(w*h),q=new Int32Array(w*h);let tip=0,end=0;
  const add=i=>{if(i>=0&&i<w*h&&candidate[i]&&!found[i]){found[i]=1;q[end++]=i}};
  for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
  while(tip<end){let p=q[tip++],x=p%w;if(x)add(p-1);if(x<w-1)add(p+1);add(p-w);add(p+w)}
  for(let i=0;i<mask.length;i++)mask[i]=found[i]?0:1;
  // Preserve strong background-colour holes (e.g. a mug handle); retain small
  // highlights within an object if they aren't large connected regions.
  const visited=new Uint8Array(w*h),holes=new Int32Array(w*h);
  for(let i=0;i<mask.length;i++){if(!candidate[i]||found[i]||visited[i])continue;let a=0,b=1;holes[0]=i;visited[i]=1;while(a<b){let p=holes[a++],x=p%w;for(const j of [x>0?p-1:-1,x<w-1?p+1:-1,p-w,p+w])if(j>=0&&j<mask.length&&candidate[j]&&!found[j]&&!visited[j]){visited[j]=1;holes[b++]=j}}
   if(b>w*h*.009)for(let k=0;k<b;k++)mask[holes[k]]=0;
  }
 }
 const clean=largestComponent(mask,w,h);let x0=w,y0=h,x1=-1,y1=-1,area=0,touch=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(clean[y*w+x]){area++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(x<2||x>=w-2||y<2||y>=h-2)touch++}
 const bw=x1-x0+1,bh=y1-y0+1,frac=area/(w*h);
 const ok=area>0&&bw>15&&bh>15&&frac>.009&&frac<.83&&touch<Math.max(8,area*.012);
 let note=ok?'Foreground detected':frac<.009?'Object too small or blends into background':frac>.83||touch>=Math.max(8,area*.012)?'Background or framing needs adjustment':'No clear object detected';
 return{mask:clean,box:{x0,y0,x1,y1,w:bw,h:bh,cx:(x0+x1)/2,cy:(y0+y1)/2},area,ok,note,background:bg,alphaMode,coverage:frac};
}
function distanceTo(mask,w,h,want){const d=new Float32Array(mask.length);for(let i=0;i<d.length;i++)d[i]=mask[i]===want?0:1e5;const a=Math.SQRT2;for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=y*w+x,t=d[i];if(x)t=Math.min(t,d[i-1]+1);if(y){t=Math.min(t,d[i-w]+1);if(x)t=Math.min(t,d[i-w-1]+a);if(x<w-1)t=Math.min(t,d[i-w+1]+a)}d[i]=t}for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){let i=y*w+x,t=d[i];if(x<w-1)t=Math.min(t,d[i+1]+1);if(y<h-1){t=Math.min(t,d[i+w]+1);if(x)t=Math.min(t,d[i+w-1]+a);if(x<w-1)t=Math.min(t,d[i+w+1]+a)}d[i]=t}return d}
function signed(mask,w,h){const a=distanceTo(mask,w,h,0),b=distanceTo(mask,w,h,1);for(let i=0;i<a.length;i++)a[i]=mask[i]?a[i]-.5:-b[i]+.5;return a}
function project(p,v){return[v.cx+dot(p,v.right)*v.scale,v.cy-dot(p,v.up)*v.scale]}
function sampleField(p,v){let[x,y]=project(p,v);if(x<0||y<0||x>=v.w-1||y>=v.h-1)return-.1;let ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,i=iy*v.w+ix,m=v.field;return((m[i]*(1-fx)+m[i+1]*fx)*(1-fy)+(m[i+v.w]*(1-fx)+m[i+v.w+1]*fx)*fy)/v.scale}
function buildCameras(captures){const get=id=>captures.find(x=>x.id===id),fr=get('front'),ba=get('back'),ri=get('right'),le=get('left');
 if(!fr||!ba||!ri||!le)throw Error('Capture the front, right, back and left photographs first.');
 const width=(fr.box.w/fr.box.h+ba.box.w/ba.box.h)/2,depth=(ri.box.w/ri.box.h+le.box.w/le.box.h)/2;
 if(width<=.035||depth<=.035||width>4.5||depth>4.5)throw Error('The silhouette proportions disagree. Reframe the object at the same camera height.');
 const cams=captures.map(c=>{let spec=VIEWS.find(v=>v.id===c.id);if(!spec)throw Error('Unknown camera view');const a=spec.deg/360*TAU,dir=spec.top?[0,1,0]:[Math.sin(a),0,Math.cos(a)],right=spec.top?[1,0,0]:[Math.cos(a),0,-Math.sin(a)],up=spec.top?[0,0,-1]:[0,1,0];
 const scale=spec.top?Math.min(c.box.w/width,c.box.h/depth):c.box.h;
 return{...c,dir,right,up,scale,cx:c.box.cx,cy:c.box.cy,field:signed(c.mask,c.w,c.h)}
 });return{cams,width,depth};
}
function buildAtlas(cams){const tile=448,cols=3,rows=Math.ceil(cams.length/cols),aw=tile*cols,ah=tile*rows,rgba=new Uint8Array(aw*ah*4),views=[];
 cams.forEach((c,k)=>{const tx=k%cols*tile,ty=Math.floor(k/cols)*tile,ox=tx+Math.round((tile-c.w)/2),oy=ty+Math.round((tile-c.h)/2);for(let y=0;y<c.h;y++)for(let x=0;x<c.w;x++){const i=y*c.w+x,o=((oy+y)*aw+ox+x)*4,p=i*4;rgba[o]=c.rgba[p];rgba[o+1]=c.rgba[p+1];rgba[o+2]=c.rgba[p+2];rgba[o+3]=c.mask[i]?255:0}
 views.push({id:c.id,label:VIEWS.find(v=>v.id===c.id).label,dir:c.dir,right:c.right,up:c.up,scale:c.scale,cx:c.cx+ox,cy:c.cy+oy,minX:ox,minY:oy,maxX:ox+c.w-1,maxY:oy+c.h-1})
 });return{rgba,width:aw,height:ah,views}
}
function textureAt(atlas,p,n){let r=0,g=0,b=0,sum=0;for(const v of atlas.views){const [x,y]=project(p,v);if(x<v.minX||x>v.maxX||y<v.minY||y>v.maxY)continue;const i=(Math.round(y)*atlas.width+Math.round(x))*4;if(atlas.rgba[i+3]<20)continue;const w=Math.pow(Math.max(0,dot(n,v.dir)),5)+.012;r+=atlas.rgba[i]*w;g+=atlas.rgba[i+1]*w;b+=atlas.rgba[i+2]*w;sum+=w}
 if(sum)return[r/sum/255,g/sum/255,b/sum/255];return[.50,.41,.35];
}
function reconstruct(captures,resolution=60,progress=()=>{}){
 if(captures.length<4||captures.some(v=>!v.ok||v.w>448||v.h>448))throw Error('At least four valid matching photographs are required.');
 const {cams,width,depth}=buildCameras(captures),pad=.065;
 const ex=width/2+pad,ey=.5+pad,ez=depth/2+pad,step=Math.max(ex*2,ey*2,ez*2)/clamp(resolution,32,88),nx=Math.ceil(ex*2/step)+1,ny=Math.ceil(ey*2/step)+1,nz=Math.ceil(ez*2/step)+1,ox=-(nx-1)*step/2,oy=-(ny-1)*step/2,oz=-(nz-1)*step/2;
 const f=new Float32Array(nx*ny*nz), idx=(x,y,z)=>x+nx*(y+ny*z),at=(x,y,z)=>f[idx(x,y,z)];
 const allowance=step*.36;
 progress(8,'Aligning silhouette views');
 let inside=0;
 for(let z=0;z<nz;z++){for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const p=[ox+x*step,oy+y*step,oz+z*step];let d=1;for(const v of cams){d=Math.min(d,sampleField(p,v)+allowance);if(d<-.15)break}if(!x||!y||!z||x===nx-1||y===ny-1||z===nz-1)d=-Math.max(step,Math.abs(d));f[idx(x,y,z)]=d;if(d>0)inside++}if(z%6===0)progress(10+Math.round(45*z/nz),'Carving the 3D volume')}
 if(inside<30)throw Error('The silhouettes do not overlap. Check angle labels, center the same object, and use consistent camera height.');
 progress(58,'Extracting a connected surface');
 const cx=nx-1,cy=ny-1,cz=nz-1,ci=(x,y,z)=>x+cx*(y+cy*z),ids=new Int32Array(cx*cy*cz);ids.fill(-1);
 const C=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 let verts=[],faces=[];
 for(let z=0;z<cz;z++)for(let y=0;y<cy;y++)for(let x=0;x<cx;x++){const v=C.map(c=>at(x+c[0],y+c[1],z+c[2]));if(v.every(t=>t>0)||v.every(t=>t<=0))continue;let sx=0,sy=0,sz=0,n=0;for(const [a,b] of E){if((v[a]>0)===(v[b]>0))continue;const t=v[a]/(v[a]-v[b]),p=C[a],q=C[b];sx+=p[0]+(q[0]-p[0])*t;sy+=p[1]+(q[1]-p[1])*t;sz+=p[2]+(q[2]-p[2])*t;n++}if(!n)continue;ids[ci(x,y,z)]=verts.length/3;verts.push(ox+(x+sx/n)*step,oy+(y+sy/n)*step,oz+(z+sz/n)*step)}
 function quad(cells,positive){const q=cells.map(c=>ids[ci(...c)]);if(q.some(i=>i<0))return;if(positive)faces.push(q[0],q[1],q[2],q[0],q[2],q[3]);else faces.push(q[0],q[2],q[1],q[0],q[3],q[2])}
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=0;x<nx-1;x++)if((at(x,y,z)>0)!==(at(x+1,y,z)>0))quad([[x,y-1,z-1],[x,y,z-1],[x,y,z],[x,y-1,z]],at(x,y,z)>0)
 for(let z=1;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=1;x<nx-1;x++)if((at(x,y,z)>0)!==(at(x,y+1,z)>0))quad([[x-1,y,z-1],[x-1,y,z],[x,y,z],[x,y,z-1]],at(x,y,z)>0)
 for(let z=0;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++)if((at(x,y,z)>0)!==(at(x,y,z+1)>0))quad([[x-1,y-1,z],[x,y-1,z],[x,y,z],[x-1,y,z]],at(x,y,z)>0)
 if(faces.length<60)throw Error('Not enough consistent geometry. Try again with more angles.');
 let positions=new Float32Array(verts),indices=new Uint32Array(faces),normals=new Float32Array(positions.length);
 // Average incident normals, keeping actual silhouette-derived geometry.
 for(let i=0;i<indices.length;i+=3){const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3,u=[positions[b]-positions[a],positions[b+1]-positions[a+1],positions[b+2]-positions[a+2]],v=[positions[c]-positions[a],positions[c+1]-positions[a+1],positions[c+2]-positions[a+2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const k of[a,b,c])for(let j=0;j<3;j++)normals[k+j]+=n[j]}
 for(let i=0;i<normals.length;i+=3){const n=norm([normals[i],normals[i+1],normals[i+2]]);normals.set(n,i)}
 progress(80,'Projecting and blending the photo textures');const atlas=buildAtlas(cams),colors=new Float32Array(positions.length);for(let i=0;i<positions.length;i+=3)colors.set(textureAt(atlas,positions.subarray(i,i+3),normals.subarray(i,i+3)),i);
 const result={version:1,positions,normals,indices,colors,atlas,stats:{vertices:positions.length/3,triangles:indices.length/3,views:captures.length,resolution:Math.round(resolution),width,depth,height:1,volume:inside*step**3}};
 progress(100,'Reconstruction ready');return result;
}
function chooseUV(p,n,atlas){let best=null,score=-1;for(const v of atlas.views){const[x,y]=project(p,v),inside=x>=v.minX&&x<=v.maxX&&y>=v.minY&&y<=v.maxY;const alpha=inside?atlas.rgba[(Math.round(y)*atlas.width+Math.round(x))*4+3]:0,w=(Math.max(0,dot(n,v.dir))+.01)*(alpha?1:.04);if(w>score){score=w;best=v}}return best}
function exportGeometry(mesh){const count=mesh.indices.length,p=new Float32Array(count*3),n=new Float32Array(count*3),uv=new Float32Array(count*2),col=new Float32Array(count*3),a=mesh.atlas;
 for(let t=0;t<count;t+=3){let center=[0,0,0],normal=[0,0,0];for(let k=0;k<3;k++){const i=mesh.indices[t+k]*3;for(let j=0;j<3;j++){center[j]+=mesh.positions[i+j]/3;normal[j]+=mesh.normals[i+j]/3}}const v=chooseUV(center,norm(normal),a);for(let k=0;k<3;k++){const i=mesh.indices[t+k]*3,offset=(t+k)*3,point=mesh.positions.subarray(i,i+3);p.set(point,offset);n.set(mesh.normals.subarray(i,i+3),offset);col.set(mesh.colors.subarray(i,i+3),offset);let[x,y]=project(point,v);uv[(t+k)*2]=clamp(x,v.minX,v.maxX)/a.width;uv[(t+k)*2+1]=clamp(y,v.minY,v.maxY)/a.height}}
 return{positions:p,normals:n,uv,colors:col};
}
g.ScanCore={VIEWS,segment,reconstruct,buildCameras,textureAt,exportGeometry,project,norm,dot};
})(globalThis);
