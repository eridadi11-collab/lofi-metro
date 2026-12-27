// Passenger's rucksack and foam-cup headphones.
const bag=new Layer(65,65)
{
 const b=bag
 b.e(30,60,30,4,0x0f0d20,.7)
 b.rr(25,7,15,16,4,ink);b.rr(27,9,11,12,2,0xb67558);b.rr(28,10,9,9,2,0x342438)
 b.rr(10,15,43,45,10,ink);b.rr(12,16,40,42,9,0x3e2c36)
 b.rr(7,22,39,38,7,ink);b.rr(8,22,38,35,7,0x9d5741)
 b.rr(10,19,34,37,6,0xcb7851);b.rr(13,18,30,17,5,0xed9963)
 for(let i=0;i<150;i++)b.r(I(14,41),I(21,52),1,1,pick([0x4f2437,cream]),rand()*.25)
 b.r(15,18,23,1,0xffcb75);b.rr(10,32,34,6,3,0x482139)
 b.rr(9,34,35,21,4,0x44223a);b.rr(10,35,33,18,4,0xa25242);b.rr(10,35,33,9,3,0xd37d50);b.r(12,36,28,1,0xffb765)
 for(let a of [16,33]){b.r(a,28,5,22,0x402136);b.r(a+1,28,3,21,0x683131);b.r(a,45,5,4,0xf4b876);b.r(a+1,46,3,1,ink)}
 b.rr(21,22,12,6,1,0x6f3f35);b.rr(22,22,10,5,1,0xf3c28a);b.r(24,24,6,1,0x925746)
 b.r(24,38,5,3,0xf5ad69);b.rr(47,34,10,23,3,ink);b.rr(47,36,8,19,3,0xb86e49);b.r(49,37,4,11,0xe8925c)
 // headphones over right shoulder
 for(let j=0;j<3;j++)for(let t=-3.5;t<.46;t+=.047)b.e(46+round(12*cos(t)),25+round(15*sin(t)),3-j,3-j,[ink,0x454465,0x8b7792][j])
 for(let a of [33,56]){b.rr(a-4,25,11,17,5,ink);b.rr(a-3,27,9,12,3,0x544461);b.rr(a-2,28,6,9,2,0x29243d);b.r(a,29,2,7,0x716284);b.p(a,29,cream)}
 b.save('bag')
}
const train=new Layer(1980,260)
for(let i=0;i<6;i++){
 const x=i*328
 train.rr(x,93,325,162,10,0x15152b)
 train.grad(x+2,99,320,149,pal('474161 787593 56567d 434058 29223f'),3,.02)
 train.r(x+2,111,320,6,0xeb7459);train.r(x+2,200,320,10,0xc75551);train.r(x+2,212,320,2,0xff935a)
 for(let j of [0,1]){
 let a=x+6+j*157
 train.rr(a,124,78,70,3,ink);train.grad(a+3,127,72,63,pal('e89d69 ffe7ae e49777 a85c68'),5)
 for(let k=0;k<6;k++){let u=a+I(8,70),v=I(161,178);train.e(u,v,5,6,0x453349);train.rr(u-7,v+5,15,190-v-5,4,0x423247)}
 for(let k of [a+7,a+31,a+63]){train.r(k,125,2,23,0x825761);train.rr(k-2,141,6,7,2,0x773449);train.r(k-1,143,4,4,0xffdba9)}
 for(let k of [a+87,a+119]){train.rr(k,119,32,115,2,ink);train.r(k+1,121,30,111,0x4a4263);train.rr(k+4,127,24,62,4,ink);train.rr(k+6,129,20,58,2,0xffc77d);train.r(k+1,200,30,9,0xa63646)}
 }
 train.rr(x+123,98,80,12,1,ink);train.write(i%2?'M1  AYIŞIĞI':'M1  GECE',x+163,101,0xffbb74,1,true)
}
train.save('express')
const coastal=new Layer(1480,230)
for(let j of [0,1,2]){
 for(let x=0;x<1480;x++){
 let y=round(141+j*19+sin(PI*x/185+.9*j)*19+sin(x*PI/37+.4*j)*4+rand()*2)
 coastal.r(x,y,1,199-y,[0x584d89,0x42376a,0x272449][j])
 if(j>0&&chance(.57)){let h=I(3,15);coastal.poly([x-4,y+2,x,y-h,x+4,y+2],j===2?0x2c254d:0x433766)}
 if(j===2&&chance(.087)){let p=I(y-3,y+5),w=I(7,17);coastal.r(x,p,w,7,0x231e42);coastal.poly([x-2,p,x+w/2,p-6,x+w+2,p],0x443451);coastal.r(x+1,p+1,2,2,0xffad61);coastal.r(x+w-5,p+1,3,2,cream);coastal.glow(x+2,p,9,8,0xff9741,.52)}
 }}
