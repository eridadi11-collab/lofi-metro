/* LoFi Metro 0.1.0 — deterministic integer pixel artist. Node.js, no npm dependencies. */
const fs=require('fs'),zlib=require('zlib')
fs.mkdirSync('../pixel',{recursive:true})
let seed=528749, rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
const I=(a,b)=>a+Math.floor(rand()*(b-a+1)), pick=a=>a[I(0,a.length-1)], chance=p=>rand()<p, min=Math.min,max=Math.max,abs=Math.abs,round=Math.round,PI=Math.PI,sin=Math.sin,cos=Math.cos
const clamp=t=>max(0,min(1,t)),rgb=(r,g,b)=>(r<<16|g<<8|b)>>>0, chan=(c,n)=>c>>>n&255
function mix(a,b,t){t=clamp(t);return rgb(...[16,8,0].map(n=>round(chan(a,n)*(1-t)+chan(b,n)*t)))}
function dim(c,t){return mix(c,t<0?0:0xffffff,abs(t))}
function pal(c){return c.trim().split(/ +/).map(s=>parseInt(s,16))}
class Layer {
 constructor(w,h,c){this.w=w;this.h=h;this.data=new Uint32Array(w*h);if(c!=null)this.data.fill(0xff000000|c)}
 at(x,y){return this.data[round(y)*this.w+round(x)]&0xffffff}
 p(x,y,c,a=1){x=round(x); y=round(y); if(x<0||y<0||x>=this.w||y>=this.h||a<=0)return;let n=y*this.w+x;if(a>=1){this.data[n]=0xff000000|c;return}let b=this.data[n],alpha=(b>>>24)/255,op=(1-a)*alpha+a;this.data[n]=round(op*255)<<24|mix(b,c,a/op)}
 r(x,y,w,h,c,a=1){let x1=min(this.w,round(x+w)),y1=min(this.h,round(y+h));x=max(0,round(x));y=max(0,round(y));if(x>=x1)return;for(;y<y1;y++){if(a>=1)this.data.fill(0xff000000|c,y*this.w+x,y*this.w+x1);else for(let j=x;j<x1;j++)this.p(j,y,c,a)}}
 l(x,y,u,v,c,a=1){let n=max(1,Math.ceil(max(abs(u-x),abs(v-y))));for(let i=0;i<=n;i++)this.p(x+(u-x)*i/n,y+(v-y)*i/n,c,a)}
 poly(arr,c,a=1){let b=[],t=[];for(let i=0;i<arr.length;i+=2){b.push(arr[i]);t.push(arr[i+1])}
 for(let y=round(min(...t));y<=max(...t);y++){let cuts=[];for(let i=0;i<b.length;i++){let j=(i+1)%b.length;if((t[i]<=y)!=(t[j]<=y))cuts.push(b[i]+(b[j]-b[i])*(y-t[i])/(t[j]-t[i]))}cuts.sort((a,b)=>a-b);for(let i=0;i+1<cuts.length;i+=2)this.r(cuts[i],y,cuts[i+1]-cuts[i],1,c,a)}}
 e(x,y,w,h,c,a=1){for(let j=-h;j<=h;j++){let q=round(w*Math.sqrt(max(0,1-j*j/h/h)));this.r(x-q,y+j,2*q+1,1,c,a)}}
 glow(x,y,w,h,c,a=1,f=2){for(let j=max(0,round(y-h));j<=min(this.h-1,y+h);j++)for(let i=max(0,round(x-w));i<=min(this.w-1,x+w);i++){let d=1-Math.sqrt(((i-x)/w)**2+((j-y)/h)**2);if(d>0)this.p(i,j,c,d**f*a)}}
 grad(x,y,w,h,colors,step=1,noise=0){for(let j=0;j<h;j++){let t=Math.floor(j/step)*step/(h-1)*(colors.length-1),i=Math.floor(t),c=mix(colors[i],colors[min(i+1,colors.length-1)],t-i);this.r(x,y+j,w,1,c);if(noise)for(let k=0;k<w;k++)if(chance(.28))this.p(x+k,y+j,dim(c,(rand()-.5)*noise))}}
 tile(s,x=0,y=0,a=1,mirror=false){for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){let c=s.data[j*s.w+i];if(c>>>24)this.p(x+(mirror?s.w-1-i:i),y+j,c&0xffffff,a*(c>>>24)/255)}}
 hole(x,y,w,h,rad=0){for(let j=0;j<h;j++){let n=max(0,rad-j,rad-h+1+j),k=round(rad-Math.sqrt(rad*rad-n*n));this.data.fill(0,(y+j)*this.w+x+k,(y+j)*this.w+x+w-k)}}
 rr(x,y,w,h,rad,c,a=1){for(let j=0;j<h;j++){let n=max(0,rad-j,rad-h+1+j),k=round(rad-Math.sqrt(rad*rad-n*n));this.r(x+k,y+j,w-2*k,1,c,a)}}
 write(str,x,y,c,k=1,center=false,space=1){let letters=[...str.toLocaleUpperCase('tr')].map(s=>font[s]||font[' ']);if(center)x-=Math.floor((letters.reduce((a,b)=>a+b.length+space,0)-space)*k/2);for(let g of letters){for(let i=0;i<g.length;i++)for(let j=0;j<10;j++)if(g[i]&(1<<j))this.r(x+k*i,y+(j-1)*k,k,k,c);x+=(g.length+space)*k}}
 save(name,scale=1){const w=this.w*scale,h=this.h*scale,buf=Buffer.alloc((4*w+1)*h);let p=0;
 for(let j=0;j<h;j++){buf[p++]=0;for(let i=0;i<w;i++){let v=this.data[Math.floor(j/scale)*this.w+Math.floor(i/scale)];buf[p++]=v>>16&255;buf[p++]=v>>8&255;buf[p++]=v&255;buf[p++]=v>>>24}}
 const be=n=>{let b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b},chunk=(s,b)=>{let d=Buffer.concat([Buffer.from(s),b]);let crc=-1;for(let x of d){crc^=x;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return Buffer.concat([be(b.length),d,be(crc^-1)])}
 fs.writeFileSync('../pixel/'+name+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([be(w),be(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',zlib.deflateSync(buf,{level:9})),chunk('IEND',Buffer.alloc(0))]))}
}
const font={' ':[0,0,0],A:[126,9,9,9,126],B:[127,73,73,73,54],C:[62,65,65,65,34],D:[127,65,65,65,62],E:[127,73,73,73,65],F:[127,9,9,9,1],G:[62,65,73,73,58],H:[127,8,8,8,127],I:[65,127,65],J:[32,64,65,63,1],K:[127,8,20,34,65],L:[127,64,64,64,64],M:[127,2,12,2,127],N:[127,4,8,16,127],O:[62,65,65,65,62],P:[127,9,9,9,6],Q:[62,65,81,33,94],R:[127,9,25,41,70],S:[38,73,73,73,50],T:[1,1,127,1,1],U:[63,64,64,64,63],V:[31,32,64,32,31],W:[63,64,56,64,63],X:[99,20,8,20,99],Y:[3,4,120,4,3],Z:[97,81,73,69,67],0:[62,81,73,69,62],1:[66,127,64],2:[98,81,73,73,70],3:[34,65,73,73,54],4:[24,20,18,127,16],5:[39,69,69,69,57],6:[62,73,73,73,50],7:[1,113,9,5,3],8:[54,73,73,73,54],9:[38,73,73,73,62],'>':[65,34,20,8],'-':[8,8,8,8]}
for(let k in font)font[k]=font[k].map(v=>v*2)
for(let [k,t] of Object.entries({'Ç':'C','Ö':'O','Ü':'U','Ş':'S','İ':'I','Ğ':'G'})){let g=font[k]=[...font[t]];if('ÇŞ'.includes(k))g[2]+=256;else if(k=='İ')g[1]+=1;else {g[1]+=1;g[3]+=1;if(k=='Ğ')g[2]+=1}}
const names=['Ayışığı','Eski Liman','Yağmur Meydanı','Kayıp Sokaklar','Saklı Bahçe','Gece Kütüphanesi','Sisli Köprü','Şafak Tepesi']
const ink=0x100f21, gold=0xffb064,cream=0xffedbd
eval(['bay','cabin','stops','extras'].map(f=>fs.existsSync(f+'.js')?fs.readFileSync(f+'.js','utf8'):'').join('\n'))
