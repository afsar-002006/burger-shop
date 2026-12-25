import * as THREE from 'three';

function makeCanvasTex(w, h, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const texCache = {};
function cachedTex(key, w, h, drawFn) {
  if (!texCache[key]) {
    texCache[key] = makeCanvasTex(w, h, drawFn);
  }
  return texCache[key];
}

function getBunTexture() {
  return cachedTex('bun', 256, 256, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    grad.addColorStop(0, '#DF8B3B');
    grad.addColorStop(0.7, '#C46F23');
    grad.addColorStop(1, '#9A4D14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // Subtle baked crumb noise
    for (let i = 0; i < 450; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,230,190,0.09)' : 'rgba(90,35,5,0.09)';
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function getPattyTexture() {
  return cachedTex('patty', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#4B2214';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#6E3620' : i % 3 === 1 ? '#2E1108' : '#854328';
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Charred grill stripes
    ctx.strokeStyle = 'rgba(20, 6, 2, 0.55)';
    ctx.lineWidth = 10;
    for (let x = -w; x < w * 2; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 90, h);
      ctx.stroke();
    }
  });
}

function getColaTexture(flavor = 'cola') {
  const isLime = flavor === 'lime';
  return cachedTex(`can-${flavor}`, 512, 256, (ctx, w, h) => {
    ctx.fillStyle = isLime ? '#0F8E3F' : '#D41C12';
    ctx.fillRect(0, 0, w, h);

    // Subtle sheen gradient
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.2)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.16)');
    g.addColorStop(0.65, 'rgba(0,0,0,0.05)');
    g.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const drawFace = (cx) => {
      ctx.fillStyle = '#FDF2D6';
      ctx.font = '900 44px Arial Black, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('UNIQ', cx, 85);
      ctx.font = '900 28px Arial Black, sans-serif';
      ctx.fillText('BURGER', cx, 118);

      ctx.fillStyle = isLime ? '#D7FF62' : '#FFB72B';
      ctx.font = '900 40px Arial Black, sans-serif';
      ctx.fillText(isLime ? 'LIME' : 'COLA', cx, 178);

      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '700 14px sans-serif';
      ctx.fillText('330 ml   Serve ice cold', cx, 215);
    };
    drawFace(w * 0.25);
    drawFace(w * 0.75);
  });
}

function getBucketTexture() {
  return cachedTex('bucket', 512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#FDF6E9';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#CE2017';
    for (let x = 0; x < w; x += 48) {
      ctx.fillRect(x, 0, 24, h);
    }
    // Badge
    ctx.fillStyle = '#FDF6E9';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 80, h / 2 - 48, 160, 96, 16);
    ctx.fill();
    ctx.strokeStyle = '#CE2017';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#CE2017';
    ctx.textAlign = 'center';
    ctx.font = '900 32px Arial Black, sans-serif';
    ctx.fillText('UNIQ', w / 2, h / 2 - 4);
    ctx.font = '900 20px Arial Black, sans-serif';
    ctx.fillText('CRUNCH', w / 2, h / 2 + 24);
  });
}

export function getScaleDialTexture() {
  return cachedTex('scale-dial', 512, 512, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = '#FDF6E9';
    ctx.beginPath();
    ctx.arc(cx, cy, 246, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2B130C';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 232, 0, Math.PI * 2);
    ctx.stroke();

    // Ticks around 0..3000g (0 at top, clockwise)
    for (let i = 0; i < 60; i++) {
      const ang = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const major = i % 5 === 0;
      const r1 = major ? 182 : 196;
      const r2 = 216;
      ctx.strokeStyle = '#2B130C';
      ctx.lineWidth = major ? 5 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
      ctx.stroke();
    }

    const labels = [
      { g: 0, text: '0' },
      { g: 500, text: '500' },
      { g: 1000, text: '1 kg' },
      { g: 1500, text: '1.5' },
      { g: 2000, text: '2 kg' },
      { g: 2500, text: '2.5' },
    ];
    ctx.fillStyle = '#2B130C';
    ctx.font = '900 28px Arial Black, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    labels.forEach(({ g, text }) => {
      const ang = (g / 3000) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(text, cx + Math.cos(ang) * 145, cy + Math.sin(ang) * 145);
    });

    // Small brand mark
    ctx.fillStyle = '#CF1F14';
    ctx.font = '900 22px Arial Black, sans-serif';
    ctx.fillText('UNIQ', cx, cy + 56);
    ctx.font = '900 15px Arial Black, sans-serif';
    ctx.fillText('BURGER', cx, cy + 76);
  });
}

