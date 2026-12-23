// Visite virtuelle de la Roche-Huon.
// Maquette calculée d'après le relevé LiDAR HD de l'IGN (sol, toitures, arbres) et la photographie du porche.
// Repère local en mètres : x vers l'est, y vers le nord, z = altitude moins 110 m.
// Les plans des bâtiments sont relevés en 1/12 de mètre (px, py) sur le modèle de surface.
{
const $ = s => document.querySelector(s);
const boite = $('#scene'), cv = $('#toile'), etiq = $('#etiquettes');

// ───────── Étapes de la visite ─────────
// oeil : position ; vers : point regardé ; m : 'pied' (on tourne la tête) ou 'orbite' (on tourne autour)
const ETAPES = [
 {t:'Le domaine', f:'2025', m:'orbite', oeil:[46,-92,50], vers:[1,-1,1], fov:40, d:'La maquette est calculée d’après le relevé laser de l’IGN du 5 mars 2025. Chaque toit, chaque arbre est à sa place et à sa hauteur. La cour s’ouvre au sud, vers l’allée. Le manoir la ferme à l’ouest, le logis-porche au sud.',
  e:[[-14,-5,13,'Manoir'],[2,-12,11,'Logis-porche'],[16,-21,9,'Porterie'],[19,17,3.2,'Bâtiment agricole']]},
 {t:'L’allée', f:'2025', m:'pied', oeil:[7.2,-84,4.1], vers:[6.6,-16,3.2], fov:24, d:'C’est d’ici, à environ 70 mètres du porche, que la photographie du 22 avril 2023 a été prise. Le calcul a retrouvé la position probable de l’appareil. L’image est projetée depuis ce point sur les volumes mesurés.', e:[]},
 {t:'Le porche', f:'2025', m:'pied', oeil:[2.6,-40,2.2], vers:[5.2,-15,2.9], fov:33, d:'La grande porte laissait passer les charrettes, la petite les piétons. Au-dessus de celle-ci, un fronton triangulaire enferme l’écu bûché. Toute la façade est tournée vers le visiteur qui arrive par l’allée.',
  e:[[1.2,-16.4,7.6,'Porte charretière'],[6.6,-14.6,5.7,'Fronton et écu bûché']]},
 {t:'La tourelle', f:'2025', m:'pied', oeil:[1.5,-37,3.2], vers:[9.3,-14,4.6], fov:23, d:'Elle avance d’un mètre environ sur la façade et surveille les deux portes. Son toit monte à la hauteur du grand faîtage, à 9 mètres du sol. C’est la première urgence du chantier : tranche 1, 14 243 €.',
  e:[[9.2,-13.6,10.4,'Tourelle de guet']]},
 {t:'La cour', f:'2025', m:'pied', oeil:[6.6,11.5,1.6], vers:[-9,-6.5,3.5], fov:66, via:[[4.6,-22,1.9,.5,-9,1.9,46],[1.5,-12.4,1.75,-4,6,2.6,58],[-.6,-5.6,1.8,-13,3.5,3.4,62],[4.2,2.5,1.7,-13.5,0,3.6,66]], d:'Vous êtes passé sous le porche. À droite le manoir, à gauche le revers du logis-porche et son passage couvert. Les portes, les fenêtres et les cheminées sont placées d’après les clichés de l’Inventaire de 1974, redressés sur les murs mesurés au laser. Leur position est juste à deux ou trois décimètres près.',
  e:[[-12.6,-1,9.4,'Manoir'],[3.6,-8.2,6.6,'Passage couvert']]},
 {t:'Le manoir', f:'2025', m:'orbite', oeil:[24,16,17], vers:[-13,-4,4.5], fov:44, d:'Un corps long de près de 29 mètres, dont le faîtage domine la cour de 12 mètres. Au nord, à droite, des murs bas prolongent le pignon. C’est là que les pierres d’attente et les cheminées ouvertes sur le vide annoncent un corps de logis disparu ou jamais bâti.',
  e:[[-15,9,13.4,'Pignon nord'],[-20.5,18,3.4,'Murs bas']]},
 {t:'La tour disparue', f:'1848', m:'orbite', oeil:[-26,54,44], vers:[8,3,1], fov:40, d:'Le plan de 1848 est posé sur le terrain, à 2,6 mètres près en moyenne. Un édifice rond d’environ 6 mètres de diamètre s’appuie sur le mur est. C’est très probablement la tour-fuye, le colombier seigneurial. Sa hauteur, ici de 8 mètres, est une hypothèse.',
  e:[[14.7,15,9.6,'Tour-fuye, hauteur supposée'],[-14,-5,13,'Manoir']]},
 {t:'L’étang', f:'2025', m:'orbite', oeil:[-30,30,52], vers:[-112,168,-12], fov:44, d:'La route passe aujourd’hui sur la rive nord, là où le plan de 1848 dessine la chaussée de l’étang. L’église de Saint-Norvez se dressait près de l’eau. Son emplacement exact reste à retrouver sur le terrain.',
  e:[[-112,150,-4,'Étang'],[-120,216,-2,'Chaussée'],[-243,212,6,'Saint-Norvez']]},
 {t:'Castel-Pic', f:'relief', m:'orbite', oeil:[812,-232,34], vers:[700,-98,-24], fov:42, d:'À 700 mètres à l’est, le laser traverse les arbres. Un éperon rocheux tombe d’une vingtaine de mètres sur le Jaudy, au-dessus du moulin. La carte d’état-major écrit ici « Castel pic ». C’est le site présumé de la première forteresse. Courbes de niveau tous les mètres.',
  e:[[694,-105,-8,'Éperon, 96,7 m'],[738,-52,-33,'Moulin de Castel-Pic']]},
 {t:'La seconde motte', f:'relief', m:'orbite', oeil:[668,48,14], vers:[712,138,-27], fov:42, d:'Sur l’autre rive, en Saint-Laurent, une plate-forme longue de 50 mètres porte à son extrémité une butte ronde de 26 mètres de diamètre et de 5 mètres de haut, bordée d’un fossé. C’est la silhouette d’une motte et de sa basse-cour. Une notice signale une seconde motte, Pen-ar-C’hra : nous proposons de la reconnaître ici.',
  e:[[719,135,-15,'Motte, 89,1 m'],[685,150,-22,'Plate-forme']]},
 {t:'Vers 1610', f:'1610', m:'orbite', oeil:[44,-74,46], vers:[1,0,1], fov:38, d:'Restitution. Olivier du Dresnay est mort entre 1599 et 1610, et le porche serait son œuvre. C’est la seule partie que l’on puisse placer à cette date, et encore par déduction. Le logis, la tour ronde et l’aile de l’est existaient peut-être : ils sont hachurés.',
  e:[[2,-12,11,'Porche, date déduite'],[-14,-5,13,'Logis, supposé'],[14.7,15,11,'Tour ronde, supposée']]},
 {t:'En 1789', f:'1789', m:'orbite', oeil:[56,50,44], vers:[-1,3,1], fov:40, d:'Restitution. Le manoir est une métairie, ses seigneurs vivent ailleurs. En bleu, ce que le plan de 1848 montre encore et qui a disparu : la tour ronde, un corps le long du mur est, deux petits bâtiments au nord. Leurs hauteurs sont supposées. Le corps nord, hachuré, a été perdu ou n’a jamais été bâti.',
  e:[[-13,-6,13,'Manoir'],[2,-12,11,'Logis-porche'],[14.7,15,11,'Tour ronde'],[14,0,7.6,'Métairie ?'],[-20.5,12,13.4,'Corps nord, supposé']]}
];

// ───────── Petite algèbre ─────────
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]}, mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
function camera(oeil,vers,fov,asp){
 const f=norm(sub(vers,oeil)),r=norm(cross(f,[0,0,1])),u=cross(r,f),n=.5,l=5000,t=Math.tan(fov*Math.PI/360);
 const V=new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,oeil),-dot(u,oeil),dot(f,oeil),1]);
 const P=new Float32Array([1/(t*asp),0,0,0,0,1/t,0,0,0,0,-(l+n)/(l-n),-1,0,0,-2*l*n/(l-n),0]);
 return{vp:mul(P,V),f,r,u,t};
}

