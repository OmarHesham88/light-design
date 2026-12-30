// Draws the forest: four Blender layers in one shader, so they slide apart in depth, the plants sway and light moves.
const VS='attribute vec2 p;varying vec2 s;void main(){s=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}';
const FS=`precision highp float;varying vec2 s;uniform sampler2D B,T,M,W,F,N;uniform vec2 V,C,P;uniform vec4 J;uniform float Z,t,H,A,K,Q,G,Y;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,1.)),h(vec2(i+1.,1.)),f);}
vec2 at(float d){return .5+(C-.5)*d+P*(d-.55)+(s-.5)*V/(1.+(Z-1.)*d);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float dust(vec2 q,float g){q*=g;vec2 i=floor(q),f=fract(q)-.5;float a=h(i),b=h(i+7.);f+=.32*vec2(sin(t*.25+a*9.),cos(t*.2+b*9.));return smoothstep(.055*(.5+b),.0,length(f))*step(.62,a)*(.45+.55*sin(t*(.4+a)+b*6.));}
void main(){
 vec2 m=at(1.);float w=texture2D(W,m).r;
 float g=sin(t*.9+m.x*9.)*.6+sin(t*1.7+m.x*21.+m.y*8.)*.4+.5*sin(t*.31);
 vec2 sw=vec2(g*.0030,g*.0007)*w*K;
 vec3 c=texture2D(B,at(.35)).rgb;
 float L=dot(c,vec3(.3,.6,.1));c=mix(vec3(L),c,1.12)*vec3(.80,.86,.56);c=c*c*.95+c*.30;
 vec2 o=(s-vec2(-.35,-.75))*vec2(1.35,1.);float an=atan(o.x,o.y);
 float ray=pow(n(an*17.+t*.05)*.62+n(an*41.-t*.06)*.38,1.7)*smoothstep(2.9,1.,length(o))*smoothstep(.2,.45,an)*smoothstep(1.2,.8,an);
 vec3 sun=vec3(1.,.84,.54);c+=sun*(ray*1.0+.07*smoothstep(1.5,.4,length(o)));
 ray*=1.-Y;vec4 q=texture2D(T,(at(.62)-vec2(.5,.62))*Q+vec2(.5,.62));c=mix(c,min(q.rgb/max(q.a,.001)*1.07,1.),q.a*A);float lit=q.a*A*.62;
 c+=sun*ray*.10;
 q=texture2D(M,m-sw);
 // pack to inside: the picture melts in patches, with a warm rim where it changes
 float mt=G*1.5-n2(m*vec2(9.,7.)+2.)*.35-n2(m*31.)*.15,ed=smoothstep(0.,.5,mt);
 if(G>.001){float fl=texture2D(W,m).g*K;vec4 r=texture2D(N,m-sw+vec2(sin(m.y*70.-t*5.)*.0007,sin(m.y*34.-t*4.)*.004)*fl);
  r.rgb*=1.+fl*(.35*sin(m.y*95.-t*9.)+.2*sin(m.y*41.-t*6.));q=mix(q,r,ed);}
float gold=smoothstep(.22,.6,q.r-q.b)*smoothstep(.0,.12,q.r-q.g)*q.a;vec4 q0=q;lit*=1.-q.a;
c=c*(1.-q.a)+q.rgb*1.05;
 c+=sun*ray*.24;
 c+=sun*ed*(1.-ed)*.55*q.a*step(.001,G);
 vec2 fu=at(1.7);fu.x+=g*.006*K;q=texture2D(F,fu);c=c*(1.-q.a*H)+q.rgb*.8*H;
 vec2 d=vec2(s.x*V.x/V.y*1.6,s.y);c+=(1.-Y)*sun*(dust(d+P*3.,9.)*.5+dust(d*1.3+P*5.+3.,15.)*.4)*(.25+ray*2.);

 // night: only the word, the oil and the honey keep their light, and fireflies come out
 if(Y>.001){vec3 k=c*vec3(.10,.135,.07);float lab=smoothstep(.45,.8,min(q0.r,min(q0.g,q0.b)))*q0.a;
  k=mix(k,c*vec3(.62,.57,.42),lit);k=mix(k,c*vec3(.55,.42,.24),lab);
  vec2 e=(m-J.xy)*vec2(J.w,1.),f=(m-vec2(J.z,J.y-.01))*vec2(J.w,1.);float halo=exp(-dot(e,e)*42.)+exp(-dot(f,f)*42.);k+=vec3(1.,.50,.10)*halo*(.055+c*.7);
  k=mix(k,c*vec3(1.35,1.05,.7)+vec3(.10,.045,0.),gold*(.85+.1*sin(t*.8)));
  k+=vec3(1.,.72,.22)*(pow(dust(d*.8+P*4.+vec2(0.,-t*.01),7.),1.6)*1.3+dust(d*1.1+9.,12.)*.6);c=mix(c*mix(vec3(1.),vec3(1.05,.70,.42),min(1.,Y*2.)),k,smoothstep(.25,1.,Y));}
 float v=length((s-.5)*vec2(1.,.85));c*=1.-.5*smoothstep(.36,.9,v);
 c=mix(c,c*c*(3.-2.*c),.28);
 gl_FragColor=vec4(c,1.);}`;