function getBagFrontTexture() {
  return cachedTex('bag-front', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#D9AA73';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(90,50,15,0.05)' : 'rgba(255,240,210,0.06)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    ctx.fillStyle = '#D42217';
    ctx.textAlign = 'center';
    ctx.font = '900 112px Arial Black, sans-serif';
    ctx.fillText('UNIQ', w / 2, h / 2 - 8);
    ctx.font = '900 76px Arial Black, sans-serif';
    ctx.fillText('BURGER', w / 2, h / 2 + 72);
    // Bun bar
    ctx.beginPath();
    ctx.roundRect(w / 2 - 150, h / 2 + 95, 300, 32, 16);
    ctx.fill();
  });
}

function getPizzaBoxTexture() {
  return cachedTex('pizzabox', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#DFC39B';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#C4A072';
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    ctx.fillStyle = '#2B130C';
    ctx.textAlign = 'center';
    ctx.font = '900 28px Arial Black, sans-serif';
    ctx.fillText('STILL TOO HOT TO TOUCH', w / 2, h - 55);

    ctx.fillStyle = '#CF1F14';
    ctx.font = '900 54px Arial Black, sans-serif';
    ctx.fillText('UNIQ BURGER', w / 2, 100);
  });
}

// Build one of the 11 burger layers
export function buildBurgerLayer(key) {
  const group = new THREE.Group();
  let height = 0.24;

  switch (key) {
    case 'bottomBun': {
      const geo = new THREE.CylinderGeometry(1.12, 1.04, 0.36, 36);
      const mat = new THREE.MeshStandardMaterial({ map: getBunTexture(), roughness: 0.65 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      // Toasted top surface
      const topDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 0.04, 32),
        new THREE.MeshStandardMaterial({ color: '#E8B06B', roughness: 0.8 })
      );
      topDisc.position.y = 0.17;
      group.add(topDisc);
      height = 0.36;
      break;
    }
    case 'patty1':
    case 'patty2': {
      const geo = new THREE.CylinderGeometry(1.16, 1.14, 0.28, 36);
      const mat = new THREE.MeshStandardMaterial({
        map: getPattyTexture(),
        roughness: 0.72,
        metalness: 0.05,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      height = 0.28;
      break;
    }
    case 'cheese1':
    case 'cheese2': {
      const cheeseMat = new THREE.MeshStandardMaterial({
        color: '#FFA812',
        roughness: 0.32,
        metalness: 0.02,
      });
      const slice = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.055, 1.88), cheeseMat);
      slice.rotation.y = key === 'cheese1' ? 0.32 : 0.88;
      slice.castShadow = true;
      group.add(slice);
      // Draped melting corners
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + (key === 'cheese1' ? 0.32 : 0.88) + Math.PI / 4;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 8), cheeseMat);
        tip.position.set(Math.cos(ang) * 1.18, -0.07, Math.sin(ang) * 1.18);
        tip.rotation.x = Math.PI;
        group.add(tip);
      }
      height = 0.065;
      break;
    }
    case 'pickles': {
      const pickleMat = new THREE.MeshStandardMaterial({ color: '#4B7421', roughness: 0.35 });
      const rimMat = new THREE.MeshStandardMaterial({ color: '#7AA13F', roughness: 0.4 });
      const offsets = [
        [-0.55, 0.3],
        [0.52, 0.35],
        [-0.1, -0.55],
        [0.45, -0.45],
      ];
      offsets.forEach(([x, z], idx) => {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 20), pickleMat);
        disc.position.set(x, 0.01 * idx, z);
        disc.rotation.z = (idx - 1.5) * 0.08;
        disc.castShadow = true;
        group.add(disc);
        const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.095, 16), rimMat);
        inner.position.copy(disc.position);
        group.add(inner);
      });
      height = 0.1;
      break;
    }
    case 'onion': {
      const onionMat = new THREE.MeshStandardMaterial({ color: '#FAF5EE', roughness: 0.3 });
      const ringPositions = [
        [-0.35, 0.2, 0.46],
        [0.4, -0.15, 0.42],
        [-0.05, -0.42, 0.38],
      ];
      ringPositions.forEach(([x, z, r]) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.065, 10, 28), onionMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(x, 0, z);
        ring.castShadow = true;
        group.add(ring);
      });
      height = 0.11;
      break;
    }
    case 'tomato': {
      const tomMat = new THREE.MeshStandardMaterial({ color: '#DC2316', roughness: 0.24 });
      const coreMat = new THREE.MeshStandardMaterial({ color: '#EF6249', roughness: 0.2 });
      [
        [-0.38, 0.12],
        [0.38, -0.12],
      ].forEach(([x, z], idx) => {
        const slab = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 24), tomMat);
        slab.position.set(x, idx * 0.02, z);
        slab.rotation.z = idx === 0 ? 0.05 : -0.05;
        slab.castShadow = true;
        group.add(slab);
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.125, 16), coreMat);
        core.position.copy(slab.position);
        core.rotation.copy(slab.rotation);
        group.add(core);
      });
      height = 0.13;
      break;
    }
    case 'ketchup': {
      const kMat = new THREE.MeshStandardMaterial({ color: '#BC120B', roughness: 0.15 });
      const blob = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 0.06, 24), kMat);
      group.add(blob);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const drip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), kMat);
        drip.position.set(Math.cos(a) * 0.88, -0.04, Math.sin(a) * 0.88);
        group.add(drip);
      }
      height = 0.07;
      break;
    }
    case 'lettuceMayo': {
      const letMat = new THREE.MeshStandardMaterial({ color: '#58A829', roughness: 0.5 });
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), letMat);
        leaf.scale.set(1.3, 0.35, 1.1);
        leaf.position.set(Math.cos(a) * 0.72, (i % 2) * 0.04, Math.sin(a) * 0.72);
        leaf.rotation.set(0.2 * (i % 3), a, 0.15);
        leaf.castShadow = true;
        group.add(leaf);
      }
      const mayo = new THREE.Mesh(
        new THREE.CylinderGeometry(0.74, 0.82, 0.08, 20),
        new THREE.MeshStandardMaterial({ color: '#FFF6DC', roughness: 0.2 })
      );
      mayo.position.y = 0.07;
      group.add(mayo);
      height = 0.18;
      break;
    }
    case 'topBun': {
      const domeGeo = new THREE.SphereGeometry(1.14, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.52);
      const bunMat = new THREE.MeshStandardMaterial({ map: getBunTexture(), roughness: 0.55 });
      const dome = new THREE.Mesh(domeGeo, bunMat);
      dome.scale.set(1, 0.62, 1);
      dome.position.y = -0.02;
      dome.castShadow = true;
      group.add(dome);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.13, 1.13, 0.06, 32), bunMat);
      base.position.y = -0.02;
      group.add(base);
      // Sesame seeds
      const seedMat = new THREE.MeshStandardMaterial({ color: '#FFF3D1', roughness: 0.5 });
      const seedGeo = new THREE.SphereGeometry(0.036, 8, 6);
      for (let i = 0; i < 42; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = 0.18 + Math.random() * 0.95;
        const r = 1.13;
        const seed = new THREE.Mesh(seedGeo, seedMat);
        seed.scale.set(1.5, 0.6, 0.9);
        seed.position.set(
          Math.sin(phi) * Math.cos(theta) * r,
          Math.cos(phi) * r * 0.62 - 0.01,
          Math.sin(phi) * Math.sin(theta) * r
        );
        seed.lookAt(seed.position.clone().multiplyScalar(2));
        group.add(seed);
      }
      height = 0.55;
      break;
    }
    default:
      break;
  }

  group.userData.height = height;
  return group;
}

