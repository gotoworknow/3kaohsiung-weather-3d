(function (App) {
  const { PI, S, RZC, cl, runtime } = App;
  const { sc, M, add, climate } = App;

  const junGrp = new THREE.Group();
  junGrp.visible = false;
  sc.add(junGrp);

  // ========== 1. 愛河龍舟位置（停泊於小橋西側較寬敞河道中央 x = -4.9, z = 8.6） ==========
  const BOAT_X = -4.9;
  const BOAT_Z = RZC; // 8.6

  const boatGrp = new THREE.Group();
  boatGrp.position.set(BOAT_X, runtime.WY, BOAT_Z);
  junGrp.add(boatGrp);

  // 河面水波紋圈（配合 2 倍船長同步加長，緊貼水面隨波呼吸）
  const rippleMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.38,
    depthWrite: false
  });
  const rippleShape = new THREE.Shape();
  rippleShape.moveTo(-2.90, 0);
  rippleShape.quadraticCurveTo(-1.40, 0.60, 0, 0.62);
  rippleShape.quadraticCurveTo(1.40, 0.60, 2.90, 0);
  rippleShape.quadraticCurveTo(1.40, -0.60, 0, -0.62);
  rippleShape.quadraticCurveTo(-1.40, -0.60, -2.90, 0);
  const rippleGeo = new THREE.ShapeGeometry(rippleShape);
  rippleGeo.rotateX(-PI / 2);
  const rippleMesh = new THREE.Mesh(rippleGeo, rippleMat);
  rippleMesh.position.set(BOAT_X, runtime.WY + 0.01, BOAT_Z);
  junGrp.add(rippleMesh);

  // ========== 2. 龍舟船身（加長 100% 至 5.4m）、龍頭、龍尾、大鼓與船槳 ==========
  const hullRedMat = M(0xd94b4b, { roughness: 0.65 });
  const hullCreamMat = M(0xfff5e4, { roughness: 0.72 });
  const deckWoodMat = M(0xc89a64, { roughness: 0.85 });
  const goldMat = M(0xf4c44e, { roughness: 0.38, metalness: 0.25 });
  const trimTealMat = M(0x2aa6a0, { roughness: 0.68 });

  // 流線雙尖龍舟船體（x: -2.70 ~ +2.70，寬 z: -0.50 ~ +0.50）
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.70, 0);
  hullShape.quadraticCurveTo(-1.50, 0.49, 0, 0.50);
  hullShape.quadraticCurveTo(1.50, 0.49, 2.70, 0);
  hullShape.quadraticCurveTo(1.50, -0.49, 0, -0.50);
  hullShape.quadraticCurveTo(-1.50, -0.49, -2.70, 0);
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.42, bevelEnabled: false });
  hullGeo.rotateX(-PI / 2);
  hullGeo.translate(0, -0.18, 0);
  add(hullGeo, [hullCreamMat, hullRedMat], 0, 0, 0, boatGrp);

  // 甲板木台與兩側金色舷緣橫木條
  const deckGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.05, bevelEnabled: false });
  deckGeo.rotateX(-PI / 2);
  deckGeo.scale(0.92, 1, 0.84);
  add(deckGeo, deckWoodMat, 0, 0.18, 0, boatGrp);

  [-0.45, 0.45].forEach(z => {
    add(new THREE.BoxGeometry(3.45, 0.07, 0.055), goldMat, 0, 0.27, z, boatGrp);
  });

  // 船首 Q 版金紅龍頭（放大 1.45 倍，朝 +X 方向）
  const headGrp = new THREE.Group();
  headGrp.position.set(2.60, 0.18, 0);
  headGrp.scale.setScalar(1.45);
  boatGrp.add(headGrp);

  const neck = add(new THREE.CylinderGeometry(0.11, 0.14, 0.38, 12), hullRedMat, 0.08, 0.16, 0, headGrp);
  neck.rotation.z = -0.45;
  add(new THREE.SphereGeometry(0.18, 14, 12), goldMat, 0.22, 0.36, 0, headGrp).scale.set(1.2, 0.95, 0.95);
  add(new THREE.SphereGeometry(0.10, 10, 8), hullRedMat, 0.36, 0.32, 0, headGrp);
  [-0.09, 0.09].forEach(z => {
    const horn = add(new THREE.ConeGeometry(0.03, 0.15, 6), goldMat, 0.16, 0.54, z, headGrp);
    horn.rotation.z = 0.32;
    add(new THREE.SphereGeometry(0.032, 8, 8), M(0x3b2e2a), 0.32, 0.41, z * 1.15, headGrp);
    add(new THREE.SphereGeometry(0.04, 8, 8), M(0xff9aa2), 0.28, 0.31, z * 1.35, headGrp).scale.z = 0.4;
  });
  add(new THREE.ConeGeometry(0.045, 0.11, 6), hullRedMat, 0.10, 0.48, 0, headGrp).rotation.z = 0.35;

  // 船尾翹起龍尾（放大 1.45 倍，朝 -X 方向）
  const tailGrp = new THREE.Group();
  tailGrp.position.set(-2.60, 0.18, 0);
  tailGrp.scale.setScalar(1.45);
  boatGrp.add(tailGrp);

  const tailStem = add(new THREE.CylinderGeometry(0.06, 0.11, 0.42, 10), hullRedMat, -0.08, 0.18, 0, tailGrp);
  tailStem.rotation.z = 0.52;
  const tailFin = add(new THREE.ConeGeometry(0.14, 0.26, 4), goldMat, -0.22, 0.40, 0, tailGrp);
  tailFin.rotation.z = 0.72;
  tailFin.scale.set(1, 1, 0.3);

  // 龍舟大鼓與小三角旗（放大後置於船頭靠前處 x = +1.78）
  const drumGrp = new THREE.Group();
  drumGrp.position.set(1.78, 0.23, 0);
  drumGrp.scale.setScalar(1.4);
  boatGrp.add(drumGrp);
  add(new THREE.BoxGeometry(0.24, 0.14, 0.26), deckWoodMat, 0, 0.07, 0, drumGrp);
  const drum = add(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 16), hullRedMat, 0, 0.18, 0, drumGrp);
  drum.rotation.z = PI / 2;
  add(new THREE.CylinderGeometry(0.12, 0.12, 0.19, 14), hullCreamMat, 0, 0.18, 0, drumGrp).rotation.z = PI / 2;

  add(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 6), goldMat, 2.22, 0.54, 0, boatGrp);
  const flag = add(new THREE.ConeGeometry(0.14, 0.32, 3), hullRedMat, 2.08, 0.76, 0, boatGrp);
  flag.rotation.z = PI / 2;
  flag.scale.set(1, 1, 0.12);

  // 船尾暖色燈籠
  const boatBulbMat = new THREE.MeshBasicMaterial({ color: 0xf1e6cc });
  const boatLanternMat = new THREE.MeshStandardMaterial({
    color: 0xff9f68,
    roughness: 0.45,
    emissive: 0xffa64d,
    emissiveIntensity: 0.15
  });
  add(new THREE.CylinderGeometry(0.016, 0.016, 0.56, 6), deckWoodMat, -2.02, 0.48, 0, boatGrp);
  const bLantern = add(new THREE.SphereGeometry(0.125, 10, 8), boatLanternMat, -2.02, 0.76, 0, boatGrp);
  bLantern.scale.y = 1.15;
  add(new THREE.SphereGeometry(0.055, 8, 6), boatBulbMat, -2.02, 0.76, 0, boatGrp).castShadow = false;
  const boatLamp = new THREE.PointLight(0xffdca0, 0, 7.5, 1.5);
  boatLamp.position.set(0, 0.95, 0);
  boatGrp.add(boatLamp);

  // 兩側 18 支木槳（9 對，配合河道寬度微收角避免碰壁）
  const paddles = [];
  for (let i = 0; i < 9; i++) {
    const px = -1.68 + i * 0.41;
    [-1, 1].forEach(side => {
      const piv = new THREE.Group();
      piv.position.set(px, 0.27, side * 0.44);
      boatGrp.add(piv);

      const shaft = add(new THREE.CylinderGeometry(0.018, 0.018, 0.54, 6), deckWoodMat, 0, -0.14, side * 0.11, piv);
      shaft.rotation.x = side * 0.58;
      const blade = add(new THREE.BoxGeometry(0.11, 0.24, 0.018), side > 0 ? trimTealMat : hullRedMat, 0, -0.34, side * 0.23, piv);
      blade.rotation.x = side * 0.58;
      paddles.push({ piv, side, ph: i * 0.52 });
    });
  }

  // ========== 3. 每日 +1：放大版小肉粽 / 香包 / 艾草（6/1～6/30 共 30 件） ==========
  const ITEM_SCALE = 1.55;

  // 3-1 小肉粽（共 10 顆）
  const leafCols = [0x6da34d, 0x5b8e3e, 0x7cb357];
  const leafMats = leafCols.map(c => M(c, { roughness: 0.75 }));
  const stringCols = [0xe0566b, 0xfff3d6];
  const stringMats = stringCols.map(c => M(c, { roughness: 0.6 }));
  const zongziGeo = new THREE.ConeGeometry(0.082, 0.115, 3);
  const beltGeo = new THREE.TorusGeometry(0.048, 0.008, 6, 12);

  function mkZongzi(idx) {
    const g = new THREE.Group();
    const lMat = leafMats[idx % leafMats.length];
    const sMat = stringMats[idx % stringMats.length];
    add(zongziGeo, lMat, 0, 0.058, 0, g);
    const belt = add(beltGeo, sMat, 0, 0.045, 0, g);
    belt.rotation.x = PI / 2;
    add(new THREE.SphereGeometry(0.012, 6, 6), sMat, 0, 0.116, 0, g);
    g.scale.setScalar(ITEM_SCALE);
    return g;
  }

  // 3-2 端午香包（共 10 個）
  const sachetCols = [0xff6b7a, 0xffd166, 0xff9aa2, 0x7ec8ff, 0xc7a8ff];
  const sachetMats = sachetCols.map(c => M(c, { roughness: 0.58 }));
  const sachetBodyGeo = new THREE.ConeGeometry(0.068, 0.092, 4);
  const sachetTrimGeo = new THREE.TorusGeometry(0.044, 0.007, 6, 12);

  function mkSachet(idx) {
    const g = new THREE.Group();
    const pMat = sachetMats[idx % sachetMats.length];
    add(new THREE.CylinderGeometry(0.018, 0.032, 0.022, 8), goldMat, 0, 0.011, 0, g);
    const pouch = add(sachetBodyGeo, pMat, 0, 0.064, 0, g);
    pouch.scale.set(1.05, 1, 0.72);
    const collar = add(sachetTrimGeo, goldMat, 0, 0.050, 0, g);
    collar.rotation.x = PI / 2;
    collar.scale.set(1.05, 0.75, 1);
    add(new THREE.SphereGeometry(0.016, 8, 6), goldMat, 0, 0.062, 0.036, g).scale.z = 0.5;
    const loop = add(new THREE.TorusGeometry(0.014, 0.004, 6, 10), hullRedMat, 0, 0.118, 0, g);
    loop.rotation.y = PI / 4;
    g.scale.setScalar(ITEM_SCALE);
    return g;
  }

  // 3-3 端午艾草（共 10 束）
  const mugwortCols = [0x6ab06e, 0x438a5e, 0x80c784];
  const mugwortMats = mugwortCols.map(c => M(c, { roughness: 0.72 }));
  const leafBladeGeo = new THREE.ConeGeometry(0.022, 0.135, 5);
  const stemMat = M(0x8c6d46, { roughness: 0.85 });

  function mkMugwort(idx) {
    const g = new THREE.Group();
    add(new THREE.CylinderGeometry(0.020, 0.022, 0.04, 8), stemMat, 0, 0.02, 0, g);
    add(new THREE.CylinderGeometry(0.027, 0.025, 0.024, 10), hullRedMat, 0, 0.042, 0, g);
    const leafAngles = [
      [-0.28, 0.05, 0],
      [-0.14, -0.06, 1],
      [0.0, 0.08, 2],
      [0.14, -0.06, 0],
      [0.28, 0.05, 1],
      [0.02, -0.14, 2]
    ];
    leafAngles.forEach((a, li) => {
      const lf = add(leafBladeGeo, mugwortMats[(idx + a[2]) % mugwortMats.length], 0, 0.095, 0, g);
      lf.scale.set(1.05, 0.92 + (li % 2) * 0.18, 0.34);
      lf.rotation.z = a[0];
      lf.rotation.x = a[1];
    });
    add(new THREE.SphereGeometry(0.012, 6, 6), goldMat, -0.022, 0.145, 0.01, g);
    add(new THREE.SphereGeometry(0.011, 6, 6), goldMat, 0.024, 0.138, -0.01, g);
    g.scale.setScalar(ITEM_SCALE);
    return g;
  }

  // 加長甲板中央 20 格（底層 7×2 = 14 ＋ 上脊 6 = 20），間距寬敞方便觀察
  const centerSlots = [];
  const layer0 = [];
  for (let c = 0; c < 7; c++) {
    const x = -1.65 + c * 0.46;
    [-0.18, 0.18].forEach(z => layer0.push({ x, y: 0.23, z }));
  }
  layer0.sort((a, b) => Math.hypot(a.x + 0.27, a.z) - Math.hypot(b.x + 0.27, b.z));
  centerSlots.push(...layer0);

  const layer1 = [];
  for (let c = 0; c < 6; c++) {
    const x = -1.42 + c * 0.46;
    layer1.push({ x, y: 0.365, z: 0 });
  }
  layer1.sort((a, b) => Math.abs(a.x + 0.27) - Math.abs(b.x + 0.27));
  centerSlots.push(...layer1);

  // 兩側船緣內側 10 格（左右各 5 束）專插艾草，沿加長船身平均排列
  const railXs = [-0.15, 0.50, -0.80, 1.15, -1.45];
  const railSlots = [];
  railXs.forEach((x, idx) => {
    const s1 = idx % 2 === 0 ? 1 : -1;
    railSlots.push({ x, y: 0.23, z: s1 * 0.36, side: s1 });
    railSlots.push({ x, y: 0.23, z: -s1 * 0.36, side: -s1 });
  });

  // 依每日 +1 順序組合 30 件物品：小肉粽 → 香包 → 艾草 循環出現
  const items = [];
  let cIdx = 0;
  let rIdx = 0;

  for (let i = 0; i < 30; i++) {
    const kind = i % 3;
    let mesh;
    if (kind === 0) {
      const s = centerSlots[cIdx++];
      mesh = mkZongzi(i);
      mesh.position.set(s.x, s.y, s.z);
      mesh.rotation.y = (i * 1.23) % (PI * 2);
    } else if (kind === 1) {
      const s = centerSlots[cIdx++];
      mesh = mkSachet(i);
      mesh.position.set(s.x, s.y, s.z);
      mesh.rotation.y = ((i % 5) - 2) * 0.22;
    } else {
      const s = railSlots[rIdx++];
      mesh = mkMugwort(i);
      mesh.position.set(s.x, s.y, s.z);
      mesh.rotation.x = s.side * 0.16;
      mesh.rotation.y = (i * 0.9) % (PI * 2);
    }
    mesh.visible = false;
    boatGrp.add(mesh);
    items.push(mesh);
  }

  // ========== 4. 月份／日期切換與河面水位、原地晃動互動 ==========
  let curDayCount = -1;

  function syncJune() {
    const t = App.getMonthTarget();
    const active = t.month === 6;
    junGrp.visible = active;
    if (!active) {
      curDayCount = -1;
      return;
    }

    const count = cl(t.day, 1, items.length);
    if (count === curDayCount) return;
    curDayCount = count;
    items.forEach((m, i) => { m.visible = i < count; });
  }
  syncJune();
  App.onMonthObjChange(syncJune);

  App.onNightUpdate((dt, w, LV) => {
    syncJune();
    if (!junGrp.visible) return;

    const tm = runtime.tm;
    const wy = runtime.WY;
    const tideSlope = (climate.tideH(S.T + 0.05) - climate.tideH(S.T - 0.05)) / 0.1;
    const flowFactor = cl(Math.abs(tideSlope) * 3.5, 0, 1);
    const windFactor = cl((+S.wind || 0) / 45, 0, 1);
    const waveAmp = 1 + flowFactor * 0.55 + windFactor * 0.85;

    const heave = Math.sin(tm * 2.1) * 0.026 * waveAmp;
    const roll = Math.sin(tm * 1.85 + 0.4) * 0.042 * waveAmp;
    const pitch = Math.cos(tm * 1.45) * 0.020 * waveAmp;
    const yaw = Math.sin(tm * 0.75) * 0.022 * waveAmp;

    boatGrp.position.set(
      BOAT_X + Math.sin(tm * 0.9) * 0.03,
      wy + heave,
      BOAT_Z + Math.cos(tm * 1.1) * 0.02
    );
    boatGrp.rotation.set(roll, yaw, pitch);

    rippleMesh.position.y = wy + 0.012;
    const ripScale = 1 + Math.sin(tm * 2.1) * 0.04;
    rippleMesh.scale.set(ripScale, 1, ripScale);
    rippleMat.opacity = 0.28 + 0.14 * (0.5 + 0.5 * Math.sin(tm * 2.1));

    paddles.forEach(p => {
      p.piv.rotation.z = Math.sin(tm * 2.2 + p.ph) * 0.10 * waveAmp;
    });

    boatLamp.intensity = 1.45 * LV;
    boatLanternMat.emissiveIntensity = 0.15 + 1.25 * LV;
    boatBulbMat.color.set(LV > 0.25 ? 0xffe08a : 0xf1e6cc);
  });

  App.registerMonthObject(6, { name: '愛河龍舟', file: '06.js', group: junGrp, sync: syncJune });

  App.june = {
    group: junGrp,
    boat: boatGrp,
    items,
    zongzi: items,
    setDay(d) {
      App.S.objMode = 'manual';
      App.S.objMonth = 6;
      App.S.objDay = cl(Math.round(d), 1, items.length);
      App.emitMonthObjChange();
      App.emitSyncUI();
    },
    getDayCount: () => (junGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);