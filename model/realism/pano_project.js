// Project real 360 photos onto the model's surfaces (projective texturing with occlusion).
// Henry (Nov 30 2026): first step toward a photorealistic camp: keep the clean modelled geometry and paint it with the real 360s.
// Henry (Dec 2 2026): in the live model for the spots that work well ("Real photos" button), so: each surface only uses
// the 360s near it (cheap shaders on phones), each 360 can bring its own photo floor, and it can be switched off again.
//
// usage (inside the viewer page):
//   const m = await import('./realism/pano_project.js');
//   const h = await m.projectPanos(THREE, scene, renderer, panos, {onProgress});   ...   h.restore();
// pano: {url, center: Vector3 (world), shift: deg, range: m, pitch: deg, roll: deg, skipUrl, floor}
//   pitch/roll: calibrate_pano.py or tilt.py (a tilted 360 bends straight lines into waves).
//   skipUrl: white where the 360 must not be painted (show dressing: objects.py); the model's own surface shows there.
//   floor: {url, size, origin:[lx,lz], o:Vector3, ax:Vector3, az:Vector3, y, half:[hx,hz], fade:[f0,f1]}: a photo-made
//          repeating floor (floor_texture.py) used where the floor is too far from the 360 to paint sharply.
// Pano convention (same as pano/shifts.json): compass bearing b (clockwise from north) is at column ((b + shift)/360 + 0.5) * W.
// World: +x east, +y up, -z north. For every surface point, the nearest 360 that sees it (depth cube from the 360's spot =
// occlusion test) gives the colour. Points no 360 sees keep the model's own material.
// userData.noPanoDepth: object ignored when working out what a 360 sees; userData.noPanoPaint: never painted.