export function buildFullBurger(scale = 1) {
  const keys = [
    'bottomBun',
    'patty1',
    'cheese1',
    'patty2',
    'cheese2',
    'pickles',
    'onion',
    'tomato',
    'ketchup',
    'lettuceMayo',
    'topBun',
  ];
  const root = new THREE.Group();
  let y = 0;
  keys.forEach((k) => {
    const layer = buildBurgerLayer(k);
    const h = layer.userData.height || 0.2;
    layer.position.y = y + h * 0.5;
    root.add(layer);
    y += h * 0.88;
  });
  root.scale.setScalar(scale);
  return root;
}

export function buildFriesBoat(scale = 1) {
  const g = new THREE.Group();
  const boatMat = new THREE.MeshStandardMaterial({ color: '#CFA06B', roughness: 0.88 });
  const boat = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.52, 0.62, 4), boatMat);
  boat.rotation.y = Math.PI / 4;
  boat.scale.set(1.1, 1, 0.82);
  boat.position.y = 0.31;
  boat.castShadow = true;
  g.add(boat);

  const fryMat = new THREE.MeshStandardMaterial({ color: '#F5C443', roughness: 0.6 });
  const tipMat = new THREE.MeshStandardMaterial({ color: '#CC8222', roughness: 0.7 });
  for (let i = 0; i < 24; i++) {
    const h = 0.7 + Math.random() * 0.55;
    const fry = new THREE.Mesh(new THREE.BoxGeometry(0.11, h, 0.11), i % 4 === 0 ? tipMat : fryMat);
    fry.position.set((Math.random() - 0.5) * 0.85, 0.52 + h * 0.25, (Math.random() - 0.5) * 0.55);
    fry.rotation.set((Math.random() - 0.5) * 0.5, Math.random() * Math.PI, (Math.random() - 0.5) * 0.5);
    fry.castShadow = true;
    g.add(fry);
  }

  // Ketchup cup
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.26, 20),
    new THREE.MeshStandardMaterial({ color: '#C8CED6', metalness: 0.75, roughness: 0.25 })
  );
  cup.position.set(0.7, 0.13, 0.62);
  cup.castShadow = true;
  g.add(cup);
  const ketchup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.25, 0.04, 20),
    new THREE.MeshStandardMaterial({ color: '#CC160C', roughness: 0.15 })
  );
  ketchup.position.set(0.7, 0.25, 0.62);
  g.add(ketchup);

  g.scale.setScalar(scale);
  return g;
}

