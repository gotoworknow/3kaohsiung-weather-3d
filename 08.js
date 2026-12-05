(function (App) {
  const { PI, S, RZ0, RZ1, RZC, cl, runtime } = App;
  const { sc, M, add } = App;

  const augGrp = new THREE.Group();
  augGrp.visible = false;
  sc.add(augGrp);

  // ========== 1. 工具：七夕鵲橋牌匾貼圖 ==========
  function mkQixiBannerTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0, '#4f4685');
    g.addColorStop(0.5, '#6b5b95');
    g.addColorStop(1, '#4f4685');
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#ffe082';
    x.lineWidth = 8;
    x.strokeRect(8, 8, 496, 112);
    x.fillStyle = '#fff5cc';
    x.font = 'bold 46px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText('🎋 七夕鵲橋 · 愛河星願', 256, 66);
    return new THREE.CanvasTexture(c);
  }

  // ========== 2. 主物件：愛河欄杆七夕鵲橋（橫跨 z = 7.6 ~ 9.6 小橋） ==========
  const northZ = RZ0 - 0.1; // 7.6
  const southZ = RZ1 + 0.1; // 9.6
  const bridgeGrp = new THREE.Group();
  augGrp.add(bridgeGrp);

  const indigoMat = M(0x5c528e, { roughness: 0.65 });
  const goldMat = M(0xf4c44e, { roughness: 0.35, metalness: 0.25 });
  const clampMat = M(0x2aa6a0, { roughness: 0.68 });
  const bambooMat = M(0x63b476, { roughness: 0.72 });
  const milkyWayMat = new THREE.MeshStandardMaterial({
    color: 0xb8c6ff,
    roughness: 0.4,
    emissive: 0x7b93ff,
    emissiveIntensity: 0.3
  });

  // 南北橋頭雙側拱門立柱（x = ±0.98，保留橋面 |x| <= 0.80 通行無阻）
  [northZ, southZ].forEach(z => {
    [-0.98, 0.98].forEach(x => {
      add(new THREE.CylinderGeometry(0.065, 0.08, 2.38, 10), indigoMat, x, 1.19, z, bridgeGrp);
      add(new THREE.BoxGeometry(0.18, 0.10, 0.18), clampMat, x, 0.68, z, bridgeGrp);
      add(new THREE.SphereGeometry(0.09, 10, 8), goldMat, x, 2.42, z, bridgeGrp);
    });
    // 橋頭橫跨半圓銀河拱門（高度 y = 2.42 ~ 3.40，小鎮角色過橋絕不碰頭）
    const arch = add(new THREE.TorusGeometry(0.98, 0.07, 10, 24, PI), milkyWayMat, 0, 2.42, z, bridgeGrp);
    arch.castShadow = true;
  });

  // 橋面左右縱向連接星河桁架（連接北端 z=7.6 與南端 z=9.6）
  [-0.98, 0.98].forEach(x => {
    add(new THREE.BoxGeometry(0.09, 0.09, 2.08), indigoMat, x, 2.40, RZC, bridgeGrp);
  });
  [-0.65, 0.65].forEach(x => {
    add(new THREE.CylinderGeometry(0.032, 0.032, 2.04, 8), goldMat, x, 3.16, RZC, bridgeGrp).rotation.x = PI / 2;
  });
  add(new THREE.CylinderGeometry(0.045, 0.045, 2.06, 10), milkyWayMat, 0, 3.40, RZC, bridgeGrp).rotation.x = PI / 2;

  // 七夕橋頂雙面牌匾與織女粉星／牛郎藍星
  const bannerMat = new THREE.MeshStandardMaterial({
    map: mkQixiBannerTex(),
    roughness: 0.6,
    emissive: 0x3b3066,
    emissiveIntensity: 0.25
  });
  const bFront = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.36), bannerMat);
  bFront.position.set(0, 3.12, southZ + 0.02);
  bridgeGrp.add(bFront);
  const bBack = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.36), bannerMat);
  bBack.position.set(0, 3.12, northZ - 0.02);
  bBack.rotation.y = PI;
  bridgeGrp.add(bBack);

  const vegaMat = new THREE.MeshStandardMaterial({ color: 0xff9ec4, emissive: 0xff6fa5, emissiveIntensity: 0.5 });
  const altairMat = new THREE.MeshStandardMaterial({ color: 0x8ad8ff, emissive: 0x4eb8ff, emissiveIntensity: 0.5 });
  const vegaStar = add(new THREE.SphereGeometry(0.14, 12, 10), vegaMat, -0.84, 3.12, southZ + 0.03, bridgeGrp);
  const altairStar = add(new THREE.SphereGeometry(0.14, 12, 10), altairMat, 0.84, 3.12, southZ + 0.03, bridgeGrp);

  // 四隅七夕笹竹與許願短冊（隨風輕擺）
  const tanzaku = [];
  const stripCols = [0xff9aa2, 0xffe082, 0x8ecae6, 0xc7a8ff, 0xa8e6cf];
  [[ -1.06, northZ ], [ 1.06, northZ ], [ -1.06, southZ ], [ 1.06, southZ ]].forEach((p, idx) => {
    const bam = new THREE.Group();
    bam.position.set(p[0], 0.68, p[1]);
    bam.rotation.z = p[0] < 0 ? 0.14 : -0.14;
    bridgeGrp.add(bam);
    add(new THREE.CylinderGeometry(0.022, 0.032, 1.45, 8), bambooMat, 0, 0.72, 0, bam);
    for (let s = 0; s < 3; s++) {
      const piv = new THREE.Group();
      piv.position.set((s - 1) * 0.08, 1.05 + s * 0.14, (s % 2 ? 0.08 : -0.08));
      bam.add(piv);
      add(new THREE.BoxGeometry(0.06, 0.18, 0.012), M(stripCols[(idx + s) % stripCols.length]), 0, -0.09, 0, piv);
      tanzaku.push({ piv, ph: idx * 1.1 + s * 0.7 });
    }
  });

  // 七夕鵲橋夜燈
  const bridgeLamp = new THREE.PointLight(0xffe0b8, 0, 9.5, 1.4);
  bridgeLamp.position.set(0, 2.95, RZC);
  bridgeGrp.add(bridgeLamp);

  // ========== 3. 每日 +1：發光星星／點亮喜鵲（共 31 枚，兩邊往橋增加） ==========
  // 3-1 五角星立體造型
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? 0.135 : 0.058;
    const ang = i * PI / 5 - PI / 2;
    const sx = Math.cos(ang) * rad, sy = Math.sin(ang) * rad;
    if (i === 0) starShape.moveTo(sx, sy);
    else starShape.lineTo(sx, sy);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 2
  });
  starGeo.center();

  const starPalette = [
    { c: 0xffe066, e: 0xffc300 }, // 暖星金
    { c: 0xffa8c2, e: 0xff6b95 }, // 櫻星粉
    { c: 0x9be2ff, e: 0x4cc9f0 }, // 銀河藍
    { c: 0xd8b8ff, e: 0xb185ff }  // 織夢紫
  ];
  const starMats = starPalette.map(p => new THREE.MeshStandardMaterial({
    color: p.c,
    roughness: 0.3,
    emissive: p.e,
    emissiveIntensity: 0.35
  }));
  const stemGeo = new THREE.CylinderGeometry(0.016, 0.02, 0.42, 8);

  function mkStar(idx, onArch) {
    const g = new THREE.Group();
    if (!onArch) {
      add(stemGeo, goldMat, 0, 0.21, 0, g);
    }
    const sMat = starMats[idx % starMats.length];
    const star = add(starGeo, sMat, 0, onArch ? 0.16 : 0.48, 0, g);
    star.castShadow = false;
    return { g, spinTarget: star, kind: 'star', ph: idx * 0.72 };
  }

  // 3-2 點亮喜鵲造型（藍黑羽毛＋雪白胸腹＋額頂／胸前發光星願小燈＋拍動雙翼）
  const magBodyMat = new THREE.MeshStandardMaterial({
    color: 0x334168,
    roughness: 0.5,
    emissive: 0x4c6ef5,
    emissiveIntensity: 0.18
  });
  const magBellyMat = M(0xfff9f0, { roughness: 0.7 });
  const magBeakMat = M(0xffb74d, { roughness: 0.5 });
  const magGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0a8,
    roughness: 0.25,
    emissive: 0xffd43b,
    emissiveIntensity: 0.45
  });

  function mkMagpie(idx, onArch, faceSign) {
    const g = new THREE.Group();
    if (!onArch) {
      add(new THREE.CylinderGeometry(0.018, 0.022, 0.32, 8), goldMat, 0, 0.16, 0, g);
      add(new THREE.BoxGeometry(0.14, 0.025, 0.06), goldMat, 0, 0.32, 0, g);
    }

    const bird = new THREE.Group();
    bird.position.set(0, onArch ? 0.12 : 0.41, 0);
    // 朝向橋中心 (x = 0)
    bird.rotation.y = faceSign >= 0 ? PI / 2 : -PI / 2;
    g.add(bird);

    // 身體與雪白胸腹
    add(new THREE.SphereGeometry(0.105, 12, 10), magBodyMat, 0, 0, 0, bird).scale.set(0.85, 0.85, 1.35);
    add(new THREE.SphereGeometry(0.08, 10, 8), magBellyMat, 0, -0.025, 0.03, bird).scale.set(0.8, 0.75, 1.0);
    // 頭部、鳥喙與發光星冠
    add(new THREE.SphereGeometry(0.072, 10, 8), magBodyMat, 0, 0.085, 0.11, bird);
    add(new THREE.ConeGeometry(0.022, 0.065, 6), magBeakMat, 0, 0.08, 0.195, bird).rotation.x = PI / 2;
    add(new THREE.SphereGeometry(0.032, 8, 6), magGlowMat, 0, 0.16, 0.12, bird).castShadow = false;
    // 尾羽
    const tail = add(new THREE.BoxGeometry(0.055, 0.018, 0.18), magBodyMat, 0, 0.02, -0.17, bird);
    tail.rotation.x = 0.25;
    // 雙翼（含白色翼尖，會輕輕拍動）
    const wings = [-1, 1].map(q => {
      const wp = new THREE.Group();
      wp.position.set(q * 0.08, 0.03, 0);
      bird.add(wp);
      add(new THREE.SphereGeometry(0.095, 10, 8), magBodyMat, q * 0.09, 0, -0.01, wp).scale.set(1.1, 0.14, 0.62);
      add(new THREE.SphereGeometry(0.045, 8, 6), magBellyMat, q * 0.15, 0.005, -0.02, wp).scale.set(0.9, 0.15, 0.5);
      return { wp, q };
    });

    return { g, wings, bird, kind: 'magpie', ph: idx * 0.85 };
  }

  // 3-3 規劃 31 個位置：從愛河左右兩端欄杆往中央七夕鵲橋遞增
  const nwXs = [-7.25, -6.40, -5.55, -4.70, -3.85, -3.00, -2.15, -1.35]; // 8
  const neXs = [6.85, 6.06, 5.28, 4.50, 3.72, 2.94, 2.15, 1.35];        // 8
  const swXs = [-5.15, -4.20, -3.25, -2.30, -1.35];                      // 5
  const seXs = [5.15, 4.20, 3.25, 2.30, 1.35];                           // 5

  // 依「兩邊（最外側）→ 往橋（最內側）→ 匯聚鵲橋拱頂」排序共 31 格
  const orderedSpots = [];
  const pairs = [
    [nwXs[0], northZ, neXs[0], northZ],
    [nwXs[1], northZ, neXs[1], northZ],
    [nwXs[2], northZ, neXs[2], northZ],
    [swXs[0], southZ, seXs[0], southZ],
    [nwXs[3], northZ, neXs[3], northZ],
    [swXs[1], southZ, seXs[1], southZ],
    [nwXs[4], northZ, neXs[4], northZ],
    [swXs[2], southZ, seXs[2], southZ],
    [nwXs[5], northZ, neXs[5], northZ],
    [swXs[3], southZ, seXs[3], southZ],
    [nwXs[6], northZ, neXs[6], northZ],
    [nwXs[7], northZ, neXs[7], northZ],
    [swXs[4], southZ, seXs[4], southZ]
  ];
  pairs.forEach(p => {
    orderedSpots.push({ x: p[0], y: 0.68, z: p[1], onArch: false });
    orderedSpots.push({ x: p[2], y: 0.68, z: p[3], onArch: false });
  });
  // 第 27～31 日登上七夕鵲橋拱頂匯合
  orderedSpots.push({ x: -0.82, y: 2.68, z: northZ, onArch: true });
  orderedSpots.push({ x: 0.82, y: 2.68, z: southZ, onArch: true });
  orderedSpots.push({ x: -0.46, y: 3.16, z: 8.10, onArch: true });
  orderedSpots.push({ x: 0.46, y: 3.16, z: 9.10, onArch: true });
  orderedSpots.push({ x: 0, y: 3.45, z: RZC, onArch: true });

  const items = orderedSpots.map((sp, i) => {
    // 兩邊皆交替出現星星與喜鵲（Day1 星星、Day2 喜鵲、Day3 喜鵲、Day4 星星...）
    const isMagpie = (i % 4 === 1 || i % 4 === 2);
    const faceSign = sp.x < 0 ? 1 : -1;
    const obj = isMagpie ? mkMagpie(i, sp.onArch, faceSign) : mkStar(i, sp.onArch);
    obj.g.position.set(sp.x, sp.y, sp.z);
    obj.g.visible = false;
    augGrp.add(obj.g);
    return obj;
  });

  // ========== 4. 月份／日期切換與星光閃爍、喜鵲振翅連動 ==========
  let curDayCount = -1;

  function syncAugust() {
    const t = App.getMonthTarget();
    const active = t.month === 8;
    augGrp.visible = active;
    if (!active) {
      curDayCount = -1;
      return;
    }

    const count = cl(t.day, 1, items.length);
    if (count === curDayCount) return;
    curDayCount = count;
    items.forEach((it, i) => { it.g.visible = i < count; });
  }
  syncAugust();
  App.onMonthObjChange(syncAugust);

  App.onNightUpdate((dt, w, LV) => {
    syncAugust();
    if (!augGrp.visible) return;

    const tm = runtime.tm;
    const sway = 0.04 + cl((+S.wind || 0) / 55, 0, 1) * 0.22;

    // 橋架銀河、織女牛郎星與許願短冊動態
    bridgeLamp.intensity = 1.65 * LV;
    milkyWayMat.emissiveIntensity = 0.25 + 1.0 * LV;
    vegaMat.emissiveIntensity = 0.45 + 1.2 * LV * (0.85 + 0.15 * Math.sin(tm * 3));
    altairMat.emissiveIntensity = 0.45 + 1.2 * LV * (0.85 + 0.15 * Math.cos(tm * 3));

    tanzaku.forEach(tz => {
      tz.piv.rotation.z = Math.sin(tm * 2.4 + tz.ph) * sway;
      tz.piv.rotation.x = Math.cos(tm * 1.9 + tz.ph) * sway * 0.65;
    });

    // 星星點亮閃爍與喜鵲點亮振翅
    starMats.forEach((m, idx) => {
      const tw = 0.8 + 0.2 * Math.sin(tm * 3.2 + idx * 1.3);
      m.emissiveIntensity = (0.35 + 1.45 * LV) * tw;
    });
    magGlowMat.emissiveIntensity = 0.4 + 1.55 * LV * (0.85 + 0.15 * Math.sin(tm * 2.8));
    magBodyMat.emissiveIntensity = 0.12 + 0.55 * LV;

    items.forEach(it => {
      if (!it.g.visible) return;
      if (it.kind === 'star') {
        it.spinTarget.rotation.y = tm * 0.9 + it.ph;
      } else {
        const flap = Math.sin(tm * 7.5 + it.ph) * 0.45;
        it.wings.forEach(wg => { wg.wp.rotation.z = wg.q * flap; });
        it.bird.position.y = (it.g.position.y > 2 ? 0.12 : 0.41) + Math.sin(tm * 3.0 + it.ph) * 0.025;
      }
    });
  });

  App.registerMonthObject(8, { name: '愛河欄杆七夕鵲橋', file: '08.js', group: augGrp, sync: syncAugust });

  App.august = {
    group: augGrp,
    items,
    setDay(d) {
      App.S.objMode = 'manual';
      App.S.objMonth = 8;
      App.S.objDay = cl(Math.round(d), 1, items.length);
      App.emitMonthObjChange();
      App.emitSyncUI();
    },
    getDayCount: () => (augGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);