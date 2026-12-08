/* WebGL-gloed voor de hero van de homepage. Eigen shader, geen bibliotheek.
   Valt netjes terug op de CSS-gloed (.hero-fallback) bij: verminderde beweging, geen WebGL,
   verloren context of shader-fout. Pauzeert buiten beeld en in een verborgen tabblad,
   en schaalt de resolutie automatisch terug op een traag toestel. */
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `
precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform float L;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r; vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
  p+=(m-.5)*.25;
  float q=fbm(p*2.2+vec2(t*.05,-t*.04));
  float w=fbm(p*2.6+q*2.2+vec2(-t*.06,t*.05));
  vec3 bg=mix(vec3(.059,.071,.125),vec3(.957,.969,.984),L);
  vec3 violet=mix(vec3(.38,.32,1.),vec3(.62,.68,1.),L);
  vec3 amber=mix(vec3(1.,.70,.33),vec3(1.,.80,.55),L);
  vec3 c=bg;
  c=mix(c,violet,smoothstep(.30,.72,w)*mix(.85,.7,L));
  c=mix(c,amber,smoothstep(.22,.62,q*w*2.3)*mix(.9,.75,L)*smoothstep(.0,.8,uv.x*.8+(1.-uv.y)*.5));
  float vig=smoothstep(1.25,.25,length(uv-.5)*1.4);
  gl_FragColor=vec4(mix(bg,c,vig),1.);
}`;

const isLight = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'light' : matchMedia('(prefers-color-scheme: light)').matches;
};

export function initHeroGlow(canvas, opts = {}) {
  const noop = () => {};
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return noop;

  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return noop;

  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return noop;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, 'r'), uT = gl.getUniformLocation(prog, 't');
  const uM = gl.getUniformLocation(prog, 'm'), uL = gl.getUniformLocation(prog, 'L');

  let scale = opts.scale ?? 0.5, light = isLight() ? 1 : 0;
  let mouse = [0.5, 0.5], target = [0.5, 0.5];
  let running = true, visible = true, dead = false, started = false, raf = 0, slow = 0, last = 0;

  const resize = () => {
    const w = Math.max(2, Math.floor(canvas.clientWidth * scale));
    const h = Math.max(2, Math.floor(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };

  function frame(now) {
    if (dead || !running || !visible) { raf = 0; return; }
    raf = requestAnimationFrame(frame);
    const dt = now - last; last = now;
    resize();
    mouse[0] += (target[0] - mouse[0]) * 0.05;
    mouse[1] += (target[1] - mouse[1]) * 0.05;
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform1f(uT, now / 1000);
    gl.uniform2f(uM, mouse[0], mouse[1]);
    gl.uniform1f(uL, light);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!started) { started = true; canvas.classList.add('on'); }
    // te traag: resolutie stap voor stap verlagen
    if (dt > 34 && dt < 500) { if (++slow > 20 && scale > 0.3) { scale -= 0.1; slow = 0; } } else if (slow > 0) slow--;
  }
  const start = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  const onMove = e => { target = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; };
  const onTheme = () => { light = isLight() ? 1 : 0; };
  const onVisibility = () => { running = !document.hidden; if (running) start(); };
  const onLost = e => { e.preventDefault(); destroy(); };           // context verloren: CSS-gloed blijft
  const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) start(); });

  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('themechange', onTheme);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost);
  io.observe(canvas.parentElement || canvas);
  start();

  function destroy() {
    dead = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    removeEventListener('pointermove', onMove);
    removeEventListener('themechange', onTheme);
    document.removeEventListener('visibilitychange', onVisibility);
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.classList.remove('on');
  }
  return destroy;
}