export function buildColaCan(flavor = 'cola', scale = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 1.25, 32),
    new THREE.MeshStandardMaterial({
      map: getColaTexture(flavor),
      metalness: 0.35,
      roughness: 0.28,
    })
  );
  body.position.y = 0.68;
  body.castShadow = true;
  g.add(body);

  const metalMat = new THREE.MeshStandardMaterial({ color: '#DCE1E8', metalness: 0.85, roughness: 0.2 });
  const topRim = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.42, 0.08, 32), metalMat);
  topRim.position.y = 1.33;
  g.add(topRim);

  const botRim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.07, 32), metalMat);
  botRim.position.y = 0.04;
  g.add(botRim);

  g.scale.setScalar(scale);
  return g;
}

export function buildChickenBucket(scale = 1) {
  const g = new THREE.Group();
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.58, 1.15, 28),
    new THREE.MeshStandardMaterial({ map: getBucketTexture(), roughness: 0.55 })
  );
  bucket.position.y = 0.58;
  bucket.castShadow = true;
  g.add(bucket);

  const crispMat = new THREE.MeshStandardMaterial({ color: '#C67D24', roughness: 0.85 });
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const piece = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 1), crispMat);
    piece.scale.set(1.2, 0.85, 0.9);
    piece.position.set(Math.cos(ang) * 0.32, 1.12 + (i % 2) * 0.14, Math.sin(ang) * 0.32);
    piece.rotation.set(i, i * 0.7, 0);
    piece.castShadow = true;
    g.add(piece);
  }
  g.scale.setScalar(scale);
  return g;
}

