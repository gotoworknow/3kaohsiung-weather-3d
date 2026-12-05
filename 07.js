(function (App) {
  const { PI, rnd, cl, runtime } = App;
  const { sc, M, add, tmp } = App;

  // ========== 1. 隨機挑選北側草地空位 ==========
  const CART_RADIUS = 1.60;
  function pickCartSpot() {
    const clumps = (App.stage && App.stage.clumps) || [];
    const trees = (App.stage && App.stage.trees) || [];
    const easelPos = App.easel && App.easel.group ? App.easel.group.position : null;

    const ok = (x, z, minClump) => {
      if (x < -6.2 || z > 1.1) return false;
      if (Math.hypot(x + 3.9, z - 0.75) < 2.3) return false; // 保留小屋門口動線
      if (easelPos && Math.hypot(x - easelPos.x, z - easelPos.z) < 2.4) return false;
      if (trees.some(t => Math.hypot(x - t.g.position.x, z - t.g.position.z) < 2.4)) return false;
      if (!App.free(x, z, CART_RADIUS)) return false;
      if (clumps.some(c => Math.hypot(x - c.x, z - c.z) < minClump)) return false;
      return true;
    };

    for (let pass = 0; pass < 2; pass++) {
      const minClump = pass === 0 ? 1.4 : 0.6;
      for (let i = 0; i < 250; i++) {
        const a = rnd(0, PI * 2), d = Math.sqrt(Math.random()) * 7.8;
        const x = Math.cos(a) * d, z = Math.sin(a) * d;
        if (ok(x, z, minClump)) return [x, z];
      }
    }
    for (let x = -5.5; x <= 6.8; x += 0.8) {
      for (let z = -7.2; z <= 0.9; z += 0.8) {
        if (ok(x, z, 0.3)) return [x, z];
      }
    }
    return [3.6, -2.5];
  }

  const [CX, CZ] = pickCartSpot();

  const julGrp = new THREE.Group();
  julGrp.position.set(CX, 0, CZ);
  julGrp.rotation.y = rnd(-0.4, 0.4);
  julGrp.visible = false;
  sc.add(julGrp);

  if (typeof App.addObstacle === 'function') {
    App.addObstacle(CX, CZ, CART_RADIUS, () => julGrp.visible);
  }

  // ========== 2. 紋理工具：條紋遮陽棚與霜淇淋招牌 ==========
  function mkAwningTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const x = c.getContext('2d');
    for (let i = 0; i < 8; i++) {
      x.fillStyle = i % 2 === 0 ? '#ff9aa8' : '#fff9f0';
      x.fillRect(i * 32, 0, 32, 128);
    }
    return new THREE.CanvasTexture(c);
  }

  function mkCartSignTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const x = c.getContext('2d');
    x.fillStyle = '#fffaf0';
    x.fillRect(0, 0, 512, 192);
    x.strokeStyle = '#ff9aa8';
    x.lineWidth = 12;
    x.strokeRect(8, 8, 496, 176);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#e0566b';
    x.font = 'bold 48px "Noto Sans TC", sans-serif';
    x.fillText('🍦 夏日霜淇淋小車', 256, 72);
    x.fillStyle = '#3b82c4';
    x.font = 'bold 34px "Noto Sans TC", sans-serif';
    x.fillText('芒果冰・紅豆冰・冰棒', 256, 134);
    return new THREE.CanvasTexture(c);
  }

  // ========== 3. 主物件：霜淇淋小推車 + 冰品展示桌 ==========
  const cartGrp = new THREE.Group();
  cartGrp.position.set(-0.72, 0, -0.08);
  julGrp.add(cartGrp);

  const skyBodyMat = M(0x8ed8f8, { roughness: 0.65 });
  const creamMat = M(0xfff9ee, { roughness: 0.78 });
  const woodMat = M(0xc89a64, { roughness: 0.85 });
  const darkWoodMat = M(0x9c6f4e, { roughness: 0.88 });
  const coneMat = M(0xe6b573, { roughness: 0.82 });
  const pinkMat = M(0xff9aa8, { roughness: 0.55 });
  const awningMat = new THREE.MeshStandardMaterial({ map: mkAwningTex(), roughness: 0.82 });

  // 小推車底座、車體與桌面（y = 0.78）
  add(new THREE.BoxGeometry(1.42, 0.52, 0.78), skyBodyMat, 0, 0.48, 0, cartGrp);
  add(new THREE.BoxGeometry(1.48, 0.06, 0.84), creamMat, 0, 0.76, 0, cartGrp);
  add(new THREE.BoxGeometry(1.36, 0.06, 0.72), darkWoodMat, 0, 0.21, 0, cartGrp);

  // 正面招牌面板
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.42),
    new THREE.MeshBasicMaterial({ map: mkCartSignTex() })
  );
  signMesh.position.set(0, 0.48, 0.40);
  cartGrp.add(signMesh);

  // 左側推車木輪與右側支撐腳＋推車把手
  [-0.36, 0.36].forEach(z => {
    const wh = add(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 18), creamMat, -0.45, 0.22, z, cartGrp);
    wh.rotation.x = PI / 2;
    add(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 14), woodMat, -0.45, 0.22, z, cartGrp).rotation.x = PI / 2;
    add(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8), darkWoodMat, 0.52, 0.11, z * 0.78, cartGrp);
  });
  // 推車把手
  [-0.28, 0.28].forEach(z => {
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8), darkWoodMat, -0.80, 0.72, z, cartGrp).rotation.z = 0.55;
  });
  add(new THREE.CylinderGeometry(0.024, 0.024, 0.62, 10), pinkMat, -0.89, 0.78, 0, cartGrp).rotation.x = PI / 2;

  // 遮陽棚四柱與斜頂遮陽棚
  [[-0.64, -0.34], [0.64, -0.34], [-0.64, 0.34], [0.64, 0.34]].forEach(p => {
    add(new THREE.CylinderGeometry(0.026, 0.026, 1.08, 8), creamMat, p[0], 1.32, p[1], cartGrp);
  });
  const roof = add(new THREE.BoxGeometry(1.62, 0.07, 0.98), awningMat, 0, 1.88, 0.02, cartGrp);
  roof.rotation.x = 0.12;

  // 遮陽棚頂旋轉巨型霜淇淋招牌
  const topIce = new THREE.Group();
  topIce.position.set(0, 2.02, 0.02);
  cartGrp.add(topIce);
  const bigCone = add(new THREE.ConeGeometry(0.16, 0.36, 14), coneMat, 0, 0.12, 0, topIce);
  bigCone.rotation.x = PI;
  add(new THREE.SphereGeometry(0.16, 14, 12), creamMat, 0, 0.32, 0, topIce);
  add(new THREE.SphereGeometry(0.125, 12, 10), pinkMat, 0, 0.44, 0, topIce);
  add(new THREE.SphereGeometry(0.085, 10, 8), creamMat, 0, 0.55, 0, topIce);
  add(new THREE.SphereGeometry(0.036, 8, 6), M(0xe0566b), 0, 0.63, 0, topIce);

  // 推車檯面左側：粉嫩霜淇淋機與現擠甜筒
  add(new THREE.BoxGeometry(0.32, 0.38, 0.28), pinkMat, -0.46, 0.98, -0.14, cartGrp);
  add(new THREE.BoxGeometry(0.28, 0.16, 0.22), creamMat, -0.46, 1.03, -0.09, cartGrp);
  [-0.52, -0.40].forEach((x, i) => {
    add(new THREE.ConeGeometry(0.038, 0.11, 10), coneMat, x, 0.85, 0.06, cartGrp).rotation.x = PI;
    add(new THREE.SphereGeometry(0.042, 10, 8), i ? pinkMat : creamMat, x, 0.92, 0.06, cartGrp);
  });

  // 夜晚遮陽棚下小暖燈與燈泡串
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xf1e6cc });
  const cartBulbs = [-0.54, -0.18, 0.18, 0.54].map(x => {
    const b = add(new THREE.SphereGeometry(0.038, 8, 6), bulbMat, x, 1.79, 0.44, cartGrp);
    b.castShadow = false;
    return b;
  });
  const cartLamp = new THREE.PointLight(0xffdca0, 0, 6.8, 1.5);
  cartLamp.position.set(0.3, 1.65, 0.45);
  cartGrp.add(cartLamp);

  // 推車右側：木質雙層冰品展示桌（x = +0.84, z = 0）
  const tableGrp = new THREE.Group();
  tableGrp.position.set(0.84, 0, 0.02);
  julGrp.add(tableGrp);
  add(new THREE.BoxGeometry(1.48, 0.05, 1.02), woodMat, 0, 0.48, 0, tableGrp);
  add(new THREE.BoxGeometry(1.44, 0.04, 0.30), creamMat, 0, 0.66, -0.34, tableGrp); // 上層架
  [[-0.66, -0.42], [0.66, -0.42], [-0.66, 0.42], [0.66, 0.42]].forEach(p => {
    add(new THREE.CylinderGeometry(0.035, 0.04, 0.48, 8), darkWoodMat, p[0], 0.24, p[1], tableGrp);
  });
  [-0.64, 0.64].forEach(x => {
    add(new THREE.BoxGeometry(0.04, 0.18, 0.04), darkWoodMat, x, 0.57, -0.34, tableGrp);
  });

  // 推車前側：夏日低長凳（供擺放前排冰品）
  const benchGrp = new THREE.Group();
  benchGrp.position.set(-0.68, 0, 0.66);
  julGrp.add(benchGrp);
  add(new THREE.BoxGeometry(1.56, 0.04, 0.36), woodMat, 0, 0.26, 0, benchGrp);
  [-0.68, 0.68].forEach(x => {
    add(new THREE.BoxGeometry(0.05, 0.26, 0.30), darkWoodMat, x, 0.13, 0, benchGrp);
  });

  // ========== 4. 每日 +1 消暑冰品／冰棒（芒果冰、紅豆冰、冰棒，共 31 份） ==========
  const bowlCols = [0xfff5d6, 0xb8e6ff, 0xffd6e0];
  const bowlMats = bowlCols.map(c => M(c, { roughness: 0.45 }));
  const snowMat = M(0xfffdf8, { roughness: 0.85 });
  const mangoSnowMat = M(0xffe99c, { roughness: 0.82 });
  const mangoCubeMat = M(0xffb703, { roughness: 0.48 });
  const mangoDarkMat = M(0xff9f1c, { roughness: 0.5 });
  const redBeanMat = M(0x8c2f39, { roughness: 0.55 });
  const matchaIceMat = M(0xb7e4a8, { roughness: 0.82 });
  const mintMat = M(0x52b768, { roughness: 0.65 });
  const spoonMat = M(0xdadde2, { roughness: 0.3, metalness: 0.5 });

  // 4-1 芒果冰
  function mkMangoIce(variant) {
    const g = new THREE.Group();
    add(new THREE.CylinderGeometry(0.108, 0.062, 0.062, 14), bowlMats[variant % 3], 0, 0.031, 0, g);
    add(new THREE.SphereGeometry(0.088, 12, 10), mangoSnowMat, 0, 0.068, 0, g).scale.y = 0.82;
    // 金黃芒果塊
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2 + variant * 0.4;
      const r = i % 2 ? 0.048 : 0.064;
      const c = add(new THREE.BoxGeometry(0.030, 0.024, 0.030), i % 2 ? mangoCubeMat : mangoDarkMat, Math.cos(a) * r, 0.085, Math.sin(a) * r, g);
      c.rotation.set(a * 0.3, a, 0.2);
    }
    // 頂部冰淇淋球與薄荷葉、湯匙
    add(new THREE.SphereGeometry(0.034, 10, 8), snowMat, 0, 0.132, 0, g);
    add(new THREE.BoxGeometry(0.024, 0.008, 0.014), mintMat, 0.018, 0.164, 0, g).rotation.z = -0.35;
    add(new THREE.BoxGeometry(0.012, 0.09, 0.006), spoonMat, 0.065, 0.085, 0.04, g).rotation.z = -0.55;
    return g;
  }

  // 4-2 紅豆冰
  function mkRedBeanIce(variant) {
    const g = new THREE.Group();
    add(new THREE.CylinderGeometry(0.108, 0.062, 0.062, 14), bowlMats[(variant + 1) % 3], 0, 0.031, 0, g);
    add(new THREE.SphereGeometry(0.088, 12, 10), variant % 2 ? snowMat : matchaIceMat, 0, 0.068, 0, g).scale.y = 0.85;
    // 煉乳頂冠與蜜紅豆粒
    add(new THREE.SphereGeometry(0.050, 10, 8), creamMat, 0, 0.118, 0, g).scale.y = 0.55;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2;
      const r = i === 0 ? 0.012 : 0.046;
      add(new THREE.SphereGeometry(0.016, 8, 6), redBeanMat, Math.cos(a) * r, i === 0 ? 0.145 : 0.112, Math.sin(a) * r, g);
    }
    // 兩顆白玉小湯圓與湯匙
    add(new THREE.SphereGeometry(0.018, 8, 6), snowMat, -0.042, 0.115, 0.035, g);
    add(new THREE.SphereGeometry(0.018, 8, 6), pinkMat, 0.042, 0.115, 0.035, g);
    add(new THREE.BoxGeometry(0.012, 0.09, 0.006), spoonMat, -0.065, 0.085, 0.04, g).rotation.z = 0.55;
    return g;
  }

  // 4-3 冰棒（立於小杯座內：西瓜／芒果／蘇打藍／抹茶牛奶輪替）
  const popColors = [0xff6b7a, 0xffd166, 0x7ec8ff, 0x9be7a8];
  const popMats = popColors.map(c => M(c, { roughness: 0.4 }));
  const cupMat = M(0xfff4e6, { roughness: 0.55 });
  const seedMat = M(0x3b2e2a, { roughness: 0.6 });

  function mkPopsicle(variant) {
    const g = new THREE.Group();
    const kind = variant % 4;
    // 可愛小冰棒座杯
    add(new THREE.CylinderGeometry(0.042, 0.034, 0.046, 12), cupMat, 0, 0.023, 0, g);
    const p = new THREE.Group();
    p.position.set(0, 0.035, 0);
    p.rotation.z = (variant % 2 ? 1 : -1) * 0.14;
    g.add(p);

    // 木棍與冰棒本體
    add(new THREE.BoxGeometry(0.016, 0.065, 0.007), woodMat, 0, 0.03, 0, p);
    add(new THREE.BoxGeometry(0.072, 0.095, 0.026), popMats[kind], 0, 0.105, 0, p);
    const topCap = add(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 12), popMats[kind], 0, 0.152, 0, p);
    topCap.rotation.x = PI / 2;

    if (kind === 0) {
      // 西瓜冰棒加上綠色瓜皮邊與小黑籽
      add(new THREE.BoxGeometry(0.073, 0.020, 0.027), mintMat, 0, 0.066, 0, p);
      [[-0.016, 0.115], [0.016, 0.125], [0, 0.142]].forEach(sd => {
        add(new THREE.SphereGeometry(0.005, 6, 6), seedMat, sd[0], sd[1], 0.014, p);
      });
    } else {
      // 奶油白夾心條紋
      add(new THREE.BoxGeometry(0.074, 0.022, 0.027), creamMat, 0, 0.095, 0, p);
    }
    return g;
  }

  // 31 個擺放位置：推車檯面 5 ＋ 展示桌面上層 5 ＋ 展示桌面三排 15 ＋ 前排長凳 6 = 31 格
  const slots = [];
  // 推車檯面 (5)
  [[-0.48, 0.22], [-0.20, 0.22], [0.08, 0.22], [0.36, 0.22], [0.42, -0.14]].forEach(p => {
    slots.push({ parent: cartGrp, x: p[0], y: 0.79, z: p[1] });
  });
  // 展示桌上層 (5)
  [-0.56, -0.28, 0, 0.28, 0.56].forEach(x => {
    slots.push({ parent: tableGrp, x, y: 0.68, z: -0.34 });
  });
  // 展示桌主桌面 3 排 x 5 列 (15)
  [-0.04, 0.20, 0.44].forEach(z => {
    [-0.56, -0.28, 0, 0.28, 0.56].forEach(x => {
      slots.push({ parent: tableGrp, x, y: 0.505, z });
    });
  });
  // 前排低長凳 (6)
  [-0.65, -0.39, -0.13, 0.13, 0.39, 0.65].forEach(x => {
    slots.push({ parent: benchGrp, x, y: 0.28, z: 0 });
  });

  // 依序交錯產生 31 份冰品（芒果冰 → 紅豆冰 → 冰棒）
  const items = [];
  for (let i = 0; i < 31; i++) {
    const s = slots[i];
    const kind = i % 3;
    const variant = Math.floor(i / 3);
    const mesh = kind === 0 ? mkMangoIce(variant)
      : kind === 1 ? mkRedBeanIce(variant)
      : mkPopsicle(variant);
    mesh.position.set(s.x, s.y, s.z);
    mesh.rotation.y = ((i * 0.95) % (PI * 2));
    mesh.visible = false;
    s.parent.add(mesh);
    items.push(mesh);
  }

  // ========== 5. 月份／日期切換與夜晚燈光連動 ==========
  let curDayCount = -1;

  function syncJuly() {
    const t = App.getMonthTarget();
    const active = t.month === 7;
    julGrp.visible = active;
    if (!active) {
      curDayCount = -1;
      return;
    }

    const count = cl(t.day, 1, items.length);
    if (count === curDayCount) return;
    curDayCount = count;
    items.forEach((m, i) => { m.visible = i < count; });
  }
  syncJuly();
  App.onMonthObjChange(syncJuly);

  App.onNightUpdate((dt, w, LV) => {
    syncJuly();
    if (!julGrp.visible) return;

    const tm = runtime.tm;
    topIce.rotation.y = tm * 0.65;

    cartLamp.intensity = 1.45 * LV;
    bulbMat.color.set(LV > 0.25 ? 0xffe08a : 0xf1e6cc);
    cartBulbs.forEach((b, idx) => {
      b.scale.setScalar(1 + 0.12 * LV * Math.sin(tm * 3 + idx));
    });

    const snowF = w && w.s ? 0.55 : 0;
    awningMat.color.set(0xffffff).lerp(tmp.set(0xf3f7fa), snowF);
  });

  App.registerMonthObject(7, { name: '霜淇淋小推車', file: '07.js', group: julGrp, sync: syncJuly });

  App.july = {
    group: julGrp,
    items,
    setDay(d) {
      App.S.objMode = 'manual';
      App.S.objMonth = 7;
      App.S.objDay = cl(Math.round(d), 1, items.length);
      App.emitMonthObjChange();
      App.emitSyncUI();
    },
    getDayCount: () => (julGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);