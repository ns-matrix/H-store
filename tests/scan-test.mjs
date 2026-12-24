import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import vm from 'node:vm';
const cwd=new URL('../dist/',import.meta.url);
const context={};vm.createContext(context);vm.runInContext(readFileSync(new URL('scan-core.js',cwd),'utf8'),context);
const {ScanCore:S}=context;
const captures=S.VIEWS.map(v=>{const w=128,h=128,rgba=new Uint8ClampedArray(w*h*4),a=v.deg*Math.PI/180,rx=v.top?31:Math.sqrt((31*Math.cos(a))**2+(21*Math.sin(a))**2),ry=v.top?21:49;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,on=((x-64)/rx)**2+((y-64)/ry)**2<1;rgba.set(on?[v.deg===180?45:180,96,52,255]:[235,235,235,255],i)}const seg=S.segment(rgba,w,h,29);assert.ok(seg.ok,v.id);return{id:v.id,w,h,rgba,...seg}});
const mesh=S.reconstruct(captures,44);
assert.ok(mesh.indices.length>1000);assert.equal(mesh.positions.length,mesh.normals.length);assert.ok(mesh.stats.width>mesh.stats.depth);assert.ok(mesh.stats.views===9);
let outward=0;for(let i=0;i<mesh.positions.length;i+=3)outward+=S.dot(mesh.positions.subarray(i,i+3),mesh.normals.subarray(i,i+3));assert.ok(outward>0,'outward facing mesh');
const g=S.exportGeometry(mesh);assert.equal(g.positions.length,mesh.indices.length*3);assert.equal(g.uv.length,mesh.indices.length*2);assert.ok(g.uv.every(v=>v>=0&&v<=1));
for(const v of S.VIEWS)assert.ok(existsSync(new URL('assets/scan-sample/'+v.id+'.webp',cwd)));
for(const f of ['scan-core.js','scan-worker.js','scan-viewer.js','scan-store.js','scan-studio.js'])assert.equal(spawnSync(process.execPath,['--check',new URL(f,cwd).pathname]).status,0);
const html=readFileSync(new URL('scan.html',cwd),'utf8'),js=readFileSync(new URL('scan-studio.js',cwd),'utf8');for(const [,id] of js.matchAll(/\$\('([A-Za-z0-9_-]+)'\)/g))assert.ok(html.includes('id="'+id+'"'),id);
if(process.env.SAMPLE_RGBA){const real=S.VIEWS.map(v=>{const rgba=new Uint8ClampedArray(readFileSync(process.env.SAMPLE_RGBA+'/'+v.id+'.rgba'));const seg=S.segment(rgba,384,384,38);assert.ok(seg.ok,v.id+' real scan');return{id:v.id,w:384,h:384,rgba,...seg}});const result=S.reconstruct(real,68);assert.ok(result.stats.triangles>5000);console.log('Real teddy sample:',result.stats)}
console.log('PASS — foreground segmentation, 9-view real mesh, normals, UV texture export, sample assets and scanner scripts',mesh.stats);