export function buildWing(scale = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#BF6C1C', roughness: 0.82 });
  for (let i = 0; i < 3; i++) {
    const piece = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.45, 6, 12), mat);
    piece.position.set((i - 1) * 0.38, 0.24, (i % 2) * 0.22);
    piece.rotation.set(1.2, i * 0.6, 0.4);
    piece.castShadow = true;
    g.add(piece);
  }
  g.scale.setScalar(scale);
  return g;
}

export function buildNugget(scale = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#D88D2B', roughness: 0.82 });
  for (let i = 0; i < 5; i++) {
    const nug = new THREE.Mesh(new THREE.DodecahedronGeometry(0.23, 1), mat);
    nug.scale.set(1.25, 0.7, 1);
    nug.position.set(Math.cos(i * 1.25) * 0.34, 0.16 + (i === 4 ? 0.2 : 0), Math.sin(i * 1.25) * 0.34);
    nug.castShadow = true;
    g.add(nug);
  }
  g.scale.setScalar(scale);
  return g;
}

export function buildDonut(scale = 1) {
  const g = new THREE.Group();
  const dough = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.2, 16, 28),
    new THREE.MeshStandardMaterial({ color: '#D58F43', roughness: 0.72 })
  );
  dough.rotation.x = Math.PI / 2;
  dough.position.y = 0.2;
  dough.castShadow = true;
  g.add(dough);

  const glaze = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.16, 14, 28, Math.PI * 2),
    new THREE.MeshStandardMaterial({ color: '#3B180E', roughness: 0.2 })
  );
  glaze.rotation.x = Math.PI / 2;
  glaze.position.y = 0.27;
  g.add(glaze);

  const colors = ['#FF4D4D', '#FFD93D', '#6BCB77', '#FFFFFF'];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const sp = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.02, 0.06, 4, 6),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length] })
    );
    sp.position.set(Math.cos(a) * 0.44, 0.42, Math.sin(a) * 0.44);
    sp.rotation.set(Math.PI / 2, 0, a + 0.5);
    g.add(sp);
  }
  g.scale.setScalar(scale);
  return g;
}

export function buildDips(scale = 1) {
  const g = new THREE.Group();
  const dips = [
    { x: -0.45, z: 0.15, color: '#CF1E14' },
    { x: 0.45, z: 0.15, color: '#F5C438' },
    { x: 0, z: -0.35, color: '#FAF2DA' },
  ];
  const cupMat = new THREE.MeshStandardMaterial({ color: '#D3D7DF', metalness: 0.7, roughness: 0.25 });
  dips.forEach(({ x, z, color }) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.24, 18), cupMat);
    cup.position.set(x, 0.12, z);
    cup.castShadow = true;
    g.add(cup);
    const sauce = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.23, 0.03, 18),
      new THREE.MeshStandardMaterial({ color, roughness: 0.2 })
    );
    sauce.position.set(x, 0.23, z);
    g.add(sauce);
  });
  g.scale.setScalar(scale);
  return g;
}

