/* Sky is a 2-screen panorama. The sky, cloud banks, terrain, two skylines,
   tower, suspension bridge, water and electrification each have their own depth. */
seed=137
const sky=new Layer(1280,360),clouds=new Layer(1280,199)
sky.grad(0,0,1280,194,pal('100f2f 171945 292e67 514482 90548c de718e ffab81 ffc083'),2,.024)
sky.glow(300,168,212,87,0xff9c65,.45);sky.glow(920,135,280,138,0x677df2,.65)
for(let i=0;i<600;i++){let x=I(0,1279),y=I(17,130);sky.p(x,y,pick([0xffeabb,0xd3dbff,0xe1b8ff]),rand()**2*.95);if(chance(.035)){sky.r(x-1,y,3,1,cream,.66);sky.r(x,y-1,1,3,cream,.65);sky.glow(x,y,5,5,cream,.35)}}
for(let [x,y] of [[281,97],[947,95]]){
 sky.glow(x,y,80,70,0xf897be,.5);sky.glow(x,y,45,45,0xffb273,.5);sky.glow(x,y,26,24,0xffe5a0,.72);sky.e(x,y,14,14,0xffde9c);sky.e(x,y-1,14,13,0xfff3c6)
 for(let i=0;i<44;i++){let u=I(-12,12),v=I(-11,11);if(u*u+v*v<144)sky.r(x+u,y+v,I(1,2),1,0xffc596,rand()*.5)}
}
function cloud(x,y,w,h,p){
 let q=clouds;const e=Array.from({length:18},()=>[rand(),rand()*.58+.42,rand()*.22+.05])
 for(let j=0;j<w;j++){
 let t=j/w,g=Math.sin(t*PI)**.8,Z=max(...e.map(([s,r,l])=>r*Math.sqrt(max(0,1-((t-s)/l)**2))))*g*h
 let v=round(Z+.65*rand()),b=round(1.5*sin(t*12)+sin(t*4)),u=x+j
 if(v>0){q.r(u,y-v+b,1,v+round(v*.14),p[0],.85);q.r(u,y-v+b+1,1,v*.74,p[1],.78);q.r(u,y-round(v*.45)+b,1,v*.52,p[2],.6);if(chance(.8))q.r(u,y+round(v*.09)+b,I(1,4),1,p[3],.75)}
 }
 for(let i=0;i<w*.28;i++){let u=I(0,w),l=I(2,17),b=I(-3,4);q.r(x+u,y+b,l,1,b>1?p[3]:p[2],rand()*.6)}
}
for(let x of [0,640]){
 for(let i=0;i<14;i++)cloud(x+I(0,590),I(117,152),I(32,130),I(2,14),pal('de80ac b15d98 ed86a1 ffbd9e'))
 for(let [a,b,w,h] of [[-64,109,175,29],[11,119,174,18],[78,94,98,11],[158,103,72,5],[214,112,100,3],[316,98,162,21],[358,111,202,12],[410,81,180,21],[530,95,105,12],[550,131,161,21],[95,69,175,11]])cloud(x+a,b,w,h,pal('654785 403472 704483 e47da5'))
}
sky.save('sky');clouds.save('cloud')
const far=new Layer(1280,252),skyline=new Layer(1600,252),near=new Layer(1440,252)
for(let b=0;b<3;b++)for(let x=0;x<1280;x++){
 let y=round(149+b*9+sin(x*PI/160+b)*8+sin(x*PI/32)*3+sin(x*PI/16)*2+rand()*2)
 far.r(x,y,1,193-y,[0xac5886,0x814c80,0x614579][b])
}
const warm=pal('ff925f ffb576 fde6a8 ffcd88 f99391 f57482 fdc787'),cool=pal('9cc5f7 669dda 91f3ed b394ff b4acda fde3a7')
function star(q,x,y,c=0xff7479){q.glow(x,y,6,5,c,.9);q.p(x,y,0xffd8a8)}
function tower(q,x,y,w,h,b){
 const t=y-h,p=[pal('62467b 694679 674b87 995984 79518b'),pal('383365 463363 524078 58376b 303366'),pal('1a1b3d 22234b 2a2346 24234b 20274b 351f44')][b]
 let c=pick(p),edge=dim(c,.12),sh=mix(c,0x0a1132,.4),v=I(2,max(3,w*.32)),step=[2,3,4][b],px=I(2,4),row=I(1,2),vertical=chance(.3),lit=chance(.75)?warm:cool
 q.r(x,t,w,h,c);q.r(x,t,v,h,sh);q.r(x+v,t,1,h,edge,.45);q.r(x,t,w,1,mix(c,0xffb2a4,.5))
 if(chance(.8)){let zh=I(2,5);q.r(x+v,t-zh,w*.5,zh,c);q.r(x+v,t-zh,1,zh,sh)}
 if(chance(.48)){let a=I(x+1,x+w-1),l=I(3,14);q.r(a,t-l,1,l,c);q.r(a-1,t-l+2,3,1,c);if(chance(.7))star(q,a,t-l)}
 if(vertical)for(let j=x+v+2;j<x+w;j+=px)q.r(j,t+1,1,h-1,sh,.65)
 for(let i=t+3;i<y-1;i+=step){
 let line=chance(.27),tint=pick(lit),d=rand()*.68
 if(!vertical)q.r(x+v+1,i-1,w-v-1,row+1,sh,.7)
 for(let j=x+1;j<x+w-1;j+=px){
 if(j==x+v)continue
 let col=line?tint:pick(lit),m=chance(j<x+v?.18:d)
 q.r(j,i,min(w-1,px-1),b===0?1:row,m?col:edge,m?rand()*.55+.4:rand()*.45)
 if(m&&chance(.1))q.glow(j,i,5,3,col,.48)
 }}
 if(b===2&&h>45&&chance(.72)){let col=pick([0xff7394,0xff9253,0x65f4ed,0xc394ff]);q.r(x+w-2,t+1,1,I(8,31),col);q.glow(x+w-2,t+9,7,17,col,.33);q.r(x+2,t+1,w-4,1,col,.7)}
}
for(let x=0;x<1280;x+=I(5,10))tower(far,x,190,I(5,14),I(12,33),0)
far.r(0,186,1280,9,0x493e6f)
for(let x=0;x<1600;x+=I(10,20))tower(skyline,x,193,I(9,25),round(I(15,43)+18*(sin(x*.035)+1)/2),1)
function spire(q,x,t){
 let col=0xff9570
 for(let [w,y,h] of [[22,95,13],[15,89,12],[10,60,8],[6,40,4],[4,23,4],[2,5,21]]){q.r(x-w/2,t+y,w,h,0x452641)}
 for(let s of [-1,1]){
 let prev=0
 for(let i=4;i<=110;i++){let a=round(i<=25?0:1+((i-25)/85)**2.7*28);let u=x+s*a;q.r(u-1,t+i,3,1,0x933f51);q.p(u,t+i,(i%16>7)?0xffcc84:0xff684b)
 if(i>25&&i%6===0){q.l(u,t+i,x-s*prev,t+i-6,0xd95652);q.l(u,t+i,x+s*prev,t+i-6,col);q.l(u,t+i,x-s*a,t+i,0xfa7353);prev=a}}
 }
 for(let [w,y] of [[26,83],[18,67],[12,48],[8,27]]){q.rr(x-w/2,t+y,w,6,1,0x612546);q.r(x-w/2,t+y,w,1,col);q.r(x-w/2,t+y+4,w,1,0xffcc83);for(let j=1;j<w;j+=3)q.r(x-w/2+j,t+y+2,2,1,cream);q.glow(x,t+y+3,w,11,0xff6732,.6)}
 q.glow(x,t+51,14,60,0xff6535,.37);q.r(x,t,1,31,0xff874a);q.r(x,t+10,1,8,cream);star(q,x,t);star(q,x,t+20)
}
spire(skyline,155,75);spire(skyline,1258,83)
for(let x=0;x<1440;x+=I(10,21)){
 const k=(x%720)
 let h=I(10,22)
 if(k<98||k>329)h+=I(10,57)
 else if(k>161&&k<240)h+=I(7,42)
 tower(near,x,194,I(12,28),h,2)
}
for(let [x,h] of [[40,82],[73,52],[195,60],[369,88],[407,72],[580,74],[811,67],[1100,62]])tower(near,x,191,24,h,2)
for(let i=0;i<1440;i+=2){
 near.r(i,190,2,5,0x201733)
 if(chance(.72)){let col=pick(warm);near.r(i,191,1,1,col);near.glow(i,191,6,3,col,.63)}
}
for(let i=0;i<1440;i+=32){near.r(i,185,1,7,0x232543);near.glow(i,185,9,9,0xff8655,.75);near.r(i-1,185,3,1,cream)}
far.save('far');skyline.save('city');near.save('near')
const water=new Layer(1440,79)
water.grad(0,0,1440,79,pal('353064 303665 1a2046 0e142c 101329'),2,.031)
for(let x=0;x<1440;x++){
 let c=pick([...warm,...cool])
 if(x%32==0||chance(.105)){
 let h=I(8,59)
 water.glow(x,0,10,h,c,.37)
 for(let j=0;j<h;j++)if(chance(.45))water.r(x+I(-2,2)-j*.04,j,I(1,3)+j*.06,1,c,.86*rand()*(1-j/h))
 }}
