(function (App) {
  const { PI, S, RZ0, RZ1, cl, runtime } = App;
  const { sc, M, add, tmp } = App;

  const febGrp = new THREE.Group();
  febGrp.visible = false;
  sc.add(febGrp);

  // ========== 1. 工具：燈會牌匾與燈謎貼圖 ==========
  function mkBannerTex(text) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#d93d45';
    x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#ffd66b';
    x.lineWidth = 8;
    x.strokeRect(8, 8, 496, 112);
    x.fillStyle = '#fff5c8';
    x.font = 'bold 54px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(text, 256, 66);
    return new THREE.CanvasTexture(c);
  }

  // ========== 2. 主物件：愛河欄杆元宵燈架（北岸西側欄杆 x = -4.0, z = 7.6） ==========
  const RACK_X = -4.0;
  const RACK_Z = RZ0 - 0.1; // 7.6，精準對齊 waterfront.js 愛河北岸欄杆中心
  const rackGrp = new THREE.Group();
  rackGrp.position.set(RACK_X, 0, RACK_Z);
  febGrp.add(rackGrp);

  if (typeof App.addObstacle === 'function') {
    App.addObstacle(RACK_X, RACK_Z - 0.1, 0.65, () => febGrp.visible);
  }

  const redMat = M(0xd94b4b, { roughness: 0.72 });
  const goldMat = M(0xf4c44e, { roughness: 0.38, metalness: 0.22 });
  const clampMat = M(0x2aa6a0, { roughness: 0.65 });
  const woodMat = M(0xb98a5a, { roughness: 0.85 });

  // 兩側立柱與欄杆固定夾具
  [-1.02, 1.02].forEach(x => {
    add(new THREE.CylinderGeometry(0.065, 0.075, 2.05, 12), redMat, x, 1.24, 0, rackGrp);
    add(new THREE.SphereGeometry(0.095, 12, 10), goldMat, x, 2.31, 0, rackGrp);
    // 上下欄杆固定套環（對應欄杆 y = 0.50、0.68 與緣石 y = 0.22）
    add(new THREE.BoxGeometry(0.18, 0.12, 0.18), clampMat, x, 0.68, 0, rackGrp);
    add(new THREE.BoxGeometry(0.16, 0.10, 0.16), clampMat, x, 0.50, 0, rackGrp);
    add(new THREE.BoxGeometry(0.22, 0.14, 0.26), woodMat, x, 0.25, 0, rackGrp);
  });

  // 燈架上下橫樑與「愛河元宵燈會」橫額
  add(new THREE.BoxGeometry(2.36, 0.11, 0.14), redMat, 0, 2.12, 0, rackGrp);
  add(new THREE.BoxGeometry(2.54, 0.08, 0.22), goldMat, 0, 2.21, 0, rackGrp);
  add(new THREE.BoxGeometry(2.04, 0.09, 0.26), woodMat, 0, 0.82, 0, rackGrp);

  const bannerMat = new THREE.MeshStandardMaterial({ map: mkBannerTex('🏮 愛河元宵燈會'), roughness: 0.75 });
  const bannerFront = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.35), bannerMat);
  bannerFront.position.set(0, 1.98, 0.09);
  rackGrp.add(bannerFront);
  const bannerBack = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.35), bannerMat);
  bannerBack.position.set(0, 1.98, -0.09);
  bannerBack.rotation.y = PI;
  rackGrp.add(bannerBack);

  // 中央可愛 Q 版玉兔花燈（坐於金色蓮花燈座）
  const bunnyGrp = new THREE.Group();
  bunnyGrp.position.set(0, 0.86, 0.02);
  rackGrp.add(bunnyGrp);

  add(new THREE.CylinderGeometry(0.28, 0.22, 0.09, 16), goldMat, 0, 0.045, 0, bunnyGrp);
  const bunnyGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff8eb,
    roughness: 0.45,
    emissive: 0xffdf9e,
    emissiveIntensity: 0.15
  });
  const earPinkMat = M(0xffb3c6, { roughness: 0.5 });

  // 玉兔圓滾滾身體與頭
  add(new THREE.SphereGeometry(0.22, 16, 12), bunnyGlowMat, 0, 0.26, 0, bunnyGrp).scale.set(1.05, 0.92, 1.0);
  add(new THREE.SphereGeometry(0.18, 16, 12), bunnyGlowMat, 0, 0.52, 0.04, bunnyGrp);
  // 兩隻長兔耳
  [-1, 1].forEach(q => {
    const ear = new THREE.Group();
    ear.position.set(q * 0.08, 0.67, 0.02);
    ear.rotation.z = -q * 0.18;
    add(new THREE.SphereGeometry(0.055, 10, 10), bunnyGlowMat, 0, 0.13, 0, ear).scale.set(0.85, 2.3, 0.65);
    add(new THREE.SphereGeometry(0.032, 8, 8), earPinkMat, 0, 0.13, 0.025, ear).scale.set(0.75, 1.8, 0.4);
    bunnyGrp.add(ear);
    // 眼睛與紅腮紅
    add(new THREE.SphereGeometry(0.022, 8, 8), M(0x3b2e2a), q * 0.065, 0.54, 0.20, bunnyGrp);
    add(new THREE.SphereGeometry(0.032, 8, 8), earPinkMat, q * 0.11, 0.49, 0.18, bunnyGrp).scale.z = 0.4;
  });
  add(new THREE.SphereGeometry(0.024, 8, 8), earPinkMat, 0, 0.51, 0.215, bunnyGrp); // 小紅鼻

  // 燈架左右兩盞宮燈 + 垂掛燈謎小紙條
  const rackLanterns = [];
  [-0.72, 0.72].forEach((x, idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 2.06, 0);
    rackGrp.add(pivot);
    add(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 6), goldMat, 0, -0.09, 0, pivot);
    const lMat = new THREE.MeshStandardMaterial({
      color: idx === 0 ? 0xff6b6b : 0xff9e7d,
      roughness: 0.45,
      emissive: idx === 0 ? 0xff7052 : 0xffa65c,
      emissiveIntensity: 0.15
    });
    const body = add(new THREE.SphereGeometry(0.18, 14, 10), lMat, 0, -0.32, 0, pivot);
    body.scale.set(1, 1.18, 1);
    add(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 10), goldMat, 0, -0.17, 0, pivot);
    add(new THREE.CylinderGeometry(0.11, 0.09, 0.04, 10), goldMat, 0, -0.47, 0, pivot);
    add(new THREE.CylinderGeometry(0.018, 0.035, 0.16, 6), goldMat, 0, -0.57, 0, pivot);
    rackLanterns.push({ pivot, lMat, ph: idx * 1.6 });
  });

  const riddleTags = [];
  const tagCols = [0xffe082, 0xffb3c6, 0xa8e6cf, 0xffd180];
  [-0.42, -0.22, 0.22, 0.42].forEach((x, i) => {
    const p = new THREE.Group();
    p.position.set(x, 1.80, 0);
    rackGrp.add(p);
    add(new THREE.BoxGeometry(0.08, 0.22, 0.015), M(tagCols[i % tagCols.length]), 0, -0.11, 0, p);
    riddleTags.push({ p, ph: i * 0.9 });
  });

  const rackLamp = new THREE.PointLight(0xffcf88, 0, 7.2, 1.5);
  rackLamp.position.set(0, 1.45, 0.55);
  rackGrp.add(rackLamp);

  // ========== 3. 每日 +1：小元宵燈籠（1～29 盞，沿愛河兩岸欄杆掛滿） ==========
  // 共有 6 種柔和元宵花燈色系（共用材質以維持良好效能）
  const miniPalette = [
    { c: 0xff6b6b, e: 0xff5a4f }, // 朱紅
    { c: 0xffd166, e: 0xffb732 }, // 暖黃
    { c: 0xff8fab, e: 0xff6b95 }, // 櫻粉
    { c: 0xff9f68, e: 0xff8444 }, // 橘桃
    { c: 0x8ecae6, e: 0x5ab2db }, // 晴藍
    { c: 0x9be7a8, e: 0x62cf78 }  // 嫩綠
  ];
  const miniMats = miniPalette.map(p => new THREE.MeshStandardMaterial({
    color: p.c,
    roughness: 0.42,
    emissive: p.e,
    emissiveIntensity: 0.14
  }));

  // 計算愛河兩岸欄杆共 29 個燈籠掛點（北岸避開燈架與橋口，南岸避開橋口）
  const northZ = RZ0 - 0.1; // 7.6
  const southZ = RZ1 + 0.1; // 9.6
  const spots = [];

  const northWestInner = [-1.30, -1.95, -2.60].map(x => ({ x, z: northZ, dir: 1 }));
  const northWestOuter = [-5.35, -5.95, -6.55, -7.15].map(x => ({ x, z: northZ, dir: 1 }));
  const northEast = Array.from({ length: 10 }, (_, i) => ({ x: 1.30 + i * 0.65, z: northZ, dir: 1 }));
  const southWest = Array.from({ length: 6 }, (_, i) => ({ x: -1.35 - i * 0.72, z: southZ, dir: -1 }));
  const southEast = Array.from({ length: 6 }, (_, i) => ({ x: 1.35 + i * 0.72, z: southZ, dir: -1 }));

  // 由靠近橋畔與燈架的位置交替向外鋪開（共 29 盞，支援平年 28 日與閏年 29 日）
  const pools = [northEast, northWestInner, southEast, southWest, northWestOuter];
  while (spots.length < 29) {
    let added = false;
    for (const pool of pools) {
      if (pool.length && spots.length < 29) {
        spots.push(pool.shift());
        added = true;
      }
    }
    if (!added) break;
  }

  const poleGeo = new THREE.CylinderGeometry(0.022, 0.026, 0.42, 8);
  const armGeo = new THREE.BoxGeometry(0.035, 0.035, 0.22);
  const stringGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.10, 6);
  const bulbGeo = new THREE.SphereGeometry(0.115, 12, 10);
  const capGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.03, 10);
  const tasselGeo = new THREE.CylinderGeometry(0.012, 0.024, 0.11, 6);

  const lanterns = spots.map((sp, i) => {
    const holder = new THREE.Group();
    holder.position.set(sp.x, 0.68, sp.z);
    holder.visible = false;
    febGrp.add(holder);

    // 固定在欄杆上緣的小燈桿與朝向河面的彎臂
    add(poleGeo, clampMat, 0, 0.21, 0, holder);
    add(armGeo, goldMat, 0, 0.41, sp.dir * 0.09, holder);

    const pivot = new THREE.Group();
    pivot.position.set(0, 0.40, sp.dir * 0.19);
    holder.add(pivot);

    add(stringGeo, goldMat, 0, -0.05, 0, pivot);
    const body = add(bulbGeo, miniMats[i % miniMats.length], 0, -0.21, 0, pivot);
    body.scale.set(1, 1.15, 1);
    add(capGeo, goldMat, 0, -0.09, 0, pivot);
    add(capGeo, goldMat, 0, -0.33, 0, pivot);
    add(tasselGeo, goldMat, 0, -0.40, 0, pivot);

    return { holder, pivot, ph: i * 0.63 };
  });

  // ========== 4. 月份／日期切換與夜晚閃耀連動 ==========
  let curDayCount = -1;

  function syncFebruary() {
    const t = App.getMonthTarget();
    const active = t.month === 2;
    febGrp.visible = active;
    if (!active) {
      curDayCount = -1;
      return;
    }

    const count = cl(t.day, 1, lanterns.length);
    if (count === curDayCount) return;
    curDayCount = count;
    lanterns.forEach((l, i) => { l.holder.visible = i < count; });
  }
  syncFebruary();
  App.onMonthObjChange(syncFebruary);

  App.onNightUpdate((dt, w, LV) => {
    syncFebruary();
    if (!febGrp.visible) return;

    const tm = runtime.tm;
    const swayAmp = 0.04 + cl(S.wind / 60, 0, 1) * 0.20;

    // 燈架主燈與玉兔花燈發光
    rackLamp.intensity = 1.5 * LV;
    bunnyGlowMat.emissiveIntensity = 0.15 + 1.05 * LV;
    bunnyGrp.rotation.y = Math.sin(tm * 0.9) * 0.12;

    rackLanterns.forEach(l => {
      l.lMat.emissiveIntensity = 0.15 + 1.3 * LV;
      l.pivot.rotation.z = Math.sin(tm * 2.2 + l.ph) * swayAmp;
      l.pivot.rotation.x = Math.cos(tm * 1.7 + l.ph) * swayAmp * 0.6;
    });

    riddleTags.forEach(t => {
      t.p.rotation.z = Math.sin(tm * 2.8 + t.ph) * (swayAmp * 1.4);
      t.p.rotation.x = Math.cos(tm * 2.1 + t.ph) * (swayAmp * 0.9);
    });

    // 欄杆上的小元宵燈籠發光與隨風輕晃
    miniMats.forEach((m, i) => {
      const pulse = 0.85 + 0.15 * Math.sin(tm * 2.4 + i);
      m.emissiveIntensity = 0.14 + 1.35 * LV * pulse;
    });

    lanterns.forEach(l => {
      if (!l.holder.visible) return;
      l.pivot.rotation.z = Math.sin(tm * 2.4 + l.ph) * swayAmp;
      l.pivot.rotation.x = Math.cos(tm * 1.9 + l.ph) * (swayAmp * 0.65);
    });

    // 若遇下雪天氣，燈架橫樑微染雪白
    const snowF = w && w.s ? 0.55 : 0;
    woodMat.color.set(0xb98a5a).lerp(tmp.set(0xf3f7fa), snowF);
  });

  App.registerMonthObject(2, { name: '愛河欄杆元宵燈架', file: '02.js', group: febGrp, sync: syncFebruary });

  App.february = {
    group: febGrp,
    lanterns,
    setDay(d) {
      App.S.objMode = 'manual';
      App.S.objMonth = 2;
      App.S.objDay = cl(Math.round(d), 1, lanterns.length);
      App.emitMonthObjChange();
      App.emitSyncUI();
    },
    getDayCount: () => (febGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);