// M1. Sloped paving joints, lamps, hand-set mosaics and eight one-off murals.
seed=230181
const stations=[]
const colors=pal('aa93f9 52d5d1 769eff f97378 8ed19d e9ab57 a8cde6 ff936a')
function bench(s,x,c){
 s.e(x+59,231,61,4,ink,.8)
 for(let u of [x+8,x+103]){s.r(u,190,5,43,ink);s.r(u,194,1,37,0xb78170);s.r(u-3,230,11,3,ink)}
 s.rr(x+1,194,117,18,3,ink);s.rr(x,211,119,8,2,ink)
 for(let y of [195,200,205,212,215]){s.r(x+2,y,115,3,mix(c,0x3d232a,.46));s.r(x+2,y,115,1,mix(c,cream,.5))}
 for(let u of [x+12,x+58,x+102]){s.rr(u,205,5,14,2,ink);s.r(u+1,205,3,1,gold)}
}
function pot(s,x,y,n=0,scale=1){
 s.e(x,y+1,21,3,ink,.6)
 s.poly([x-12,y-23,x+13,y-23,x+9,y,x-8,y],0x422431)
 s.poly([x-11,y-22,x+8,y-22,x+5,y-2,x-8,y-2],0x9f5244)
 s.r(x-13,y-24,27,5,0x863c36);s.r(x-13,y-24,27,2,0xff9654)
 const p=pal('162e35 1d4643 34674e 659653 b4c066')
 for(let i=0;i<28;i++){
 let u=I(-21,21),v=I(7,32)-abs(u)*.44,yy=y-23-v*scale,xx=x+u*scale
 s.l(x,y-22,xx,yy,0x30483b);s.e(xx,yy,I(3,7),I(3,8),pick(p.slice(0,3)));s.l(xx-3,yy+2,xx+3,yy-4,pick(p.slice(2)));s.r(xx-2,yy-3,4,2,pick(p.slice(2)))
 if(n&&chance(.6))s.r(xx,yy,3,3,pick([0xff8871,0xffde99,0xfa5590]))
 }}