export async function world(canvas,{still}){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('no webgl');
 const sh=(k,x)=>{const o=gl.createShader(k);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 const u=k=>gl.getUniformLocation(pr,k),U=Object.fromEntries([...'BTMWFNVCPZtHAKQGYJ'].map(k=>[k,u(k)]));
 const cam={x:.5,y:.5,z:1.12,px:0,py:0,title:0,raw:0,night:0},to={x:.5,y:.5,z:1,px:0,py:0,title:1,raw:0,night:0};let set='',R=1.6,view=[1,1],scale=1;
 const texs={};
 async function load(k){ // both framings share one shader; only the pictures change
  if(texs[k])return;texs[k]=await Promise.all(['back','title','mid','wind','front'].map(f=>tex(`img/${f==='front'?'':k+'-'}${f}.webp`)));
  tex(`img/${k}-raw.webp`).then(t=>{texs[k][5]=t;if(set===k)bind(k)}).catch(()=>{})} // the inside view arrives after the first picture
 async function tex(src){const i=new Image();i.src=src;await i.decode();const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);
   for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t}
 const bind=k=>['B','T','M','W','F','N'].forEach((n,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texs[k][i]||texs[k][2]);gl.uniform1i(U[n],i)});
 let H=innerHeight;async function fit(){const w=canvas.clientWidth||innerWidth;H=canvas.clientHeight||innerHeight;const k=w/H<.85?'P':'L';await load(k);R=k==='P'?.5:1.6;const a=w/H;view=a>R?[1,R/a]:[a/R,1];if(set!==k){set=k;bind(k)}
  const d=Math.min(devicePixelRatio||1,2)*scale;canvas.width=w*d;canvas.height=H*d;gl.viewport(0,0,canvas.width,canvas.height);api.portrait=k==='P'}
 // keep the picture edges out of sight
 const clamp=(v,half)=>Math.min(Math.max(v,half+.008),1-half-.008)||.5;
 const api={cam,to,view:()=>view,portrait:false,on:true,H:()=>H,
  look(x,y,z){to.z=z;const hx=view[0]/z/2,hy=view[1]/z/2;to.x=hx>.49?.5:clamp(x,hx);to.y=hy>.49?.5:clamp(y,hy)},
  screen(x,y){return[(x-cam.x-cam.px*.45)/view[0]*cam.z+.5,(y-cam.y-cam.py*.45)/view[1]*cam.z+.5]},fit};
 await fit();
 let last=0,slow=0,frames=0;
 function draw(ms){if(!api.on)return void requestAnimationFrame(draw);const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;const e=still?1:1-Math.exp(-dt*3.1);for(const k in cam)cam[k]+=(to[k]-cam[k])*(k==='raw'?e*.8:k[0]==='p'?Math.min(1,e*1.2):e);
  gl.uniform2f(U.V,view[0],view[1]);gl.uniform2f(U.C,cam.x,cam.y);gl.uniform2f(U.P,cam.px,cam.py);gl.uniform1f(U.Z,cam.z);gl.uniform1f(U.t,still?3:ms/1000);gl.uniform1f(U.H,Math.max(0,1-(cam.z-1)*1.5));gl.uniform1f(U.A,cam.title);gl.uniform1f(U.K,still?0:1);gl.uniform1f(U.G,cam.raw);gl.uniform1f(U.Y,cam.night);if(api.portrait)gl.uniform4f(U.J,.185,.58,.405,.5);else gl.uniform4f(U.J,.362,.66,.577,1.6);gl.uniform1f(U.Q,api.portrait?1.1:Math.max(1,.605/(.62-(.53-view[1]/2+.035)))); // a wide screen crops the top, so the word shrinks to stay whole
 
  gl.drawArrays(gl.TRIANGLES,0,3);api.tick?.();
  if(frames<90&&++frames>10){slow+=dt>.03?1:0;if(slow>40&&scale===1){scale=.6;frames=99;fit()}} // slower phones draw fewer pixels
  requestAnimationFrame(draw)}
 requestAnimationFrame(draw);return api}
