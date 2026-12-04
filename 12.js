(function (App) {
  const { PI, rnd, cl, runtime } = App;
  const { sc, M, add, tmp } = App;

  // ========== 1. 隨機挑選北側草地空位 ==========
  const TREE_RADIUS = 1.45;
  function pickTreeSpot() {
    const clumps = (App.stage && App.stage.clumps) || [];
    const trees = (App.stage && App.stage.trees) || [];
    const easelPos = App.easel && App.easel.group ? App.easel.group.position : null;

    for (let pass = 0; pass < 2; pass++) {
      const minClump = pass === 0 ? 1.4 : 0.7;
      for (let i = 0; i < 250; i++) {
        const a = rnd(0, PI * 2), d = Math.sqrt(Math.random()) * 8.2;
        const x = Math.cos(a) * d, z = Math.sin(a) * d;
        if (x < -6.6 || z > 1.4) continue;
        if (Math.hypot(x + 3.9, z - 0.75) < 2.0) continue; // 保留小屋門口動線
        if (easelPos && Math.hypot(x - easelPos.x, z - easelPos.z) < 2.2) continue;
        if (trees.some(t => Math.hypot(x - t.g.position.x, z - t.g.position.z) < 2.2)) continue;
        if (!App.free(x, z, TREE_RADIUS)) continue;
        if (clumps.some(c => Math.hypot(x - c.x, z - c.z) < minClump)) continue;
        return [x, z];
      }
    }
    return [2.2, -2.6];
  }

  const [TX, TZ] = pickTreeSpot();

  // ========== 2. 聖誕樹主物件（日系柔和可愛風） ==========
  const treeGrp = new THREE.Group();
  treeGrp.position.set(TX, 0, TZ);
  treeGrp.rotation.y = rnd(0, PI * 2);
  treeGrp.visible = false;
  sc.add(treeGrp);

  if (typeof App.addObstacle === 'function') {
    App.addObstacle(TX, TZ, TREE_RADIUS, () => treeGrp.visible);
  }

  const skirtMat = M(0xfbf4e9);
  add(new THREE.CylinderGeometry(1.18, 1.24, 0.04, 28), skirtMat, 0, 0.02, 0, treeGrp);
  add(new THREE.CylinderGeometry(0.18, 0.25, 1.0, 12), M(0x8c5e3c), 0, 0.5, 0, treeGrp);

  const foliageBase = [0x4ca66b, 0x56b474, 0x62c280, 0x70cf8c];
  const foliageMats = foliageBase.map(c => M(c, { roughness: 0.92 }));
  const layers = [
    { r: 1.30, h: 1.10, y: 1.45 },
    { r: 1.06, h: 1.00, y: 2.02 },
    { r: 0.80, h: 0.90, y: 2.55 },
    { r: 0.52, h: 0.78, y: 3.04 }
  ];
  layers.forEach((L, i) => {
    add(new THREE.ConeGeometry(L.r, L.h, 22), foliageMats[i], 0, L.y, 0, treeGrp);
  });

  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? 0.24 : 0.105;
    const ang = i * PI / 5 - PI / 2;
    const sx = Math.cos(ang) * rad, sy = Math.sin(ang) * rad;
    if (i === 0) starShape.moveTo(sx, sy);
    else starShape.lineTo(sx, sy);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSize: 0.018,
    bevelThickness: 0.018,
    bevelSegments: 2
  });
  starGeo.center();
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffe066,
    roughness: 0.35,
    emissive: 0xffcf40,
    emissiveIntensity: 0.25
  });
  const starMesh = add(starGeo, starMat, 0, 3.58, 0, treeGrp);

  const ornCols = [0xff9aa2, 0xffe082, 0x8ecae6, 0xc7a8ff, 0xfff8f0];
  const ornMats = ornCols.map(c => M(c, { roughness: 0.4 }));
  const ornGeo = new THREE.SphereGeometry(0.075, 12, 10);
  layers.forEach((L, li) => {
    const cnt = 6 - li;
    for (let j = 0; j < cnt; j++) {
      const u = 0.2 + (j % 2) * 0.22;
      const y = (L.y - L.h / 2) + u * L.h;
      const r = L.r * (1 - u) + 0.02;
      const a = (j / cnt) * PI * 2 + li * 0.7;
      add(ornGeo, ornMats[(li + j) % ornMats.length], Math.cos(a) * r, y, Math.sin(a) * r, treeGrp);
    }
  });

  const fairyLights = [];
  const bulbGeo = new THREE.SphereGeometry(0.042, 8, 8);
  const bulbCols = [0xffe08a, 0xffb3c1, 0xa8e6cf, 0xfff3b0];
  for (let i = 0; i < 28; i++) {
    const t = i / 27;
    const y = 0.98 + t * 2.25;
    const L = layers.find(q => y >= q.y - q.h / 2 && y <= q.y + q.h / 2) || layers[3];
    const r = L.r * (1 - (y - (L.y - L.h / 2)) / L.h) + 0.035;
    const a = t * PI * 7.5;
    const col = bulbCols[i % bulbCols.length];
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.3,
      emissive: col,
      emissiveIntensity: 0.1
    });
    const m = add(bulbGeo, mat, Math.cos(a) * r, y, Math.sin(a) * r, treeGrp);
    m.castShadow = false;
    fairyLights.push({ mat, ph: i * 0.55 });
  }

  const treeLamp = new THREE.PointLight(0xffdca0, 0, 6.5, 1.6);
  treeLamp.position.set(0, 1.85, 0.35);
  treeGrp.add(treeLamp);

  // ========== 3. 每日 +1 禮物盒（1～31 個堆在樹下） ==========
  let seed = 1225;
  function srnd() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const boxCols = [0xf27d8b, 0x7fd4b3, 0xffd97d, 0x82c4f8, 0xc6a8f5, 0xffa87a];
  const ribCols = [0xfff8f0, 0xe0566b, 0xffd166, 0x4ea8de];
  const boxMats = boxCols.map(c => M(c, { roughness: 0.72 }));
  const ribMats = ribCols.map(c => M(c, { roughness: 0.55 }));

  function createGiftMesh(w, h, d, bMat, rMat) {
    const g = new THREE.Group();
    const bodyH = h * 0.82;
    const lidH = h * 0.2;
    add(new THREE.BoxGeometry(w, bodyH, d), bMat, 0, bodyH / 2, 0, g);
    add(new THREE.BoxGeometry(w * 1.06, lidH, d * 1.06), bMat, 0, h - lidH / 2, 0, g);

    const rw = Math.min(w, d) * 0.2;
    add(new THREE.BoxGeometry(w * 1.08, h * 1.02, rw), rMat, 0, h * 0.51, 0, g);
    add(new THREE.BoxGeometry(rw, h * 1.02, d * 1.08), rMat, 0, h * 0.51, 0, g);
    [-1, 1].forEach(q => {
      const loop = add(new THREE.TorusGeometry(rw * 0.45, rw * 0.16, 6, 10), rMat, q * rw * 0.45, h + rw * 0.28, 0, g);
      loop.rotation.y = q * 0.35;
      loop.rotation.x = 0.2;
    });
    add(new THREE.SphereGeometry(rw * 0.26, 8, 6), rMat, 0, h + rw * 0.2, 0, g);
    return g;
  }

  const gifts = [];
  const placed = [];

  for (let i = 0; i < 16; i++) {
    const inner = i < 6;
    const ringCount = inner ? 6 : 10;
    const ringIdx = inner ? i : i - 6;
    const baseAng = (ringIdx / ringCount) * PI * 2 + (inner ? 0.15 : 0.45);
    const w = (inner ? 0.30 : 0.33) + srnd() * 0.07;
    const d = (inner ? 0.29 : 0.32) + srnd() * 0.07;
    const h = (inner ? 0.23 : 0.25) + srnd() * 0.08;
    const rad = (inner ? 0.56 : 0.98) + (srnd() - 0.5) * 0.08;
    const ang = baseAng + (srnd() - 0.5) * 0.14;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;
    const baseY = 0.04;

    const g = createGiftMesh(w, h, d, boxMats[i % boxMats.length], ribMats[(i * 3 + 1) % ribMats.length]);
    g.position.set(x, baseY, z);
    g.rotation.y = srnd() * PI * 2;
    g.visible = false;
    treeGrp.add(g);
    gifts.push(g);
    placed.push({ x, z, w, d, topY: baseY + h });
  }

  const l2Order = [6, 8, 10, 12, 14, 0, 2, 4, 7, 11, 15];
  for (let i = 0; i < 11; i++) {
    const b = placed[l2Order[i]];
    const w = b.w * 0.76;
    const d = b.d * 0.76;
    const h = 0.19 + srnd() * 0.05;
    const x = b.x + (srnd() - 0.5) * 0.04;
    const z = b.z + (srnd() - 0.5) * 0.04;
    const baseY = b.topY;

    const idx = 16 + i;
    const g = createGiftMesh(w, h, d, boxMats[(idx + 2) % boxMats.length], ribMats[idx % ribMats.length]);
    g.position.set(x, baseY, z);
    g.rotation.y = srnd() * PI * 2;
    g.visible = false;
    treeGrp.add(g);
    gifts.push(g);
    placed.push({ x, z, w, d, topY: baseY + h });
  }

  const l3Order = [16, 17, 18, 19];
  for (let i = 0; i < 4; i++) {
    const b = placed[l3Order[i]];
    const w = b.w * 0.78;
    const d = b.d * 0.78;
    const h = 0.16 + srnd() * 0.04;
    const x = b.x + (srnd() - 0.5) * 0.03;
    const z = b.z + (srnd() - 0.5) * 0.03;
    const baseY = b.topY;

    const idx = 27 + i;
    const g = createGiftMesh(w, h, d, boxMats[(idx + 4) % boxMats.length], ribMats[(idx + 1) % ribMats.length]);
    g.position.set(x, baseY, z);
    g.rotation.y = srnd() * PI * 2;
    g.visible = false;
    treeGrp.add(g);
    gifts.push(g);
    placed.push({ x, z, w, d, topY: baseY + h });
  }

  let curDayCount = -1;
  function syncDecember() {
    const t = App.getMonthTarget();
    const active = t.month === 12;
    treeGrp.visible = active;
    if (!active) {
      curDayCount = -1;
      return;
    }

    const count = cl(t.day, 1, 31);
    if (count === curDayCount) return;
    curDayCount = count;
    gifts.forEach((g, i) => { g.visible = i < count; });
  }
  syncDecember();
  App.onMonthObjChange(syncDecember);

  // ========== 4. 夜晚燈光與下雪效果掛鉤 ==========
  App.onNightUpdate((dt, w, LV) => {
    syncDecember();
    if (!treeGrp.visible) return;

    const tm = runtime.tm;
    const snowF = w && w.s ? 0.65 : 0;
    foliageMats.forEach((m, i) => {
      m.color.set(foliageBase[i]).lerp(tmp.set(0xf3f7fa), snowF);
    });
    skirtMat.color.set(0xfbf4e9).lerp(tmp.set(0xffffff), snowF * 0.7);

    starMat.emissiveIntensity = 0.25 + 1.1 * LV;
    starMesh.rotation.y = tm * 0.6;
    treeLamp.intensity = 1.45 * LV;

    fairyLights.forEach(f => {
      const tw = 0.55 + 0.45 * Math.sin(tm * 3.0 + f.ph);
      f.mat.emissiveIntensity = 0.08 + 1.6 * LV * tw;
    });
  });

  App.registerMonthObject(12, { name: '聖誕樹', file: '12.js', group: treeGrp, sync: syncDecember });

  App.december = {
    group: treeGrp,
    gifts,
    setDay(d) {
      App.S.objMode = 'manual';
      App.S.objMonth = 12;
      App.S.objDay = cl(Math.round(d), 1, 31);
      App.emitMonthObjChange();
      App.emitSyncUI();
    },
    getDayCount: () => (treeGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);