export function buildPizzaSlice(variant = 'pepperoni', scale = 1) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(1.3, -0.48);
  shape.quadraticCurveTo(1.42, 0, 1.3, 0.48);
  shape.closePath();

  const cheeseColor = variant === 'white' ? '#FAF0D1' : '#F6C048';
  const base = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02 }),
    new THREE.MeshStandardMaterial({ color: cheeseColor, roughness: 0.42 })
  );
  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.05;
  base.castShadow = true;
  g.add(base);

  const crust = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 1.0, 12),
    new THREE.MeshStandardMaterial({ color: variant === 'burnt' ? '#703D18' : '#C9853B', roughness: 0.8 })
  );
  crust.rotation.x = Math.PI / 2;
  crust.position.set(1.3, 0.1, 0);
  g.add(crust);

  const topMat = new THREE.MeshStandardMaterial({
    color: variant === 'white' ? '#8C6E52' : '#BA2216',
    roughness: 0.45,
  });
  [
    [0.55, 0.05],
    [0.9, -0.18],
    [0.95, 0.2],
  ].forEach(([x, z]) => {
    const pep = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 14), topMat);
    pep.position.set(x, 0.15, z);
    g.add(pep);
  });

  g.scale.setScalar(scale);
  return g;
}

export function buildPizza(variant = 'pepperoni', scale = 1) {
  const g = new THREE.Group();
  const radius = 1.75;

  // Steel pan
  const pan = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.14, radius + 0.08, 0.06, 40),
    new THREE.MeshStandardMaterial({ color: '#BCC4CE', metalness: 0.72, roughness: 0.3 })
  );
  pan.position.y = 0.02;
  pan.receiveShadow = true;
  g.add(pan);

  const crustColor = variant === 'burnt' ? '#633114' : '#C78038';
  const cheeseColor = variant === 'white' ? '#FCF3DA' : '#F4BA3C';
  const sauceColor = variant === 'white' ? '#EADCC0' : '#BE2114';
  const topColor = variant === 'white' ? '#7E6146' : '#B71F14';

  const makeSlice = (idx) => {
    const s = new THREE.Group();
    const a0 = (idx / 8) * Math.PI * 2;
    const a1 = ((idx + 1) / 8) * Math.PI * 2 - 0.025;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
    shape.absarc(0, 0, radius, a0, a1, false);
    shape.closePath();

    const dough = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015 }),
      new THREE.MeshStandardMaterial({ color: cheeseColor, roughness: 0.42 })
    );
    dough.rotation.x = -Math.PI / 2;
    dough.position.y = 0.06;
    dough.castShadow = true;
    s.add(dough);

    // Outer crust arc segment
    const crust = new THREE.Mesh(
      new THREE.TorusGeometry(radius - 0.06, 0.11, 10, 8, a1 - a0),
      new THREE.MeshStandardMaterial({ color: crustColor, roughness: 0.8 })
    );
    crust.rotation.x = Math.PI / 2;
    crust.rotation.z = -a1;
    crust.position.y = 0.12;
    s.add(crust);

    // Sauce accent + toppings
    const mid = (a0 + a1) / 2;
    [0.65, 1.15].forEach((r, tIdx) => {
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.025, 16),
        new THREE.MeshStandardMaterial({ color: tIdx === 0 && variant === 'burnt' ? sauceColor : topColor, roughness: 0.4 })
      );
      top.position.set(Math.cos(mid + (tIdx - 0.5) * 0.14) * r, 0.16, -Math.sin(mid + (tIdx - 0.5) * 0.14) * r);
      s.add(top);
    });

    // Basil leaf
    const basil = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 6),
      new THREE.MeshStandardMaterial({ color: '#2F8A36', roughness: 0.5 })
    );
    basil.scale.set(1.4, 0.25, 0.8);
    basil.position.set(Math.cos(mid) * 0.9, 0.17, -Math.sin(mid) * 0.9);
    s.add(basil);

    return s;
  };

  for (let i = 0; i < 7; i++) {
    g.add(makeSlice(i));
  }

  const pulledSlice = makeSlice(7);
  g.add(pulledSlice);
  g.userData.pulledSlice = pulledSlice;

  // Cheese strands connecting pulled slice
  const strandsGroup = new THREE.Group();
  const strandMat = new THREE.MeshStandardMaterial({ color: '#FFE08A', roughness: 0.25 });
  for (let i = 0; i < 5; i++) {
    const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 1, 8), strandMat);
    strand.rotation.z = Math.PI / 2;
    strand.position.set(0.35 + i * 0.22, 0.12, -0.15 - i * 0.12);
    strand.visible = false;
    strandsGroup.add(strand);
  }
  g.add(strandsGroup);
  g.userData.strandsGroup = strandsGroup;

  g.scale.setScalar(scale);
  return g;
}

