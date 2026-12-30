// The big honey picture, alive: the thread runs, the thyme sways, the light drifts.
const FS=`precision highp float;varying vec2 s;uniform sampler2D I;uniform vec2 V,O,P;uniform float t;
void main(){vec2 u=O+(s-.5)*V+P;
 float th=smoothstep(.022,.008,abs(u.x-(.262+.012*(u.y-.3))))*smoothstep(.24,.32,u.y)*smoothstep(.70,.60,u.y);
 float pl=smoothstep(.43,.52,u.x)*smoothstep(1.02,.3,u.y);
 u+=vec2(sin(t*.9+u.x*9.)*.6+sin(t*1.7+u.x*23.)*.4,0.)*.0035*pl;
 u.x+=sin(u.y*60.-t*5.)*.0008*th;
 vec3 c=texture2D(I,u).rgb;th*=smoothstep(.0,.14,c.r-c.g);c*=1.+th*(.26*sin(u.y*70.-t*7.)+.14*sin(u.y*31.-t*4.6));
 c+=vec3(1.,.80,.34)*.10*pow(max(0.,sin(u.x*3.+u.y*2.2-t*.22)),3.);
 gl_FragColor=vec4(c,1.);}`;
export async function pour(cv,{still}){
 const gl=cv.getContext('webgl',{alpha:false,antialias:false});if(!gl)return;
 const pr=gl.createProgram();for(const [k,x] of [[gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 s;void main(){s=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}'],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(k);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(pr,o)}
 gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
 const i=new Image();i.src='img/honey-pour.webp';await i.decode();gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 const u=k=>gl.getUniformLocation(pr,k),U={V:u('V'),O:u('O'),P:u('P'),t:u('t')},R=i.width/i.height;let on=false,last=-1;
 new IntersectionObserver(([e])=>{if(e.isIntersecting&&!on){on=true;requestAnimationFrame(draw)}else on=e.isIntersecting}).observe(cv);
 function draw(ms){if(!on)return;const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,1.5);if(cv.width!==(w*d|0)||cv.height!==(h*d|0)){cv.width=w*d|0;cv.height=h*d|0;gl.viewport(0,0,cv.width,cv.height)}
  const a=w/h,z=1.1,V=a>R?[1/z,R/a/z]:[a/R/z,1/z],r=cv.getBoundingClientRect(),k=Math.max(-1,Math.min(1,(r.top+h/2-innerHeight/2)/innerHeight)); // slides slower than the page
  const x=a<1?Math.max(V[0]/2,.25):.5;
  gl.uniform2f(U.V,...V);gl.uniform2f(U.O,x,.5);gl.uniform2f(U.P,0,still?0:-k*.045*(1-0));gl.uniform1f(U.t,still?1:ms/1000);gl.drawArrays(gl.TRIANGLES,0,3);if(!still||last!==r.top)last=r.top;requestAnimationFrame(draw)}
}
