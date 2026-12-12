/* EF-Sinn | Esstisch. WebGL 1, keine externen Bibliotheken oder Dienste. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const scene = byId('scene');
  const embedded = window.parent !== window;
  if (embedded) document.body.classList.add('embedded');
  const words = {
    de: ['Esstisch aus Eiche','3D-Modell nach Fotos · Maße angenähert','Perspektive','Vorne','Seite','Oben','Drehen','Pause','Verkleinern','Vergrößern','Ansicht zurücksetzen','Ziehen zum Drehen · Mausrad zum Zoomen','Mit einem Finger drehen · Mit zwei Fingern zoomen','3D-Modell wird geladen …','Die 3D-Ansicht ist hier nicht verfügbar. Dieses Foto zeigt den Originaltisch.','Blickwinkel','Steuerung','Mit Pfeiltasten drehen, mit Plus und Minus zoomen, mit Pos1 zurücksetzen.'],
    en: ['Oak dining table','3D model based on photos · Approximate dimensions','Perspective','Front','Side','Top','Rotate','Pause','Zoom out','Zoom in','Reset view','Drag to rotate · Scroll to zoom','One finger to rotate · Pinch to zoom','Loading 3D model …','3D is unavailable here. This photo shows the original table.','Views','Controls','Rotate with the arrow keys, zoom with plus and minus, reset with Home.'],
    el: ['Τραπεζαρία από δρυ','Μοντέλο 3D από φωτογραφίες · Ενδεικτικές διαστάσεις','Προοπτική','Μπροστά','Πλάι','Πάνω','Περιστροφή','Παύση','Σμίκρυνση','Μεγέθυνση','Επαναφορά','Σύρετε για περιστροφή · Χρησιμοποιήστε τη ροδέλα για ζουμ','Περιστροφή με ένα δάχτυλο · Ζουμ με δύο','Φόρτωση μοντέλου 3D …','Η προβολή 3D δεν είναι διαθέσιμη. Η φωτογραφία δείχνει το πραγματικό τραπέζι.','Όψεις','Χειριστήρια','Περιστροφή με τα βέλη, ζουμ με συν και πλην, επαναφορά με Home.'],
    fr: ['Table en chêne','Modèle 3D sur photos · Dimensions approximatives','Perspective','Face','Côté','Dessus','Tourner','Pause','Zoom arrière','Zoom avant','Réinitialiser la vue','Glissez pour tourner · Utilisez la molette pour zoomer','Un doigt pour tourner · Deux pour zoomer','Chargement du modèle 3D …','Vue 3D indisponible. Cette photo montre la table originale.','Vues','Commandes','Flèches pour tourner, plus et moins pour zoomer, touche Début pour réinitialiser.'],
    es: ['Mesa de roble','Modelo 3D a partir de fotos · Medidas aproximadas','Perspectiva','Frente','Lado','Arriba','Girar','Pausa','Alejar','Acercar','Restablecer vista','Arrastra para girar · Usa la rueda para acercar','Un dedo para girar · Dos para ampliar','Cargando modelo 3D …','La vista 3D no está disponible. Esta foto muestra la mesa original.','Vistas','Controles','Gira con las flechas, cambia el zoom con más y menos y pulsa Inicio para restablecer.'],
    it: ['Tavolo in rovere','Modello 3D da foto · Misure indicative','Prospettiva','Fronte','Lato','Alto','Ruota','Pausa','Riduci','Ingrandisci','Ripristina vista','Trascina per ruotare · Rotella per lo zoom','Un dito per ruotare · Due per lo zoom','Caricamento del modello 3D …','Vista 3D non disponibile. Questa foto mostra il tavolo originale.','Viste','Comandi','Frecce per ruotare, più e meno per lo zoom, Home per ripristinare.']
  };
  const lang = document.documentElement.dataset.locale || new URLSearchParams(location.search).get('lang');
  const active = ['de','de-AT','el','it','fr','en','es'].includes(lang) ? lang : 'de';
  const names = ['title','note','perspective','front','side','top','play','stop','minus','plus','reset','mouse','touch','loading','failure','views','actions','keyboard'];
  const labels = Object.fromEntries(names.map((name,i) => [name, (words[active] || words.de)[i]]));
  const details = {
    de:['Hirnholz','Sockel'], en:['End grain','Plinth'], el:['Σόκορο','Βάση'],
    fr:['Bois de bout','Socle'], it:['Testa','Zoccolo'], es:['Testa','Zócalo']
  };
  [labels.wood,labels.plinth]=details[active] || details.de;
  document.documentElement.lang = active;
  document.title = labels.title + ' · 3D · EF-Sinn';
  document.querySelectorAll('[data-text]').forEach(el => {el.textContent = labels[el.dataset.text];});
  for (const id of ['minus','plus','reset']) {
    byId(id).setAttribute('aria-label',labels[id]);
    byId(id).title = labels[id];
  }
  for (const id of ['views','actions']) document.querySelector('.' + id).setAttribute('aria-label',labels[id]);
  scene.setAttribute('aria-label',labels.title + ' · 3D. ' + labels.keyboard);
  byId('hint').textContent = matchMedia('(pointer:coarse)').matches ? labels.touch : labels.mouse;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (embedded) {
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        window.parent.postMessage('ef-sinn-table:close','*');
      }
    });
  }

  // This reader is intentionally limited to the packed, static meshes exported for this table.
  async function loadTable() {
    const inline = byId('packed-model');
    let bytes;
    if (inline) {
      const data=atob(inline.textContent.trim());
      const buffer=new Uint8Array(data.length);
      for (let i=0;i<buffer.length;i++) buffer[i]=data.charCodeAt(i);
      bytes=buffer.buffer;
      inline.remove();
    } else {
      const response = await fetch('eiche.glb', {credentials:'omit'});
      if (!response.ok) throw Error('GLB ' + response.status);
      bytes = await response.arrayBuffer();
    }
    const header = new DataView(bytes);
    if (header.getUint32(0,true)!==0x46546c67 || header.getUint32(4,true)!==2 || header.getUint32(8,true)!==bytes.byteLength) throw Error('GLB header');
    const size = header.getUint32(12,true);
    const data = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)));
    const offset = size + 28;
    const vertices = [], faces = [];
    const extents = [0,0,0];
    function values(index,type,n) {
      const a = data.accessors[index], view = data.bufferViews[a.bufferView];
      const ctor = type === 5126 ? Float32Array : Uint16Array;
      if (a.componentType !== type || view.byteStride || a.sparse) throw Error('GLB accessor');
      return new ctor(bytes, offset + (view.byteOffset || 0) + (a.byteOffset || 0), a.count*n);
    }
    let post, shoe, thickness;
    for (const obj of data.nodes) {
      if (obj.rotation || obj.scale || obj.matrix || obj.children || obj.mesh == null) throw Error('GLB transform');
      const [x,y,z] = obj.translation || [0,0,0];
      const part = data.meshes[obj.mesh].primitives[0];
      const p = values(part.attributes.POSITION,5126,3), n = values(part.attributes.NORMAL,5126,3);
      const uv = values(part.attributes.TEXCOORD_0,5126,2);
      const start = vertices.length/8;
      if (start + p.length/3 > 65535) throw Error('GLB index size');
      for (let i=0, j=0; i<p.length; i+=3, j+=2) {
        const a=p[i]+x, b=p[i+1]+y, c=p[i+2]+z;
        vertices.push(a,b,c, n[i],n[i+1],n[i+2], uv[j],uv[j+1]);
        extents[0]=Math.max(extents[0],Math.abs(a));
        extents[1]=Math.max(extents[1],b);
        extents[2]=Math.max(extents[2],Math.abs(c));
      }
      for (const idx of values(part.indices,5123,1)) faces.push(start+idx);
      const bounds = data.accessors[part.attributes.POSITION];
      if (obj.name.startsWith('Fußsockel')) shoe = [Math.abs(x),Math.abs(z),bounds.max[0],bounds.max[1]];
      if (obj.name.startsWith('Tischbein')) post = bounds.max[0];
      if (obj.name.startsWith('Tischplatte')) thickness = bounds.max[1]-bounds.min[1];
    }
    if (!shoe || !post || !thickness || !faces.length) throw Error('Missing part');
    const groundStart = vertices.length/8;
    for (const [x,z] of [[-5,-5],[5,-5],[-5,5],[5,5]]) vertices.push(x,-0.0004,z,0,1,0,0,0);
    const photo = data.images[0], view = data.bufferViews[photo.bufferView];
    const url = URL.createObjectURL(new Blob([new Uint8Array(bytes,offset+(view.byteOffset||0),view.byteLength)],{type:photo.mimeType}));
    const texture = new Image();
    try {
      texture.src = url;
      await texture.decode();
    } finally { URL.revokeObjectURL(url); }
    return {vertices:new Float32Array(vertices), faces:new Uint16Array(faces), groundStart, extents, shoe, post, thickness, texture};
  }

  const vertexSource = `
attribute vec3 position;
attribute vec3 normal;
attribute vec2 texcoord;
uniform vec3 eye, rightAxis, upAxis, forward;
uniform vec2 scale, offset;
varying vec3 world, shadingNormal;
varying vec2 uv;
void main() {
  vec3 ray = position - eye;
  float z = dot(ray, forward);
  vec2 projection = vec2(dot(ray,rightAxis), dot(ray,upAxis));
  gl_Position = vec4(scale*projection + z*offset, 1.00334*z - .10017, z);
  world = position;
  uv = texcoord;
  shadingNormal = normal;
}
`;
  const fragmentSource = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D oak;
uniform vec3 eye;
uniform vec4 shoe;
uniform vec3 dims;
uniform vec2 sizes;
uniform float floorPass;
varying vec3 world, shadingNormal;
varying vec2 uv;
float squareDistance(vec2 distances) {
  vec2 d=max(distances,vec2(0.0));
  return dot(d,d);
}
float lobe(float v) { return exp(-v*v); }
void main() {
  vec2 foot = abs(world.xz) - shoe.xy;
  if (floorPass > 0.5) {
    vec2 p = world.xz - vec2(.05,-.055);
    vec2 q = abs(p) - shoe.xy;
    vec2 span = abs(p) - dims.xz * vec2(.75,.59);
    float contact = squareDistance(abs(foot)-shoe.z*.92);
    float dark = .39*exp(-contact*2250.)+.19*exp(-contact*124.);
    dark += .115*exp(-squareDistance(abs(q)-shoe.z*.7)*40.);
    dark += .107*exp(-squareDistance(span)*4.3);
    dark += .043*exp(-squareDistance(span)*1.6);
    dark *= smoothstep(.015,.38,eye.y);
    gl_FragColor = vec4(vec3(.175,.113,.055),dark);
    return;
  }
  vec3 n=normalize(shadingNormal);
  vec3 viewDir=normalize(eye-world);
  vec3 color=texture2D(oak,uv).rgb;
  color=mix(color,vec3(dot(color,vec3(.27,.58,.15))),.124);
  vec3 albedo=pow(color,vec3(2.2));
  vec3 sun=normalize(vec3(-.69,.96,.53));
  vec3 fill=normalize(vec3(.59,.45,-.84));
  float up=n.y;
  vec3 light=vec3(.50 + .045*up);
  light += vec3(.71,.676,.637)*max(0.,dot(n,sun));
  light += vec3(.34,.348,.374)*max(0.,dot(n,fill));
  light += vec3(.09,.076,.056)*max(0.,-up);
  // Broad studio reflection across the curved corners.
  light += vec3(.346,.326,.298)*max(0.,n.x*n.z);
  float lower=dims.y-world.y-sizes.y;
  float shade=1.;
  float dt=abs(world.y-shoe.w);
  if (lower > .0003) {
    float gap=max(0.,min(dims.x-abs(world.x),dims.z-abs(world.z)));
    shade *= 1.-(.31+.30*smoothstep(.04,.18,gap))*exp(-lower*9.);
    shade *= 1.-.33*exp(-lower*50.);
    float side = max(0.,-dot(n.xz,sign(world.xz)));
    shade *= 1.-.22*side;
    shade *= 1.-.11*exp(-squareDistance(abs(foot)-sizes.x)*85.)*lobe((lower-.094)*8.);
    shade *= 1.-.18*exp(-dt*100.);
    shade *= 1.-.14*exp(-world.y*42.);
    shade *= 1.-.13*exp(-squareDistance(abs(foot)-sizes.x)*235.)*lobe((lower-.043)*13.);
  } else {
    shade *= 1.-.29*max(-n.y,0.);
  }
  vec3 halfVector=normalize(sun+viewDir);
  vec3 halfRim=normalize(fill+viewDir);
  float fresnel=pow(1.-clamp(dot(n,viewDir),0.,1.),4.);
  float sheen=(.019+.085*fresnel)*pow(max(dot(n,halfVector),0.),25.);
  sheen += (.04+.135*fresnel)*pow(max(dot(n,halfRim),0.),42.);
  sheen += .016*fresnel;
  float windowLight = .955-.07*world.x-.045*world.z;
  vec3 linear=(albedo*light*windowLight+vec3(sheen))*shade;
  gl_FragColor=vec4(pow(linear,vec3(1./2.2)),1.);
}
`;

  // Keep the entire silhouette in view while changing aspect ratio and camera angle.
  function camera(model, state, aspect) {
    const {yaw, pitch, zoom, dx, dy} = state;
    const [l,h,w] = model.extents;
    const radius = Math.hypot(l,w,h*.5);
    const endWeight=state.wood || 0, footWeight=state.plinth || 0;
    const focus=Math.min(1,endWeight+footWeight);
    // Move the pivot before magnifying the detail. Keep the chosen corner in frame.
    const blend=1-Math.pow(1-focus,2.65);
    const follow=focus>0 ? blend/focus : 0;
    const wood=endWeight*follow, plinth=footWeight*follow;
    const distance = radius*4.2;
    const d = distance - focus * Math.max(0,distance-3.85);
    const s = Math.sin(yaw), c = Math.cos(yaw), v = Math.sin(pitch), u = Math.cos(pitch);
    const rightAxis = [c,0,-s], upAxis = [-s*v,u,-c*v], forward = [-s*u,-v,-c*u];
    // Place the pivot on the actual right-hand end or on the front right plinth.
    const eye = [
      d*s*u + wood*(l-.028) + plinth*model.shoe[0],
      h*.5 + d*v + wood*(h*.5-model.thickness*.5) + plinth*(model.shoe[3]*.835-h*.5),
      d*c*u + wood*(w-Math.min(.212,w*.59)) + plinth*model.shoe[1]
    ];
    let x0=Infinity, x1=-Infinity, y0=Infinity, y1=-Infinity;
    for (let i=0; i<model.groundStart*8; i+=8) {
      const x=model.vertices[i], y=model.vertices[i+1]-h*.5, z=model.vertices[i+2];
      const b=s*x+c*z, d=distance-u*b-v*y;
      const xx=(c*x-s*z)/d, yy=(u*y-v*b)/d;
      x0=Math.min(x0,xx); x1=Math.max(x1,xx); y0=Math.min(y0,yy); y1=Math.max(y1,yy);
    }
    const fit=Math.min(1.81*aspect/(x1-x0),1.69/(y1-y0));
    // Keep scale stable through the narrow end of a full revolution.
    const cap=Math.min(8.1,aspect*5);
    const factor=fit<=cap ? fit : cap+(fit-cap)/(1+(fit-cap)/(cap*.31));
    const endWidth=Math.max(.56,.225*aspect);
    const footWidth=Math.max(model.shoe[2]*4.3,.28*aspect);
    const gain=zoom*Math.pow(factor,1-focus)*Math.pow(2*d*aspect/endWidth,endWeight)*Math.pow(2*d*aspect/footWidth,footWeight);
    const scale=[gain/aspect,gain];
    const offset=[-.42*(x0+x1)*factor*zoom*(1-blend)/aspect+dx, -.5*(y0+y1)*factor*zoom*(1-blend)+dy];
    return {eye,rightAxis,upAxis,forward,scale,offset};
  }

  function renderer(gl, model) {
    const program = gl.createProgram();
    function attach(type,source) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,vertexSource);
    attach(gl.FRAGMENT_SHADER,fragmentSource);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const parameters = {};
    for (const id of ['eye','forward','rightAxis','upAxis','offset','scale','shoe','dims','sizes','floorPass','oak']) {
      parameters[id] = gl.getUniformLocation(program,id);
    }
    gl.uniform4fv(parameters.shoe,model.shoe);
    gl.uniform3fv(parameters.dims,model.extents);
    gl.uniform2f(parameters.sizes,model.post,model.thickness);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,model.vertices,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,model.faces,gl.STATIC_DRAW);
    for (const [name,n,start] of [['position',3,0],['normal',3,12],['texcoord',2,24]]) {
      const attr = gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr,n,gl.FLOAT,false,32,start);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    let tex=model.texture;
    const maxWidth = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    if (tex.width > maxWidth) {
      const tmp=document.createElement('canvas');
      tmp.width=maxWidth;
      tmp.height=Math.round(maxWidth*tex.height/tex.width);
      tmp.getContext('2d').drawImage(tex,0,0,tmp.width,tmp.height);
      tex=tmp;
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    const filter=gl.getExtension('EXT_texture_filter_anisotropic');
    if (filter) gl.texParameterf(gl.TEXTURE_2D,filter.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(filter.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.uniform1i(parameters.oak,0);
    gl.clearColor(0,0,0,0);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    if (gl.getError() !== gl.NO_ERROR) throw Error('WebGL setup');
    return state => {
      const cam=camera(model,state,scene.width/scene.height);
      gl.viewport(0,0,scene.width,scene.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      for (const name of ['eye','rightAxis','upAxis','forward']) gl.uniform3fv(parameters[name],cam[name]);
      gl.uniform2fv(parameters.scale,cam.scale);
      gl.uniform2fv(parameters.offset,cam.offset);
      if (cam.eye[1] > .015) {
        gl.enable(gl.BLEND);
        gl.depthMask(false);
        gl.uniform1f(parameters.floorPass,1);
        gl.drawArrays(gl.TRIANGLE_STRIP,model.groundStart,4);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      gl.uniform1f(parameters.floorPass,0);
      gl.drawElements(gl.TRIANGLES,model.faces.length,gl.UNSIGNED_SHORT,0);
    };
  }

  // Software path for embedded browsers without WebGL. It uses the same triangles,
  // UV coordinates, depth buffer and camera as the accelerated version.
  function rasterizer(model, texture) {
    const {vertices:v, faces, groundStart:count, extents, shoe, thickness} = model;
    const projected=new Float32Array(count*6);
    const under=extents[1]-thickness;
    for (let i=0;i<count;i++) {
      const o=i*8, x=v[o], y=v[o+1], z=v[o+2], a=v[o+3], b=v[o+4], c=v[o+5];
      let light=.50+.045*b + .68*Math.max(0,-.53*a+.741*b+.41*c) + .34*Math.max(0,.524*a+.4*b-.75*c);
      light+=.326*Math.max(0,a*c);
      if (y < under-.0003) {
        light*=1-.43*Math.exp(-(under-y)*10)-.17*Math.exp(-(under-y)*55);
        light*=1-.14*Math.exp(-Math.abs(y-shoe[3])*76);
        light*=1-.20*Math.max(0,-a*Math.sign(x)-c*Math.sign(z));
      }
      projected[6*i+5]=Math.pow(Math.max(.04,light*(.966-.07*x-.045*z)),.455);
    }
    let depth;
    return function raster(cam,w,h,pixels) {
      if (!depth || depth.length!==w*h) depth=new Float32Array(w*h);
      else depth.fill(0);
      pixels.fill(0);
      const {eye,rightAxis:r,upAxis:u,forward:f,scale:k,offset:o}=cam;
      const p=projected;
      for (let i=0,t=0,j=0;i<count;i++,t+=8,j+=6) {
        const x=v[t]-eye[0], y=v[t+1]-eye[1], z=v[t+2]-eye[2];
        const d=1/(f[0]*x+f[1]*y+f[2]*z);
        p[j]=(1+o[0]+k[0]*(r[0]*x+r[1]*y+r[2]*z)*d)*.5*w;
        p[j+1]=(1-o[1]-k[1]*(u[0]*x+u[1]*y+u[2]*z)*d)*.5*h;
        p[j+2]=d;
        p[j+3]=2047*v[t+6]*d;
        p[j+4]=2047*v[t+7]*d;
      }
      for (let t=0;t<faces.length;t+=3) {
        const a=6*faces[t], b=6*faces[t+1], c=6*faces[t+2];
        const ax=p[a], ay=p[a+1], bx=p[b], by=p[b+1], cx=p[c], cy=p[c+1];
        const abx=bx-ax, aby=by-ay, acx=cx-ax, acy=cy-ay;
        const det=abx*acy-aby*acx;
        if (det>=-.00001) continue;
        const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))), x1=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx)));
        const y0=Math.max(0,Math.floor(Math.min(ay,by,cy))), y1=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
        const db=acy/det, dc=-aby/det;
        for (let y=y0; y<=y1; ++y) {
          let B=((x0+.5-ax)*acy-(y+.5-ay)*acx)/det;
          let C=((y+.5-ay)*abx-(x0+.5-ax)*aby)/det;
          for (let x=x0,i=y*w+x; x<=x1; ++x,++i,B+=db,C+=dc) {
            const A=1-B-C;
            if (B<-.00001 || C<-.00001 || A<-.00001) continue;
            const inv=A*p[a+2]+B*p[b+2]+C*p[c+2];
            if (inv<=depth[i]) continue;
            depth[i]=inv;
            const tx=(A*p[a+3]+B*p[b+3]+C*p[c+3])/inv|0;
            const ty=(A*p[a+4]+B*p[b+4]+C*p[c+4])/inv|0;
            const q=4*(ty*2048+tx);
            const L=A*p[a+5]+B*p[b+5]+C*p[c+5];
            const index=i*4;
            pixels[index]=texture[q]*L*.975;
            pixels[index+1]=texture[q+1]*L;
            pixels[index+2]=texture[q+2]*L*1.044;
            pixels[index+3]=255;
          }
        }
      }
    };
  }
  function software(model) {
    const context=scene.getContext('2d');
    if (!context) throw Error('Canvas 2D');
    const layer=document.createElement('canvas');
    const temp=layer.getContext('2d',{willReadFrequently:true});
    layer.width=2048; layer.height=2048;
    temp.drawImage(model.texture,0,0,2048,2048);
    const raster=rasterizer(model,temp.getImageData(0,0,2048,2048).data);
    let frame;
    return state=>{
      const w=scene.width, h=scene.height;
      if (!frame || frame.width!==w || frame.height!==h) {
        layer.width=w; layer.height=h;
        frame=temp.createImageData(w,h);
      }
      const cam=camera(model,state,w/h);
      context.clearRect(0,0,w,h);
      const {eye,rightAxis:r,upAxis:u,forward:f,scale:k,offset:o}=cam;
      if (eye[1]>.08) {
        function project(x,z) {
          const X=x-eye[0],Y=-eye[1],Z=z-eye[2];
          const d=f[0]*X+f[1]*Y+f[2]*Z;
          return [w*.5*(1+o[0]+k[0]*(X*r[0]+Z*r[2])/d),h*.5*(1-o[1]-k[1]*(X*u[0]+Y*u[1]+Z*u[2])/d)];
        }
        function shadow(x,z,width,length,opacity) {
          const [a,b]=project(x,z), [m,n]=project(x+width,z), [p,q]=project(x,z+length);
          context.save();
          context.setTransform(m-a,n-b,p-a,q-b,a,b);
          const shadowColor=context.createRadialGradient(0,0,0,0,0,1);
          shadowColor.addColorStop(0,'rgba(49,31,16,'+opacity+')');
          shadowColor.addColorStop(.4,'rgba(49,31,16,'+opacity*.64+')');
          shadowColor.addColorStop(1,'rgba(49,31,16,0)');
          context.fillStyle=shadowColor;
          context.fillRect(-1,-1,2,2);
          context.restore();
        }
        shadow(0,0,model.extents[0]*1.3,model.extents[2]*1.9,.215);
        for (const x of [-model.shoe[0],model.shoe[0]]) {
          for (const z of [-model.shoe[1],model.shoe[1]]) {
            shadow(x,z,.37,.31,.23);
            shadow(x,z,.18,.18,.46);
          }
        }
      }
      raster(cam,w,h,frame.data);
      temp.putImageData(frame,0,0);
      context.drawImage(layer,0,0);
    };
  }

  function controls(draw, budget=2760000) {
    const clamp=(n,lo,hi) => Math.min(Math.max(lo,n),hi);
    const tau=Math.PI*2;
    const state={yaw:0,pitch:0,zoom:1,dx:0,dy:0,wood:0,plinth:0};
    const presets=['perspective','front','side','top','wood','plinth'];
    let selection='perspective', frame=0, motion=null, playing=false, previous=0;
    const points=new Map();
    function select(name) {
      selection=name;
      for (const id of presets) byId(id).setAttribute('aria-pressed',String(name===id));
    }
    function preset(name) {
      const portrait = scene.width < scene.height*1.08;
      return {
        perspective:portrait ? [1.035,.575] : [.635,.305],
        front:[0,.035],
        side:[Math.PI/2,.045],
        top:[0,Math.PI/2],
        wood:[1.15,.195],
        plinth:[.705,.275]
      }[name];
    }
    function request() {
      if (!frame && !scene.hidden && !document.hidden) frame=requestAnimationFrame(animate);
    }
    function animate(now) {
      frame=0;
      if (scene.hidden) return;
      const dt=previous ? Math.min(60,now-previous) : 0;
      previous=now;
      if (motion) {
        const t=clamp((now-motion.start)/motion.duration,0,1);
        const f=1-Math.pow(1-t,3);
        for (const key of Object.keys(state)) state[key]=motion.from[key]+(motion.to[key]-motion.from[key])*f;
        if (t===1) motion=null;
      }
      if (playing) state.yaw = (state.yaw + dt*.00027)%tau;
      draw(state);
      if (playing || motion) request();
    }
    function spin(value) {
      playing=value;
      byId('play').setAttribute('aria-pressed',String(value));
      byId('play').querySelector('span').textContent=value ? labels.stop : labels.play;
      if (value) {
        select(null);
        motion=null;
        previous=0;
        request();
      }
    }
    function interrupt() {
      if (playing) spin(false);
      motion=null;
    }
    function fly(name,intro=false) {
      interrupt();
      select(name);
      const [yaw,pitch]=preset(name);
      const to={yaw:state.yaw+Math.atan2(Math.sin(yaw-state.yaw),Math.cos(yaw-state.yaw)),pitch,dx:0,dy:0,zoom:1,wood:Number(name==='wood'),plinth:Number(name==='plinth')};
      if (reduced.matches) Object.assign(state,to);
      else {
        if (intro) Object.assign(state,{yaw:yaw+.16,pitch:pitch+.04,zoom:.956});
        motion={from:{...state},to,start:performance.now(),duration:intro ? 1320 : 650};
      }
      zoomButtons(to.zoom);
      request();
    }
    function zoomButtons(value) {
      byId('minus').disabled=value<=.70;
      byId('plus').disabled=value>=3.8;
    }
    function center(x,y) {
      const limit=Math.max(0,state.zoom-1)*.92+Math.max(state.wood,state.plinth)*.66;
      state.dx=clamp(x,-limit,limit);
      state.dy=clamp(y,-limit,limit);
    }
    function zoom(ratio,px=0,py=0) {
      interrupt();
      const last=state.zoom;
      state.zoom=clamp(last*ratio,.70,3.8);
      center(px+(state.dx-px)*state.zoom/last, py+(state.dy-py)*state.zoom/last);
      zoomButtons(state.zoom);
      request();
    }
    function rotate(dx,dy) {
      interrupt();
      select(null);
      state.yaw = (state.yaw-dx)%tau;
      state.pitch = clamp(state.pitch+dy,-1.34,Math.PI/2);
      request();
    }
    function resize() {
      const w=scene.clientWidth, h=scene.clientHeight;
      if (!(w && h)) return;
      const ratio=Math.min(2.5,devicePixelRatio || 1,Math.sqrt(budget/(w*h)));
      const width=Math.round(w*ratio),height=Math.round(h*ratio);
      if (scene.width===width && scene.height===height) return;
      scene.width=width;
      scene.height=height;
      if (selection==='perspective' && !motion) [state.yaw,state.pitch]=preset(selection);
      request();
    }
    function point(e) { return {x:e.clientX,y:e.clientY}; }
    function release(e) { points.delete(e.pointerId); }
    scene.addEventListener('pointerdown',e=>{
      if (e.button!==0 || points.size>=2) return;
      interrupt();
      scene.setPointerCapture(e.pointerId);
      points.set(e.pointerId,point(e));
    });
    for (const name of ['pointerup','pointercancel','lostpointercapture']) scene.addEventListener(name,release);
    scene.addEventListener('pointermove',e=>{
      const a=points.get(e.pointerId);
      if (!a) return;
      const b=point(e), w=scene.clientWidth, h=scene.clientHeight;
      points.set(e.pointerId,b);
      const dx=(b.x-a.x)/w, dy=(b.y-a.y)/h;
      if (points.size===2) {
        const other=Array.from(points.values()).find(p=>p!==b);
        const r0=Math.hypot(a.x-other.x,a.y-other.y),r1=Math.hypot(b.x-other.x,b.y-other.y);
        const rect=scene.getBoundingClientRect();
        if (r0>5 && r1>5) zoom(r1/r0,(a.x+other.x-2*rect.left)/w-1,1-(a.y+other.y-2*rect.top)/h);
        center(state.dx+dx,state.dy-dy);
        request();
      } else if (e.shiftKey) {
        center(state.dx+dx*2,state.dy-dy*2);
        request();
      } else if (dx || dy) rotate(dx*4.85,dy*3);
    });
    scene.addEventListener('wheel',e=>{
      e.preventDefault();
      const amount=e.deltaY*(e.deltaMode===1 ? 18 : (e.deltaMode===2 ? 200 : 1));
      zoom(Math.exp(-clamp(amount,-180,180)*.00165),2*e.offsetX/scene.clientWidth-1,1-2*e.offsetY/scene.clientHeight);
    },{passive:false});
    scene.addEventListener('dblclick',()=>fly('perspective'));
    scene.addEventListener('keydown',e=>{
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const keys={
        ArrowRight:()=>rotate(.14,0),ArrowLeft:()=>rotate(-.14,0),
        ArrowUp:()=>rotate(0,.1),ArrowDown:()=>rotate(0,-.1),
        '+':()=>zoom(1.2),'=':()=>zoom(1.2),'-':()=>zoom(1/1.2),
        Home:()=>fly('perspective'),' ':()=>spin(!playing)
      };
      if (Object.prototype.hasOwnProperty.call(keys,e.key)) { e.preventDefault(); keys[e.key](); }
    });
    for (const name of presets) byId(name).onclick=()=>fly(name);
    byId('reset').onclick=()=>fly('perspective');
    byId('plus').onclick=()=>zoom(1.25);
    byId('minus').onclick=()=>zoom(.8);
    byId('play').onclick=()=>spin(!playing);
    reduced.addEventListener('change',()=>{ if (reduced.matches) {interrupt(); request();} });
    document.addEventListener('visibilitychange',()=>{
      previous=0;
      if (document.hidden) {cancelAnimationFrame(frame);frame=0;}
      else request();
    });
    window.addEventListener('resize',resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(scene);
    resize();
    fly('perspective',true);
    draw(state);
    byId('status').hidden=true;
    document.querySelector('footer').hidden=false;
  }

  function failure() {
    scene.hidden=true;
    document.querySelector('footer').hidden=true;
    byId('status').hidden=true;
    const fallback=byId('fallback'), photo=fallback.querySelector('img');
    photo.alt=labels.title;
    photo.src=photo.dataset.photo;
    fallback.hidden=false;
  }
  async function run() {
    const gl=scene.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'});
    const model = await loadTable();
    if (gl) {
      scene.addEventListener('webglcontextlost',failure,{once:true});
      controls(renderer(gl,model));
    } else controls(software(model),700000);
  }
  run().catch(error=>{console.warn('EF-Sinn 3D',error.message);failure();});
})();