export function buildComboScene(comboId) {
  const g = new THREE.Group();
  if (comboId === 'combo-double') {
    const burger = buildFullBurger(1.05);
    burger.position.set(-0.9, 0, 0.2);
    g.add(burger);

    const fries = buildFriesBoat(0.95);
    fries.position.set(0.9, 0, 0.1);
    g.add(fries);

    const cola = buildColaCan('cola', 1.0);
    cola.position.set(1.85, 0, -0.3);
    g.add(cola);
  } else if (comboId === 'combo-wheel') {
    const pizza = buildPizza('pepperoni', 0.88);
    pizza.position.set(-0.4, 0.1, 0.2);
    pizza.rotation.x = 0.25;
    g.add(pizza);

    const fries = buildFriesBoat(0.85);
    fries.position.set(1.55, 0, 0.4);
    g.add(fries);

    const lime = buildColaCan('lime', 0.95);
    lime.position.set(1.75, 0, -0.65);
    g.add(lime);
  } else if (comboId === 'combo-crunch') {
    const bucket = buildChickenBucket(1.1);
    bucket.position.set(-0.85, 0, -0.1);
    g.add(bucket);

    const wings = buildWing(1.0);
    wings.position.set(0.45, 0, 0.55);
    g.add(wings);

    const fries = buildFriesBoat(0.9);
    fries.position.set(0.9, 0, -0.35);
    g.add(fries);

    const cola = buildColaCan('cola', 1.0);
    cola.position.set(1.85, 0, 0.1);
    g.add(cola);
  } else {
    const pizza = buildPizza('pepperoni', 0.72);
    pizza.position.set(0, 0.05, -0.5);
    pizza.rotation.x = 0.22;
    g.add(pizza);

    const burger = buildFullBurger(0.85);
    burger.position.set(-1.35, 0, 0.45);
    g.add(burger);

    const bucket = buildChickenBucket(0.8);
    bucket.position.set(1.35, 0, 0.25);
    g.add(bucket);

    const cola = buildColaCan('cola', 0.85);
    cola.position.set(0.25, 0, 0.95);
    g.add(cola);

    const donut = buildDonut(0.85);
    donut.position.set(-0.45, 0, 1.0);
    g.add(donut);
  }
  return g;
}

export function buildKitchenScale() {
  const g = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: '#CC1E14', roughness: 0.35, metalness: 0.1 });

  // Base body
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.75, 1.7), redMat);
  base.position.y = 0.88;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.22, 1.9),
    new THREE.MeshStandardMaterial({ color: '#A5140C', roughness: 0.4 })
  );
  plinth.position.y = 0.11;
  g.add(plinth);

  // Dial bezel & face
  const bezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 0.16, 36),
    new THREE.MeshStandardMaterial({ color: '#D3D7E0', metalness: 0.7, roughness: 0.25 })
  );
  bezel.rotation.x = Math.PI / 2;
  bezel.position.set(0, 0.92, 0.86);
  g.add(bezel);

  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 36),
    new THREE.MeshStandardMaterial({ map: getScaleDialTexture(), roughness: 0.4 })
  );
  face.position.set(0, 0.92, 0.95);
  g.add(face);

  // Needle pivot
  const needlePivot = new THREE.Group();
  needlePivot.position.set(0, 0.92, 0.97);
  const needle = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.56, 0.02),
    new THREE.MeshStandardMaterial({ color: '#CF1E14', roughness: 0.3 })
  );
  needle.position.y = 0.22;
  needlePivot.add(needle);
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16),
    new THREE.MeshStandardMaterial({ color: '#2B130C' })
  );
  cap.rotation.x = Math.PI / 2;
  needlePivot.add(cap);
  g.add(needlePivot);
  g.userData.needlePivot = needlePivot;

  // Steel pan group
  const panGroup = new THREE.Group();
  panGroup.position.y = 1.95;
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.3, 20),
    new THREE.MeshStandardMaterial({ color: '#A5ADB7', metalness: 0.8, roughness: 0.25 })
  );
  stem.position.y = -0.15;
  panGroup.add(stem);

  const pan = new THREE.Mesh(
    new THREE.CylinderGeometry(1.72, 1.35, 0.14, 40),
    new THREE.MeshStandardMaterial({ color: '#D0D6DE', metalness: 0.72, roughness: 0.22 })
  );
  pan.castShadow = true;
  pan.receiveShadow = true;
  panGroup.add(pan);

  const foodHolder = new THREE.Group();
  foodHolder.position.y = 0.07;
  panGroup.add(foodHolder);

  g.add(panGroup);
  g.userData.panGroup = panGroup;
  g.userData.foodHolder = foodHolder;

  return g;
}

