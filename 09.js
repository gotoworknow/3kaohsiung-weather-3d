(function (App) {
  const { PI, cl, runtime } = App;
  const { sc, M, add, tmp } = App;

  // 配置於愛河北岸步道旁（緊鄰愛河欄杆 z = 7.6，避開馬路 z = 5.3、小橋 x = 0 與溫度計 x = 5.9）
  const BBQ_X = 3.1;
  const BBQ_Z = 6.45;
  const BBQ_RADIUS = 1.38;

  const sepGrp = new THREE.Group();
  sepGrp.position.set(BBQ_X, 0, BBQ_Z);
  sepGrp.visible = false;
  sc.add(sepGrp);

  if (typeof App.addObstacle === 'function') {
    App.addObstacle(BBQ_X, BBQ_Z, BBQ_RADIUS, () => sepGrp.visible);
  }

  // ========== 1. 紋理工具：賞月區招牌與月餅餅印 ==========
  function mkSignTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#fff8e8';
    x.fillRect(0, 0, 256, 128);
    x.strokeStyle = '#e5a93c';
    x.lineWidth = 8;
    x.strokeRect(6, 6, 244, 116);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#6b4c35';
    x.font = 'bold 30px "Noto Sans TC", sans-serif';
    x.fillText('🌕 愛河烤肉區', 128, 48);
    x.fillStyle = '#d9667a';
    x.font = 'bold 24px "Noto Sans TC", sans-serif';
    x.fillText('賞月・吃柚・烤肉', 128, 88);
    return new THREE.CanvasTexture(c);
  }

  function mkMooncakeTex(char, bgHex, fgHex) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = bgHex;
    x.fillRect(0, 0, 128, 128);
    x.strokeStyle = fgHex;
    x.lineWidth = 6;
    x.beginPath();
    x.arc(64, 64, 52, 0, PI * 2);
    x.stroke();
    x.beginPath();
    x.arc(64, 64, 42, 0, PI * 2);
    x.stroke();
    x.fillStyle = fgHex;
    x.font = 'bold 48px "Noto Sans TC", serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(char, 64, 66);
    return new THREE.CanvasTexture(c);
  }

  // ========== 2. 主物件：愛河烤肉區木平台、烤架、木桌與座椅 ==========
  const deckMat = M(0xdcc3a1, { roughness: 0.88 });
  const woodMat = M(0xc49360, { roughness: 0.85 });
  const darkWoodMat = M(0x8c5e3c, { roughness: 0.88 });
  const ironMat = M(0x4b4f5c, { roughness: 0.6, metalness: 0.3 });
  const silverMat = M(0xdadde2, { roughness: 0.35, metalness: 0.5 });
  const creamMat = M(0xfff7e6, { roughness: 0.78 });
  const goldMat = M(0xf4c44e, { roughness: 0.4 });

  // 烤肉區木質平台
  add(new THREE.BoxGeometry(2.58, 0.05, 1.56), deckMat, 0, 0.025, 0, sepGrp);

  // 賞月區小木牌與夜燈柱（左後角）
  add(new THREE.CylinderGeometry(0.032, 0.038, 1.65, 8), darkWoodMat, -1.12, 0.85, -0.60, sepGrp);
  add(new THREE.BoxGeometry(0.24, 0.04, 0.04), darkWoodMat, -1.00, 1.64, -0.60, sepGrp);
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffe8a3,
    roughness: 0.35,
    emissive: 0xffc947,
    emissiveIntensity: 0.2
  });
  add(new THREE.SphereGeometry(0.13, 12, 10), lanternMat, -0.90, 1.50, -0.60, sepGrp);
  const bbqLamp = new THREE.PointLight(0xffdca0, 0, 7.5, 1.5);
  bbqLamp.position.set(0, 1.65, -0.25);
  sepGrp.add(bbqLamp);

  add(new THREE.CylinderGeometry(0.024, 0.028, 0.65, 8), darkWoodMat, -1.10, 0.35, 0.56, sepGrp);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.29),
    new THREE.MeshBasicMaterial({ map: mkSignTex() })
  );
  signMesh.position.set(-1.10, 0.58, 0.59);
  add(new THREE.BoxGeometry(0.62, 0.33, 0.03), darkWoodMat, -1.10, 0.58, 0.57, sepGrp);
  sepGrp.add(signMesh);

  // 2-1 烤肉架（位於平台左側 x = -0.80, z = -0.05）
  const grillGrp = new THREE.Group();
  grillGrp.position.set(-0.80, 0.05, -0.04);
  sepGrp.add(grillGrp);

  // 烤架四腳與下層置物架
  [[-0.34, -0.20], [0.34, -0.20], [-0.34, 0.20], [0.34, 0.20]].forEach(p => {
    add(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 8), ironMat, p[0], 0.28, p[1], grillGrp);
  });
  add(new THREE.BoxGeometry(0.70, 0.025, 0.42), woodMat, 0, 0.18, 0, grillGrp);

  // 烤爐箱體、發光炭火與不鏽鋼烤網
  add(new THREE.BoxGeometry(0.82, 0.14, 0.50), ironMat, 0, 0.54, 0, grillGrp);
  add(new THREE.BoxGeometry(0.74, 0.04, 0.42), M(0x2a2422), 0, 0.59, 0, grillGrp);
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0x3f241d,
    roughness: 0.8,
    emissive: 0xff541f,
    emissiveIntensity: 0.75
  });
  for (let i = 0; i < 8; i++) {
    const ex = -0.28 + (i % 4) * 0.185;
    const ez = i < 4 ? -0.09 : 0.09;
    const c = add(new THREE.SphereGeometry(0.055, 8, 6), emberMat, ex, 0.60, ez, grillGrp);
    c.scale.set(1.2, 0.55, 0.9);
  }
  const grillLight = new THREE.PointLight(0xff7433, 0.45, 2.5, 1.8);
  grillLight.position.set(0, 0.72, 0);
  grillGrp.add(grillLight);

  // 烤網橫條
  for (let i = -3; i <= 3; i++) {
    const bar = add(new THREE.CylinderGeometry(0.006, 0.006, 0.78, 6), silverMat, 0, 0.625, i * 0.058, grillGrp);
    bar.rotation.z = PI / 2;
    bar.castShadow = false;
  }

  // 烤肉架飄升煙霧小雲朵
  const smokes = [];
  for (let i = 0; i < 5; i++) {
    const sm = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false })
    );
    sm.position.set(-0.22 + i * 0.11, 0.75, (i % 2 ? 0.04 : -0.04));
    grillGrp.add(sm);
    smokes.push({ m: sm, ph: i * 1.25, x0: -0.22 + i * 0.11 });
  }

  // 2-2 烤肉木長桌（位於平台右側 x = +0.44, z = 0）
  const tableGrp = new THREE.Group();
  tableGrp.position.set(0.44, 0.05, 0);
  sepGrp.add(tableGrp);

  add(new THREE.BoxGeometry(1.38, 0.05, 0.86), woodMat, 0, 0.48, 0, tableGrp);
  add(new THREE.BoxGeometry(1.28, 0.012, 0.36), creamMat, 0, 0.51, 0, tableGrp); // 賞月桌巾
  [[-0.60, -0.35], [0.60, -0.35], [-0.60, 0.35], [0.60, 0.35]].forEach(p => {
    add(new THREE.CylinderGeometry(0.032, 0.036, 0.48, 8), darkWoodMat, p[0], 0.24, p[1], tableGrp);
  });

  // 2-3 四張烤肉露營折疊椅／圓凳
  function mkCampChair(x, z, rotY, colorHex, withBack) {
    const c = new THREE.Group();
    c.position.set(x, 0.05, z);
    c.rotation.y = rotY;
    const seatMat = M(colorHex, { roughness: 0.82 });
    [[-0.12, -0.11], [0.12, -0.11], [-0.12, 0.11], [0.12, 0.11]].forEach(p => {
      add(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 6), silverMat, p[0], 0.14, p[1], c);
    });
    add(new THREE.BoxGeometry(0.28, 0.04, 0.26), seatMat, 0, 0.28, 0, c);
    if (withBack) {
      [-0.12, 0.12].forEach(bx => {
        add(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 6), silverMat, bx, 0.42, -0.11, c);
      });
      add(new THREE.BoxGeometry(0.28, 0.18, 0.035), seatMat, 0, 0.48, -0.11, c);
    }
    sepGrp.add(c);
  }
  mkCampChair(0.12, -0.58, 0, 0x7fd4b3, true);     // 北側薄荷綠靠背椅
  mkCampChair(0.76, -0.58, 0, 0xff9aa8, true);     // 北側櫻粉靠背椅
  mkCampChair(0.12, 0.58, PI, 0xffd166, false);    // 南側暖黃圓凳
  mkCampChair(0.76, 0.58, PI, 0x8ecae6, false);    // 南側天藍圓凳

  // ========== 3. 每日 +1：柚子 / 月餅 / 烤肉串（9/1～9/30 共 30 件） ==========
  // 3-1 台灣文旦柚（共 10 顆）
  const pomeloCols = [0x9cd959, 0xb5df5e, 0x8ac94c];
  const pomeloMats = pomeloCols.map(c => M(c, { roughness: 0.72 }));
  const leafMat = M(0x4ea854, { roughness: 0.65 });

  function mkPomelo(variant) {
    const g = new THREE.Group();
    const pMat = pomeloMats[variant % pomeloMats.length];
    add(new THREE.SphereGeometry(0.064, 12, 10), pMat, 0, 0.056, 0, g).scale.set(1, 0.92, 1);
    add(new THREE.ConeGeometry(0.045, 0.062, 10), pMat, 0, 0.118, 0, g);
    add(new THREE.CylinderGeometry(0.008, 0.01, 0.022, 6), darkWoodMat, 0, 0.152, 0, g);
    const lf = add(new THREE.BoxGeometry(0.038, 0.008, 0.020), leafMat, 0.018, 0.152, 0, g);
    lf.rotation.z = -0.35;
    return g;
  }

  // 3-2 中秋月餅盤（共 10 份）
  const plateMat = M(0xfffaf2, { roughness: 0.45 });
  const cakeVariants = [
    { tex: mkMooncakeTex('秋', '#d99038', '#f7d58b'), body: 0xd99038 },
    { tex: mkMooncakeTex('月', '#c97b2b', '#ffe099'), body: 0xc97b2b },
    { tex: mkMooncakeTex('福', '#79b473', '#eef7dc'), body: 0x79b473 },
    { tex: mkMooncakeTex('圓', '#8c5332', '#f2c98a'), body: 0x8c5332 }
  ];
  const cakeTopMats = cakeVariants.map(v => new THREE.MeshStandardMaterial({ map: v.tex, roughness: 0.65 }));
  const cakeSideMats = cakeVariants.map(v => M(v.body, { roughness: 0.68 }));

  function mkMooncake(variant) {
    const g = new THREE.Group();
    const idx = variant % cakeVariants.length;
    add(new THREE.CylinderGeometry(0.088, 0.066, 0.016, 14), plateMat, 0, 0.008, 0, g);
    add(new THREE.CylinderGeometry(0.058, 0.062, 0.040, 14), [cakeSideMats[idx], cakeTopMats[idx], cakeSideMats[idx]], 0, 0.036, 0, g);
    return g;
  }

  // 3-3 烤肉串（共 10 串，置於烤肉架烤網上）
  const stickMat = M(0xe6c896, { roughness: 0.85 });
  const meatMat = M(0xb55336, { roughness: 0.65 });
  const meatDarkMat = M(0x943b24, { roughness: 0.68 });
  const pepperMat = M(0x68b857, { roughness: 0.55 });
  const tomatoMat = M(0xff595e, { roughness: 0.48 });
  const cornMat = M(0xffd166, { roughness: 0.55 });

  function mkSkewer(variant) {
    const g = new THREE.Group();
    const stick = add(new THREE.CylinderGeometry(0.006, 0.006, 0.44, 6), stickMat, 0, 0, 0, g);
    stick.rotation.x = PI / 2;

    const seq = variant % 2 === 0
      ? [meatMat, pepperMat, meatDarkMat, cornMat, meatMat]
      : [meatDarkMat, tomatoMat, meatMat, pepperMat, meatDarkMat];
    seq.forEach((m, idx) => {
      const pz = -0.12 + idx * 0.062;
      if (m === pepperMat || m === cornMat) {
        add(new THREE.CylinderGeometry(0.022, 0.022, 0.028, 8), m, 0, 0, pz, g).rotation.x = PI / 2;
      } else if (m === tomatoMat) {
        add(new THREE.SphereGeometry(0.023, 8, 8), m, 0, 0, pz, g);
      } else {
        const cube = add(new THREE.BoxGeometry(0.042, 0.036, 0.042), m, 0, 0, pz, g);
        cube.rotation.z = idx * 0.4;
      }
    });
    return g;
  }

  // 30 個位置配置：柚子 10（桌前後緣）、月餅 10（桌心兩排）、烤肉串 10（烤網上）
  const pomeloSlots = [];
  [0, -0.24, 0.24, -0.48, 0.48].forEach(x => {
    pomeloSlots.push({ parent: tableGrp, x, y: 0.505, z: 0.32 });
    pomeloSlots.push({ parent: tableGrp, x, y: 0.505, z: -0.31 });
  });

  const mooncakeSlots = [];
  [0, -0.22, 0.22, -0.44, 0.44].forEach(x => {
    mooncakeSlots.push({ parent: tableGrp, x, y: 0.505, z: 0.11 });
    mooncakeSlots.push({ parent: tableGrp, x, y: 0.505, z: -0.10 });
  });

  const skewerSlots = [];
  const skOrder = [4, 5, 3, 6, 2, 7, 1, 8, 0, 9]; // 從烤網中央向兩側增加
  skOrder.forEach(k => {
    skewerSlots.push({ parent: grillGrp, x: -0.315 + k * 0.070, y: 0.652, z: 0.01 });
  });

  const items = [];
  const skewers = [];
  let pIdx = 0;
  let mIdx = 0;
  let sIdx = 0;

  for (let i = 0; i < 30; i++) {
    const kind = i % 3;
    const variant = Math.floor(i / 3);
    let mesh;
    if (kind === 0) {
      const s = pomeloSlots[pIdx++];
      mesh = mkPomelo(variant);
      mesh.position.set(s.x, s.y, s.z);
      mesh.rotation.y = (i * 1.1) % (PI * 2);
      s.parent.add(mesh);
    } else if (kind === 1) {
      const s = mooncakeSlots[mIdx++];
      mesh = mkMooncake(variant);
      mesh.position.set(s.x, s.y, s.z);
      mesh.rotation.y = ((i % 5) - 2) * 0.18;
      s.parent.add(mesh);
    } else {
      const s = skewerSlots[sIdx++];
      mesh = mkSkewer(variant);
      mesh.position.set(s.x, s.y, s.z);
      s.parent.add(mesh);
      skewers.push({ mesh, ph: i * 0.7 });
    }
    mesh.visible = false;
    items.push(mesh);
  }

  // ========== 4. 月份／日期切換與烤肉炭火、煙霧、夜燈連動 ==========
  let curDayCount = -1;

  function syncSeptember() {
    const t = App.getMonthTarget();
    const active = t.month === 9;
    sepGrp.visible = active;
    if (!active) {
      curDayCount = -1;
      return;
    }

    const count = cl(t.day, 1, items.length);
    if (count === curDayCount) return;
    curDayCount = count;
    items.forEach((m, i) => { m.visible = i < count; });
  }
  syncSeptember();
  App.onMonthObjChange(syncSeptember);

  App.onNightUpdate((dt, w, LV) => {
    syncSeptember();
    if (!sepGrp.visible) return;

    const tm = runtime.tm;

    // 夜晚賞月主燈與紅橘炭火閃爍
    bbqLamp.intensity = 1.45 * LV;
    lanternMat.emissiveIntensity = 0.2 + 1.25 * LV;

    const flicker = 0.75 + 0.25 * Math.sin(tm * 5.2) * Math.cos(tm * 3.1);
    emberMat.emissiveIntensity = (0.6 + 0.7 * LV) * flicker;
    grillLight.intensity = (0.35 + 0.75 * LV) * flicker;

    // 烤肉白煙緩緩飄升消散
    smokes.forEach(s => {
      const u = (tm * 0.45 + s.ph) % 1;
      s.m.position.y = 0.72 + u * 0.75;
      s.m.position.x = s.x0 + Math.sin(tm * 2 + s.ph) * 0.05;
      s.m.scale.setScalar(0.6 + u * 0.9);
      s.m.material.opacity = (1 - u) * 0.34;
    });

    // 烤網上可見的烤肉串微微翻烤
    skewers.forEach(sk => {
      if (sk.mesh.visible) {
        sk.mesh.rotation.z = Math.sin(tm * 2.2 + sk.ph) * 0.18;
      }
    });

    const snowF = w && w.s ? 0.55 : 0;
    deckMat.color.set(0xdcc3a1).lerp(tmp.set(0xf3f7fa), snowF);
  });

  App.registerMonthObject(9, { name: '愛河烤肉區', file: '09.js', group: sepGrp, sync: syncSeptember });

  App.september = {
    group: sepGrp,
    items,
    setDay(d) {
      App.S.objMode = 'manual';
      App.S.objMonth = 9;
      App.S.objDay = cl(Math.round(d), 1, items.length);
      App.emitMonthObjChange();
      App.emitSyncUI();
    },
    getDayCount: () => (sepGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);