export async function projectPanos(THREE, scene, renderer, panos, opts = {}) {
  const CUBE = opts.cube || 1024,   // Henry (Dec 2): 512 gave stair-stepped edges where walls hide each other
   BIAS = opts.bias ?? 0.04, REL = opts.relBias ?? 0.012,
   EDGE = opts.edge ?? 0.006,              // occluder-edge margin (radians, ~0.35 deg)
   GRAZE = opts.graze || [0.15, 0.35],     // walls seen nearly edge-on from the 360 fade back to the model (was 0.08-0.2)
   THIN = opts.thin ?? 1.0;                // Henry (Dec 5): posts, beams, ropes, rods (second-largest size < 1 m) keep their model colours
  const loader = new THREE.TextureLoader(); const prog = opts.onProgress || (() => {});
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const loadTex = async (url, mip) => { const t = await loader.loadAsync(url); t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping;
    if (mip) { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = aniso; } return t; };
  let done = 0; prog(0, panos.length);
  // textures load in parallel; depth cubes are rendered one after another
  const loaded = await Promise.all(panos.map(async p => {
    const tex = await loadTex(p.url, true);               // mipmaps: far ceilings shimmer into moire waves without them
    const skip = p.skipUrl ? await loadTex(p.skipUrl, false) : null;
    let floor = null;
    if (p.floor) { const ft = await loadTex(p.floor.url, true); ft.wrapT = THREE.RepeatWrapping; floor = { ...p.floor, tex: ft }; }
    prog(++done * 0.5, panos.length); return { p, tex, skip, floor }; }));
  const depthMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Vector3() } },
    vertexShader: `varying vec3 vPW; void main(){ vec4 q = vec4(position,1.0);
      #ifdef USE_INSTANCING
      q = instanceMatrix * q;
      #endif
      vec4 w = modelMatrix * q; vPW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uC; varying vec3 vPW; void main(){ gl_FragColor = vec4(length(vPW - uC), 0., 0., 1.); }` });
  // Henry (Dec 5): roof trusses streaked as you walk (the thin members never line up with the photo's). Parts of the model
  // tagged userData.realHide are hidden while real photos are on, and stand-ins tagged userData.realOnly (e.g. a smooth
  // surface where the circus trusses are) are shown instead and take the photo.
  const swapped = []; scene.traverse(o => { if (o.userData.realHide && o.visible) { swapped.push([o, true]); } else if (o.userData.realOnly && !o.visible) { swapped.push([o, false]); } });
  swapped.forEach(([o, wasVis]) => { o.visible = !wasVis; });
  const P = [];
  for (const { p, tex, skip, floor } of loaded) {
    const pr = THREE.MathUtils.degToRad(p.pitch || 0), rr = THREE.MathUtils.degToRad(p.roll || 0);
    const Rx = new THREE.Matrix3().set(1, 0, 0, 0, Math.cos(pr), -Math.sin(pr), 0, Math.sin(pr), Math.cos(pr));
    const Rz = new THREE.Matrix3().set(Math.cos(rr), -Math.sin(rr), 0, Math.sin(rr), Math.cos(rr), 0, 0, 0, 1);
    const Rinv = new THREE.Matrix3().multiplyMatrices(Rz, Rx).transpose();   // world -> level 360 frame
    const rt = new THREE.WebGLCubeRenderTarget(CUBE, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const cam = new THREE.CubeCamera(0.05, 2000, rt); cam.position.copy(p.center); depthMat.uniforms.uC.value.copy(p.center);
    const bg = scene.background, fog = scene.fog, hidden = [];
    scene.traverse(o => { if ((o.isPoints || o.isLine || o.isSprite || o.userData.noPanoDepth) && o.visible) { hidden.push(o); o.visible = false; } });
    scene.background = new THREE.Color(5000, 0, 0); scene.fog = null; scene.overrideMaterial = depthMat;
    cam.update(renderer, scene);
    scene.overrideMaterial = null; scene.background = bg; scene.fog = fog; hidden.forEach(o => o.visible = true);
    P.push({ tex, skip, floor, Rinv, depth: rt, c: p.center.clone(), shift: p.shift, range: p.range || 40 });
    prog(P.length * 0.5 + panos.length * 0.5, panos.length);
  }
  const uniforms = {};
  P.forEach((p, i) => { Object.assign(uniforms, { ['uPano' + i]: { value: p.tex }, ['uDep' + i]: { value: p.depth.texture }, ['uC' + i]: { value: p.c },
      ['uSh' + i]: { value: p.shift }, ['uR' + i]: { value: p.range }, ['uRot' + i]: { value: p.Rinv } });
    if (p.skip) uniforms['uSkip' + i] = { value: p.skip };
    const f = p.floor; if (f) Object.assign(uniforms, { ['uFT' + i]: { value: f.tex }, ['uFO' + i]: { value: f.o }, ['uFAx' + i]: { value: f.ax }, ['uFAz' + i]: { value: f.az },
      ['uFY' + i]: { value: f.y }, ['uFS' + i]: { value: f.size }, ['uFOr' + i]: { value: new THREE.Vector2(...f.origin) }, ['uFH' + i]: { value: new THREE.Vector2(...f.half) } }); });
  // shader code for one subset of 360s (only the ones whose range reaches the mesh)
  const code = {};
  const build = (ids) => {
    const key = ids.join('_'); if (code[key]) return code[key];
    let decl = 'varying vec3 vPW;\n', floors = '', body = '';
    for (const i of ids) {
      const p = P[i], fade = p.floor && p.floor.fade ? p.floor.fade : [0.22, 0.40];
      decl += `uniform sampler2D uPano${i}; uniform samplerCube uDep${i}; uniform vec3 uC${i}; uniform float uSh${i}; uniform float uR${i}; uniform mat3 uRot${i};\n`;
      if (p.skip) decl += `uniform sampler2D uSkip${i};\n`;
      if (p.floor) { decl += `uniform sampler2D uFT${i}; uniform vec3 uFO${i}, uFAx${i}, uFAz${i}; uniform float uFY${i}, uFS${i}; uniform vec2 uFOr${i}, uFH${i};\n`;
        floors += `if (abs(fN.y) > 0.9 && abs(vPW.y - uFY${i}) < 0.06) { vec3 lp = vPW - uFO${i}; float lx = dot(lp, uFAx${i}), lz = dot(lp, uFAz${i});
          if (abs(lx) < uFH${i}.x && abs(lz) < uFH${i}.y) gl_FragColor.rgb = texture(uFT${i}, vec2((lx - uFOr${i}.x) / uFS${i}, 1.0 - (lz - uFOr${i}.y) / uFS${i})).rgb; }\n`; }
      body += `{ vec3 d = vPW - uC${i}; float L = length(d); vec3 dn = d / L; vec3 dc = uRot${i} * dn;
        float b = degrees(atan(dc.x, -dc.z));
        vec2 uv = vec2(fract((b + uSh${i}) / 360.0 + 0.5), 1.0 - acos(clamp(dc.y, -1.0, 1.0)) / 3.14159265);
        vec2 gx = dFdx(uv), gy = dFdy(uv); gx.x -= floor(gx.x + 0.5); gy.x -= floor(gy.x + 0.5);   // mip derivatives, seam-safe
        vec3 col = textureGrad(uPano${i}, uv, gx, gy).rgb;
        float sk = ${p.skip ? `textureGrad(uSkip${i}, uv, gx, gy).r` : '0.0'};
        vec3 t1 = normalize(cross(dn, abs(dn.y) < 0.9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.))), t2 = cross(dn, t1);
        float dep = textureCube(uDep${i}, dn).r; float facing = abs(dot(fN, dn));
        // Henry (Dec 5): walking around the circus, slivers of posts/people/rigging were smeared onto the walls and floor
        // right next to things that block the 360's view. Treat a point as hidden when anything nearer is within ~0.35 deg.
        float dmin = dep; for (int k = 0; k < 4; k++) { float a = float(k) * 1.5707963; vec3 o = (cos(a) * t1 + sin(a) * t2) * ${EDGE.toFixed(4)};
          dmin = min(dmin, textureCube(uDep${i}, normalize(dn + o)).r); }
        if (facing < 0.45 || abs(fN.y) > 0.9) dmin = dep;   // floors/ceilings and walls seen at a slant: the taps only add speckle there (Rec Hall check)
        bool sameSide = dot(fN, cameraPosition - vPW) * dot(fN, uC${i} - vPW) > 0.0;   // never paint the far side of a wall (Henry, Dec 2: room photos on outside walls)
        if (sameSide && L < uR${i} && L < dmin + ${BIAS.toFixed(3)} + ${REL.toFixed(4)} * L && facing > ${GRAZE[0].toFixed(3)} && L < best && sk < 0.5) {
          best = L; pc = col; pw = (abs(fN.y) > 0.9 && vPW.y < uC${i}.y - 0.5) ? smoothstep(${fade[0].toFixed(3)}, ${fade[1].toFixed(3)}, facing) : smoothstep(${GRAZE[0].toFixed(3)}, ${GRAZE[1].toFixed(3)}, facing); } }\n`;
    }
    const frag = `{ vec3 fN = normalize(cross(dFdx(vPW), dFdy(vPW))); float best = 1e9; vec3 pc = vec3(0.); float pw = 0.;\n${floors}${body}
      if (best < 1e8) gl_FragColor.rgb = mix(gl_FragColor.rgb, pc, pw); }\n`;
    return (code[key] = { decl, frag, key });
  };
  const ok = m => m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshBasicMaterial || m.isMeshPhysicalMaterial);
  const patch = (m, c) => { const x = m.clone(); const prev = m.onBeforeCompile;
    x.onBeforeCompile = (sh, r) => { if (prev && prev !== THREE.Material.prototype.onBeforeCompile) prev.call(x, sh, r);   // keep e.g. the ground detail shader
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = 'varying vec3 vPW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.0);
          #ifdef USE_BATCHING
          q = batchingMatrix * q;
          #endif
          #ifdef USE_INSTANCING
          q = instanceMatrix * q;
          #endif
          vPW = (modelMatrix * q).xyz; }`);
      sh.fragmentShader = c.decl + sh.fragmentShader.replace('#include <premultiplied_alpha_fragment>', c.frag + '#include <premultiplied_alpha_fragment>'); };
    x.customProgramCacheKey = () => 'pp' + c.key + (m.customProgramCacheKey ? m.customProgramCacheKey() : '');
    return x; };
  const sphere = new THREE.Sphere(); const saved = []; let n = 0; scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.isMesh || !o.geometry || o.userData.noPanoPaint) return;   // e.g. the viewer's stand-in trees
    if (!o.isInstancedMesh && THIN > 0) {   // world-axis size of the mesh
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld), v = bb.getSize(new THREE.Vector3()), sz = v.toArray().sort((a, b) => a - b);
      if (sz[2] < 1.2) return;                       // small props
      if (sz[1] < THIN && v.y >= sz[2] - 1e-6) return;   // upright posts / poles / ropes (rafters and beams overhead still take the photo)
    }
    if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); sphere.copy(o.boundingSphere); }
    else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sphere.copy(o.geometry.boundingSphere); }
    sphere.applyMatrix4(o.matrixWorld);
    // Henry (Dec 2): the terrain reached every 360 and ran out of texture units on phones (ground vanished): skip
    // huge meshes, and give each mesh only its nearest 360s, as many as the GPU's texture units allow
    if (sphere.radius > (opts.maxRadius || 120)) return;
    let ids = P.map((p, i) => i).filter(i => sphere.center.distanceTo(P[i].c) - sphere.radius < P[i].range);
    if (!ids.length) return;
    const units = p => 2 + (P[p].skip ? 1 : 0) + (P[p].floor ? 1 : 0);
    ids.sort((a, b) => sphere.center.distanceTo(P[a].c) - sphere.center.distanceTo(P[b].c));
    let budget = Math.min(16, renderer.capabilities.maxTextures) - 6, keep = [];
    for (const i of ids) { if (budget - units(i) < 0 || keep.length >= 3) break; budget -= units(i); keep.push(i); }
    ids = keep.sort((a, b) => a - b); if (!ids.length) return;
    const c = build(ids);
    if (Array.isArray(o.material)) { if (!o.material.some(ok)) return; saved.push([o, o.material]); o.material = o.material.map(m => ok(m) ? patch(m, c) : m); n++; }
    else if (ok(o.material)) { saved.push([o, o.material]); o.material = patch(o.material, c); n++; }
  });
  return { patched: n, panos: P.length,
    restore() { swapped.forEach(([o, wasVis]) => { o.visible = wasVis; }); swapped.length = 0; for (const [o, m] of saved) { const cur = o.material; o.material = m; (Array.isArray(cur) ? cur : [cur]).forEach(x => x !== m && x.dispose && x.dispose()); }
      P.forEach(p => { p.depth.dispose(); p.tex.dispose(); p.skip && p.skip.dispose(); p.floor && p.floor.tex.dispose(); }); saved.length = 0; } };
}
