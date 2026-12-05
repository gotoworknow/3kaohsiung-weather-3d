(function (App) {
  const { PI, rnd, cl, runtime } = App;
  const { sc, M, add, tmp } = App;

  // ========== 1. 隨機挑選北側草地空位 ==========
  const CAFE_RADIUS = 1.55;
  function pickCafeSpot() {
    const clumps = (App.stage && App.stage.clumps) || [];
    const trees = (App.stage && App.stage.trees) || [];
    const easelPos = App.easel && App.easel.group ? App.easel.group.position : null;

    const ok = (x, z, minClump) => {
      if (x < -6.2 || z > 1.1) return false;
      if (Math.hypot(x + 3.9, z - 0.75) < 2.3) return false; // 保留小屋門口動線
      if (easelPos && Math.hypot(x - easelPos.x, z - easelPos.z) < 2.4) return false;
      if (trees.some(t => Math.hypot(x - t.g.position.x, z - t.g.position.z) < 2.4)) return false;
      if (!App.free(x, z, CAFE_RADIUS)) return false;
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

  const [CX, CZ] = pickCafeSpot();

  const novGrp = new THREE.Group();
  novGrp.position.set(CX, 0, CZ);
  novGrp.rotation.y = rnd(-0.4, 0.4);
  novGrp.visible = false;
  sc.add(novGrp);

  if (typeof App.addObstacle === 'function') {
    App.addObstacle(CX, CZ, CAFE_RADIUS, () => novGrp.visible);
  }

  // ========== 2. 紋理工具：露天咖啡黑板看板 ==========
  function mkChalkboardTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 320;
    const x = c.getContext('2d');
    x.fillStyle = '#3b4248';
    x.fillRect(0, 0, 256, 320);
    x.strokeStyle = '#c89a64';
    x.lineWidth = 14;
    x.strokeRect(7, 7, 242, 306);

    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#ffe5b4';
    x.font = 'bold 34px "Noto Sans TC", sans-serif';
    x.fillText('☕ 秋日咖啡', 128, 72);
    x.strokeStyle = '#e8b88a';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(42, 112);
    x.lineTo(214, 112);
    x.stroke();

    x.fillStyle = '#fff8ee';
    x.font = '26px "Noto Sans TC", sans-serif';
    x.fillText('手沖熱拿鐵', 128, 165);
    x.fillStyle = '#ffd166';
    x.fillText('現烤奶油可頌', 128, 215);
    x.fillStyle = '#ffb3c6';
    x.font = '22px "Noto Sans TC", sans-serif';
    x.fillText('每日限量手作', 128, 268);
    return new THREE.CanvasTexture(c);
  }

  // ========== 3. 主物件：戶外咖啡小木桌、木椅、黑板與吊燈 ==========
  const deckBase = 0xe3cbb0;
  const deckMat = M(deckBase, { roughness: 0.9 });
  const woodMat = M(0xb9824f, { roughness: 0.82 });
  const darkWoodMat = M(0x825634, { roughness: 0.86 });
  const linenMat = M(0xfff8ec, { roughness: 0.88 });
  const ironMat = M(0x4b4f5c, { roughness: 0.55, metalness: 0.35 });

  // 戶外木露台底座
  add(new THREE.BoxGeometry(2.44, 0.04, 1.66), deckMat, 0, 0.02, 0, novGrp);

  // 戶外咖啡小木桌（表面 topY = 0.568）
  const TABLE_TOP = 0.568;
  const tableGrp = new THREE.Group();
  tableGrp.position.set(0.14, 0, 0);
  novGrp.add(tableGrp);

  add(new THREE.BoxGeometry(1.70, 0.055, 1.06), woodMat, 0, 0.54, 0, tableGrp);
  add(new THREE.BoxGeometry(1.58, 0.012, 0.42), linenMat, 0, 0.57, 0, tableGrp);
  [[-0.72, -0.42], [0.72, -0.42], [-0.72, 0.42], [0.72, 0.42]].forEach(p => {
    add(new THREE.CylinderGeometry(0.036, 0.028, 0.52, 8), darkWoodMat, p[0], 0.28, p[1], tableGrp);
  });
  add(new THREE.BoxGeometry(1.42, 0.035, 0.04), darkWoodMat, 0, 0.16, 0, tableGrp);
  [-0.72, 0.72].forEach(x => {
    add(new THREE.BoxGeometry(0.04, 0.035, 0.82), darkWoodMat, x, 0.16, 0, tableGrp);
  });

  // 兩張木質咖啡椅（置於桌後，不遮擋桌面觀察）與一張小圓凳
  function mkCafeChair(x, z, rotY, cushCol) {
    const ch = new THREE.Group();
    ch.position.set(x, 0.04, z);
    ch.rotation.y = rotY;
    [[-0.13, -0.12], [0.13, -0.12], [-0.13, 0.12], [0.13, 0.12]].forEach(p => {
      add(new THREE.CylinderGeometry(0.018, 0.015, 0.32, 6), darkWoodMat, p[0], 0.16, p[1], ch);
    });
    add(new THREE.BoxGeometry(0.32, 0.035, 0.30), woodMat, 0, 0.32, 0, ch);
    add(new THREE.BoxGeometry(0.26, 0.03, 0.24), M(cushCol, { roughness: 0.85 }), 0, 0.35, 0.01, ch);
    [-0.13, 0.13].forEach(bx => {
      add(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 6), darkWoodMat, bx, 0.49, -0.12, ch);
    });
    add(new THREE.BoxGeometry(0.32, 0.14, 0.03), woodMat, 0, 0.58, -0.12, ch);
    novGrp.add(ch);
  }
  mkCafeChair(-0.22, -0.66, 0.08, 0xe8b88a);
  mkCafeChair(0.50, -0.66, -0.08, 0xd99b66);

  // 前右方小圓凳
  add(new THREE.CylinderGeometry(0.14, 0.14, 0.035, 14), woodMat, 0.88, 0.31, 0.62, novGrp);
  add(new THREE.CylinderGeometry(0.03, 0.06, 0.27, 8), darkWoodMat, 0.88, 0.16, 0.62, novGrp);

  // 左前側立式咖啡小黑板架
  const boardGrp = new THREE.Group();
  boardGrp.position.set(-0.96, 0.04, 0.22);
  boardGrp.rotation.y = 0.42;
  novGrp.add(boardGrp);
  const frontPanel = new THREE.Group();
  frontPanel.rotation.x = -0.16;
  boardGrp.add(frontPanel);
  add(new THREE.BoxGeometry(0.38, 0.54, 0.03), darkWoodMat, 0, 0.31, 0, frontPanel);
  const chalkFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.44),
    new THREE.MeshBasicMaterial({ map: mkChalkboardTex() })
  );
  chalkFace.position.set(0, 0.33, 0.018);
  frontPanel.add(chalkFace);
  const backLeg = add(new THREE.BoxGeometry(0.32, 0.52, 0.025), darkWoodMat, 0, 0.26, -0.14, boardGrp);
  backLeg.rotation.x = 0.28;

  // 咖啡吊燈立柱與夜間暖光
  add(new THREE.CylinderGeometry(0.028, 0.036, 1.82, 8), ironMat, -0.96, 0.95, -0.56, novGrp);
  add(new THREE.BoxGeometry(0.36, 0.035, 0.035), ironMat, -0.80, 1.84, -0.56, novGrp);
  add(new THREE.ConeGeometry(0.16, 0.12, 14), M(0x526b5c), -0.65, 1.76, -0.56, novGrp);
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xf1e6cc });
  const cafeBulb = add(new THREE.SphereGeometry(0.055, 8, 6), lampBulbMat, -0.65, 1.69, -0.56, novGrp);
  cafeBulb.castShadow = false;
  const cafeLamp = new THREE.PointLight(0xffd699, 0, 7.2, 1.5);
  cafeLamp.position.set(0.1, 1.55, -0.1);
  novGrp.add(cafeLamp);

  // ========== 4. 每日 +1：冒著熱氣的咖啡杯／可頌點心（11/1～11/30 共 30 份） ==========
  // 4-1 咖啡杯組（含上升熱氣粒子）
  const cupPalette = [0xfffaf2, 0xa8d5ba, 0xf4d1a6, 0xa6c8e0, 0xf7c5cc];
  const cupMats = cupPalette.map(c => M(c, { roughness: 0.4 }));
  const coffeeCols = [0x6f432a, 0x8c583a, 0xa6744e];
  const coffeeMats = coffeeCols.map(c => M(c, { roughness: 0.35 }));
  const foamMat = M(0xfff9f0, { roughness: 0.7 });
  const steamGeo = new THREE.SphereGeometry(0.022, 8, 6);

  const steamCups = [];
  function mkCoffeeCup(variant, idx) {
    const g = new THREE.Group();
    const cMat = cupMats[variant % cupMats.length];
    const bMat = coffeeMats[variant % coffeeMats.length];

    // 小碟子與咖啡杯身
    add(new THREE.CylinderGeometry(0.086, 0.060, 0.014, 14), cMat, 0, 0.007, 0, g);
    add(new THREE.CylinderGeometry(0.058, 0.042, 0.076, 14), cMat, 0, 0.052, 0, g);
    const handle = add(new THREE.TorusGeometry(0.024, 0.007, 6, 12, PI), cMat, 0.055, 0.054, 0, g);
    handle.rotation.z = -PI / 2;

    // 咖啡液面與奶泡拉花愛心
    add(new THREE.CylinderGeometry(0.052, 0.052, 0.008, 12), bMat, 0, 0.086, 0, g);
    add(new THREE.SphereGeometry(0.014, 8, 6), foamMat, -0.009, 0.091, 0, g).scale.set(1, 0.35, 1.1);
    add(new THREE.SphereGeometry(0.014, 8, 6), foamMat, 0.009, 0.091, 0, g).scale.set(1, 0.35, 1.1);

    // 3 朵冒升的熱氣球
    const puffs = [];
    for (let p = 0; p < 3; p++) {
      const sm = new THREE.Mesh(
        steamGeo,
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false })
      );
      sm.position.set(0, 0.12 + p * 0.06, 0);
      g.add(sm);
      puffs.push({ m: sm, ph: idx * 0.6 + p * 0.33 });
    }
    steamCups.push({ g, puffs });
    return g;
  }

  // 4-2 可頌點心盤
  const crustMats = [
    M(0xe59c46, { roughness: 0.72 }),
    M(0xd98a36, { roughness: 0.72 }),
    M(0xebae5c, { roughness: 0.72 })
  ];
  const ridgeMat = M(0xb86820, { roughness: 0.75 });
  const chocoMat = M(0x5c3824, { roughness: 0.45 });
  const plateMat = M(0xfffaf2, { roughness: 0.45 });

  function mkCroissant(variant) {
    const g = new THREE.Group();
    add(new THREE.CylinderGeometry(0.086, 0.064, 0.014, 14), plateMat, 0, 0.007, 0, g);

    const cr = new THREE.Group();
    cr.position.set(0, 0.036, 0);
    g.add(cr);

    const cMat = crustMats[variant % crustMats.length];
    // 5 節彎月可頌捲（中央飽滿、兩端微彎收尖）
    const segs = [
      [0, 0.008, -0.012, 0.034, 1.15, 0.85, 0.95, 0],
      [-0.034, 0.004, -0.002, 0.028, 1.05, 0.82, 0.9, 0.35],
      [0.034, 0.004, -0.002, 0.028, 1.05, 0.82, 0.9, -0.35],
      [-0.060, -0.002, 0.018, 0.020, 1.15, 0.78, 0.82, 0.72],
      [0.060, -0.002, 0.018, 0.020, 1.15, 0.78, 0.82, -0.72]
    ];
    segs.forEach(s => {
      const m = add(new THREE.SphereGeometry(s[3], 10, 8), cMat, s[0], s[1], s[2], cr);
      m.scale.set(s[4], s[5], s[6]);
      m.rotation.y = s[7];
    });
    // 酥皮摺痕烤色條紋
    [-0.022, 0.022].forEach(x => {
      const band = add(new THREE.TorusGeometry(0.026, 0.005, 6, 10), ridgeMat, x, 0.006, -0.006, cr);
      band.rotation.y = PI / 2;
    });
    // 糖霜或巧克力淋醬點綴
    if (variant % 3 === 1) {
      add(new THREE.SphereGeometry(0.016, 8, 6), foamMat, 0, 0.032, -0.012, cr).scale.set(1.8, 0.25, 1.2);
    } else if (variant % 3 === 2) {
      add(new THREE.SphereGeometry(0.018, 8, 6), chocoMat, 0, 0.030, -0.010, cr).scale.set(1.9, 0.28, 1.1);
    }
    return g;
  }

  // 桌上 6×5 = 30 個不重疊格位，由桌中央向外排序
  const rawSlots = [];
  [-0.38, -0.19, 0, 0.19, 0.38].forEach(z => {
    [-0.65, -0.39, -0.13, 0.13, 0.39, 0.65].forEach(x => {
      rawSlots.push({ x, z });
    });
  });
  rawSlots.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));

  const items = [];
  for (let i = 0; i < 30; i++) {
    const s = rawSlots[i];
    const variant = Math.floor(i / 2);
    const mesh = i % 2 === 0 ? mkCoffeeCup(variant, i) : mkCroissant(variant);
    const onRunner = Math.abs(s.z) <= 0.19;
    mesh.position.set(s.x, TABLE_TOP + (onRunner ? 0.008 : 0), s.z);
    mesh.rotation.y = ((i * 0.83) % (PI * 2));
    mesh.visible = false;
    tableGrp.add(mesh);
    items.push(mesh);
  }

  // ========== 5. 月份／日期切換與咖啡熱氣、夜燈連動 ==========
  let curDayCount = -1;

  function syncNovember() {
    const t = App.getMonthTarget();
    const active = t.month === 11;
    novGrp.visible = active;
    if (!active) {
      curDayCount = -1;
      return;
    }

    const count = cl(t.day, 1, items.length);
    if (count === curDayCount) return;
    curDayCount = count;
    items.forEach((m, i) => { m.visible = i < count; });
  }
  syncNovember();
  App.onMonthObjChange(syncNovember);

  App.onNightUpdate((dt, w, LV) => {
    syncNovember();
    if (!novGrp.visible) return;

    const tm = runtime.tm;

    // 每杯可見咖啡上方的熱氣緩緩裊裊上升
    steamCups.forEach(c => {
      if (!c.g.visible) return;
      c.puffs.forEach(p => {
        const u = (tm * 0.55 + p.ph) % 1;
        p.m.position.y = 0.11 + u * 0.24;
        p.m.position.x = Math.sin(tm * 2.4 + p.ph * 6.0) * 0.018 * (0.4 + u);
        p.m.position.z = Math.cos(tm * 1.9 + p.ph * 6.0) * 0.014 * (0.4 + u);
        p.m.scale.setScalar(0.55 + u * 0.95);
        p.m.material.opacity = (1 - u) * 0.45;
      });
    });

    cafeLamp.intensity = 1.45 * LV;
    lampBulbMat.color.set(LV > 0.25 ? 0xffe08a : 0xf1e6cc);

    const snowF = w && w.s ? 0.55 : 0;
    deckMat.color.set(deckBase).lerp(tmp.set(0xf3f7fa), snowF);
  });

  App.registerMonthObject(11, { name: '戶外咖啡小木桌', file: '11.js', group: novGrp, sync: syncNovember });

  App.november = {
    group: novGrp,
    items,
    setDay(d) {
      App.S.objMode = 'manual';
      App.S.objMonth = 11;
      App.S.objDay = cl(Math.round(d), 1, items.length);
      App.emitMonthObjChange();
      App.emitSyncUI();
    },
    getDayCount: () => (novGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);