for(let i=0;i<3000;i++)water.r(I(0,1439),I(0,56),I(1,10),1,pick([0xf7c8f9,0x13132f,0x0f1231,0x6679cb]),rand()*.35)
water.save('water')
const bridge=new Layer(1780,240)
for(let a of [25,905]){
 for(let x of [a,a+360]){
 bridge.r(x-5,101,10,97,0x292145);bridge.r(x-4,104,3,68,0x965278);bridge.r(x+3,101,2,83,0xff9376)
 for(let i=0;i<4;i++){bridge.r(x-6,107+i*17,12,2,0x302345);bridge.r(x-4,105+i*17,2,1,cream)}
 bridge.r(x-7,101,14,2,0xff875b);star(bridge,x,99)
 }
 for(let k=0;k<360;k++){
 let y=105+round(55*(1-(k/180-1)**2));bridge.p(k+a,y,0x3d2a50);bridge.p(k+a,y+1,0xff9359)
 if(k%8===0){bridge.r(k+a,y+2,1,175-y,0x533452);bridge.p(k+a,y,cream)}
 }
 bridge.r(a-25,172,450,7,0x241b37);bridge.r(a-25,175,450,1,0xe4896a)
 for(let i=0;i<450;i+=12){bridge.r(a-24+i,168,1,4,0x46344c);star(bridge,a-24+i,168,0xffbd68)}
}
bridge.save('bridge')
const rail=new Layer(960,280)
for(let i=0;i<960;i+=40){rail.r(i,212,3,42,0x181426);rail.r(i,212,1,42,0x73475a);rail.l(i,214,i+40,248,0x211937)}
for(let y of [213,221,232]){rail.r(0,y,960,3,0x121326);rail.r(0,y,960,1,0x8e5364)}
rail.r(0,235,960,45,0x16162e)
for(let x of [0,465]){
 rail.r(x,12,7,240,0x161628);rail.r(x,18,2,210,0x40314e);rail.r(x+6,18,1,206,0xa85f61);rail.r(x-1,185,9,24,0x211b39)
 rail.r(x,83,28,3,0x151425);rail.l(x+6,107,x+24,85,0x17172c);rail.r(x,87,30,1,0x372546)
 rail.r(x+18,86,11,2,0xffd786);rail.glow(x+23,89,32,22,0xff9653,.7);rail.r(x+3,142,4,9,0xd78148)
}
for(let j=0;j<2;j++)for(let x=0;x<960;x++)rail.p(x,53+j*5+round(sin(PI*x/480)**2*12),0x211932,.86)
rail.save('rail')