// ───────── Appareil photo retrouvé par le calcul (voir la page, partie Visite) ─────────
const PH={c:[619/12-45,45-1560/12,113.89-110],yaw:-1.49*Math.PI/180,pit:-1.80*Math.PI/180,f:2364};
const PROJ=`
uniform vec3 uPc;uniform vec4 uPa;uniform float uPf;
vec3 photo(vec3 p){vec3 d=p-uPc;float a=d.x*uPa.x+d.y*uPa.y,r=d.x*uPa.y-d.y*uPa.x;float w=a*uPa.w+d.z*uPa.z,u=-a*uPa.z+d.z*uPa.w;return vec3((350.+uPf*r/w)/950.,(320.-uPf*u/w)/420.,w);}
const float PA=40.,PB=150.;float prof(float w){return((PB+PA)-2.*PA*PB/w)/(PB-PA)*.5+.5;}`;

const VS_CIEL=`#version 300 es
out vec2 q;void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,.9999,1);}`;
const FS_CIEL=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform vec3 uF,uR,uU;uniform vec2 uT;
void main(){vec3 d=normalize(uF+uR*q.x*uT.x+uU*q.y*uT.y);o=vec4(mix(vec3(.83,.87,.89),vec3(.47,.62,.77),smoothstep(0.,.55,d.z)),1);}`;
const BRUME=`vec3 brume(vec3 c,float d){return mix(c,vec3(.83,.87,.89),1.-exp(-pow(max(d-120.,0.)/1500.,1.35)));}`;

const VS_SOL=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 uM;out vec3 vp,vn;void main(){vp=p;vn=n;gl_Position=uM*vec4(p,1);}`;
const FS_SOL=`#version 300 es
precision highp float;in vec3 vp,vn;out vec4 o;uniform sampler2D uT;uniform vec4 uB,uH1,uH2;uniform int uMode;uniform vec3 uE;${BRUME}
float ha(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*45758.5);}
float br(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+1.),f.x),f.y);}
bool dans(vec4 h){return vp.x>h.x&&vp.x<h.z&&vp.y>h.y&&vp.y<h.w;}
void main(){if(dans(uH1)||dans(uH2))discard;vec3 n=normalize(vn),c;float d=distance(vp,uE);
 if(uMode==1){float s=max(dot(n,normalize(vec3(-.6,.6,.62))),0.)*.75+max(dot(n,normalize(vec3(.2,.9,.7))),0.)*.3;
  c=mix(vec3(.17,.21,.25),vec3(.97,.93,.88),clamp(pow(s,1.5)*1.12,0.,1.));c=mix(c,vec3(.76,.44,.38),.16*smoothstep(-16.,-40.,vp.z));
  float w=fwidth(vp.z);float a=abs(fract(vp.z-.5)-.5)/max(w,1e-4),b=abs(fract(vp.z/5.-.5)-.5)*5./max(w,1e-4);float k=1.-smoothstep(200.,420.,d);
  c=mix(c,vec3(.11,.31,.62),(1.-smoothstep(.4,1.3,a))*.42*k*(1.-smoothstep(.35,.8,w)));c=mix(c,vec3(.11,.31,.62),(1.-smoothstep(.7,1.8,b))*.8*k);}
 else{vec2 t=vec2((vp.x-uB.x)/uB.z,(uB.y-vp.y)/uB.w);c=texture(uT,t).rgb;if(uMode==2){float g=dot(c,vec3(.3,.59,.11));c=vec3(.6+g*.35)*vec3(1.,.97,.93);}
  if(uMode==0){c=pow(c,vec3(.86))*1.12;float k=1.-smoothstep(12.,70.,d);c*=1.+k*(.34*(br(vp.xy*17.)-.5)+.26*(br(vp.xy*5.3)-.5)+.16*(br(vp.xy*1.3)-.5));}c*=.72+.36*clamp(dot(n,normalize(vec3(-.45,-.5,.9))),0.,1.);}
 o=vec4(brume(c,d),1);}`;

