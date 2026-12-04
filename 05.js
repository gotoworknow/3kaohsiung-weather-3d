(function (App) {
  const { PI, S, cl, runtime } = App;
  const { sc, M, add, tmp } = App;

  // 精準對齊 stage-base.js 小屋 (-3, 0, -2) 前方牆面（world z = -0.30）
  const mayGrp = new THREE.Group();
  mayGrp.position.set(-3, 0, -0.30);
  mayGrp.visible = false;
  sc.add(mayGrp);

  // ========== 1. 小鎮木屋門廊（木階、斜簷、壁燈與晴天娃娃） ==========
  const woodMat = M(0xc99a6b, { roughness: 0.85 });
  const darkWoodMat = M(0x9c6f4e, { roughness: 0.88 });
  const deckMat = M(0xdcc3a1, { roughness: 0.88 });
  const eaveBase = 0xf5a39b;
  const eaveMat = M(eaveBase, { roughness: 0.9 });
  const whiteMat = M(0xfaf6ee, { roughness: 0.78 });

  // 門廊木階與三根支撐木柱（保留 -1.30 ~ -0.50 大門通道暢通）
  add(new THREE.BoxGeometry(3.92, 0.05, 0.62), deckMat, 0, 0.025, 0.30, mayGrp);
  [-1.88, -0.30, 1.88].forEach(x => {
    add(new THREE.CylinderGeometry(0.05, 0.06, 1.86, 10), woodMat, x, 0.95, 0.56, mayGrp);
    add(new THREE.BoxGeometry(0.14, 0.07, 0.14), darkWoodMat, x, 0.07, 0.56, mayGrp);
  });

  // 門廊雨遮斜簷
  const eaves = add(new THREE.BoxGeometry(4.06, 0.08, 0.72), eaveMat, 0, 1.95, 0.34, mayGrp);
  eaves.rotation.x = 0.24;
  add(new THREE.BoxGeometry(3.96, 0.06, 0.08), woodMat, 0, 1.86, 0.56, mayGrp);

  // 大門上方門廊壁燈（local x = -0.90 對應大門中心）
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xf1e6cc });
  add(new THREE.BoxGeometry(0.14, 0.08, 0.12), M(0x4b4f5c), -0.90, 1.72, 0.06, mayGrp);
  add(new THREE.ConeGeometry(0.16, 0.12, 12), M(0x3f6b5a), -0.90, 1.74, 0.16, mayGrp);
  const porchBulb = add(new THREE.SphereGeometry(0.065, 8, 8), lampBulbMat, -0.90, 1.66, 0.16, mayGrp);
  porchBulb.castShadow = false;
  const porchLamp = new THREE.PointLight(0xffdca0, 0, 6.8, 1.6);
  porchLamp.position.set(-0.90, 1.60, 0.32);
  mayGrp.add(porchLamp);

  // 門廊屋簷下的日系晴天娃娃（隨風搖晃）
  const teruPivot = new THREE.Group();
  teruPivot.position.set(-0.30, 1.83, 0.56);
  mayGrp.add(teruPivot);
  add(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6), whiteMat, 0, -0.07, 0, teruPivot);
  add(new THREE.SphereGeometry(0.075, 12, 10), whiteMat, 0, -0.18, 0, teruPivot);
  add(new THREE.ConeGeometry(0.095, 0.16, 12), whiteMat, 0, -0.29, 0, teruPivot);
  add(new THREE.TorusGeometry(0.045, 0.012, 6, 12), M(0xff8a8a), 0, -0.24, 0, teruPivot).rotation.x = PI / 2;
  [-0.024, 0.024].forEach(x => {
    add(new THREE.SphereGeometry(0.01, 6, 6), M(0x3b2e2a), x, -0.18, 0.07, teruPivot);
  });

  // ========== 2. 門廊雨具架（右側雙層架 + 左側小傘桶 + 門旁壁掛勾） ==========
  // 右側主雨具架（x: -0.20 ~ +1.76, z: 0.05 ~ 0.51, y: 0.05 ~ 0.96，低於窗戶下緣 1.10）
  const rackX = 0.78;
  add(new THREE.BoxGeometry(1.96, 0.04, 0.46), woodMat, rackX, 0.07, 0.28, mayGrp);
  add(new THREE.BoxGeometry(1.88, 0.035, 0.28), woodMat, rackX, 0.36, 0.31, mayGrp);
  add(new THREE.BoxGeometry(1.88, 0.035, 0.14), woodMat, rackX, 0.72, 0.13, mayGrp); // 後排傘架橫框
  [[-0.18, 0.08], [1.74, 0.08], [-0.18, 0.48], [1.74, 0.48]].forEach(p => {
    const h = p[1] < 0.2 ? 0.88 : 0.34;
    add(new THREE.BoxGeometry(0.05, h, 0.05), darkWoodMat, p[0], 0.05 + h / 2, p[1], mayGrp);
  });

  // 左側迷你傘架（x = -1.62, z = 0.24）
  add(new THREE.BoxGeometry(0.46, 0.04, 0.34), woodMat, -1.62, 0.07, 0.24, mayGrp);
  add(new THREE.BoxGeometry(0.46, 0.035, 0.34), darkWoodMat, -1.62, 0.40, 0.24, mayGrp);
  [[-1.82, 0.09], [-1.42, 0.09], [-1.82, 0.39], [-1.42, 0.39]].forEach(p => {
    add(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), darkWoodMat, p[0], 0.23, p[1], mayGrp);
  });

  // 門與窗戶之間的壁掛傘架橫條（x: -0.26 ~ +0.34, y = 1.56）
  add(new THREE.BoxGeometry(0.62, 0.05, 0.06), darkWoodMat, 0.04, 1.56, 0.04, mayGrp);
  [-0.18, 0.04, 0.26].forEach(x => {
    add(new THREE.SphereGeometry(0.022, 8, 6), M(0xf4c44e), x, 1.55, 0.08, mayGrp);
  });

  // 「☔ 門廊雨具架」小木牌
  const signCv = document.createElement('canvas');
  signCv.width = 256;
  signCv.height = 96;
  const sx = signCv.getContext('2d');
  sx.fillStyle = '#fff9ee';
  sx.fillRect(0, 0, 256, 96);
  sx.strokeStyle = '#7ec8ff';
  sx.lineWidth = 8;
  sx.strokeRect(5, 5, 246, 86);
  sx.textAlign = 'center';
  sx.textBaseline = 'middle';
  sx.fillStyle = '#2d6a8a';
  sx.font = 'bold 30px "Noto Sans TC", sans-serif';
  sx.fillText('☔ 門廊雨具架', 128, 50);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.17),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(signCv) })
  );
  signMesh.position.set(1.52, 0.90, 0.14);
  mayGrp.add(signMesh);

  // ========== 3. 每日 +1：折疊傘／雨靴（5/1～5/31 共 31 件） ==========
  const palette = [
    0xff7a8a, 0xffd166, 0x6ec6ff, 0x8be0b0,
    0xc7a8ff, 0xffa66b, 0xff8fab, 0x52b788,
    0x4ea8de, 0xf28482, 0xf6bd60, 0x84a59d,
    0xa0c4ff, 0xfdcb6e, 0xe07a5f, 0x9bf6ff
  ];
  const colorMats = palette.map(c => M(c, { roughness: 0.5 }));
  const silverMat = M(0xdadde2, { roughness: 0.35, metalness: 0.4 });
  const soleMat = M(0xf7f1e3, { roughness: 0.8 });

  // 可愛折疊傘造型
  function mkFoldUmbrella(mat, accentMat, hanging) {
    const g = new THREE.Group();
    if (hanging) {
      // 倒掛壁勾式折疊傘（傘柄朝上勾住）
      const hook = add(new THREE.TorusGeometry(0.028, 0.01, 6, 10, PI), darkWoodMat, 0, 0.01, 0, g);
      hook.rotation.y = PI / 2;
      add(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), darkWoodMat, 0, -0.04, 0, g);
      add(new THREE.CylinderGeometry(0.032, 0.046, 0.30, 10), mat, 0, -0.22, 0, g);
      add(new THREE.CylinderGeometry(0.048, 0.048, 0.032, 10), accentMat, 0, -0.23, 0, g);
      add(new THREE.ConeGeometry(0.022, 0.05, 8), silverMat, 0, -0.39, 0, g).rotation.x = PI;
    } else {
      // 直立於傘架內的折疊傘（圓木把或小彎柄朝上）
      add(new THREE.ConeGeometry(0.022, 0.045, 8), silverMat, 0, 0.022, 0, g).rotation.x = PI;
      add(new THREE.CylinderGeometry(0.045, 0.032, 0.31, 10), mat, 0, 0.19, 0, g);
      add(new THREE.CylinderGeometry(0.048, 0.048, 0.032, 10), accentMat, 0, 0.21, 0, g);
      add(new THREE.CylinderGeometry(0.011, 0.011, 0.08, 8), silverMat, 0, 0.37, 0, g);
      add(new THREE.SphereGeometry(0.028, 10, 8), darkWoodMat, 0, 0.42, 0, g);
    }
    return g;
  }

  // 可愛雙隻雨靴造型
  function mkRainBoots(mat, trimMat) {
    const g = new THREE.Group();
    [-0.042, 0.042].forEach((x, idx) => {
      const b = new THREE.Group();
      b.position.set(x, 0, 0);
      b.rotation.y = idx === 0 ? 0.08 : -0.08;
      // 鞋底
      add(new THREE.CylinderGeometry(0.035, 0.037, 0.024, 10), soleMat, 0, 0.012, 0, b);
      const toeSole = add(new THREE.SphereGeometry(0.034, 10, 8), soleMat, 0, 0.016, 0.028, b);
      toeSole.scale.set(0.96, 0.42, 1.3);
      // 靴筒與圓鞋頭
      add(new THREE.CylinderGeometry(0.037, 0.033, 0.16, 10), mat, 0, 0.10, 0, b);
      const toe = add(new THREE.SphereGeometry(0.035, 10, 8), mat, 0, 0.045, 0.028, b);
      toe.scale.set(0.95, 0.72, 1.32);
      // 撞色靴口滾邊
      add(new THREE.CylinderGeometry(0.039, 0.039, 0.026, 10), trimMat, 0, 0.175, 0, b);
      g.add(b);
    });
    return g;
  }

  // 16 個折疊傘位置（後排傘架 9 + 左側傘架 4 + 壁掛 3）
  const umbSlots = [];
  for (let i = 0; i < 9; i++) {
    umbSlots.push({ x: -0.08 + i * 0.215, y: 0.37, z: 0.13, hang: false, tilt: ((i % 3) - 1) * 0.05 });
  }
  [[-1.70, 0.16], [-1.54, 0.32], [-1.70, 0.32], [-1.54, 0.16]].forEach((p, idx) => {
    umbSlots.push({ x: p[0], y: 0.09, z: p[1], hang: false, tilt: (idx % 2 ? 0.06 : -0.06) });
  });
  [-0.18, 0.04, 0.26].forEach(x => {
    umbSlots.push({ x, y: 1.54, z: 0.09, hang: true, tilt: 0 });
  });

  // 15 個雨靴位置（下層靴架 8 + 中層靴架 7）
  const bootSlots = [];
  for (let i = 0; i < 8; i++) {
    bootSlots.push({ x: -0.10 + i * 0.25, y: 0.09, z: 0.33 });
  }
  for (let i = 0; i < 7; i++) {
    bootSlots.push({ x: -0.02 + i * 0.26, y: 0.378, z: 0.31 });
  }

  // 交替組合成 31 個每日 +1 雨具（奇數日折疊傘、偶數日雨靴）
  const items = [];
  let uIdx = 0;
  let bIdx = 0;
  for (let i = 0; i < 31; i++) {
    const mat = colorMats[i % colorMats.length];
    const acc = colorMats[(i + 5) % colorMats.length];
    let mesh;
    if (i % 2 === 0 && uIdx < umbSlots.length) {
      const s = umbSlots[uIdx++];
      mesh = mkFoldUmbrella(mat, acc, s.hang);
      mesh.position.set(s.x, s.y, s.z);
      mesh.rotation.z = s.tilt;
      mesh.rotation.x = s.hang ? 0 : -0.08;
    } else {
      const s = bootSlots[bIdx++];
      mesh = mkRainBoots(mat, whiteMat);
      mesh.position.set(s.x, s.y, s.z);
      mesh.rotation.y = ((i % 3) - 1) * 0.07;
    }
    mesh.visible = false;
    mayGrp.add(mesh);
    items.push(mesh);
  }

  // ========== 4. 月份／日期切換與夜晚／晴雨連動 ==========
  let curDayCount = -1;

  function syncMay() {
    const t = App.getMonthTarget();
    const active = t.month === 5;
    mayGrp.visible = active;
    if (!active) {
      curDayCount = -1;
      return;
    }

    const count = cl(t.day, 1, items.length);
    if (count === curDayCount) return;
    curDayCount = count;
    items.forEach((m, i) => { m.visible = i < count; });
  }
  syncMay();
  App.onMonthObjChange(syncMay);

  App.onNightUpdate((dt, w, LV) => {
    syncMay();
    if (!mayGrp.visible) return;

    const tm = runtime.tm;
    porchLamp.intensity = 1.4 * LV;
    lampBulbMat.color.set(LV > 0.25 ? 0xffe08a : 0xf1e6cc);

    // 晴天娃娃隨風速搖晃
    const sway = 0.04 + cl(S.wind / 55, 0, 1) * 0.22;
    teruPivot.rotation.z = Math.sin(tm * 2.1) * sway;
    teruPivot.rotation.x = Math.cos(tm * 1.6) * sway * 0.6;

    const snowF = w && w.s ? 0.75 : 0;
    eaveMat.color.set(eaveBase).lerp(tmp.set(0xffffff), snowF);
  });

  App.registerMonthObject(5, { name: '木屋門廊雨具架', file: '05.js', group: mayGrp, sync: syncMay });

  App.may = {
    group: mayGrp,
    items,
    setDay(d) {
      App.S.objMode = 'manual';
      App.S.objMonth = 5;
      App.S.objDay = cl(Math.round(d), 1, items.length);
      App.emitMonthObjChange();
      App.emitSyncUI();
    },
    getDayCount: () => (mayGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);