import{r as w,C as o,P as R,j as ce,D as le}from"./index-D8RJYEER.js";import{W as ve,S as ue,P as de,a as fe,C as M,L as E,b as me,D as pe,V as N,M as he,R as we,c as te,d as xe}from"./three.module-CWxUZkfG.js";const ge=`
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPStrength;
  varying vec3 vN;
  varying vec3 vView;
  varying vec2 vP;
  varying float vH;
  varying float vSlope;

  ${le()}

  // The folded sheet plus the pointer's dent (in sheet coordinates).
  vec3 shape(vec2 p) {
    vec3 pos = fold(p, uTime);
    vec2 d = p - uPointer;
    float r2 = dot(d, d);
    pos.z += uPStrength * 0.2 * exp(-r2 / 0.3) * (0.75 + 0.25 * cos(sqrt(r2) * 8.0 - uTime * 0.9));
    return pos;
  }

  void main() {
    vec2 p = position.xy;
    vec3 pos = shape(p);
    float e = 0.01;
    vec3 dx = shape(p + vec2(e, 0.0)) - shape(p - vec2(e, 0.0));
    vec3 dy = shape(p + vec2(0.0, e)) - shape(p - vec2(0.0, e));
    vec3 n = normalize(cross(dx, dy));
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vN = normalize(normalMatrix * n);
    vView = -mv.xyz;
    vP = p;
    vH = pos.z;
    // How strongly the surface is folded here (0 flat, 1 steep): drives depth shading.
    vSlope = 1.0 - clamp(abs(n.z), 0.0, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`,ye=`
  uniform vec3 uNavy;
  uniform vec3 uDeep;
  uniform vec3 uCobalt;
  uniform vec3 uSilver;
  uniform float uWeave;
  varying vec3 vN;
  varying vec3 vView;
  varying vec2 vP;
  varying float vH;
  varying float vSlope;

  // Plain weave: alternating over/under threads. Returns x = cover (0 = gap),
  // y = brightness of the thread on top. Fades to its average where threads
  // would be smaller than a few pixels, so distant folds don't shimmer.
  vec2 weave(vec2 p) {
    vec2 c = p * uWeave;
    vec2 f = fract(c) - 0.5;
    float over = mod(floor(c.x) + floor(c.y), 2.0);
    float fw = max(fwidth(c.x), fwidth(c.y));
    float h = 1.0 - smoothstep(0.34, 0.5, abs(f.y));
    float v = 1.0 - smoothstep(0.34, 0.5, abs(f.x));
    float hRound = 0.72 + 0.28 * cos(f.y * 3.14159 * 1.6);
    float vRound = 0.72 + 0.28 * cos(f.x * 3.14159 * 1.6);
    float top = over > 0.5 ? h : v;
    float under = over > 0.5 ? v : h;
    float cover = max(top, under * 0.55);
    float bright = top >= under * 0.55 ? (over > 0.5 ? hRound : vRound) : 0.55;
    float k = smoothstep(0.28, 0.6, fw);
    return mix(vec2(cover, bright), vec2(0.9, 0.78), k);
  }

  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(vView);
    if (!gl_FrontFacing) N = -N;
    vec3 L = normalize(vec3(-0.45, 0.65, 0.6));
    float diff = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
    diff = pow(diff, 2.7);

    // Body: navy in shadow, deep cobalt through the middle, cobalt where lit.
    vec3 body = diff < 0.5 ? mix(uNavy, uDeep, diff * 2.0) : mix(uDeep, uCobalt, (diff - 0.5) * 2.0);

    // Reflection: a cobalt-navy studio with a broad silver softbox.
    vec3 R = reflect(-V, N);
    float sky = smoothstep(-0.45, 0.85, R.y * 0.75 + 0.2);
    vec3 env = mix(uNavy, mix(uCobalt, uSilver, 0.35), sky);
    float softbox = pow(max(dot(R, normalize(vec3(0.55, 0.55, 0.62))), 0.0), 9.0);
    env += softbox * uSilver * 0.75;

    float fres = 0.3 + 0.7 * pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 col = mix(body, env, 0.2 + 0.3 * fres);

    // Silver metal: a tight highlight on the crests and a rim light along the folds.
    float spec = pow(max(dot(R, L), 0.0), 34.0);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);

    vec2 w = weave(vP);
    float gap = 1.0 - w.x;
    col *= 0.62 + 0.5 * w.y;
    col += (spec * 0.95 + rim * 0.3 * smoothstep(0.05, 0.6, diff)) * uSilver * (0.5 + 0.7 * w.y);
    col = mix(col, uNavy * 0.55, gap * 0.74);

    // Depth: steep flanks fall into deep navy, crests and open planes stay lit.
    col = mix(col, uNavy, 0.78 * smoothstep(0.3, 0.92, vSlope));
    col *= 0.58 + 0.52 * smoothstep(-0.7, 0.6, vH);

    gl_FragColor = vec4(col, 1.0);
  }
`;function Se({hostRef:oe,reduced:C,pageVisible:L,onReady:ne,onFail:W}){const I=w.useRef(null),c=w.useRef({reduced:C,pageVisible:L});c.current.reduced=C,c.current.pageVisible=L;const u=w.useRef(()=>{});return w.useEffect(()=>{const j=I.current,d=oe.current;if(!j||!d)return;const i=document.createElement("canvas");i.setAttribute("aria-hidden","true"),i.className="absolute inset-0 block h-full w-full pointer-events-none",j.appendChild(i);let l;try{l=new ve({canvas:i,antialias:!0,alpha:!0,powerPreference:"low-power"})}catch{i.remove(),W();return}const x=window.matchMedia("(max-width: 767px)").matches,re=x?110:210,ae=x?78:150;l.setClearColor(0,0);const z=new ue,a=new de(o.camera.fov,1,.1,40),B=new fe(o.width,o.height,re,ae),r={uTime:{value:o.restTime},uPointer:{value:new N(10,10)},uPStrength:{value:0},uNavy:{value:new M().setHex(parseInt(R.navy.slice(1),16),E)},uDeep:{value:new M().setHex(parseInt(R.deep.slice(1),16),E)},uCobalt:{value:new M().setHex(parseInt(R.cobalt.slice(1),16),E)},uSilver:{value:new M().setHex(parseInt(R.silver.slice(1),16),E)},uWeave:{value:o.weave}},G=new me({uniforms:r,vertexShader:ge,fragmentShader:ye,side:pe}),s=new he(B,G);s.rotation.set(o.rotation.x,o.rotation.y,o.rotation.z),s.position.set(o.offset.x,o.offset.y,0),z.add(s);const X=new we,O=new N,g=new te,Y=new te,_=new xe,y=new N(10,10),p=new N;let h=0,b=!1,T=0,v=0,P=!0,n=0,V=performance.now(),q=o.restTime,D=0,H=0;const $=()=>{const e=d.getBoundingClientRect();D=Math.max(1,Math.round(e.width)),H=Math.max(1,Math.round(e.height)),l.setPixelRatio(Math.min(window.devicePixelRatio||1,x?1.5:1.75)),l.setSize(D,H,!1),a.aspect=D/H;const t=Math.max(1,1.45/a.aspect);a.position.set(0,0,o.camera.z*(.9+.1*t)*(x?1.12:1)),a.updateProjectionMatrix()},S=()=>{v+=(T-v)*.08,s.rotation.set(o.rotation.x+v*.16,o.rotation.y+v*-.22,o.rotation.z+v*.05),a.position.y=v*-.18,a.lookAt(0,0,0),l.render(z,a)};let J=0;const se=e=>{if(n=0,r.uPStrength.value<.02&&h===0&&e-J<30){F();return}J=e;const t=Math.min(.05,(e-V)/1e3);V=e,q+=t,r.uTime.value=q;const A=28,ee=7.5;p.x+=((y.x-r.uPointer.value.x)*A-p.x*ee)*t,p.y+=((y.y-r.uPointer.value.y)*A-p.y*ee)*t,r.uPointer.value.x>9?r.uPointer.value.copy(y):r.uPointer.value.addScaledVector(p,t),r.uPStrength.value+=(h-r.uPStrength.value)*Math.min(1,t*3.2),S(),F()},K=()=>P&&c.current.pageVisible&&!c.current.reduced;function F(){n||!K()||(n=requestAnimationFrame(se))}const ie=()=>{r.uTime.value=o.restTime,r.uPStrength.value=0,S()};u.current=()=>{c.current.reduced?(n&&cancelAnimationFrame(n),n=0,ie()):K()?(n||(V=performance.now()),F()):n&&(cancelAnimationFrame(n),n=0)};const k=()=>{if(!P&&v===T)return;const e=d.getBoundingClientRect();T=Math.min(1,Math.max(0,-e.top/Math.max(1,e.height)))},Q=e=>{if(c.current.reduced||e.pointerType==="touch"||!P||!c.current.pageVisible)return;const t=d.getBoundingClientRect();if(!(e.clientX>=t.left&&e.clientX<=t.right&&e.clientY>=t.top&&e.clientY<=t.bottom)){b=!1,h=0;return}O.set((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height*2-1)),s.updateMatrixWorld(),a.updateMatrixWorld(),X.setFromCamera(O,a),Y.set(0,0,1).transformDirection(s.matrixWorld),_.setFromNormalAndCoplanarPoint(Y,s.position),X.ray.intersectPlane(_,g)&&(s.worldToLocal(g),y.set(g.x,g.y),b=!0,h=1)},U=()=>{b&&(h=0),b=!1},f="IntersectionObserver"in window?new IntersectionObserver(([e])=>{P=e.isIntersecting,u.current()},{threshold:0}):null;f==null||f.observe(d);const m="ResizeObserver"in window?new ResizeObserver(()=>{$(),u.current(),n||S()}):null;m==null||m.observe(d),$(),k(),window.addEventListener("scroll",k,{passive:!0}),window.addEventListener("pointermove",Q,{passive:!0}),document.documentElement.addEventListener("pointerleave",U);const Z=e=>{e.preventDefault(),W()};return i.addEventListener("webglcontextlost",Z),S(),ne(),u.current(),()=>{n&&cancelAnimationFrame(n),u.current=()=>{},f==null||f.disconnect(),m==null||m.disconnect(),window.removeEventListener("scroll",k),window.removeEventListener("pointermove",Q),document.documentElement.removeEventListener("pointerleave",U),i.removeEventListener("webglcontextlost",Z),z.remove(s),B.dispose(),G.dispose(),l.dispose(),l.forceContextLoss(),i.remove()}},[]),w.useEffect(()=>{u.current()},[C,L]),ce.jsx("div",{ref:I,"aria-hidden":"true",className:"absolute inset-0 pointer-events-none"})}export{Se as default};