const VS_BAT=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 t;uniform mat4 uM;out vec3 vp,vn,vt;void main(){vp=p;vn=n;vt=t;gl_Position=uM*vec4(p,1);}`;
const FS_BAT=`#version 300 es
precision highp float;in vec3 vp,vn,vt;out vec4 o;uniform sampler2D uPhoto,uPierre,uArdoise;uniform highp sampler2D uProf;uniform vec3 uE;${PROJ}${BRUME}
float ha(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*45758.5);}
float br(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+1.),f.x),f.y);}
vec3 tuile(sampler2D s,vec2 u){float k=smoothstep(.3,.7,br(u*1.9+7.));return mix(texture(s,u).rgb,texture(s,u*.83+vec2(.37,.61)).rgb,k)*(.9+.2*br(u*.7));}
void main(){vec3 n=normalize(vn),c;float s=dot(n,normalize(vec3(-.45,-.62,.72)));float l=.66+.42*max(s,0.);
 if(vt.z<.5)c=tuile(uPierre,vt.xy/2.45)*l*1.02;else if(vt.z<1.5)c=tuile(uArdoise,vt.xy/vec2(4.3,2.65))*l;else if(vt.z<2.5)c=vec3(.74,.76,.77)*l;else if(vt.z<3.5)c=vec3(.55,.52,.47)*l;
 else if(vt.z<4.7){float g=br(vec2(vt.x*1.3,vt.y*15.));c=mix(vec3(.30,.25,.20),vec3(.53,.46,.38),g)*l*(vt.z>4.1?.5:1.);}
 else if(vt.z<5.5){vec2 q=vt.xy;float b=max(max(step(q.x,.1),step(.9,q.x)),max(step(q.y,.06),step(.95,q.y)));b=max(b,step(abs(q.x-.5),.055));b=max(b,step(abs(fract(q.y*3.)-.5),.5)*step(.46,abs(fract(q.y*3.)-.5)));
  c=mix(vec3(.10,.13,.17)+vec3(.13,.16,.19)*smoothstep(.2,1.,q.y+.25*br(q*5.)),vec3(.78,.78,.74)*l,b);c*=mix(.38,1.,smoothstep(0.,.17,1.-q.y))*mix(.6,1.,smoothstep(0.,.14,q.x));}
 else if(vt.z<6.5){vec2 q=vt.xy;float k=abs(fract(q.x*5.)-.5);c=vec3(.36,.32,.28)*(.75+.5*br(vec2(q.x*24.,q.y*2.)))*l*(1.-.45*smoothstep(.43,.5,k));c*=mix(.35,1.,smoothstep(0.,.16,1.-q.y))*mix(.55,1.,smoothstep(0.,.14,q.x));}
 else if(vt.z<7.5)c=mix(vec3(.70,.66,.60),tuile(uPierre,vt.xy/2.45)*1.15,.42)*l;
 else c=mix(vec3(.62,.56,.47),vec3(.78,.72,.62),br(vp.xy*7.))*.72;
 if(vt.z>.2&&vt.z<.5)c*=.52;
 vec3 q=photo(vp);if(vp.y<-4.&&vt.z<3.6&&!(vt.z>.2&&vt.z<.5)&&q.x>.1&&q.x<.998&&q.y>.0&&q.y<.93&&dot(n,normalize(uPc-vp))>.06&&prof(q.z)<texture(uProf,vec2(q.x,1.-q.y)).r+.0035){
  vec3 f=texture(uPhoto,q.xy).rgb;float L=dot(f,vec3(.3,.59,.11));float ciel=smoothstep(.56,.66,L)*smoothstep(-.02,.03,f.b-f.r);
  c=mix(c,f,smoothstep(.1,.135,q.x)*(1.-ciel));}
 o=vec4(brume(c,distance(vp,uE)),1);}`;
const VS_OMB=`#version 300 es
layout(location=0)in vec3 p;${PROJ}void main(){vec3 q=photo(p);gl_Position=vec4((q.x*2.-1.)*q.z,(1.-2.*q.y)*q.z,((PB+PA)*q.z-2.*PA*PB)/(PB-PA),q.z);}`;
const FS_OMB=`#version 300 es
precision mediump float;void main(){}`;

const VS_ARB=`#version 300 es
layout(location=0)in vec4 p;uniform mat4 uM;uniform float uS;uniform sampler2D uT;uniform vec4 uB;uniform vec3 uE;out vec3 vc;out float vg,vz;
void main(){gl_Position=uM*vec4(p.xyz,1);float z=max(gl_Position.w,.1);vz=clamp(3.1*uS/z,1.5,190.);gl_PointSize=vz;vg=fract(sin(dot(p.xy,vec2(12.99,78.23)))*4375.5);
 vec3 t=texture(uT,vec2((p.x-uB.x)/uB.z,(uB.y-p.y)/uB.w)).rgb;vc=mix(t*1.5,vec3(.33,.39,.23),.62)*(.46+.56*p.w)*(.9+.2*vg);if(distance(p.xyz,uE)<24.)gl_Position=vec4(2,2,2,1);}`;
const FS_ARB=`#version 300 es
precision highp float;in vec3 vc;in float vg,vz;out vec4 o;${BRUME}
float h(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7))+vg*41.)*43758.5);}
void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float k=1.;if(vz>7.){float m=clamp(floor(vz/4.),5.,44.);vec2 g=floor(gl_PointCoord*m);float a=h(g);if(a<.3+.45*r)discard;k=.78+.44*h(g+9.);}
 o=vec4(brume(vc*k*(1.08-.3*q.y),gl_FragCoord.w>0.?1./gl_FragCoord.w:0.),1);}`;
const FS_FANT=`#version 300 es
precision highp float;in vec3 vp,vn;out vec4 o;void main(){float l=.75+.25*dot(normalize(vn),normalize(vec3(-.5,-.5,.7)));float b=step(.92,fract(vp.z));o=vec4(mix(vec3(.86,.42,.36),vec3(.62,.2,.17),b)*l,.62);}`;

// Restitutions : 0 conservé, 1 disparu mais connu par le plan de 1848, 2 date déduite, 3 supposé (hachuré)
const FS_REST=`#version 300 es
precision highp float;in vec3 vp,vn,vt;out vec4 o;uniform vec3 uE;${BRUME}
void main(){int k=int(vt.z+.5)-10,c=k/2;bool toit=k%2==1;if(c==3&&fract((vt.x+vt.y)*.8)<.42)discard;
 vec3 q=c==0?vec3(.95,.92,.86):c==1?vec3(.36,.56,.88):c==2?vec3(.90,.66,.22):vec3(.85,.43,.37);if(toit)q=c==0?vec3(.45,.5,.56):q*.72;
 if(c<3){float a=abs(fract(vt.y)-.5),w=fwidth(vt.y);q*=1.-.13*(1.-smoothstep(.5-1.6*w,.5,1.-a))*(1.-smoothstep(.15,.4,w));}
 o=vec4(brume(q*(.62+.46*max(dot(normalize(vn),normalize(vec3(-.45,-.62,.72))),0.)),distance(vp,uE)),1);}`;

// ───────── Bâtiments ─────────
const L=(px,py)=>[px/12-45,45-py/12];
function batir(an){
 const V=[];let centre=[0,0,0],K=null;
 const face=(pts,m,uv)=>{let n=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));const g=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length,a[2]+p[2]/pts.length],[0,0,0]);
  if(dot(n,sub(g,centre))<0)n=n.map(v=>-v);
  let h=norm(cross([0,0,1],n));if(Math.abs(n[2])>.98)h=[1,0,0];const w=cross(n,h);
  const s=p=>V.push(...p,...n,dot(p,h),-dot(p,w),K===null?m:10+2*K+(m===1?1:0));
  for(let i=1;i<pts.length-1;i++){s(pts[0]);s(pts[i]);s(pts[i+1])}};
 const z=(p,h)=>[p[0],p[1],h];
 // corps rectangulaire sous toit à deux pans ; ca, cb : longueur de croupe (0 = pignon)
 const corps=(a,b,l,sol,eg,fa,ca=0,cb=0,saillie=.2,murs=true)=>{const A=L(...a),B=L(...b),D=norm([B[0]-A[0],B[1]-A[1],0]),N=[-D[1],D[0]];centre=[(A[0]+B[0])/2,(A[1]+B[1])/2,(sol+fa)/2-1];
  const p=(o,s,t)=>[o[0]+N[0]*s+D[0]*t,o[1]+N[1]*s+D[1]*t],w=l-.25,hm=eg+.25*(fa-eg)/l;
  if(murs)for(const s of[-1,1])face([z(p(A,s*w,0),sol),z(p(B,s*w,0),sol),z(p(B,s*w,0),hm),z(p(A,s*w,0),hm)],0);
  for(const[o,c]of[[A,ca],[B,cb]])face(c?[z(p(o,-w,0),sol),z(p(o,w,0),sol),z(p(o,w,0),hm),z(p(o,-w,0),hm)]:[z(p(o,-w,0),sol),z(p(o,w,0),sol),z(p(o,w,0),hm),z(p(o,0,0),fa-.05),z(p(o,-w,0),hm)],0);
  const ta=ca?-saillie:.02,tb=cb?saillie:-.02,Ra=z(p(A,0,ca||ta),fa),Rb=z(p(B,0,cb?-cb:tb),fa);
  for(const s of[-1,1])face([z(p(A,s*l,ta),eg),z(p(B,s*l,tb),eg),Rb,Ra],1);
  if(ca)face([z(p(A,-l,ta),eg),z(p(A,l,ta),eg),Ra],1);if(cb)face([z(p(B,-l,tb),eg),z(p(B,l,tb),eg),Rb],1)};
 const bloc=(q,z0,z1,m,dessus=m)=>{const P=q.map(k=>L(...k));centre=[P.reduce((a,k)=>a+k[0]/P.length,0),P.reduce((a,k)=>a+k[1]/P.length,0),(z0+z1)/2];
  P.forEach((k,i)=>{const n=P[(i+1)%P.length];face([z(k,z0),z(n,z0),z(n,z1),z(k,z1)],m)});face(P.map(k=>z(k,z1)),dessus)};
 const mur=(a,b,e,z0,z1)=>{const d=norm([b[0]-a[0],b[1]-a[1],0]),n=[-d[1]*e*6,d[0]*e*6];bloc([[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]],z0,z1,0)};

 // Baies relevées sur les clichés de l'Inventaire de 1974 (IVR53_19742200870V, 871V et 964V), redressés sur le plan des murs.
 // R : o origine, d direction le long du mur, n vers l'extérieur ; u le long du mur, h en hauteur ; arc = flèche du cintre
 const baie=(R,u0,u1,h0,h1,m,arc=0)=>{if(K!==null)return;const c=(u0+u1)/2,r=(u1-u0)/2;
  const pose=(e,off,code)=>{const g=r+e,bas=m===5?h0-e*.7:h0,p=[[-g,bas],[g,bas]];if(arc)for(let i=0;i<=12;i++){const t=i/12*Math.PI;p.push([g*Math.cos(t),h1-arc+(arc+e)*Math.sin(t)])}else p.push([g,h1+e*1.2],[-g,h1+e*1.2]);
   const s=q=>V.push(R.o[0]+R.d[0]*(c+q[0])+R.n[0]*off,R.o[1]+R.d[1]*(c+q[0])+R.n[1]*off,q[1],...R.n,0,...(code===7?[c+q[0],q[1]]:[(q[0]+g)/(2*g),(q[1]-h0)/(h1-h0)]),code);
   for(let i=1;i<p.length-1;i++){s(p[0]);s(p[i]);s(p[i+1])}};
  pose(.17,.03,7);pose(0,.05,m)};
 // logis-porche percé : deux portes au sud, un passage couvert ouvert sur la cour au nord
 const porcheOuvert=()=>{const a=L(436,731),b=L(731,628.6),D=norm([b[0]-a[0],b[1]-a[1],0]),N=[-D[1],D[0]],w=3.53,hm=5.14,lg=Math.hypot(b[0]-a[0],b[1]-a[1]),g=9.12,d=14.89,pl=3.9,ep=.65,
   Q=(u,s,h)=>[a[0]+D[0]*u+N[0]*s,a[1]+D[1]*u+N[1]*s,h],pan=(s,u0,u1,z0,z1,m=0)=>face([Q(u0,s,z0),Q(u1,s,z0),Q(u1,s,z1),Q(u0,s,z1)],m),milieu=Q(lg/2,0,2);
  corps([436,731],[731,628.6],3.78,-1.2,4.85,9.25,0,0,.2,false);
  const portes=[[9.56,11.97,2.13,1.5],[13.02,14.45,1.69,.78]],cintre=(t,s,k)=>s+k*Math.pow(1-Math.pow(Math.min(1,Math.abs(t)),1.7),.58);
  const mur2=(s,u0,u1,top,m)=>{let u=u0;for(const[p,q,z0,k]of portes){pan(s,u,p,-1.2,top,m);for(let i=0;i<14;i++){const t=-1+i/7,t2=-1+(i+1)/7,x=p+(q-p)*i/14,x2=p+(q-p)*(i+1)/14;face([Q(x,s,cintre(t,z0,k)),Q(x2,s,cintre(t2,z0,k)),Q(x2,s,top),Q(x,s,top)],m)}u=q}pan(s,u,u1,-1.2,top,m)};
  centre=milieu;mur2(-w,0,lg,hm,0);pan(w,0,g,-1.2,hm);pan(w,d,lg,-1.2,hm);pan(w,g,d,pl,hm,4);
  centre=Q(12,-w-5,2);mur2(-w+ep,g,d,pl,.3);
  for(const[p,q,z0,k]of portes){for(const x of[p,q]){centre=Q(x===p?x-1:x+1,-w,1);face([Q(x,-w,-1.2),Q(x,-w+ep,-1.2),Q(x,-w+ep,z0),Q(x,-w,z0)],0)}centre=Q((p+q)/2,-w,9);for(let i=0;i<14;i++){const x=p+(q-p)*i/14,x2=p+(q-p)*(i+1)/14,h=cintre(-1+i/7,z0,k),h2=cintre(-1+(i+1)/7,z0,k);face([Q(x,-w,h),Q(x2,-w,h2),Q(x2,-w+ep,h2),Q(x,-w+ep,h)],.3)}}
  centre=Q(g-2,0,1);face([Q(g,-w,-1.2),Q(g,w,-1.2),Q(g,w,pl),Q(g,-w,pl)],.3);centre=Q(d+2,0,1);face([Q(d,-w,-1.2),Q(d,w,-1.2),Q(d,w,pl),Q(d,-w,pl)],.3);
  centre=Q(12,0,9);for(let i=0;i<9;i++){const u=g+(d-g)*i/9;face([Q(u,-w+ep,pl),Q(u+(d-g)/9,-w+ep,pl),Q(u+(d-g)/9,w,pl),Q(u,w,pl)],4.3)}
  if(K===null){centre=Q(12,0,-9);for(let i=0;i<5;i++)for(let j=0;j<6;j++){const u=g+(d-g)*i/5,u2=u+(d-g)/5,s=-w-.1+(2*w+.2)*j/6,s2=s+(2*w+.2)/6,t=(x,y)=>{const q=Q(x,y,0);q[2]=sol(q[0],q[1])+.07;return q};face([t(u,s),t(u2,s),t(u2,s2),t(u,s2)],8)}
   for(let i=0;i<4;i++){const u=g+.9+(d-g-1.8)*i/3;centre=Q(u,0,pl-.12);for(const x of[u-.13,u+.13])face([Q(x,-w+ep,pl-.28),Q(x,w,pl-.28),Q(x,w,pl),Q(x,-w+ep,pl)],4.3);face([Q(u-.13,-w+ep,pl-.28),Q(u+.13,-w+ep,pl-.28),Q(u+.13,w,pl-.28),Q(u-.13,w,pl-.28)],4.3)}
   const R={o:Q(0,w,0),d:D,n:N};baie(R,3.01,4.08,-.16,1.88,6,.53);baie(R,6.38,6.95,.9,1.83,5);baie(R,16.74,17.92,-.2,1.73,6,.58);baie(R,18.66,19.87,-.2,1.76,6,.6);baie(R,21.51,22.11,1.19,2.06,5);baie(R,16.51,17.04,3.76,4.41,5);baie(R,18.99,19.83,3.48,4.5,5);baie(R,21.29,22.33,3.61,4.98,5);
   // lucarne de la salle haute, et souche du pignon est
   centre=Q(21.8,0,4);face([Q(21.05,w+.02,4.8),Q(22.55,w+.02,4.8),Q(22.55,w+.02,5.42),Q(21.05,w+.02,5.42)],7);face([Q(20.95,w+.2,5.36),Q(22.65,w+.2,5.36),Q(22.65,2.75,6.02),Q(20.95,2.75,6.02)],1);for(const x of[21.05,22.55])face([Q(x,w+.02,4.8),Q(x,w+.02,5.42),Q(x,2.75,6.02)],1);
   const e=(x,y)=>{const q=Q(x,y,0);return[(q[0]+45)*12,(45-q[1])*12]};bloc([e(25,-.5),e(25.95,-.5),e(25.95,.6),e(25,.6)],8.6,10.7,0)}};
 // façade du manoir sur la cour, pignon nord et deux autres souches
 const facade=()=>{const a=L(313,450),b=L(425,747),D=norm([b[0]-a[0],b[1]-a[1],0]),N=[-D[1],D[0]],t=22.065,R={o:[a[0]+N[0]*3.95+D[0]*t,a[1]+N[1]*3.95+D[1]*t],d:[-D[0],-D[1]],n:N};
  baie(R,.81,1.58,-.2,1.7,6,.38);baie(R,7.42,8.45,-.36,1.79,6,.51);baie(R,15.45,16.58,-.6,1.52,6,.56);
  baie(R,1,1.62,4.45,5.4,5);baie(R,3.72,4.41,4.39,5.7,5);baie(R,11.6,12.45,4.42,5.83,5);baie(R,17.82,18.7,4.39,5.78,5);
  baie(R,3.72,4.43,.96,2.21,5);baie(R,11.55,12.48,.75,2.07,5);baie(R,17.81,18.71,.71,2.03,5);
  const G={o:a,d:[-N[0],-N[1]],n:[-D[0],-D[1]]};baie(G,-2.1,-1.35,7,8.6,6,.37);baie(G,-2.8,-2.15,3.1,5.15,5,.32);
  if(K===null){const e=(x,y)=>[(a[0]+D[0]*x+N[0]*y+45)*12,(45-(a[1]+D[1]*x+N[1]*y))*12],q=(x,x2,y,y2,h,h2)=>bloc([e(x,y),e(x2,y),e(x2,y2),e(x,y2)],h,h2,0);q(.05,.95,-.9,.7,10.2,13.7);q(12.3,13.1,-.7,.6,10.8,13.2);
   q(-.35,.1,-1.5,.35,6.6,6.95);q(-.35,.1,.2,.42,6.3,6.62);q(-.35,.1,-1.55,-1.33,6.3,6.62);q(-.3,.1,.32,.6,3,4.95)}};

 const manoir=()=>{corps([313,450],[425,747],4.2,-1.6,6.8,11.45,0,5.2);bloc([[398,690],[413,685],[418,699],[403,704]],9,13.3,0)};
 const porche=()=>{porcheOuvert();corps([716,684],[744.4,872],3.95,-.4,4.75,7.7);centre=[...L(722,740),2];mur([671,695],[762,674],.5,-.4,5.2)};
 const tourelle=()=>{const D=norm([.948,.318,0]),N=[D[1],-D[0]],c=L(649,708),r=1.42,p=(s,t)=>[c[0]+D[0]*s+N[0]*t,c[1]+D[1]*s+N[1]*t];centre=[...c,2];
  const F=[p(-r,1.05),p(r,1.05),p(r,-2.2),p(-r,-2.2)];F.forEach((k,i)=>{const n=F[(i+1)%4];face([z(k,-.2),z(n,-.2),z(n,6.45),z(k,6.45)],0)});
  const e=.2,T=[p(-r-e,1.05+e),p(r+e,1.05+e),p(r+e,-2.2),p(-r-e,-2.2)],s=[...p(0,-.45),9.4];T.forEach((k,i)=>face([z(k,6.4),z(T[(i+1)%4],6.4),s],1))};
 const rond=()=>{const n=28,c=[716.4,360],P=[...Array(n)].map((_,i)=>[c[0]+34.2*Math.cos(i/n*2*Math.PI),c[1]+34.2*Math.sin(i/n*2*Math.PI)]);bloc(P,-1.2,7,0);const g=K;K=3;centre=[...L(...c),7];P.forEach((k,i)=>face([z(L(...k),7),z(L(...P[(i+1)%n]),7),[...L(...c),9.4]],1));K=g};
 const clos=()=>{mur([330,237],[650,100],.6,-1.4,.7);mur([239,330],[284,436],.7,-1.4,1.6);mur([239,330],[291,306],.6,-1.4,1.1)};
 if(an===1610){K=2;porche();tourelle();K=3;manoir();rond();corps([762,827],[943.6,773],3.45,-.2,4.35,7.1);return new Float32Array(V)}
 if(an===1789){K=0;porche();tourelle();manoir();K=2;corps([762,827],[943.6,773],3.45,-.2,4.35,7.1);clos();K=1;rond();corps([691,468],[731,612],2.95,-.9,3.2,5.9);corps([320,112],[353,209],2.3,-1.4,2.6,4.8);corps([520,104],[545,216],2.2,-1.2,2.6,4.8);K=3;corps([274,347],[312,447],4.2,-1.6,6.8,11.45);return new Float32Array(V)}

 corps([313,450],[425,747],4.2,-1.6,6.8,11.45,0,5.2);            // manoir
 bloc([[398,690],[413,685],[418,699],[403,704]],9,13.3,0);        // souche de cheminée
 facade();porcheOuvert();                                         // façade du manoir, logis-porche percé
 corps([716,684],[744.4,872],3.95,-.4,4.75,7.7);                  // porterie
 centre=[...L(722,740),2];mur([671,695],[762,674],.5,-.4,5.2);     // pignon nord de la porterie, surélevé
 {const a=L(674,694),b=L(759,675),c=L(716.5,684.5);centre=[...L(722,740),2];face([z(a,5.1),z(b,5.1),z(c,8.35)],0)}
 corps([762,827],[943.6,773],3.45,-.2,4.35,7.1);                  // aile est
 // tourelle : souche, étage et pavillon
 {const D=norm([.948,.318,0]),N=[D[1],-D[0]],c=L(649,708),r=1.42,p=(s,t)=>[c[0]+D[0]*s+N[0]*t,c[1]+D[1]*s+N[1]*t];centre=[...c,2];
  const F=[p(-r,1.05),p(r,1.05),p(r,-2.2),p(-r,-2.2)];F.forEach((k,i)=>{const n=F[(i+1)%4];face([z(k,-.2),z(n,-.2),z(n,6.45),z(k,6.45)],0)});
  const e=.2,T=[p(-r-e,1.05+e),p(r+e,1.05+e),p(r+e,-2.2),p(-r-e,-2.2)],s=[...p(0,-.45),9.4];T.forEach((k,i)=>face([z(k,6.4),z(T[(i+1)%4],6.4),s],1))}
 mur([330,237],[650,100],.6,-1.4,.7);mur([239,330],[284,436],.7,-1.4,1.6);mur([239,330],[291,306],.6,-1.4,1.1);mur([291,306],[322,384],.6,-1.4,.6);
 const fin=V.length/9;                                            // la suite est postérieure à 1848
 bloc([[612,262],[700,246],[826,542],[735,602]],-1,2.6,0,2);corps([394,230],[478,199],1.9,-1.4,1.9,3.1);
 return{v:new Float32Array(V),avant:fin,tout:V.length/9};
}
function tour(cx,cy,r,z0,z1){const v=[],N=48;for(let i=0;i<N;i++){const a=i/N*2*Math.PI,b=(i+1)/N*2*Math.PI,p=(t,z)=>[cx+r*Math.cos(t),cy+r*Math.sin(t),z,Math.cos(t),Math.sin(t),0];
 v.push(...p(a,z0),...p(b,z0),...p(b,z1),...p(a,z0),...p(b,z1),...p(a,z1),cx,cy,z1,0,0,1,...p(a,z1).slice(0,3),0,0,1,...p(b,z1).slice(0,3),0,0,1)}return new Float32Array(v)}

// ───────── Décodage ─────────
const octets=b=>{const s=atob(b),o=new Uint8Array(s.length);for(let i=0;i<s.length;i++)o[i]=s.charCodeAt(i);return o};
const gunzip=async b=>new Uint8Array(await new Response(new Blob([octets(b)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
async function relief(g){const b=await gunzip(g.z),d=new DataView(b.buffer),h=new Float32Array(g.l*g.h);for(let j=0,k=0;j<g.h;j++){let p=0;for(let i=0;i<g.l;i++,k++){p+=d.getInt16(2*k,true);h[k]=p/100}}g.alt=h;return g}
const haut=(g,x,y)=>{const i=(x-g.x)/g.pas,j=(g.y-y)/g.pas;if(i<0||j<0||i>=g.l-1||j>=g.h-1)return null;const a=i|0,b=j|0,u=i-a,v=j-b,k=b*g.l+a,h=g.alt;return(1-v)*((1-u)*h[k]+u*h[k+1])+v*((1-u)*h[k+g.l]+u*h[k+g.l+1])};
const image=s=>new Promise((r,x)=>{const i=new Image;i.onload=()=>r(i);i.onerror=x;i.src=s});

// ───────── Moteur ─────────
let gl,P={},T={},M={},G,etape=-1,fond='2025',vue=null,anim=0,sale=true,lecture=0,choix={arbres:true,bati:true};
const doux=matchMedia('(prefers-reduced-motion:reduce)');
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
function maille(d,tailles,idx){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);const pas=tailles.reduce((x,y)=>x+y)*4;let o=0;tailles.forEach((t,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,t,gl.FLOAT,false,pas,o);o+=t*4});
 if(idx){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW)}gl.bindVertexArray(null);return{a,n:idx?idx.length:d.length*4/pas}}
function grille(g){const{l,h,pas,alt}=g,d=new Float32Array(l*h*6),q=new Uint32Array((l-1)*(h-1)*6);for(let j=0,k=0;j<h;j++)for(let i=0;i<l;i++,k++){const a=alt[j*l+Math.max(i-1,0)],b=alt[j*l+Math.min(i+1,l-1)],c=alt[Math.max(j-1,0)*l+i],e=alt[Math.min(j+1,h-1)*l+i];d.set([g.x+i*pas,g.y-j*pas,alt[k],...norm([(a-b)/(2*pas),(e-c)/(2*pas),1])],k*6)}
 for(let j=0,k=0;j<h-1;j++)for(let i=0;i<l-1;i++){const a=j*l+i;q.set([a,a+l,a+1,a+1,a+l,a+l+1],k);k+=6}return maille(d,[3,3],q)}
async function texture(s,repete){const i=await image(s),t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,repete?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);return t}

async function charger(){
 gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});if(!gl||!self.DecompressionStream)throw Error('webgl2');
 if(!self.RH)await new Promise((r,x)=>{const s=document.createElement('script');s.src='visite-donnees.js';s.onload=r;s.onerror=x;document.head.append(s)});
 const R=self.RH;P={ciel:prog(VS_CIEL,FS_CIEL),sol:prog(VS_SOL,FS_SOL),bat:prog(VS_BAT,FS_BAT),omb:prog(VS_OMB,FS_OMB),arb:prog(VS_ARB,FS_ARB),fant:prog(VS_SOL,FS_FANT),rest:prog(VS_BAT,FS_REST)};
 const[a,b,c]=await Promise.all([relief(R.loin),relief(R.pres),relief(R.pic)]);G=[b,c,a];M.loin=grille(a);M.pres=grille(b);M.pic=grille(c);
 const noms=['a2025','b2025','a1952','b1952','b1848','em','photo'];const tx=await Promise.all([...noms.map(n=>texture(R[n])),texture(R.pierre,1),texture(R.ardoise,1)]);[...noms,'pierre','ardoise'].forEach((n,i)=>T[n]=tx[i]);
 const bt=batir();M.bat=maille(bt.v,[3,3,3]);M.bat.avant=bt.avant;M.bat.tout=bt.tout;for(const a of[1610,1789])M[a]=maille(batir(a),[3,3,3]);M.tour=maille(tour(14.7,15,2.85,-1.2,7.2),[3,3]);
 // arbres : un point au sommet du couvert, d'autres dans l'épaisseur
 const g=R.arbres,v=await gunzip(g.z),q=[];let s=7;const al=()=>(s=s*16807%2147483647)/2147483647;
 for(let j=0,k=0;j<g.h;j++)for(let i=0;i<g.l;i++,k++)if(v[k]){const h=v[k]/5,n=h>9?3:h>4?2:1;for(let m=0;m<n;m++){const x=g.x+i*g.pas+(al()-.5)*2,y=g.y-j*g.pas+(al()-.5)*2,z=sol(x,y),f=m?.3+al()*.6:.94;q.push(x,y,z+h*f,f)}}
 M.arb=maille(new Float32Array(q),[4]);
 // profondeur vue de l'appareil photo, pour ne peindre que ce qu'il voyait
 T.prof=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,T.prof);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1520,672);for(const w of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,w,gl.NEAREST);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,T.prof,0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,1520,672);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.useProgram(P.omb.p);appareil(P.omb.u);gl.bindVertexArray(M.bat.a);gl.drawArrays(gl.TRIANGLES,0,M.bat.tout);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 delete self.RH;
}
const sol=(x,y)=>{x=Math.max(-424,Math.min(1072,x));y=Math.max(-422,Math.min(474,y));for(const g of G){const h=haut(g,x,y);if(h!==null)return h}return 0};
function appareil(u){gl.uniform3fv(u.uPc,PH.c);gl.uniform4f(u.uPa,Math.sin(PH.yaw),Math.cos(PH.yaw),Math.sin(PH.pit),Math.cos(PH.pit));gl.uniform1f(u.uPf,PH.f)}
const unite=(n,t)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t)};
const LOIN=[-425,475,1500,900],PRES=[-145,155,300,300],VIDE=[0,0,0,0];

function dessiner(){
 const e=Math.min(devicePixelRatio||1,2),l=Math.round(cv.clientWidth*e),h=Math.round(cv.clientHeight*e);if(!l||!h)return;if(cv.width!==l||cv.height!==h){cv.width=l;cv.height=h}
 const asp=l/h,fov=asp<1.1?Math.min(75,vue.fov*1.15/asp*.8+vue.fov*.2):vue.fov,C=camera(vue.oeil,vue.vers,fov,asp);gl.viewport(0,0,l,h);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let u=P.ciel.u;gl.useProgram(P.ciel.p);gl.bindVertexArray(M.loin.a);gl.uniform3fv(u.uF,C.f);gl.uniform3fv(u.uR,C.r);gl.uniform3fv(u.uU,C.u);gl.uniform2f(u.uT,C.t*asp,C.t);gl.drawArrays(gl.TRIANGLES,0,3);gl.clear(gl.DEPTH_BUFFER_BIT);
 u=P.sol.u;gl.useProgram(P.sol.p);gl.uniformMatrix4fv(u.uM,false,C.vp);gl.uniform3fv(u.uE,vue.oeil);gl.uniform1i(u.uT,0);
 const pose=(m,t,b,mode,t1=VIDE,t2=VIDE)=>{unite(0,t);gl.uniform4fv(u.uB,b);gl.uniform4fv(u.uH1,t1);gl.uniform4fv(u.uH2,t2);gl.uniform1i(u.uMode,mode);gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)};
 const r=fond==='relief',F={2025:['a2025','b2025',0,0],1952:['a1952','b1952',0,0],1848:['a2025','b1848',2,3],1610:['a2025','b1848',2,3],1789:['a2025','b1848',2,3],em:['em','em',3,3],relief:['a2025','a2025',1,1]}[fond];
 pose(M.loin,T[F[0]],LOIN,F[2],[-142,-142,152,152],[558,-182,872,212]);pose(M.pic,T[F[0]],LOIN,F[2]);pose(M.pres,T[F[1]],F[1][0]==='b'?PRES:LOIN,F[3]);
 if(choix.bati&&M[fond]&&fond>'1600'&&fond<'1800'){u=P.rest.u;gl.useProgram(P.rest.p);gl.uniformMatrix4fv(u.uM,false,C.vp);gl.uniform3fv(u.uE,vue.oeil);gl.bindVertexArray(M[fond].a);gl.drawArrays(gl.TRIANGLES,0,M[fond].n)}
 else if(choix.bati&&fond!=='1952'){u=P.bat.u;gl.useProgram(P.bat.p);gl.uniformMatrix4fv(u.uM,false,C.vp);gl.uniform3fv(u.uE,vue.oeil);appareil(u);[['uPhoto','photo'],['uPierre','pierre'],['uArdoise','ardoise'],['uProf','prof']].forEach(([n,t],i)=>{unite(i,T[t]);gl.uniform1i(u[n],i)});gl.bindVertexArray(M.bat.a);gl.drawArrays(gl.TRIANGLES,0,fond==='1848'||fond==='em'?M.bat.avant:M.bat.tout)}
 if(choix.arbres&&fond==='2025'){u=P.arb.u;gl.useProgram(P.arb.p);gl.uniformMatrix4fv(u.uM,false,C.vp);gl.uniform3fv(u.uE,vue.oeil);gl.uniform1f(u.uS,h/(2*C.t));unite(0,T.a2025);gl.uniform1i(u.uT,0);gl.uniform4fv(u.uB,LOIN);gl.bindVertexArray(M.arb.a);gl.drawArrays(gl.POINTS,0,M.arb.n)}
 if(choix.bati&&fond==='1848'){u=P.fant.u;gl.useProgram(P.fant.p);gl.uniformMatrix4fv(u.uM,false,C.vp);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(M.tour.a);gl.drawArrays(gl.TRIANGLES,0,M.tour.n);gl.disable(gl.BLEND)}
 gl.bindVertexArray(null);
 // étiquettes
 const L1=cv.clientWidth,H1=cv.clientHeight;[...etiq.children].forEach(s=>{const[x,y,z]=s.p,m=C.vp,w=m[3]*x+m[7]*y+m[11]*z+m[15],X=(m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5,Y=.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5,ok=w>0&&X>.02&&X<.98&&Y>.05&&Y<.97;s.hidden=!ok||!!anim;if(ok){const d=Math.max(s.offsetWidth/2+6,Math.min(L1-s.offsetWidth/2-6,X*L1));s.style.transform=`translate(${d}px,${Y*H1}px) translate(-50%,-100%)`}});
}
function boucle(){requestAnimationFrame(boucle);const t=performance.now();
 if(anim?.via){const k=Math.max(0,Math.min(1,(t-anim.t0)/anim.dur)),s=k*k*(3-2*k)*(anim.via.length-1),i=Math.min(anim.via.length-2,s|0),f=s-i,p=anim.via,q=[p[Math.max(0,i-1)],p[i],p[i+1],p[Math.min(p.length-1,i+2)]],c=j=>.5*(2*q[1][j]+(q[2][j]-q[0][j])*f+(2*q[0][j]-5*q[1][j]+4*q[2][j]-q[3][j])*f*f+(3*q[1][j]-q[0][j]-3*q[2][j]+q[3][j])*f*f*f);
  vue={oeil:[c(0),c(1),Math.max(c(2),sol(c(0),c(1))+1.4)],vers:[c(3),c(4),c(5)],fov:c(6)};if(k===1){vue=anim.b;anim=0}sale=true}
 else if(anim){const k=Math.max(0,Math.min(1,(t-anim.t0)/anim.dur)),s=k*k*(3-2*k),b=anim.b,a=anim.a;vue.oeil=mix(a.oeil,b.oeil,s);vue.vers=mix(a.vers,b.vers,s);vue.fov=a.fov+(b.fov-a.fov)*s;vue.oeil[2]+=Math.sin(Math.PI*k)*anim.haut;vue.oeil[2]=Math.max(vue.oeil[2],sol(vue.oeil[0],vue.oeil[1])+1.4);if(k===1)anim=0;sale=true}
 if(lecture&&!anim&&vue&&t>lecture){lecture=t+11000;aller((etape+1)%ETAPES.length)}
 if(sale){sale=false;dessiner()}}

function aller(i,sec){const s=ETAPES[i],but={oeil:[...s.oeil],vers:[...s.vers],fov:s.fov},porte=s.via&&vue&&etape>0&&etape<i&&vue.oeil[1]<-20;etape=i;reglerFond(s.f);choix.arbres=choix.bati=true;coches();
 $('#v-titre').textContent=s.t;$('#v-texte').textContent=s.d;$('#v-rang').textContent=`Étape ${i+1} sur ${ETAPES.length}`;if(i===ETAPES.length-1&&document.activeElement===$('#v-apres'))$('#v-avant').disabled=false,$('#v-avant').focus();if(!i&&document.activeElement===$('#v-avant'))$('#v-apres').disabled=false,$('#v-apres').focus();$('#v-avant').disabled=!i;$('#v-apres').disabled=i===ETAPES.length-1;
 document.querySelectorAll('#v-etapes button').forEach((b,k)=>b.setAttribute('aria-current',k===i?'step':'false'));$('#v-etapes').scrollTo?.({left:$('#v-etapes').children[i].offsetLeft-60,behavior:doux.matches?'auto':'smooth'});
 etiq.replaceChildren(...s.e.map(([x,y,z,t])=>{const n=document.createElement('span');n.p=[x,y,z];n.textContent=t;n.hidden=true;return n}));
 if(!vue||sec||doux.matches)vue=but,anim=0;else if(porte){const n=v=>[...v.oeil,...v.vers,v.fov];anim={via:[n(vue),...s.via,n(but)],b:but,t0:performance.now(),dur:7500}}else{const d=Math.hypot(...sub(but.oeil,vue.oeil));anim={a:{oeil:[...vue.oeil],vers:[...vue.vers],fov:vue.fov},b:but,t0:performance.now(),dur:Math.min(4200,1300+d*5),haut:Math.min(90,d*.16)}}
 sale=true}
function reglerFond(f){fond=f;const g=$('#v-legende');if(g)g.hidden=f!=='1610'&&f!=='1789';document.querySelectorAll('#v-fonds button,#v-temps button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));coches();sale=true}
function coches(){$('#v-arbres').checked=choix.arbres;$('#v-bati').checked=choix.bati;$('#v-arbres').disabled=fond!=='2025';$('#v-bati').disabled=fond==='1952'}

// tourner, approcher
function tourner(dx,dy){if(!vue)return;anim=0;const pied=ETAPES[etape].m==='pied',a=pied?vue.oeil:vue.vers,b=pied?vue.vers:vue.oeil,d=sub(b,a),r=Math.hypot(...d);let t=Math.atan2(d[1],d[0]),p=Math.asin(d[2]/r);const k=pied?vue.fov/46:1;t+=dx*k*(pied?1:-1);p+=dy*k;p=Math.max(pied?-.6:.06,Math.min(pied?.9:1.5,p));const n=[a[0]+r*Math.cos(p)*Math.cos(t),a[1]+r*Math.cos(p)*Math.sin(t),a[2]+r*Math.sin(p)];if(pied)vue.vers=n;else vue.oeil=n;garde();sale=true}
function approcher(k){if(!vue)return;anim=0;if(ETAPES[etape].m==='pied'){const f=norm(sub(vue.vers,vue.oeil)),s=(1-k)*22;for(const c of[0,1]){vue.oeil[c]+=f[c]*s;vue.vers[c]+=f[c]*s}}else{const d=sub(vue.oeil,vue.vers),r=Math.max(16,Math.min(620,Math.hypot(...d)*k)),n=norm(d);vue.oeil=vue.vers.map((v,i)=>v+n[i]*r)}garde();sale=true}
function garde(){vue.oeil[0]=Math.max(-415,Math.min(1065,vue.oeil[0]));vue.oeil[1]=Math.max(-415,Math.min(465,vue.oeil[1]));vue.oeil[2]=Math.max(vue.oeil[2],sol(vue.oeil[0],vue.oeil[1])+1.5)}
// au doigt, un geste vertical fait défiler la page : la vue ne tourne qu'après un mouvement franchement horizontal
{let p=null,pris=false;cv.addEventListener('pointerdown',e=>{if(e.button)return;p=[e.clientX,e.clientY];pris=e.pointerType!=='touch'||!!document.fullscreenElement;cv.setPointerCapture(e.pointerId);if(pris)stop()});cv.addEventListener('pointermove',e=>{if(!p)return;if(!pris){const x=Math.abs(e.clientX-p[0]),y=Math.abs(e.clientY-p[1]);if(x<8&&y<8)return;if(y>x){p=null;return}pris=true;stop();p=[e.clientX,e.clientY]}tourner((e.clientX-p[0])*.005,(e.clientY-p[1])*.005);p=[e.clientX,e.clientY]});for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>p=null)}
cv.addEventListener('wheel',e=>{if(!vue||!(e.ctrlKey||document.fullscreenElement))return;e.preventDefault();approcher(e.deltaY>0?1.1:.9)},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[.08,0],ArrowRight:[-.08,0],ArrowUp:[0,.05],ArrowDown:[0,-.05]}[e.key];if(k){stop();tourner(...k);e.preventDefault()}else if(e.key==='+')approcher(.85);else if(e.key==='-')approcher(1.18)});

function stop(){lecture=0;$('#v-lire').textContent='Lecture automatique'}
$('#v-etapes').innerHTML=ETAPES.map((s,i)=>`<button type="button" data-i="${i}">${s.t}</button>`).join('');
$('#v-etapes').addEventListener('click',e=>{const b=e.target.closest('button');if(b){stop();demarrer(+b.dataset.i)}});
for(const g of['#v-fonds','#v-temps'])$(g).addEventListener('click',e=>{const b=e.target.closest('button');if(b&&vue){choix.arbres=true;reglerFond(b.dataset.f)}});
for(const n of['arbres','bati'])$('#v-'+n).addEventListener('change',e=>{choix[n]=e.target.checked;sale=true});
$('#v-avant').addEventListener('click',()=>{stop();demarrer(etape-1)});$('#v-apres').addEventListener('click',()=>{stop();demarrer(etape+1)});
$('#v-plus').addEventListener('click',()=>approcher(.8));$('#v-moins').addEventListener('click',()=>approcher(1.25));
$('#v-lire').addEventListener('click',()=>{if(lecture)stop();else{lecture=performance.now()+(etape<ETAPES.length-1?600:0);$('#v-lire').textContent='Arrêter la lecture';if(!vue)demarrer()}});
new IntersectionObserver(e=>{if(!e[0].isIntersecting&&lecture&&vue)stop()}).observe($('#visionneuse'));
$('#v-plein').hidden=!document.fullscreenEnabled;
$('#v-plein').addEventListener('click',()=>{const v=$('#visionneuse');(document.fullscreenElement?document.exitFullscreen():v.requestFullscreen?.()??Promise.reject()).catch(()=>{})});
new ResizeObserver(()=>sale=true).observe(cv);

let pret=null,voulue=0,perdue=false;
function demarrer(i=0,sec){voulue=i;if(vue)return aller(i,sec);if(pret)return pret;$('#v-go').disabled=true;$('#v-go').textContent='Chargement de la maquette…';
 return pret=charger().then(()=>{boite.classList.add('ouverte');aller(voulue,true);if(lecture)lecture=performance.now()+9000;requestAnimationFrame(boucle);cv.focus({preventScroll:true});document.documentElement.dataset.visite='prete'}).catch(e=>{console.error(e);pret=null;stop();$('#v-go').disabled=false;$('#v-go').textContent='Réessayer';$('#v-etat').textContent='La maquette n’a pas pu s’afficher. Vérifiez la connexion. Il faut aussi un navigateur récent, avec l’accélération 3D (WebGL 2) activée.'})}
$('#v-go').addEventListener('click',()=>{if(!perdue)return demarrer();history.replaceState(null,'','#visite-'+(etape+1));location.reload()});
// la carte graphique peut reprendre la main (veille, mémoire) : on le dit, et on propose de reprendre au même endroit
cv.addEventListener('webglcontextlost',()=>{perdue=true;stop();etiq.replaceChildren();boite.classList.remove('ouverte');$('#v-go').disabled=false;$('#v-go').textContent='Reprendre la visite';$('#v-etat').textContent='L’affichage 3D s’est interrompu.'});
const lien=()=>{const m=/^#visite-(\d+)$/.exec(location.hash);if(m&&ETAPES[m[1]-1]){boite.scrollIntoView({block:'center'});demarrer(m[1]-1,true)}};
addEventListener('hashchange',lien);lien();
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#visite-"]');if(a&&a.hash===location.hash)lien()});
}
