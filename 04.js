(function (App) {
  const { PI, rnd, cl, runtime } = App;
  const { sc, M, add, tmp } = App;

  // ========== 1. 隨機挑選北側草地空位 ==========
  const PICNIC_RADIUS = 1.55;
  function pickPicnicSpot() {
    const clumps = (App.stage && App.stage.clumps) || [];
    const trees = (App.stage && App.stage.trees) || [];
    const easelPos = App.easel && App.easel.group ? App.easel.group.position : null;

    const ok = (x, z, minClump) => {
      if (x < -6.3 || z > 1.2) return false;
      if (Math.hypot(x + 3.9, z - 0.75) < 2.2) return false; // 保留小屋門口動線
      if (easelPos && Math.hypot(x - easelPos.x, z - easelPos.z) < 2.3) return false;
      if (trees.some(t => Math.hypot(x - t.g.position.x, z - t.g.position.z) < 2.3)) return false;
      if (!App.free(x, z, PICNIC_RADIUS)) return false;
      if (clumps.some(c => Math.hypot(x - c.x, z - c.z) < minClump)) return false;
      return true;
    };

    for (let pass = 0; pass < 2; pass++) {
      const minClump = pass === 0 ? 1.4 : 0.6;
      for (let i = 0; i < 250; i++) {
        const a = rnd(0, PI * 2), d = Math.sqrt(Math.random()) * 8.0;
        const x = Math.cos(a) * d, z = Math.sin(a) * d;
        if (ok(x, z, minClump)) return [x, z];
      }
    }
    for (let x = -5.5; x <= 7.0; x += 0.8) {
      for (let z = -7.5; z <= 1.0; z += 0.8) {
        if (ok(x, z, 0.3)) return [x, z];
      }
    }
    return [3.6, -2.8];
  }

  const [PX, PZ] = pickPicnicSpot();

  const aprGrp = new THREE.Group();
  aprGrp.position.set(PX, 0, PZ);
  aprGrp.rotation.y = rnd(-0.45, 0.45);
  aprGrp.visible = false;
  sc.add(aprGrp);

  if (typeof App.addObstacle === 'function') {
    App.addObstacle(PX, PZ, PICNIC_RADIUS, () => aprGrp.visible);
  }

  // ========== 2. 紋理工具：日系格子野餐墊與藤編籃紋理 ==========
  function mkGinghamTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const x = c.getContext('2d');
    const step = 32;

    x.fillStyle = '#fff9f0';
    x.fillRect(0, 0, 512, 512);

    x.fillStyle = 'rgba(255, 166, 182, 0.48)';
    for (let i = 0; i < 512; i += step * 2) {
      x.fillRect(i, 0, step, 512);
      x.fillRect(0, i, 512, step);
    }

    // 奶油白滾邊與縫線框
    x.strokeStyle = '#f5e4cc';
    x.lineWidth = 18;
    x.strokeRect(9, 9, 494, 494);
    x.setLineDash([10, 8]);
    x.strokeStyle = '#ff9aa8';
    x.lineWidth = 3;
    x.strokeRect(20, 20, 472, 472);
    return new THREE.CanvasTexture(c);
  }

  function mkWickerTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#cf9c60';
    x.fillRect(0, 0, 256, 256);

    const w = 32, h = 16;
    for (let row = 0; row < 256 / h; row++) {
      for (let col = 0; col < 256 / w; col++) {
        const px = col * w + (row % 2 ? w * 0.5 : 0);
        const py = row * h;
        x.fillStyle = (row + col) % 2 ? '#dfb37c' : '#be894c';
        x.fillRect(px % 256, py, w - 3, h - 3);
        x.strokeStyle = '#9c6a34';
        x.lineWidth = 1.5;
        x.strokeRect(px % 256, py, w - 3, h - 3);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 1.5);
    return t;
  }

  // ========== 3. 主物件：格子野餐墊、抱枕、提燈與藤編野餐籃 ==========
  const BLANKET_TOP = 0.045;
  const matTex = mkGinghamTex();
  const blanketMat = new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.92 });
  add(new THREE.BoxGeometry(2.45, 0.03, 1.95), blanketMat, 0, 0.03, 0, aprGrp);

  // 右後方兩個可愛軟抱枕
  [[0.52, -0.64, 0x9bd7f5, 0.25], [0.88, -0.58, 0xffe49c, -0.18]].forEach(p => {
    const pil = add(new THREE.SphereGeometry(0.22, 14, 10), M(p[2], { roughness: 0.85 }), p[0], BLANKET_TOP + 0.07, p[1], aprGrp);
    pil.scale.set(1.15, 0.45, 0.95);
    pil.rotation.y = p[3];
  });

  // 夜晚野餐小提燈（置於右側靠後）
  const lanternGrp = new THREE.Group();
  lanternGrp.position.set(0.95, BLANKET_TOP, -0.25);
  aprGrp.add(lanternGrp);
  add(new THREE.CylinderGeometry(0.08, 0.09, 0.04, 12), M(0x5a7d7c), 0, 0.02, 0, lanternGrp);
  add(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 12), M(0x5a7d7c), 0, 0.22, 0, lanternGrp);
  const lanternGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d0,
    roughness: 0.35,
    emissive: 0xffcf70,
    emissiveIntensity: 0.12
  });
  add(new THREE.CylinderGeometry(0.062, 0.062, 0.16, 12), lanternGlassMat, 0, 0.12, 0, lanternGrp);
  add(new THREE.TorusGeometry(0.065, 0.01, 6, 12, PI), M(0x5a7d7c), 0, 0.23, 0, lanternGrp);
  const picnicLamp = new THREE.PointLight(0xffdca0, 0, 5.5, 1.6);
  picnicLamp.position.set(0, 0.28, 0);
  lanternGrp.add(picnicLamp);

  // 藤編野餐籃（置於左後方 x = -0.72, z = -0.52）
  const basketGrp = new THREE.Group();
  basketGrp.position.set(-0.72, BLANKET_TOP, -0.52);
  basketGrp.rotation.y = 0.24;
  aprGrp.add(basketGrp);

  const wickerMat = new THREE.MeshStandardMaterial({ map: mkWickerTex(), roughness: 0.88 });
  const rimMat = M(0xb88148, { roughness: 0.8 });
  const clothMat = M(0xff8fa3, { roughness: 0.88 });

  // 籃身與內襯餐巾
  add(new THREE.BoxGeometry(0.62, 0.30, 0.44), wickerMat, 0, 0.15, 0, basketGrp);
  add(new THREE.BoxGeometry(0.56, 0.04, 0.38), M(0xfff7e6), 0, 0.30, 0, basketGrp);
  add(new THREE.BoxGeometry(0.64, 0.04, 0.46), rimMat, 0, 0.30, 0, basketGrp);
  // 左側半閉蓋與右側微掀蓋
  add(new THREE.BoxGeometry(0.30, 0.035, 0.46), wickerMat, -0.155, 0.335, 0, basketGrp);
  const openLid = new THREE.Group();
  openLid.position.set(0.30, 0.33, 0);
  openLid.rotation.z = -0.45;
  add(new THREE.BoxGeometry(0.30, 0.035, 0.46), wickerMat, -0.15, 0.01, 0, openLid);
  basketGrp.add(openLid);
  // 籃口垂出的可愛格子布角
  const clothDrop = add(new THREE.BoxGeometry(0.24, 0.16, 0.02), clothMat, 0.12, 0.24, 0.225, basketGrp);
  clothDrop.rotation.x = 0.18;

  // 圓弧提把與蝴蝶結裝飾
  const handle = add(new THREE.TorusGeometry(0.23, 0.026, 8, 18, PI), rimMat, 0, 0.32, 0, basketGrp);
  handle.rotation.y = PI / 2;
  add(new THREE.SphereGeometry(0.035, 8, 6), clothMat, 0, 0.35, 0.23, basketGrp);

  // ========== 4. 每日 +1 野餐食物／點心（共 30 樣） ==========
  const plateMat = M(0xfffaf2, { roughness: 0.45 });
  const crustMat = M(0xd89b5a, { roughness: 0.8 });
  const breadMat = M(0xfff4da, { roughness: 0.85 });
  const lettuceMat = M(0x7fd46b, { roughness: 0.8 });
  const tomatoMat = M(0xff6b6b, { roughness: 0.55 });
  const eggMat = M(0xffd859, { roughness: 0.75 });
  const creamMat = M(0xfffaf5, { roughness: 0.65 });
  const strawMat = M(0xfff8f0, { roughness: 0.4 });
  const berryMat = M(0xe84a5f, { roughness: 0.45 });
  const leafMat = M(0x52b768, { roughness: 0.65 });

  function addPlate(g, r) {
    add(new THREE.CylinderGeometry(r, r * 0.82, 0.018, 16), plateMat, 0, 0.009, 0, g);
  }

  // 三角吐司造型（共用）
  const triShape = new THREE.Shape();
  triShape.moveTo(-0.085, -0.06);
  triShape.lineTo(0.085, -0.06);
  triShape.lineTo(-0.085, 0.085);
  triShape.closePath();
  const triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.055, bevelEnabled: false });
  triGeo.translate(0, 0, -0.0275);

  // 1) 三明治
  function mkSandwich(variant) {
    const g = new THREE.Group();
    addPlate(g, 0.13);
    [-0.032, 0.032].forEach((z, idx) => {
      const s = new THREE.Group();
      s.position.set(idx === 0 ? -0.01 : 0.015, 0.075, z);
      s.rotation.y = idx === 0 ? 0.12 : -0.18;
      add(triGeo, breadMat, 0, 0, 0, s);
      // 烤邊外框與夾餡
      add(new THREE.BoxGeometry(0.17, 0.016, 0.058), crustMat, 0, -0.06, 0, s);
      add(new THREE.BoxGeometry(0.12, 0.016, 0.062), variant % 2 ? eggMat : tomatoMat, -0.015, 0.005, 0, s);
      add(new THREE.BoxGeometry(0.13, 0.012, 0.064), lettuceMat, -0.01, 0.02, 0, s);
      g.add(s);
    });
    return g;
  }

  // 2) 水果（草莓／橘子／葡萄／西瓜切塊輪替）
  const fruitCols = [0xffa63b, 0x9b72cf, 0xff5e78];
  function mkFruit(variant) {
    const g = new THREE.Group();
    addPlate(g, 0.12);
    const kind = variant % 4;
    if (kind === 0) {
      // 鮮紅草莓盤（3 顆）
      [[-0.04, -0.02], [0.045, -0.015], [0, 0.045]].forEach(p => {
        const b = add(new THREE.ConeGeometry(0.034, 0.07, 10), berryMat, p[0], 0.048, p[1], g);
        b.rotation.x = PI;
        add(new THREE.CylinderGeometry(0.024, 0.005, 0.015, 6), leafMat, p[0], 0.082, p[1], g);
      });
    } else if (kind === 1) {
      // 蜜柑／蘋果（2 顆）
      [-0.04, 0.042].forEach((x, idx) => {
        add(new THREE.SphereGeometry(0.045, 12, 10), M(idx ? 0xff7b7b : fruitCols[0], { roughness: 0.55 }), x, 0.058, idx ? 0.02 : -0.02, g);
        const lf = add(new THREE.BoxGeometry(0.032, 0.008, 0.018), leafMat, x + 0.015, 0.102, idx ? 0.02 : -0.02, g);
        lf.rotation.z = 0.35;
      });
    } else if (kind === 2) {
      // 紫葡萄串
      const gMat = M(fruitCols[1], { roughness: 0.45 });
      [[-0.03, -0.03, 0.042], [0.03, -0.03, 0.042], [0, 0, 0.048], [-0.02, 0.035, 0.04], [0.025, 0.035, 0.04], [0, 0.01, 0.075]].forEach(p => {
        add(new THREE.SphereGeometry(0.026, 8, 8), gMat, p[0], p[2], p[1], g);
      });
      add(new THREE.BoxGeometry(0.03, 0.01, 0.02), leafMat, 0, 0.098, -0.03, g);
    } else {
      // 西瓜切瓣
      const melonShape = new THREE.Shape();
      melonShape.absarc(0, 0, 0.095, 0, PI, false);
      melonShape.closePath();
      const mg = new THREE.ExtrudeGeometry(melonShape, { depth: 0.032, bevelEnabled: false });
      mg.translate(0, 0, -0.016);
      const sl = add(mg, M(0xff6b7a, { roughness: 0.6 }), 0, 0.02, 0, g);
      sl.rotation.y = 0.3;
      const rind = add(new THREE.TorusGeometry(0.092, 0.016, 6, 14, PI), leafMat, 0, 0.02, 0, g);
      rind.rotation.y = 0.3;
    }
    return g;
  }

  // 3) 飲料杯（草莓奶昔／抹茶拿鐵／芒果氣泡／蘇打藍輪替）
  const drinkCols = [0xffb3c6, 0x98d98e, 0xffd166, 0x8ecae6];
  function mkDrink(variant) {
    const g = new THREE.Group();
    const dCol = drinkCols[variant % drinkCols.length];
    // 杯身與飲品內容
    add(new THREE.CylinderGeometry(0.068, 0.05, 0.18, 14), M(dCol, { roughness: 0.35 }), 0, 0.09, 0, g);
    // 奶油／奶蓋頂蓋
    const dome = add(new THREE.SphereGeometry(0.068, 12, 8, 0, PI * 2, 0, PI * 0.5), creamMat, 0, 0.175, 0, g);
    dome.scale.y = 0.75;
    // 可愛斜插吸管
    const straw = add(new THREE.CylinderGeometry(0.009, 0.009, 0.14, 6), strawMat, 0.022, 0.23, 0, g);
    straw.rotation.z = -0.26;
    add(new THREE.CylinderGeometry(0.01, 0.01, 0.03, 6), tomatoMat, 0.034, 0.275, 0, g).rotation.z = -0.26;
    return g;
  }

  // 4) 小蛋糕（草莓切片蛋糕／杯子蛋糕／奶油捲輪替）
  const spongeCols = [0xffe4a0, 0xffc8d6, 0xd8a878];
  function mkCake(variant) {
    const g = new THREE.Group();
    addPlate(g, 0.115);
    const kind = variant % 3;
    if (kind === 0) {
      // 草莓鮮奶油切片蛋糕
      const cs = new THREE.Shape();
      cs.moveTo(-0.075, -0.04);
      cs.lineTo(0.085, 0);
      cs.lineTo(-0.075, 0.04);
      cs.closePath();
      const cg = new THREE.ExtrudeGeometry(cs, { depth: 0.075, bevelEnabled: false });
      cg.rotateX(-PI / 2);
      add(cg, creamMat, 0, 0.018, 0, g);
      const mid = add(cg, tomatoMat, 0, 0.045, 0, g);
      mid.scale.set(0.98, 0.22, 0.98);
      add(new THREE.SphereGeometry(0.024, 8, 8), berryMat, -0.02, 0.108, 0, g);
      add(new THREE.BoxGeometry(0.016, 0.008, 0.012), leafMat, -0.02, 0.132, 0, g);
    } else if (kind === 1) {
      // 可愛杯子蛋糕
      add(new THREE.CylinderGeometry(0.062, 0.048, 0.07, 12), M(0xffb3c6), 0, 0.053, 0, g);
      add(new THREE.SphereGeometry(0.062, 12, 10), creamMat, 0, 0.098, 0, g).scale.y = 0.72;
      add(new THREE.SphereGeometry(0.036, 10, 8), M(0xffe082), 0, 0.138, 0, g);
      add(new THREE.SphereGeometry(0.018, 8, 6), berryMat, 0, 0.172, 0, g);
    } else {
      // 瑞士奶油捲切片
      const roll = add(new THREE.CylinderGeometry(0.065, 0.065, 0.055, 14), M(spongeCols[variant % 3]), 0, 0.082, 0, g);
      roll.rotation.x = PI / 2;
      const core = add(new THREE.CylinderGeometry(0.036, 0.036, 0.058, 12), creamMat, 0, 0.082, 0, g);
      core.rotation.x = PI / 2;
      add(new THREE.SphereGeometry(0.02, 8, 6), berryMat, 0, 0.155, 0, g);
    }
    return g;
  }

  // 在野餐墊可用範圍內配置 30 個不重疊位置（由中心向外擴展）
  const rawSlots = [
    { x: -0.15, z: -0.54 },
    { x: 0.17, z: -0.54 }
  ];
  [-0.22, 0.11, 0.44, 0.74].forEach(z => {
    for (let c = -3; c <= 3; c++) {
      rawSlots.push({ x: c * 0.32, z });
    }
  });
  // 依距離野餐墊前中央 (0, 0.18) 由近到遠排序，初期天數會先擺在視覺中心
  rawSlots.sort((a, b) => Math.hypot(a.x, a.z - 0.18) - Math.hypot(b.x, b.z - 0.18));

  const foods = [];
  for (let i = 0; i < 30; i++) {
    const s = rawSlots[i];
    const type = i % 4;
    const variant = Math.floor(i / 4);
    const item = type === 0 ? mkSandwich(variant)
      : type === 1 ? mkFruit(variant)
      : type === 2 ? mkDrink(variant)
      : mkCake(variant);

    const jx = ((i * 7 % 5) - 2) * 0.012;
    const jz = ((i * 11 % 5) - 2) * 0.012;
    item.position.set(s.x + jx, BLANKET_TOP, s.z + jz);
    item.rotation.y = ((i * 1.37) % (PI * 2));
    item.visible = false;
    aprGrp.add(item);
    foods.push(item);
  }

  // ========== 5. 月份／日期切換與夜晚燈光連動 ==========
  let curDayCount = -1;

  function syncApril() {
    const t = App.getMonthTarget();
    const active = t.month === 4;
    aprGrp.visible = active;
    if (!active) {
      curDayCount = -1;
      return;
    }

    const count = cl(t.day, 1, foods.length);
    if (count === curDayCount) return;
    curDayCount = count;
    foods.forEach((f, i) => { f.visible = i < count; });
  }
  syncApril();
  App.onMonthObjChange(syncApril);

  App.onNightUpdate((dt, w, LV) => {
    syncApril();
    if (!aprGrp.visible) return;

    const tm = runtime.tm;
    const pulse = 0.88 + 0.12 * Math.sin(tm * 2.2);
    picnicLamp.intensity = 1.35 * LV * pulse;
    lanternGlassMat.emissiveIntensity = 0.12 + 1.25 * LV * pulse;

    const snowF = w && w.s ? 0.5 : 0;
    blanketMat.color.set(0xffffff).lerp(tmp.set(0xf3f7fa), snowF);
  });

  App.registerMonthObject(4, { name: '格子野餐墊與野餐籃', file: '04.js', group: aprGrp, sync: syncApril });

  App.april = {
    group: aprGrp,
    foods,
    setDay(d) {
      App.S.objMode = 'manual';
      App.S.objMonth = 4;
      App.S.objDay = cl(Math.round(d), 1, foods.length);
      App.emitMonthObjChange();
      App.emitSyncUI();
    },
    getDayCount: () => (aprGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);