export function buildPackingStation() {
  const g = new THREE.Group();

  // Pizza box on bottom
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.34, 2.6),
    new THREE.MeshStandardMaterial({ map: getPizzaBoxTexture(), roughness: 0.85 })
  );
  box.position.y = 0.17;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);
  g.userData.pizzaBox = box;

  // Paper bag
  const bagGroup = new THREE.Group();
  bagGroup.position.set(0, 0.34, 0);
  const bagBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 2.1, 1.05),
    new THREE.MeshStandardMaterial({ map: getBagFrontTexture(), roughness: 0.88 })
  );
  bagBody.position.y = 1.05;
  bagBody.castShadow = true;
  bagGroup.add(bagBody);

  // Folded top flap
  const flap = new THREE.Mesh(
    new THREE.BoxGeometry(1.77, 0.32, 0.55),
    new THREE.MeshStandardMaterial({ color: '#C6965E', roughness: 0.88 })
  );
  flap.position.set(0, 2.1, 0);
  bagGroup.add(flap);
  bagGroup.userData.flap = flap;

  // Seal sticker
  const sealTex = cachedTex('seal-badge', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#33120D';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FDF2D6';
    ctx.lineWidth = 6;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 98, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#FDF2D6';
    ctx.textAlign = 'center';
    ctx.font = '900 58px Arial Black, sans-serif';
    ctx.fillText('UNIQ', w / 2, h / 2 + 12);
    ctx.font = '700 22px sans-serif';
    ctx.fillText('SEALED HOT', w / 2, h / 2 + 52);
  });
  const seal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.04, 28),
    new THREE.MeshStandardMaterial({ map: sealTex, roughness: 0.4 })
  );
  seal.rotation.x = Math.PI / 2;
  seal.position.set(0, 2.02, 0.54);
  seal.scale.setScalar(0.01);
  seal.visible = false;
  bagGroup.add(seal);
  bagGroup.userData.seal = seal;

  g.add(bagGroup);
  g.userData.bagGroup = bagGroup;

  return g;
}

export function buildModelByName(name, scale = 1) {
  switch (name) {
    case 'burger':
      return buildFullBurger(scale);
    case 'fries':
      return buildFriesBoat(scale);
    case 'cola':
      return buildColaCan('cola', scale);
    case 'lime':
      return buildColaCan('lime', scale);
    case 'pizza':
      return buildPizza('pepperoni', scale * 0.72);
    case 'slice':
      return buildPizzaSlice('pepperoni', scale);
    case 'bucket':
      return buildChickenBucket(scale);
    case 'wings':
      return buildWing(scale);
    case 'nuggets':
      return buildNugget(scale);
    case 'donut':
      return buildDonut(scale);
    case 'dips':
      return buildDips(scale);
    case 'combo':
      return buildComboScene('combo-double');
    default:
      return buildFullBurger(scale);
  }
}
