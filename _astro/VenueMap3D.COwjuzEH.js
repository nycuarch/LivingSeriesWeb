import{r as e,t}from"./react.OrosJ8bI.js";import{$ as n,A as r,Ct as i,L as a,M as o,O as s,Tt as c,V as l,_ as u,ct as d,et as f,ft as p,h as m,ht as ee,j as h,lt as g,mt as te,n as ne,ot as re,p as ie,pt as ae,u as _,ut as v,wt as oe,z as y}from"./three.module.DilPerTl.js";import{n as se,r as ce,t as le}from"./GLTFLoader.CG8OOdZM.js";import{i as b,n as x,t as ue}from"./theme.RGSgwRq7.js";import{t as S}from"./jsx-runtime.D7zcSYNz.js";var C=e(t(),1),de=`/LivingSeriesWeb/_astro/venue.BxxtzPSo.glb`,fe=`/LivingSeriesWeb/_astro/bake-building.C9A_je_h.webp`,pe=`/LivingSeriesWeb/_astro/bake-building-glow.Cz4tU26B.webp`,me=`/LivingSeriesWeb/_astro/bake-ground.DVUdpOQc.webp`,w=`/LivingSeriesWeb/_astro/bake-objects.BaQcIidg.webp`,T=`/LivingSeriesWeb/_astro/bake-objects-glow.BMOrhYZB.webp`,E=`/LivingSeriesWeb/_astro/prints.DCcmu9eV.webp`,D={key:1.6,glow:3},O={floor:{shade:`floorShade`,light:`floor`,kind:`WOOD`,gloss:.5},wall:{shade:`shade`,light:`paper`,kind:`PLASTER`},shell:{shade:`shade`,light:`paper`,kind:`PLASTER`},cone:{shade:`shade`,light:`concrete`,kind:`CONCRETE`},yard:{shade:`shade`,light:`concrete`,kind:`PAVING`},door:{shade:`shade`,light:`concrete`,kind:`PLAIN`,gloss:.3},metal:{shade:`deep`,light:`steel`,kind:`METAL`,gloss:.8},trim:{shade:`deep`,light:`steel`,kind:`METAL`,gloss:.5},rack:{shade:`shade`,light:`paper`,kind:`METAL`,gloss:.6},display:{shade:`shade`,light:`paper`,kind:`PLAIN`,gloss:.25},kv:{shade:`shade`,light:`paper`,kind:`PLAIN`,gloss:.25},kv_gray:{shade:`deep`,light:`concrete`,kind:`CLOTH`},kv_black:{shade:`deep`,light:`steel`,kind:`CLOTH`},kv_orange:{shade:`accentDeep`,light:`accent`,kind:`CLOTH`},coat:{shade:`deep`,light:`steel`,kind:`CLOTH`},figure:{shade:`shade`,light:`paper`,kind:`PLAIN`,gloss:.5},letter:{shade:`accentDeep`,light:`accent`,kind:`PLAIN`,gloss:.4},sign:{shade:`accentDeep`,light:`accent`,kind:`CLOTH`},print:{shade:`shade`,light:`paper`,kind:`PRINT`},sheet:{shade:`shade`,light:`paper`,kind:`PRINT`},glass:{shade:`glow`,light:`glow`,kind:`GLOW`},screen:{shade:`glow`,light:`glow`,kind:`GLOW`},mirror:{shade:`shade`,light:`glow`,kind:`MIRROR`},cut:{shade:`cut`,light:`cut`,kind:`FLAT`},front:{shade:`cut`,light:`cut`,kind:`FLAT`}},k={building:new Set([`floor`,`wall`,`cone`,`shell`,`yard`]),objects:new Set([`display`,`kv`])},he=`
  varying vec2 vUv;
  varying vec3 vPos;

  #ifdef KIND_PRINT
    attribute vec2 uv1;
    varying vec2 vPrint;
  #endif

  void main() {
    vUv = uv;

    #ifdef KIND_PRINT
      vPrint = uv1;
    #endif

    vec4 world = modelMatrix * vec4(position, 1.0);
    vPos = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`,A=`
  uniform vec3 uShadow;
  uniform vec3 uLight;
  uniform vec3 uGlint;
  uniform vec2 uLamps;
  uniform float uGloss;
  uniform float uTop;
  uniform float uBottom;
  uniform sampler2D uNoise;

  #ifdef ATLAS
    uniform sampler2D uKey;
    uniform sampler2D uGlow;
  #endif

  #ifdef KIND_PRINT
    uniform sampler2D uPrint;
    varying vec2 vPrint;
  #endif

  varying vec2 vUv;
  varying vec3 vPos;

  /* 烘焙時太陽的方向 */
  const vec3 SUN = vec3(-0.085, 0.804, 0.588);

  float random(float n) {
    return fract(sin(n * 91.345) * 4373.13);
  }

  /* 接縫：每隔一格一條細線，width 是線寬（格的比例）。太遠畫不清楚就淡掉 */
  float seam(float at, float width) {
    float blur = fwidth(at);
    float edge = abs(fract(at - 0.5) - 0.5);

    return (1.0 - smoothstep(width, width + blur * 1.2, edge)) * (1.0 - smoothstep(0.2, 0.7, blur));
  }

  void main() {
    if (vPos.y > uTop || vPos.y < uBottom) discard;

    #ifdef KIND_FLAT
      gl_FragColor = vec4(uLight, 1.0);
    #else

    vec3 view = normalize(cameraPosition - vPos);
    vec3 normal = normalize(cross(dFdx(vPos), dFdy(vPos)));
    normal *= dot(normal, view) < 0.0 ? -1.0 : 1.0;

    /* 光影：日光與燈各一份 */
    #ifdef ATLAS
      vec2 baked = vec2(texture2D(uKey, vUv).r, texture2D(uGlow, vUv).r);
    #else
      vec2 baked = vUv;
    #endif

    float lum = 1.0 - exp(-dot(baked * baked * vec2(${D.key.toFixed(1)}, ${D.glow.toFixed(1)}), uLamps));

    bool level = abs(normal.y) > 0.6;

    /* 在表面上的位置（公尺） */
    vec2 at = level ? vPos.xz : vec2(vPos.x + vPos.z, vPos.y);

    /* 質感：比原本亮或暗多少 */
    float tone = 0.0;

    #ifdef KIND_WOOD
      if (level) {
        float row = vPos.x / 0.2;
        float shift = random(floor(row)) * 2.4;
        float board = (vPos.z + shift) / 2.4;
        float id = random(floor(row) * 7.3 + floor(board) * 3.1);
        float near = 1.0 - smoothstep(0.35, 1.2, fwidth(row));

        tone += (id - 0.5) * 0.15 * near;
        tone += (texture2D(uNoise, vec2(vPos.x * 1.1, vPos.z * 0.07) + id).r - 0.5) * 0.2;
        tone -= max(seam(row, 0.035), seam(board, 0.004)) * 0.2;
      }
    #endif

    #ifdef KIND_PLASTER
      tone += (texture2D(uNoise, at * 0.11).b - 0.5) * 0.1;
      tone += (texture2D(uNoise, at * 0.9).r - 0.5) * 0.12;
    #endif

    #ifdef KIND_CONCRETE
      /* 圓筒：沿著圓周的直紋，每 1.2 公尺一道模板的水平縫 */
      float rib = atan(vPos.z + 0.13, vPos.x - 12.86) * 15.0;
      float ribs = 1.0 - smoothstep(0.3, 0.9, fwidth(rib));
      tone += level ? 0.0 : (abs(fract(rib) - 0.5) - 0.25) * 0.42 * ribs;
      tone -= level ? 0.0 : seam(vPos.y / 1.2, 0.012) * 0.22;
      tone += (texture2D(uNoise, at * 0.16).b - 0.5) * 0.26;
    #endif

    #ifdef KIND_PAVING
      if (level) {
        vec2 slab = vec2(vPos.x + vPos.z, vPos.x - vPos.z) / 1.7;
        tone += (random(floor(slab.x) * 5.1 + floor(slab.y) * 11.7) - 0.5) * 0.14;
        tone -= max(seam(slab.x, 0.01), seam(slab.y, 0.01)) * 0.3;
      }
      tone += (texture2D(uNoise, at * 0.7).r - 0.5) * 0.16;
    #endif

    #ifdef KIND_CLOTH
      vec2 thread = at * 90.0;
      float woven = 1.0 - smoothstep(0.12, 0.4, max(fwidth(thread.x), fwidth(thread.y)));
      tone += (abs(fract(thread.x) - 0.5) + abs(fract(thread.y) - 0.5) - 0.5) * 0.3 * woven;
      tone += (texture2D(uNoise, vec2(at.x * 1.3, at.y * 0.12)).b - 0.5) * 0.3;
    #endif

    float amount = clamp(lum * (1.0 + tone) + tone * 0.12, 0.0, 1.0);

    vec3 color = mix(uShadow, uLight, amount);

    #ifdef KIND_WOOD
      /* 樓板的底面：站在 1F 抬頭看到的天花板，不是木頭 */
      if (normal.y < -0.6) {
        gl_FragColor = vec4(uLight * (0.5 + 0.5 * lum), 1.0);
        return;
      }
    #endif

    #ifdef KIND_PRINT
      color = texture2D(uPrint, vPrint).rgb * mix(uShadow, vec3(1.0), clamp(lum * 1.08, 0.0, 1.0));
    #endif

    #ifdef KIND_GLOW
      /* 自己會發光：玻璃後面的燈有一點點不均勻 */
      color = uLight * (0.93 + 0.07 * texture2D(uNoise, at * 0.12).b * 1.6);
    #endif

    #ifdef KIND_MIRROR
      vec3 away = reflect(-view, normal);
      color = mix(uShadow, uLight, smoothstep(-0.9, 0.7, away.y + 0.25 * sin(away.x * 5.0 + away.z * 3.0)));
    #endif

    /* 光澤：轉動模型時會跟著移動的反光 */
    #if !defined(KIND_GLOW) && !defined(KIND_MIRROR) && !defined(KIND_PRINT)
      if (uGloss > 0.0) {
        float facing = max(dot(normal, view), 0.0);
        float glint = pow(max(dot(normal, normalize(view + SUN)), 0.0), 26.0);

        #ifdef KIND_METAL
          glint += 0.5 * pow(1.0 - abs(dot(normal, normalize(view + vec3(0.6, 0.3, -0.7)))), 6.0);
        #endif

        color = mix(color, uGlint, clamp((glint * 0.55 + pow(1.0 - facing, 4.0) * 0.4) * uGloss * lum * (1.0 + tone * 2.0), 0.0, 1.0));
      }
    #endif

    gl_FragColor = vec4(color, 1.0);

    #endif
  }
`,j=`
  uniform sampler2D uKey;
  uniform vec3 uShadow;
  uniform vec2 uOnly;
  varying vec2 vUv;
  varying vec3 vPos;

  void main() {
    vec4 baked = texture2D(uKey, vUv);
    /* 減掉一點點：空曠處的壓縮雜訊才不會變成淡淡的髒點 */
    float shade = 0.97 - mix(mix(baked.r, baked.g, uOnly.x), baked.b, uOnly.y);
    float fade = 1.0 - smoothstep(22.0, 48.0, distance(vPos.xz, vec2(7.0, 2.0)));
    gl_FragColor = vec4(uShadow, clamp(shade * fade * 0.8, 0.0, 1.0));
  }
`,M=`
  uniform vec3 uShadow;
  uniform vec3 uLight;
  varying vec3 vPos;

  void main() {
    float lum = mix(0.82, 0.42, smoothstep(1.0, 24.0, distance(vPos.xz, cameraPosition.xz)));
    gl_FragColor = vec4(mix(uShadow, uLight, lum), 1.0);
  }
`;function N(e=256){let t=20270225,n=()=>(t=t*1664525+1013904223>>>0,t/4294967296),[r,i,a,s]=[4,11,43,128].map(t=>{let r=Float32Array.from({length:t*t},n),i=e=>e*e*(3-2*e);return(n,a)=>{let o=n/e*t,s=a/e*t,[c,l]=[Math.floor(o),Math.floor(s)],[u,d]=[i(o-c),i(s-l)],f=(e,n)=>r[(l+n)%t*t+(c+e)%t];return(f(0,0)*(1-u)+f(1,0)*u)*(1-d)+(f(0,1)*(1-u)+f(1,1)*u)*d}}),c=new Uint8Array(e*e*4);for(let t=0;t<e;t+=1)for(let n=0;n<e;n+=1){let o=(t*e+n)*4;c[o]=255*(a(n,t)*.45+s(n,t)*.55),c[o+2]=255*(r(n,t)*.6+i(n,t)*.4),c[o+3]=255}let l=new ie(c,e,e);return l.wrapS=v,l.wrapT=v,l.magFilter=h,l.minFilter=o,l.generateMipmaps=!0,l.anisotropy=4,l.needsUpdate=!0,l}var P=e=>new _(e).convertLinearToSRGB();function ge({textures:e,clip:t,own:n}){let r=n(N()),i={value:[1,0]},a=[],o=(e,t)=>{let r=n(new ae({vertexShader:he,...t}));return r.uniforms.uShadow={value:new _},r.uniforms.uLight={value:new _},r.uniforms.uGlint={value:new _},a.push({uniforms:r.uniforms,names:e}),r};return{surface(n,a){let{shade:s,light:c,kind:l,gloss:u=0}=O[n]??O.wall,d=Object.keys(k).find(e=>k[e].has(n));return o([s,c],{fragmentShader:A,side:2,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1,defines:{[`KIND_${l}`]:1,...d?{ATLAS:1}:{}},uniforms:{uTop:a===`0`||a===`2`?t.top:{value:99},uBottom:a===`0`||a===`1`?t.bottom:{value:-99},uLamps:i,uGloss:{value:u},uNoise:{value:r},uPrint:{value:e.prints},uKey:{value:e[d]},uGlow:{value:e[`${d}Glow`]}}})},ground(){return o([`ground`,`ground`],{fragmentShader:j,transparent:!0,depthWrite:!1,uniforms:{uKey:{value:e.ground},uOnly:t.only}})},ceiling(){return o([`shade`,`ceiling`],{fragmentShader:M,uniforms:{}})},paint(e){a.forEach(({uniforms:t,names:[n,r]})=>{t.uShadow.value.copy(P(e[n])),t.uLight.value.copy(P(e[r])),t.uGlint.value.copy(P(e.glow))}),i.value=e.lamps}}}var F=1.6,_e=2.6,ve=.45,I=.32,L=1,R=new c(0,1,0);function ye(e){let t=new Map,n=(e,t)=>`${e},${t}`;e.forEach(({mesh:e,floor:r})=>{let{index:i,attributes:a}=e.geometry,o=t=>new c().fromBufferAttribute(a.position,i.getX(t)).applyMatrix4(e.matrixWorld);for(let e=0;e<i.count;e+=3){let i={a:o(e),b:o(e+1),c:o(e+2),floor:r},a=e=>[Math.min,Math.max].map(t=>Math.floor(t(i.a[e],i.b[e],i.c[e])/L)),[s,c]=a(`x`),[l,u]=a(`z`);for(let e=s;e<=c;e+=1)for(let r=l;r<=u;r+=1){let a=n(e,r);t.has(a)||t.set(a,[]),t.get(a).push(i)}}});let r=new d,i=new c;return function(e,a,o,s=()=>!0){r.set(e,a);let c=1/0,l=new Set,u=Math.hypot(a.x,a.z)*o,d=Math.ceil(u/(L/4));for(let u=0;u<=d;u+=1){let f=d?u/d*o:0,p=n(Math.floor((e.x+a.x*f)/L),Math.floor((e.z+a.z*f)/L));l.has(p)||(l.add(p),(t.get(p)??[]).forEach(t=>{if(s(t)&&r.intersectTriangle(t.a,t.b,t.c,!1,i)){let t=i.distanceTo(e);t<=o&&t<c&&(c=t)}}))}return c}}function be(e){let t=ye(e),n=({floor:e})=>e,r=new c,i=new c,a={feet:new c,eyeY:F,yaw:0,pitch:0},o=null,s=null,l=(e,a,o)=>{let s=t(r.set(e,o+1,a),i.set(0,-1,0),2.6,n);return Number.isFinite(s)?o+1-s:null},u=(e,n,o)=>(i.set(e,0,n).normalize(),[.6,1.3].some(e=>(r.set(a.feet.x,a.feet.y+e,a.feet.z),t(r,i,o+I)<1/0))),d=(e,t)=>{let n=Math.hypot(e,t);if(n<1e-5||u(e,t,n))return!1;let r=a.feet.x+e,i=a.feet.z+t,o=l(r,i,a.feet.y);return o===null||Math.abs(o-a.feet.y)>ve?!1:(a.feet.set(r,o,i),!0)},f=(e,t)=>d(e,t)||d(e,0)||d(0,t),p=e=>[-Math.sin(a.yaw)*e,-Math.cos(a.yaw)*e],m=(e,t,n,r,i,c)=>{a.feet.set(e,t,n),a.eyeY=t+F,a.yaw=Math.atan2(e-r,n-c),a.pitch=y.clamp(Math.atan2(i-a.eyeY,Math.hypot(r-e,c-n)),-.3,.3),o=null,s=null};return{state:a,start({x:e,z:t,y:n,lookX:r,lookZ:i}){let a=l(e,t,n)??n;m(e,a,t,r,a+F,i)},startNear(e){let n=null,a=l(e.x,e.z,e.y+.2)??e.y;return[3.2,2.6,2,4].forEach(o=>{for(let s=0;s<16;s+=1){let c=s/16*Math.PI*2,u=Math.sin(c),d=Math.cos(c),f=e.x+u*o,p=e.z+d*o,m=l(f,p,a);if(m===null||Math.abs(m-a)>.7)continue;let ee=t(r.set(f,m+2,p),i.set(0,-1,0),3);if(Math.abs(ee-2)>.1)continue;let h=t(r.set(e.x,a+1.7,e.z),i.set(u,0,d),o+1.5);if(h<o+.3)continue;let g=Math.min(h-o,1.5)+o*.3;(!n||g>n.room)&&(n={room:g,x:f,z:p,ground:m})}}),n&&m(n.x,n.ground,n.z,e.x,a+1,e.z),!!n},look(e,t){s=null,a.yaw+=e,a.pitch=y.clamp(a.pitch+t,-.9,.9)},turnBy(e){s=(s??a.yaw)+e},walkBy(e){let[t,n]=p(e);o={x:a.feet.x+t,z:a.feet.z+n}},walkToward(e,n){let r=t(e,n,30);if(!Number.isFinite(r))return;let i=e.x+n.x*r-a.feet.x,s=e.z+n.z*r-a.feet.z;o={x:a.feet.x+i,z:a.feet.z+s}},canSee(e){r.set(a.feet.x,a.eyeY,a.feet.z),i.copy(e).sub(r);let n=i.length();return n<18&&t(r,i.normalize(),n-.6)===1/0},update(e,t,n){let r=!1;if(t.turn&&(s=null,a.yaw-=t.turn*1.6*e,r=!0),s!==null){let t=s-a.yaw;a.yaw+=n?t:t*Math.min(1,e*8),Math.abs(s-a.yaw)<.002&&(a.yaw=s,s=null),r=!0}if(t.forward)o=null,f(...p(t.forward*_e*e)),r=!0;else if(o){for(let t=0;o&&t<(n?400:1);t+=1){let t=o.x-a.feet.x,r=o.z-a.feet.z,i=Math.hypot(t,r),s=Math.min(i,n?.12:_e*e);(i<.03||!d(t/i*s,r/i*s))&&(o=null)}r=!0}let i=a.feet.y+F-a.eyeY;return a.eyeY+=n?i:i*Math.min(1,e*9),r||Math.abs(i)>.004},pose(e){e.position.set(a.feet.x,a.eyeY,a.feet.z),e.up.copy(R),e.rotation.set(a.pitch,a.yaw,0,`YXZ`)}}}var xe=new Set([`floor`,`yard`]),Se=new Set([`floor`,`wall`,`cone`,`shell`,`yard`,`display`]),z=6.5,B=-1.05,Ce=-1,we=2.34,Te={all:{top:z,bottom:B},"1F":{top:B,bottom:B},"2F":{top:z,bottom:z}},Ee=(e,t,n)=>y.clamp((e-t)/(n-t),0,1);function De(e){let[,t,n]=/^(.*?)(?:_([012]))?$/.exec(e);return{group:t,level:n}}var Oe=new Set([...xe,`wall`,`cone`,`shell`,`display`,`kv`]),ke=62,Ae=3.65,je=6.01,Me=[[-.3,-18.72],[15.42,-18.72],[15.42,-4.08],[18.88,-4.08],[18.86,-.37],[13.44,5.05],[2.35,16.15],[.87,14.31],[-.44,12.34],[-1.62,10.21],[-2.62,7.99],[-3.44,5.69],[-4.07,3.32],[-4.41,1.5],[-4.64,-.29],[-4.77,-2.71],[-4.71,-4.92],[-4.48,-7.27],[-4.06,-9.53],[-3.48,-11.76],[-2.72,-13.93],[-1.79,-16.06],[-.68,-18.11]],V=[...Me.slice(6),...Me.slice(0,2)],Ne=26,Pe=7.2,Fe=1.1,Ie=.6,Le=e=>1-(1-e)**4;function Re(e,t){let n=1/0;for(let r=1;r<V.length;r+=1){let[i,a]=V[r-1],[o,s]=[V[r][0]-i,V[r][1]-a],c=y.clamp(((e-i)*o+(t-a)*s)/(o*o+s*s),0,1);n=Math.min(n,Math.hypot(e-i-o*c,t-a-s*c))}return n}function ze(e,t){let n=new m(e.geometry,24);if(t!==`wall`&&t!==`floor`)return n;let{position:r}=n.attributes,[i,a]=[new c,new c],o=[];for(let t=0;t<r.count;t+=2){i.fromBufferAttribute(r,t),a.fromBufferAttribute(r,t+1);let n=[...i.toArray(),...a.toArray()];i.applyMatrix4(e.matrixWorld),a.applyMatrix4(e.matrixWorld),Math.max(Re(i.x,-i.z),Re(a.x,-a.z))>.14&&o.push(...n)}return n.setAttribute(`position`,new u(o,3))}function Be(e,t){let{src:o,maps:u,points:d,starts:m={},getColors:h,onFrame:ie=()=>{},onStatus:ae=()=>{},onProgress:_=()=>{}}=t,v;try{v=new ne({antialias:!0,alpha:!0})}catch{return ae(`unsupported`),null}let b=window.matchMedia(`(prefers-reduced-motion: reduce)`);v.setPixelRatio(Math.min(window.devicePixelRatio||1,2));let x=v.domElement;e.appendChild(x);let ue=new p,S=new n(Ne,1,2,400);v.localClippingEnabled=!0;let C=!1,de=e=>{!C&&!e.ctrlKey&&!e.metaKey&&e.stopImmediatePropagation()},fe=()=>{C=!0},pe=()=>{C=!1},me=e.parentElement;x.addEventListener(`wheel`,de),x.addEventListener(`pointerdown`,fe),me.addEventListener(`pointerleave`,pe);let w=new ce(S,x);w.enableDamping=!0,w.dampingFactor=.1,w.screenSpacePanning=!1,w.mouseButtons={LEFT:a.ROTATE,MIDDLE:a.DOLLY,RIGHT:a.PAN},w.zoomSpeed=1.4,w.rotateSpeed=.7,w.minPolarAngle=.02,w.maxPolarAngle=1.25,w.minDistance=18,w.maxDistance=190,x.style.touchAction=`pan-y`;let T=0,E=0,D=!1,O=!1,k=!1,he=!1,A=null,j=!0,M=!1,N=[],P={value:z},F={value:B},_e=new f(new c(0,-1,0),z),ve=new f(new c(0,1,0),1.05),I=null,L={value:new oe(0,0)},R={0:[],1:[],2:[]},ye=[],V=[],Re=null,Be=null,H=e=>{P.value=e.top,F.value=e.bottom,_e.constant=e.top,ve.constant=-e.bottom,L.value.set(1-Ee(e.top,B,z),Ee(e.bottom,B,z));let t=(e,t)=>e.forEach(e=>{e.visible=t}),n=e.bottom<6.49;t(R[2],e.top>2.3099999999999996),t(R[1],n),t(R[0],n&&e.top>-1.04),t(ye,n&&e.top<z),t(V,e.bottom>B&&e.top>2.3099999999999996),Re&&(Re.position.y=y.lerp(Ce,we,L.value.y))},Ve=(e,t=Fe)=>{let n=Te[e]??Te.all;I=null,b.matches?H(n):(P.value!==n.top||F.value!==n.bottom)&&(I={from:{top:P.value,bottom:F.value},to:n,seconds:t}),U()},He=()=>{!T&&!O&&k&&(T=requestAnimationFrame(st))},U=(e=2)=>{T||(We=0),E=Math.max(E,e),he||He()},W=new c;function G({azimuth:e,polar:t,distance:n}){W.setFromSphericalCoords(n,t,e),S.position.copy(w.target).add(W),S.lookAt(w.target)}let K=new c,Ue=t=>(K.copy(t).project(S),[(K.x*.5+.5)*e.clientWidth,(-K.y*.5+.5)*e.clientHeight]),q=null,J=!1,Y=null,We=0,Ge=0,X={forward:0,turn:0},Ke=()=>({position:S.position.clone(),quaternion:S.quaternion.clone(),fov:S.fov}),qe=e=>{S.fov=e,S.near=J||Y?.06:2,S.updateProjectionMatrix()},Je=({position:e,quaternion:t,fov:n})=>{S.position.copy(e),S.quaternion.copy(t),qe(n)},Ye=new re;function Xe(e){Y.start??=e;let t=Math.min(1,Math.max(0,e-Y.start)/(Y.seconds*1e3)),n=Le(t),{from:r,to:i}=Y;if(Je({position:W.lerpVectors(r.position,i.position,n),quaternion:Ye.slerpQuaternions(r.quaternion,i.quaternion,n),fov:y.lerp(r.fov,i.fov,n)}),t>=1){let{done:e}=Y;Y=null,qe(i.fov),e?.(),U(4)}}let Ze=(e,t,n,r)=>{let i=Ke();e();let a={...Ke(),fov:t};if(A=null,b.matches){Y=null,Je(a),r?.(),U(4);return}Y={from:i,to:a,seconds:n,done:r},Je(i),U()};function Qe(e){if(e-Ge<120&&Ge){E=Math.max(E,2);return}Ge=e,N.forEach(e=>{e.seen=q.canSee(e.near)})}let $e={ArrowUp:[`forward`,1],KeyW:[`forward`,1],ArrowDown:[`forward`,-1],KeyS:[`forward`,-1],ArrowLeft:[`turn`,-1],KeyA:[`turn`,-1],ArrowRight:[`turn`,1],KeyD:[`turn`,1]},et=e=>{let[t,n]=$e[e.code]??[];!J||!t||e.ctrlKey||e.metaKey||e.altKey||(e.preventDefault(),e.type===`keydown`?X[t]=n:X[t]===n&&(X[t]=0),U(4))},tt=()=>{X.forward=0,X.turn=0},Z=null,nt=e=>{J&&e.isPrimary&&(Z={x:e.clientX,y:e.clientY,moved:0},x.setPointerCapture(e.pointerId))},rt=e=>{if(!Z||!e.isPrimary||Y)return;let t=e.clientX-Z.x,n=e.clientY-Z.y;Z={x:e.clientX,y:e.clientY,moved:Z.moved+Math.hypot(t,n)},Z.moved>6&&(q.look(t*.005,n*.004),U(4))},it=e=>{if(Z&&e.isPrimary){if(e.type===`pointerup`&&Z.moved<=6&&!Y){let t=x.getBoundingClientRect();K.set((e.clientX-t.left)/t.width*2-1,1-(e.clientY-t.top)/t.height*2,.5).unproject(S).sub(S.position).normalize(),q.walkToward(S.position,K),U(4)}Z=null}};x.addEventListener(`pointerdown`,nt),x.addEventListener(`pointermove`,rt),x.addEventListener(`pointerup`,it),x.addEventListener(`pointercancel`,it),x.addEventListener(`keydown`,et),x.addEventListener(`keyup`,et),x.addEventListener(`blur`,tt);let at=(e,t)=>{q??=be([...R[0],...R[1],...R[2]].filter(e=>Oe.has(De(e.name).group)).map(e=>({mesh:e,floor:xe.has(De(e.name).group)})));let n=N.find(t=>t.id===e);if(!n||!q.startNear(n.base)){let e=m[t]??m[`1F`];q.start({x:e.x,z:-e.y,y:t===`2F`?Ae:.4,lookX:e.lookX,lookZ:-e.lookY})}let r=J;j=!1,J=!0,Ge=0,w.enabled=!1,x.tabIndex=0,x.focus({preventScroll:!0}),Ve(`all`),Ze(()=>q.pose(S),ke,r?Ie:Fe)},ot=e=>{J=!1,Z=null,tt(),x.removeAttribute(`tabindex`),Ze(()=>{w.target.copy(e.target),G(e)},Ne,Fe,()=>{w.enabled=!0,qe(Ne)})};function st(e){if(T=0,O)return;he=!0;let t=Math.min(.05,(e-(We||e))/1e3);if(We=e,I){I.start??=e;let t=Math.min(1,Math.max(0,e-I.start)/(I.seconds*1e3)),n=Le(t),{from:r,to:i}=I;H({top:y.lerp(r.top,i.top,n),bottom:y.lerp(r.bottom,i.bottom,n)}),t>=1&&(I=null)}if(Y)Xe(e);else if(J)q.update(t,X,b.matches)&&(E=Math.max(E,4)),q.pose(S);else{if(A&&D){let{from:t,to:n,seconds:r}=A;A.start??=e;let i=Math.min(1,Math.max(0,e-A.start)/(r*1e3)),a=Le(i),o=(e,t)=>e+(t-e)*a;w.target.lerpVectors(t.target,n.target,a),G({azimuth:o(t.azimuth,n.azimuth),polar:o(t.polar,n.polar),distance:o(t.distance,n.distance)}),i>=1&&(A=null)}w.update();let{target:t}=w;W.set(y.clamp(t.x,-5,19)-t.x,y.clamp(t.y,-1,6)-t.y,y.clamp(t.z,-16,19)-t.z),t.add(W),S.position.add(W)}he=!1,Be.visible=J||!!Y,v.render(ue,S),S.updateMatrixWorld(),J&&Qe(e),ie(N.map(e=>{let{id:t,base:n}=e,[r,i]=Ue(n),a=K.z>1,[o,s]=Ue(J?e.near:e.top);return{id:t,x:o,y:s,baseX:a?o:r,baseY:a?s:i,hidden:J&&(!!Y||!e.seen||K.z>1)}})),E=Math.max(0,E-1),D&&!document.hidden&&(A||I||Y||E>0)&&He()}w.addEventListener(`change`,()=>U(20)),w.addEventListener(`start`,()=>{A=null,M=!0,j=!1,U(20)});let Q={all:{target:new c(6.2,1.5,4.4),width:36,height:38,azimuth:.62,polar:.78},"1F":{target:new c(7.4,1,-3.4),width:28,height:31,azimuth:.35,polar:.62},"2F":{target:new c(7,3.8,9.6),width:31,height:26,azimuth:.4,polar:.66},top:{target:new c(7.2,1.5,1.6),width:29,height:40,azimuth:0,polar:.02}},$=`all`,ct=({width:e,height:t})=>{let n=Math.tan(Ne*Math.PI/360);return Math.max(t/(2*n),e/(2*n*S.aspect))},lt=e=>({target:e.target.clone(),azimuth:e.azimuth,polar:e.polar,distance:ct(e)}),ut=()=>({target:w.target.clone(),azimuth:w.getAzimuthalAngle(),polar:w.getPolarAngle(),distance:w.getDistance()}),dt=e=>{w.target.copy(e.target),G(e),w.update(),U()},ft=(e,{from:t=ut(),seconds:n=Fe}={})=>{if(b.matches){A=null,dt(e);return}let r=Math.PI*2;t.azimuth+=Math.round((e.azimuth-t.azimuth)/r)*r,A={from:t,to:e,seconds:n},U()},pt=e=>{if(!k||Y)return;let t=A?A.to:ut();j=!1,M=!0,ft({...t,target:t.target.clone(),...e(t)})},mt=()=>{let t=e.clientWidth||1,n=e.clientHeight||1;v.setSize(t,n,!1),S.aspect=t/n,S.updateProjectionMatrix(),!M&&!A&&!J&&!Y&&dt(lt(Q[$])),U()},ht=new ResizeObserver(mt);ht.observe(e);let gt=()=>{j&&D&&k&&(j=!1,b.matches||ft(lt(Q.all),{from:lt(Q.top)}))},_t=new IntersectionObserver(([e])=>{D=e.isIntersecting,D&&(gt(),U())},{threshold:.1});_t.observe(e);let vt=()=>{document.hidden||U()};document.addEventListener(`visibilitychange`,vt);let yt=[],bt=e=>(yt.push(e),e),xt={},St=new i,Ct=async e=>{let t=bt(await St.loadAsync(u[e]));t.flipY=!1,t.anisotropy=4,xt[e]=t},wt=null,Tt=Object.fromEntries(Object.entries({0:[_e,ve],1:[ve],2:[_e]}).map(([e,t])=>[e,bt(new s({transparent:!0,opacity:.26,clippingPlanes:t}))])),Et=()=>{let e=h();wt?.paint(e),Object.values(Tt).forEach(t=>t.color.set(e.line))},Dt=new le;Dt.setMeshoptDecoder(se);let Ot=()=>{let e=bt(new ee(new te(Me.map(([e,t])=>new oe(e,-t)))));e.rotateX(Math.PI/2);let t=new l(e,wt.ceiling());return t.position.y=je,t},kt=e=>{wt=ge({textures:xt,clip:{top:P,bottom:F,only:L},own:bt});let t=[],n=[];e.traverse(e=>{e.isMesh&&n.push(e)}),e.updateMatrixWorld(!0),n.forEach(e=>{bt(e.geometry),e.material.dispose();let{group:n,level:i}=De(e.name);e.material=n===`ground`?wt.ground():wt.surface(n,i),n===`ground`?Re=e:n===`cut`||n===`front`?(i===`2`?V:ye).push(e):i&&R[i].push(e),xe.has(n)&&t.push(e),Se.has(n)&&e.add(new r(bt(ze(e,n)),Tt[i??1]))}),Be=Ot(),ue.add(e,Be),ue.updateMatrixWorld(!0);let i=new g,a=new c(0,-1,0);N=d.map(({id:e,x:n,y:r,floor:o})=>{let s=o===`1F`;i.set(new c(n,s?2.2:4.6,-r),a);let l=i.intersectObjects(t,!1)[0],u=l?l.point.y:s?0:Ae;return{id:e,floor:o,base:new c(n,u,-r),top:new c(n,Pe,-r),near:new c(n,u+2.1,-r),seen:!1}}),Et(),H(Te.all)};return Promise.all([Dt.loadAsync(o,e=>{!O&&e.lengthComputable&&e.total>0&&_(Math.round(e.loaded/e.total*100))}),...Object.keys(u).map(Ct)]).then(([e])=>{if(O){e.scene.traverse(e=>e.geometry?.dispose()),yt.forEach(e=>e.dispose());return}kt(e.scene),k=!0,mt(),ae(`ready`),gt(),U()}).catch(e=>{O||(console.error(`立體地圖載入失敗`,e),ae(`error`))}),{setView(e){Q[e]&&k&&($=e,j=!1,M=!1,J||Y?ot(lt(Q[e])):ft(lt(Q[e])),Ve(e))},focus(e){let t=N.find(t=>t.id===e);if(!t)return $;if(J)return at(e,$),$;$===`top`?$=`all`:$!==`all`&&($=t.floor),j=!1,M=!0;let{azimuth:n}=Q[$],r={target:t.base.clone().setY(t.base.y+1.2),azimuth:n,polar:t.floor===`1F`&&$===`all`?.5:.66,distance:ct({width:13,height:13})};return Ve($,Ie),Y?ot(r):ft(r,{seconds:Ie}),$},walk(e){k&&at(e,$)},step(e){J&&!Y&&(q.walkBy(e),U(4))},zoom(e){pt(t=>({distance:Math.min(w.maxDistance,Math.max(w.minDistance,t.distance*e))}))},rotate(e){if(J){q.turnBy(-e),U(4);return}pt(t=>({azimuth:t.azimuth+e}))},refreshColors(){Et(),U(1)},dispose(){O=!0,cancelAnimationFrame(T),ht.disconnect(),_t.disconnect(),document.removeEventListener(`visibilitychange`,vt),x.removeEventListener(`wheel`,de),x.removeEventListener(`pointerdown`,fe),me.removeEventListener(`pointerleave`,pe),w.dispose(),yt.forEach(e=>e.dispose()),v.dispose(),x.remove()}}}var H=S(),Ve=[[`all`,`ALL`],[`1F`,`1F`],[`2F`,`2F`],[`top`,`俯視`]],He=Math.PI/4,U={building:fe,buildingGlow:pe,objects:w,objectsGlow:T,ground:me,prints:E};function W(){let e=ue()===`dark`,t={...e?{paper:`--kv-gray-light`,ceiling:`--kv-gray`,concrete:`--kv-night-muted`,floor:`--kv-night-muted`,floorShade:`--kv-ink`,steel:`--kv-gray`,shade:`--kv-night`,deep:`--kv-ink`,glow:`--kv-paper-raised`,cut:`--kv-gray`,ground:`--kv-ink`,line:`--kv-ink`}:{paper:`--kv-paper-raised`,ceiling:`--kv-paper-raised`,concrete:`--kv-paper-line`,floor:`--kv-paper-faint`,floorShade:`--kv-ink`,steel:`--kv-gray`,shade:`--kv-gray`,deep:`--kv-ink`,glow:`--kv-paper-raised`,cut:`--kv-gray`,ground:`--kv-gray`,line:`--kv-ink`},accent:`--kv-orange`,accentDeep:`--kv-orange-ink`};return{...Object.fromEntries(Object.entries(t).map(([e,t])=>[e,b(t)])),lamps:e?[.3,1.2]:[1.9,.6]}}function G({label:e,path:t,onClick:n}){return(0,H.jsx)(`button`,{type:`button`,"aria-label":e,title:e,onClick:n,children:(0,H.jsx)(`svg`,{viewBox:`0 0 20 20`,"aria-hidden":`true`,children:(0,H.jsx)(`path`,{d:t})})})}function K({points:e,starts:t,fallback:n}){let r=(0,C.useRef)(null),i=(0,C.useRef)(null),a=(0,C.useRef)(null),o=(0,C.useRef)({}),[s,c]=(0,C.useState)(`loading`),[l,u]=(0,C.useState)(0),[d,f]=(0,C.useState)(`all`),[p,m]=(0,C.useState)(``),[ee,h]=(0,C.useState)(``),[g,te]=(0,C.useState)(!1);(0,C.useEffect)(()=>{if(!i.current)return;let n=Be(i.current,{src:de,maps:U,points:e,starts:t,getColors:W,onStatus:c,onProgress:u,onFrame(e){e.forEach(({id:e,x:t,y:n,baseX:r,baseY:i,hidden:a})=>{let s=o.current[e];if(!s||(s.style.visibility=a?`hidden`:``,a))return;let c=r-t,l=i-n;s.style.transform=`translate3d(${t}px, ${n}px, 0)`,s.style.zIndex=String(Math.max(0,Math.round(n))),s.style.setProperty(`--pin-length`,`${Math.hypot(c,l)}px`),s.style.setProperty(`--pin-angle`,`${Math.atan2(-c,l)}rad`)})}});a.current=n;let r=x(()=>n?.refreshColors());return()=>{r(),n?.dispose(),a.current=null}},[e,t]),(0,C.useEffect)(()=>{let e=document.querySelector(`.venue-page__zones`);if(!e)return;let t=e=>h(e.target.closest(`[data-zone]`)?.dataset.zone??``),n=()=>h(``);return e.addEventListener(`pointerover`,t),e.addEventListener(`pointerleave`,n),e.addEventListener(`focusin`,t),e.addEventListener(`focusout`,n),()=>{e.removeEventListener(`pointerover`,t),e.removeEventListener(`pointerleave`,n),e.removeEventListener(`focusin`,t),e.removeEventListener(`focusout`,n)}},[]);let ne=ee||p;(0,C.useEffect)(()=>{let e=document.querySelector(`.venue-page__zones`),t=ne&&e?.querySelector(`[data-zone="${CSS.escape(ne)}"]`);if(t){if(t.classList.add(`is-lit`),e.scrollHeight>e.clientHeight&&!e.matches(`:hover`)){let n=e.getBoundingClientRect(),r=t.getBoundingClientRect();(r.top<n.top||r.bottom>n.bottom)&&(e.scrollTop+=r.top-n.top-(n.height-r.height)/2)}return()=>t.classList.remove(`is-lit`)}},[ne]),(0,C.useEffect)(()=>{let e=p&&document.querySelector(`.venue-zone[data-zone="${CSS.escape(p)}"]`);if(e)return e.classList.add(`is-here`),e.querySelector(`.venue-zone__go`)?.setAttribute(`aria-current`,`true`),()=>{e.classList.remove(`is-here`),e.querySelector(`.venue-zone__go`)?.removeAttribute(`aria-current`)}},[p]);let re=e=>{te(!1),f(e),m(``),a.current?.setView(e)},ie=()=>{if(g){re(d);return}te(!0),a.current?.walk(p)},ae=e=>{if(!g&&p===e){re(d);return}_(e)},_=e=>{m(e),s===`ready`&&f(a.current.focus(e))};(0,C.useEffect)(()=>{s===`ready`&&p&&_(p)},[s]);let v=e=>{let t=r.current,n=e.target.closest(`a`),i=e.target.closest(`[data-zone]`)?.dataset.zone;if(!i||!t||!a.current||n&&!n.matches(`.venue-zone__go`)||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault(),_(i);let o=t.getBoundingClientRect();if(Math.min(o.bottom,window.innerHeight)-Math.max(o.top,0)<Math.min(o.height,window.innerHeight)*.75){let e=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;t.scrollIntoView({block:`start`,behavior:e?`auto`:`smooth`})}},oe=(0,C.useRef)(v);if((0,C.useEffect)(()=>{oe.current=v}),(0,C.useEffect)(()=>{let e=document.querySelector(`.venue-page__zones`),t=e=>oe.current(e);return e?.addEventListener(`click`,t),()=>e?.removeEventListener(`click`,t)},[]),s===`error`||s===`unsupported`)return(0,H.jsxs)(`div`,{className:`venue-map3d`,children:[(0,H.jsx)(`img`,{src:n,alt:`展場平面圖，標示各 Studio 的分區位置`}),(0,H.jsx)(`p`,{className:`venue-map3d__note`,role:`status`,children:`這個裝置無法顯示立體地圖，改用平面圖。`})]});let y=e.find(e=>e.id===p),se=!g&&(d===`1F`||d===`2F`)?d:``;return(0,H.jsxs)(`div`,{ref:r,className:`venue-map3d`,"data-status":s,"data-walking":g||void 0,children:[(0,H.jsx)(`div`,{className:`venue-map3d__bar`,role:`group`,"aria-label":`地圖視角`,children:Ve.map(([e,t])=>(0,H.jsx)(`button`,{type:`button`,"aria-pressed":!g&&d===e,disabled:s!==`ready`,onClick:()=>re(e),children:t},e))}),(0,H.jsxs)(`div`,{className:`venue-map3d__view`,children:[(0,H.jsx)(`div`,{ref:i,className:`venue-map3d__canvas`,role:`img`,"aria-label":`展場的立體地圖`}),s===`loading`&&(0,H.jsxs)(`p`,{className:`venue-map3d__loading`,role:`status`,children:[`LOADING 3D`,l>0?` ${l}%`:`…`]}),(0,H.jsx)(`div`,{className:`venue-map3d__pins`,children:e.map(e=>{let t=e.id===p||e.id===ee,n=!t&&!g&&(p?!0:!!se&&e.floor!==se),r=[`venue-pin`,e.entrance&&`venue-pin--entrance`,t&&`is-on`,n&&`is-off`,se&&e.floor!==se&&`is-gone`].filter(Boolean).join(` `);return(0,H.jsxs)(`div`,{ref:t=>{o.current[e.id]=t},className:r,children:[(0,H.jsx)(`span`,{className:`venue-pin__line`,"aria-hidden":`true`}),e.entrance?(0,H.jsx)(`span`,{className:`venue-pin__label`,children:e.id}):(0,H.jsxs)(`button`,{type:`button`,className:`venue-pin__label`,"aria-pressed":e.id===p,"aria-label":`${e.id} ${e.label}，${e.floor}`,onClick:()=>ae(e.id),onPointerEnter:t=>t.pointerType===`mouse`&&h(e.id),onPointerLeave:()=>h(``),onFocus:t=>t.target.matches(`:focus-visible`)&&h(e.id),onBlur:()=>h(``),children:[e.id,t&&e.label&&(0,H.jsx)(`span`,{className:`venue-pin__name`,children:e.label})]})]},e.id)})}),(0,H.jsxs)(`div`,{className:`venue-map3d__tools`,role:`group`,"aria-label":g?`轉頭與走路`:`視角、旋轉與縮放`,children:[(0,H.jsxs)(`button`,{type:`button`,className:`venue-map3d__walk`,"aria-pressed":g,onClick:ie,children:[(0,H.jsx)(`svg`,{viewBox:`0 0 20 20`,"aria-hidden":`true`,children:(0,H.jsx)(`path`,{d:g?`M3 7l7-4 7 4v7l-7 4-7-4zM3 7l7 4 7-4M10 11v7`:`M10 2.5a2 2 0 1 0 0 4a2 2 0 1 0 0-4M6 18v-5H5V8.5h10V13h-1v5M10 13v5`})}),g?`回到俯瞰`:`走進展場`]}),(0,H.jsx)(G,{label:`向左轉`,path:`M5 4v5h5M5.5 8.5A6 6 0 1 1 5 13`,onClick:()=>a.current?.rotate(-He)}),(0,H.jsx)(G,{label:`向右轉`,path:`M15 4v5h-5M14.5 8.5A6 6 0 1 0 15 13`,onClick:()=>a.current?.rotate(He)}),g?(0,H.jsxs)(H.Fragment,{children:[(0,H.jsx)(G,{label:`往前走`,path:`M10 17V4M4.5 9.5L10 4l5.5 5.5`,onClick:()=>a.current?.step(1.6)},`forward`),(0,H.jsx)(G,{label:`往後退`,path:`M10 3v13M4.5 10.5L10 16l5.5-5.5`,onClick:()=>a.current?.step(-1.6)},`back`)]}):(0,H.jsxs)(H.Fragment,{children:[(0,H.jsx)(G,{label:`放大`,path:`M10 4v12M4 10h12`,onClick:()=>a.current?.zoom(.75)},`in`),(0,H.jsx)(G,{label:`縮小`,path:`M4 10h12`,onClick:()=>a.current?.zoom(1/.75)},`out`)]})]})]}),(0,H.jsx)(`p`,{className:`venue-map3d__note`,"aria-live":`polite`,children:y?(0,H.jsxs)(H.Fragment,{children:[(0,H.jsx)(`strong`,{children:y.id}),(0,H.jsx)(`span`,{children:y.floor}),(0,H.jsx)(`span`,{className:`venue-map3d__name`,children:y.label}),y.href&&(0,H.jsx)(`a`,{href:y.href,children:`看這一區的作品`})]}):(0,H.jsxs)(H.Fragment,{children:[(0,H.jsx)(`span`,{className:`venue-map3d__hint--mouse`,children:g?`拖曳轉頭　點地板走過去　方向鍵走路　點代號站到那一區`:`左鍵旋轉　右鍵平移　點一下地圖後滾輪縮放　點清單跳到那一區`}),(0,H.jsx)(`span`,{className:`venue-map3d__hint--touch`,children:g?`左右滑轉頭　點地板走過去　點代號站到那一區`:`單指旋轉　雙指平移、縮放　點代號或清單跳到那一區`})]})})]})}export{K as default};