for(let k=0;k<1480;k+=I(4,10)){let p=I(181,193);coastal.r(k,p,2,1,0xffbb8a);coastal.glow(k,p,7,5,0xff8e67,.53)}
for(let x of [152,931]){
 coastal.poly([x-14,194,x-7,121,x+7,121,x+13,194],0xffd2a0)
 coastal.poly([x+2,194,x,121,x+8,121,x+13,194],0x964c5a)
 for(let i of [130,151,172])coastal.r(x-8-(i-130)/10,i,17+(i-130)/5,10,0xcc4254)
 coastal.rr(x-11,119,22,6,1,ink);coastal.r(x-7,105,14,14,0x623242);coastal.r(x-5,107,10,10,cream)
 coastal.poly([x-11,105,x,96,x+11,105],0x973a4e);coastal.r(x-1,91,2,9,0x53293d)
 coastal.glow(x,111,54,43,0xffbf69,.6);coastal.glow(x,111,17,14,cream,.96)
}
coastal.save('coast')
// Little metro insignia and covers, drawn with the same pixel grid.
function emblem(icon,a,b){
 icon.rr(8,6,16,17,4,ink);icon.rr(9,7,14,15,3,a);icon.r(12,5,8,2,ink);icon.r(13,6,6,1,b)
 icon.rr(10,10,12,7,2,ink);icon.r(15,10,2,7,a);icon.r(13,8,6,1,ink)
 for(let x of [11,19]){icon.r(x,18,2,2,b);icon.r(x,22,2,2,ink)}
 for(let i=0;i<2;i++){icon.l(12+i,23,8+i,27,a);icon.l(19-i,23,23-i,27,a)}
 icon.r(11,25,10,1,a)
}
const icon=new Layer(32,32,0x241b37);emblem(icon,0xffaa70,0xfff8d3);icon.save('app',16);icon.save('small',6)
const logo=new Layer(32,32);emblem(logo,0xffbd80,0xffe5b5);logo.save('logo',3)
for(let i=0;i<8;i++){
 let art=new Layer(64,64),c=colors[i],b=pick([0xffb56b,0xff808e,0xf18567])
 art.grad(0,0,64,64,[0x282251,i===0?0xe17687:dim(c,-.36),i===0?0xffac64:b,ink],2)
 art.e(44,20,9,9,0xffedaa);art.glow(44,20,22,22,0xff9252,.5)
 for(let j=0;j<64;j+=I(3,7)){let y=I(24,42);art.r(j,y,7,50-y,0x43305a);for(let z=y+2;z<50;z+=3)art.r(j+2,z,2,1,pick(warm))}
 art.r(0,49,64,15,0x24142e);art.l(0,60,63,50,0xffac71);art.l(0,63,63,52,c)
 if(i===0||i===7){let metro=new Layer(32,32);emblem(metro,i===0?0xff8652:c,cream);for(let x=0;x<31;x++)for(let y=0;y<25;y++)if(metro.data[y*32+x]>>>24)art.r(x*2-6,y*2+4,2,2,metro.at(x,y));art.l(0,7,64,19,ink);art.r(6,1,2,51,ink)}
 else if(i===4){art.r(0,45,64,19,0x573451);art.tile(cat,1,19)}
 else if(i===6){art.tile(bridge,-15,-85)}
 else if(i===3){art.tile(train,-12,-72)}
 else if(i===5){mural(art,-31,5,c);art.tile(bag,1,0)}
 else if(i===2){for(let j=0;j<74;j++){let x=I(1,63),y=I(0,60);art.l(x,y,x-3,y+7,0xa9eeff,.42)}}
 else {art.poly([10,41,29,13,28,41],cream);art.poly([31,21,46,41,31,41],0xff9f77);art.poly([5,43,53,43,44,49,13,49],ink)}
 art.save('cover'+i,2)
}