function vend(s,x,c){
 s.e(x+21,223,32,4,ink,.5);s.r(x,135,44,88,ink);s.r(x+1,136,41,84,mix(c,0x6d2439,.7));s.r(x+3,137,38,82,c);s.r(x+5,140,34,43,ink)
 for(let i=0;i<3;i++){s.r(x+6,141+i*14,32,11,0xe8dcc5);s.r(x+6,141+i*14,32,2,0xffefca);for(let k=0;k<6;k++){let a=x+7+k*5,b=144+i*14
 s.r(a,b,4,8,pick([0x307291,0xca5942,0xffac53,0x1f5145]));s.r(a,b+2,4,2,cream,.75);s.r(a+1,b-1,2,2,0x493938);s.p(a,b+9,0xff9146)}}
 s.r(x+26,185,12,10,0x332034);s.r(x+28,187,7,2,0x8cf0b1);s.rr(x+8,203,27,8,2,ink);s.r(x+9,204,25,2,0x63384c);s.glow(x+23,162,42,43,0x9ffcff,.25)
}
function mural(s,x,n,c){
 let w=120,y=105,h=99
 s.rr(x-3,y-4,w+6,h+9,3,ink);s.r(x-1,y-2,w+2,h+5,dim(c,-.2));s.grad(x,y,w,h,[0x121635,mix(c,0x18234b,.5),c,0xe5a677],2,.017)
 let u=x+58
 if(n===0){
 for(let i=0;i<64;i++)s.p(I(x,x+118),I(108,177),cream,rand())
 s.e(u,142,26,26,cream);s.e(u+9,135,23,23,0x50467a);s.glow(u,146,53,44,0xfabe93,.38)
 for(let i=0;i<120;i++){let d=179+round(8*sin(i*.12));s.r(x+i,d,1,204-d,0x241a42)}
 }else if(n===1){
 s.r(x,165,120,39,0x236077)
 for(let i=0;i<110;i++)s.r(x+I(0,106),I(166,203),I(2,13),1,chance(.4)?cream:0x46a8af,rand()*.75)
 s.poly([u-40,161,u+40,161,u+27,174,u-23,174],0x222141);s.r(u,116,2,48,ink)
 s.poly([u-3,118,u-34,158,u-3,158],cream);s.poly([u+4,130,u+27,158,u+4,158],0xf9a473)
 for(let i=0;i<7;i++){let a=x+I(4,110),b=I(111,130);s.l(a-3,b-2,a,b,ink);s.l(a,b,a+4,b-2,ink)}
 }else if(n===2){
 for(let i=0;i<105;i++){let u=x+I(5,118),v=I(105,190);s.l(u,v,u-4,v+10,cream,rand()*.62)}
 s.r(u,140,3,43,ink);s.e(u+6,180,6,7,ink);s.e(u+6,178,4,6,0x807ab6)
 s.e(u,148,40,23,0xbe4150);s.e(u,148,21,23,0xf75b55);s.r(u-41,149,82,23,0x605999)
 s.r(u,148,3,34,ink);s.r(u-40,148,81,2,0xffb069)
 }else if(n===3){
 s.e(u,150,19,19,0xffbc6b)
 for(let k=0;k<5;k++){tower(s,x+k*8,203,11,I(31,87),2);tower(s,x+110-k*7,203,10,I(40,85),2)}
 s.l(x+6,203,u,181,0xffb866);s.l(x+111,203,u,181,0xffb866)
 for(let k=0;k<9;k++)s.r(x+18+k*9,133+round(11*sin(k*PI/8)),5,6,0xff8867)
 }else if(n===4){
 s.r(x,105,120,99,0x163738)
 for(let i=0;i<190;i++)s.e(x+I(6,112),I(112,198),I(2,6),I(2,6),pick(pal('3a7152 469575 739f5e 20453d 245245')))
 for(let a of [x+20,x+56,x+97]){let b=I(128,168);s.r(a,b,2,198-b,0x93b06d);for(let j=0;j<5;j++)s.e(a+round(8*cos(j*PI*.4)),b+round(8*sin(j*PI*.4)),7,7,0xff8e80);s.e(a,b,6,6,0xffc254)}
 }else if(n===5){
 s.r(x,y,120,99,0x321f2c)
 for(let j=0;j<4;j++){let b=127+j*24;s.r(x,b,120,3,0x95514b);s.r(x,b,120,1,0xeea362)
 for(let a=x+3;a<x+111;){let h=I(9,19),w=I(3,7);s.r(a,b-h,w,h,pick(pal('af433e e18946 88574d 376571 4f8d75 6a4578')));s.r(a,b-h+2,w,1,0xffc88b);s.r(a,b-3,w,1,0xffe4a5,.7);a+=w+1}}
 }else if(n===6){
 for(let i=0;i<120;i++){let a=i+13;for(let j=100;j<196;j++){let p=bridge.data[j*bridge.w+a];if(p>>>24)s.p(x+i,j+5,p&0xffffff,(p>>>24)/255)}}
 for(let j=0;j<40;j++)s.r(x+I(0,70),I(131,200),I(16,49),I(1,7),0xc7daf2,rand()*.3)
 }else{
 s.e(u,149,23,23,0xffce8b)
 for(let j=0;j<4;j++)for(let i=0;i<w;i++){let d=round(156+j*10+sin(i*.09-j)*6+cos(i*.05+j)*8);s.r(x+i,d,1,204-d,[0x995376,0x623856,0x432d52,0x252344][j])}
 }
 for(let a of [x,x+117])s.r(a,104,3,101,0x281c31)
 s.r(x,202,120,2,0x865855);s.r(x,104,120,2,0xffdb94,.55)
}
for(let n=0;n<8;n++){
 let c=colors[n],s=new Layer(1600,328,ink),t=mix(0x251932,c,.31),h=mix(ink,c,.57)
 s.grad(0,0,s.w,222,[0x191225,0x282039,t,h,t,0x22192d],2,.04)
 for(let j=77;j<220;j+=10)for(let x=-(j%20);x<s.w;x+=20){
  s.r(x,j,19,9,pick([h,t,0xf6bba2,0x111227]),rand()*.24);s.r(x,j,19,1,0xffdfb3,.16);s.r(x,j+9,20,1,ink,.39);s.r(x-1,j,1,10,ink,.36)}
 for(let y of [93,162,208]){s.r(0,y,s.w,7,ink);s.r(0,y+1,s.w,4,c);s.r(0,y+2,s.w,1,cream,.6)}
 s.grad(0,219,s.w,109,[0x2d1e33,mix(c,0x25192e,.45),0x463047,0x382134,ink],2,.055)
 for(let a=-3;a<23;a++)s.l(a*80,220,a*80+(a*80-800)*.32,327,ink,.66)
 for(let y of [224,232,244,260,284,313]){s.r(0,y,s.w,1,ink,.65);s.r(0,y+1,s.w,1,0xf7b58a,.34)}
 s.r(0,290,s.w,13,0xb97542);s.r(0,291,s.w,2,0xfbb963)
 for(let a=1;a<1600;a+=5)for(let j=0;j<2;j++){s.r(a,295+j*4,2,2,0x87452f);s.r(a,295+j*4,2,1,0xffcc80)}
 s.r(0,308,s.w,3,0xffc685)
 for(let a=0;a<1600;a+=800){
  for(let x of [a+281,a+515,a+655])mural(s,x,n,c)
  for(let x of [a+17,a+463]){
   s.r(x,36,20,192,ink);s.r(x+1,61,18,163,t);s.r(x+2,61,3,165,h);s.r(x+16,61,2,163,0x2d1830);s.r(x-3,208,26,19,ink);s.r(x,211,20,12,0x54344b);s.r(x-2,154,24,15,c);s.r(x-2,164,24,2,0x271829)
   s.write('M1',x+10,157,ink,1,true);s.rr(x-6,81,32,9,2,ink)
  }
  if(n%2===1)vend(s,a+39,c);else pot(s,a+73,223,n===4,1.25)
  bench(s,a+132,mix(c,0xf67d3f,.6));if(n%2===1)pot(s,a+350,227,n===1||n===7);else bench(s,a+290,c)
  if(n===5||n===0)pot(s,a+272,224,0);if(n===4)for(let u of [a+109,a+268,a+420,a+396,a+574,a+657])pot(s,u,222,1,1.4)
  if(n===1||n===6)bench(s,a+588,0xca7447);else vend(s,a+588,c)
  let u=a+190
  s.rr(u-104,112,208,45,4,ink);s.rr(u-102,114,204,41,2,c);s.rr(u-100,116,200,37,2,0x201b31)
  s.write(names[n],u,124,0xffeabf,2,true);s.r(u-84,145,167,1,c);s.rr(u-5,143,10,5,2,c)
  for(let j=0;j<7;j++)s.rr(u-78+j*26,143,4,4,1,c)
  for(let x of [a+87,a+280,a+500,a+699]){
   s.r(x,39,2,34,ink);s.r(x+34,39,2,34,ink);s.rr(x-19,67,74,9,3,ink);s.r(x-16,73,68,3,0xffbd72);s.r(x-15,74,66,2,cream)
   s.glow(x+17,78,93,62,0xff9969,.64);s.glow(x+17,79,56,14,0xffefb5,.64);s.glow(x+14,245,60,49,c,.26)
   for(let j=0;j<25;j++)s.r(x+I(-12,34),I(226,278),I(2,19),1,0xffd59f,rand()*.18)
  }
  let dx=a+422;s.r(dx-2,43,4,62,ink);s.e(dx,112,18,18,ink);s.e(dx,112,15,15,cream)
  for(let i=0;i<12;i++)s.r(dx+round(13*cos(PI*i/6)),112+round(13*sin(PI*i/6)),1,2,ink)
  s.l(dx,112,dx+7,106,ink);s.l(dx,112,dx-7,110,ink);s.l(dx,112,dx+1,124,0xdf5144)
  let ax=a+516;s.r(ax-52,49,2,30,ink);s.r(ax+49,49,2,30,ink);s.rr(ax-60,75,120,24,3,ink);s.r(ax-58,97,116,1,c);s.write('M1',ax-44,83,c,1,true);s.write('ÇIKIŞ  >',ax+13,83,cream,1,true)
  s.rr(ax-57,116,117,28,2,ink);s.write(names[n],ax,126,0xffe5ae,1,true)
 }
 for(let j of [0,1590]){s.r(j,0,10,328,ink);s.r(j+3,0,2,319,0x4f3a50)}
 s.save('stop'+n);stations.push(s)
}
const tunnel=new Layer(960,264,ink)
tunnel.grad(0,0,960,264,pal('0a0c20 27243b 1d182f 2a2542 0d0d1e'),2,.045)
for(let x=0;x<960;x+=48){
 tunnel.r(x,0,2,259,0x131123);tunnel.r(x+2,0,1,259,0x413051)
 for(let i=0;i<7;i++)tunnel.r(x+I(3,45),I(25,190),1,I(8,55),0x151629,.47)
}
for(let y of [115,168,182,201,210,223]){strip(tunnel,0,y,pal('171121 4b3549 171124 0c0918'),960,true)}
for(let x of [73,390,714]){
 tunnel.r(x,33,10,190,ink);tunnel.r(x+2,58,3,170,0x332636);tunnel.r(x,128,31,43,0x1b1724);tunnel.r(x+1,128,29,39,0x41324a)
 for(let j=0;j<5;j++)tunnel.r(x+4,134+3*j,15,1,ink)
 let col=x>500?0x597ffd:0xff8950
 tunnel.r(x,89,55,10,0x110e18);tunnel.r(x+3,92,49,4,col);tunnel.r(x+3,93,49,2,cream)
 tunnel.glow(x+26,95,99,96,col,.46);tunnel.glow(x+26,95,47,20,col,.65)
 tunnel.r(x+4,153,2,2,0xf8544d);tunnel.r(x+9,153,2,2,0x5eda87)
}
tunnel.save('tunnel')
