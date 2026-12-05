(function (App) {
  const { PI, rnd, cl, runtime } = App;
  const { sc, M, add, tmp } = App;

  // ========== 1. 隨機挑選北側草地空位 ==========
  const PUMP_RADIUS = 1.60;
  function pickPumpkinSpot() {
    const clumps = (App.stage && App.stage.clumps) || [];
    const trees = (App.stage && App.stage.trees) || [];
    const easelPos = App.easel && App.easel.group ? App.easel.group.position : null;

    const ok = (x, z, minClump) => {
      if (x < -6.2 || z > 1.1) return false;
      if (Math.hypot(x + 3.9, z - 0.75) < 2.3) return false; // 保留小屋門口動線
      if (easelPos && Math.hypot(x - easelPos.x, z - easelPos.z) < 2.4) return false;
      if (trees.some(t => Math.hypot(x - t.g.position.x, z - t.g.position.z) < 2.4)) return false;
      if (!App.free(x, z, PUMP_RADIUS)) return false;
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

  const [PX, PZ] = pickPumpkinSpot();

  const octGrp = new THREE.Group();
  octGrp.position.set(PX, 0, PZ);
  octGrp.rotation.y = rnd(-0.4, 0.4);
  octGrp.visible = false;
  sc.add(octGrp);

  if (typeof App.addObstacle === 'function') {
    App.addObstacle(PX, PZ, PUMP_RADIUS, () => octGrp.visible);
  }

  // ========== 2. 主物件：可愛日系南瓜屋 ==========
  const stoneBase = 0xe6d7c3;
  const stoneMat = M(stoneBase, { roughness: 0.92 });
  const pumpBaseA = 0xf28c38;
  const pumpBaseB = 0xf79e48;
  const pumpMatA = M(pumpBaseA, { roughness: 0.72 });
  const pumpMatB = M(pumpBaseB, { roughness: 0.72 });
  const woodMat = M(0x8c5e3c, { roughness: 0.85 });
  const doorMat = M(0xb57f52, { roughness: 0.82 });
  const leafBase = 0x5ca35d;
  const leafMat = M(leafBase, { roughness: 0.75 });
  const stemMat = M(0x4b7f48, { roughness: 0.82 });
  const goldMat = M(0xffd166, { roughness: 0.4 });
  const winGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe49c,
    roughness: 0.35,
    emissive: 0xffb84d,
    emissiveIntensity: 0.12
  });

  // 圓形石板庭園底座與門前踏階
  add(new THREE.CylinderGeometry(1.16, 1.24, 0.05, 24), stoneMat, 0, 0.025, 0, octGrp);
  add(new THREE.BoxGeometry(0.68, 0.06, 0.46), stoneMat, 0, 0.06, 0.96, octGrp);

  // 分瓣南瓜主屋體（8 片交錯圓弧瓣）
  const houseGrp = new THREE.Group();
  houseGrp.position.set(0, 0.05, 0);
  octGrp.add(houseGrp);

  for (let i = 0; i < 8; i++) {
    const lobe = add(new THREE.SphereGeometry(0.74, 16, 12), i % 2 ? pumpMatA : pumpMatB, 0, 0.68, 0, houseGrp);
    lobe.rotation.y = (i / 8) * PI;
    lobe.scale.set(0.72, 0.92, 1.18);
  }

  // 門框與圓拱木門（正面 +Z）
  add(new THREE.BoxGeometry(0.56, 0.68, 0.16), woodMat, 0, 0.34, 0.82, houseGrp);
  add(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14), woodMat, 0, 0.68, 0.82, houseGrp).rotation.x = PI / 2;
  add(new THREE.BoxGeometry(0.44, 0.62, 0.18), doorMat, 0, 0.31, 0.84, houseGrp);
  add(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 14), doorMat, 0, 0.62, 0.84, houseGrp).rotation.x = PI / 2;
  add(new THREE.SphereGeometry(0.032, 8, 6), goldMat, 0.14, 0.34, 0.94, houseGrp);

  // 門前兩座小石柱與兩側庭園矮木墩（可擺放小南瓜燈）
  [-0.44, 0.44].forEach(x => {
    add(new THREE.CylinderGeometry(0.11, 0.13, 0.26, 10), stoneMat, x, 0.13, 0.98, houseGrp);
  });
  [-0.92, 0.92].forEach(x => {
    add(new THREE.CylinderGeometry(0.14, 0.16, 0.22, 10), woodMat, x, 0.11, 0.72, houseGrp);
  });

  // 兩側與背面圓形夜光窗（3 扇）
  [PI * 0.42, -PI * 0.42, PI].forEach(ang => {
    const wg = new THREE.Group();
    wg.rotation.y = ang;
    add(new THREE.CylinderGeometry(0.21, 0.21, 0.12, 14), woodMat, 0, 0.76, 0.84, wg).rotation.x = PI / 2;
    add(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 12), winGlowMat, 0, 0.76, 0.85, wg).rotation.x = PI / 2;
    add(new THREE.BoxGeometry(0.32, 0.025, 0.15), woodMat, 0, 0.76, 0.85, wg);
    add(new THREE.BoxGeometry(0.025, 0.32, 0.15), woodMat, 0, 0.76, 0.85, wg);
    houseGrp.add(wg);
  });

  // 屋頂大南瓜葉片、捲曲瓜蒂與側邊小煙囪
  for (let i = 0; i < 6; i++) {
    const lf = add(new THREE.SphereGeometry(0.36, 10, 8), leafMat, 0, 1.32, 0, houseGrp);
    const a = (i / 6) * PI * 2 + 0.3;
    lf.position.set(Math.cos(a) * 0.28, 1.29, Math.sin(a) * 0.28);
    lf.scale.set(1.15, 0.16, 0.75);
    lf.rotation.y = -a;
    lf.rotation.z = 0.24;
  }
  const stem1 = add(new THREE.CylinderGeometry(0.10, 0.16, 0.36, 10), stemMat, 0, 1.46, 0, houseGrp);
  stem1.rotation.z = -0.18;
  const stem2 = add(new THREE.CylinderGeometry(0.055, 0.10, 0.28, 10), stemMat, 0.08, 1.72, -0.04, houseGrp);
  stem2.rotation.z = -0.52;
  const tendril = add(new THREE.TorusGeometry(0.12, 0.02, 6, 14, PI * 1.4), leafMat, 0.18, 1.48, 0.12, houseGrp);
  tendril.rotation.x = 0.5;
  add(new THREE.CylinderGeometry(0.10, 0.13, 0.42, 10), woodMat, -0.45, 1.38, -0.35, houseGrp);

  // 門旁「🎃 南瓜小屋」小木牌與門廊小燈
  const signCv = document.createElement('canvas');
  signCv.width = 256;
  signCv.height = 112;
  const sx = signCv.getContext('2d');
  sx.fillStyle = '#fff5e4';
  sx.fillRect(0, 0, 256, 112);
  sx.strokeStyle = '#f28c38';
  sx.lineWidth = 8;
  sx.strokeRect(5, 5, 246, 102);
  sx.textAlign = 'center';
  sx.textBaseline = 'middle';
  sx.fillStyle = '#6b4c35';
  sx.font = 'bold 34px "Noto Sans TC", sans-serif';
  sx.fillText('🎃 南瓜小屋', 128, 58);

  add(new THREE.CylinderGeometry(0.022, 0.026, 0.52, 8), woodMat, 0.62, 0.26, 0.92, houseGrp);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.20),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(signCv) })
  );
  signMesh.position.set(0.62, 0.46, 0.95);
  add(new THREE.BoxGeometry(0.50, 0.24, 0.03), woodMat, 0.62, 0.46, 0.93, houseGrp);
  houseGrp.add(signMesh);

  // 門廊懸掛小燈與夜間暖光
  const porchBulbMat = new THREE.MeshBasicMaterial({ color: 0xf1e6cc });
  add(new THREE.BoxGeometry(0.05, 0.05, 0.18), woodMat, -0.28, 0.88, 0.92, houseGrp);
  const porchBulb = add(new THREE.SphereGeometry(0.05, 8, 6), porchBulbMat, -0.28, 0.80, 0.98, houseGrp);
  porchBulb.castShadow = false;

  const houseLamp = new THREE.PointLight(0xffb85c, 0, 7.8, 1.5);
  houseLamp.position.set(0, 1.15, 1.15);
  octGrp.add(houseLamp);

  // ========== 3. 每日 +1：一顆小南瓜燈，夜間發光（10/1～10/31 共 31 顆） ==========
  // 4 組外殼＋發光雕花材質，在夜晚各自以不同頻率產生燭光閃爍
  const miniPalette = [
    { c: 0xff8c38, e: 0xff6b1a }, // 經典南瓜橘
    { c: 0xffa94d, e: 0xff7b29 }, // 蜜糖暖橘
    { c: 0xffe0a3, e: 0xffb74d }, // 奶油白南瓜
    { c: 0xffcf56, e: 0xff9f1c }  // 柔金黃
  ];
  const miniShellMats = miniPalette.map(p => new THREE.MeshStandardMaterial({
    color: p.c,
    roughness: 0.65,
    emissive: p.e,
    emissiveIntensity: 0.05
  }));
  const miniFaceMats = miniPalette.map(() => new THREE.MeshStandardMaterial({
    color: 0xffe885,
    roughness: 0.3,
    emissive: 0xffc300,
    emissiveIntensity: 0.1
  }));

  const lobeGeo = new THREE.SphereGeometry(0.115, 10, 8);
  const miniStemGeo = new THREE.CylinderGeometry(0.013, 0.02, 0.05, 6);
  const eyeGeo = new THREE.ConeGeometry(0.020, 0.026, 3);
  const mouthDotGeo = new THREE.SphereGeometry(0.012, 6, 6);

  function mkMiniJack(idx) {
    const g = new THREE.Group();
    const mIdx = idx % miniShellMats.length;
    const sMat = miniShellMats[mIdx];
    const fMat = miniFaceMats[mIdx];

    // 4 瓣小南瓜體
    for (let i = 0; i < 4; i++) {
      const lb = add(lobeGeo, sMat, 0, 0.088, 0, g);
      lb.rotation.y = (i / 4) * PI;
      lb.scale.set(0.68, 0.78, 1.05);
    }
    add(miniStemGeo, stemMat, 0, 0.185, 0, g);

    // 可愛南瓜燈笑臉（夜間發光）
    [-0.042, 0.042].forEach(x => {
      const eye = add(eyeGeo, fMat, x, 0.105, 0.112, g);
      eye.scale.z = 0.35;
      eye.castShadow = false;
    });
    const nose = add(eyeGeo, fMat, 0, 0.080, 0.118, g);
    nose.scale.set(0.7, 0.7, 0.35);
    nose.castShadow = false;

    [[-0.042, 0.058], [-0.021, 0.046], [0, 0.043], [0.021, 0.046], [0.042, 0.058]].forEach(p => {
      const m = add(mouthDotGeo, fMat, p[0], p[1], 0.112, g);
      m.scale.z = 0.5;
      m.castShadow = false;
    });

    return g;
  }

  // 配置 31 個擺放位置：石板庭內圈 11 ＋ 草地外圈 16 ＋ 門柱與木墩 4 = 31 顆
  const spots = [];
  // 內圈 11 顆（避開正前方門道 ang = 0）
  for (let i = 0; i < 11; i++) {
    const a = 0.42 + (i / 10) * (PI * 2 - 0.84);
    spots.push({ x: Math.sin(a) * 1.04, y: 0.05, z: Math.cos(a) * 1.04, ang: a });
  }
  // 外圈 16 顆
  for (let i = 0; i < 16; i++) {
    const a = 0.28 + (i / 15) * (PI * 2 - 0.56);
    spots.push({ x: Math.sin(a) * 1.38, y: 0, z: Math.cos(a) * 1.38, ang: a });
  }
  // 依「離門口最近 → 兩側往後環繞」排序內外圈，讓初期天數就擺在最顯眼的門前
  spots.sort((a, b) => Math.abs(Math.sin(a.ang / 2)) - Math.abs(Math.sin(b.ang / 2)));

  // 加上門前石柱與左右木墩 4 顆
  spots.splice(2, 0,
    { x: -0.44, y: 0.31, z: 0.98, ang: -0.35 },
    { x: 0.44, y: 0.31, z: 0.98, ang: 0.35 }
  );
  spots.splice(6, 0,
    { x: -0.92, y: 0.27, z: 0.72, ang: -0.85 },
    { x: 0.92, y: 0.27, z: 0.72, ang: 0.85 }
  );

  const pumpkins = spots.slice(0, 31).map((s, i) => {
    const p = mkMiniJack(i);
    p.position.set(s.x, s.y, s.z);
    p.rotation.y = s.ang;
    p.visible = false;
    octGrp.add(p);
    return p;
  });

  // ========== 4. 月份／日期切換與夜間燭光閃爍連動 ==========
  let curDayCount = -1;

  function syncOctober() {
    const t = App.getMonthTarget();
    const active = t.month === 10;
    octGrp.visible = active;
    if (!active) {
      curDayCount = -1;
      return;
    }

    const count = cl(t.day, 1, pumpkins.length);
    if (count === curDayCount) return;
    curDayCount = count;
    pumpkins.forEach((p, i) => { p.visible = i < count; });
  }
  syncOctober();
  App.onMonthObjChange(syncOctober);

  App.onNightUpdate((dt, w, LV) => {
    syncOctober();
    if (!octGrp.visible) return;

    const tm = runtime.tm;

    // 南瓜屋窗戶與門廊燈
    winGlowMat.emissiveIntensity = 0.12 + 1.25 * LV;
    houseLamp.intensity = 1.55 * LV;
    porchBulbMat.color.set(LV > 0.25 ? 0xffe08a : 0xf1e6cc);

    // 31 顆小南瓜燈夜間發光＋溫柔燭火閃爍
    for (let i = 0; i < 4; i++) {
      const flicker = 0.84 + 0.16 * Math.sin(tm * 5.2 + i * 1.7) * Math.cos(tm * 3.4 + i);
      miniShellMats[i].emissiveIntensity = (0.04 + 0.62 * LV) * flicker;
      miniFaceMats[i].emissiveIntensity = (0.12 + 1.85 * LV) * flicker;
    }

    const snowF = w && w.s ? 0.6 : 0;
    leafMat.color.set(leafBase).lerp(tmp.set(0xf3f7fa), snowF);
    stoneMat.color.set(stoneBase).lerp(tmp.set(0xffffff), snowF * 0.5);
  });

  App.registerMonthObject(10, { name: '南瓜屋', file: '10.js', group: octGrp, sync: syncOctober });

  App.october = {
    group: octGrp,
    pumpkins,
    setDay(d) {
      App.S.objMode = 'manual';
      App.S.objMonth = 10;
      App.S.objDay = cl(Math.round(d), 1, pumpkins.length);
      App.emitMonthObjChange();
      App.emitSyncUI();
    },
    getDayCount: () => (octGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);