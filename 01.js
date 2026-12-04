(function (App) {
  const { PI, S, mon, rnd, cl, runtime } = App;
  const { sc, M, add, tmp } = App;

  const isJanuary = () => mon() === 0;
  const twDay = () => new Date(Date.now() + 8 * 36e5).getUTCDate();

  // ========== 1. 隨機挑選北側草地空位 ==========
  const GATE_RADIUS = 1.65;
  function pickGateSpot() {
    const clumps = (App.stage && App.stage.clumps) || [];
    const trees = (App.stage && App.stage.trees) || [];
    const easelPos = App.easel && App.easel.group ? App.easel.group.position : null;
    const decPos = App.december && App.december.group ? App.december.group.position : null;

    const ok = (x, z, minClump) => {
      if (x < -6.4 || z > 1.2) return false;
      if (Math.hypot(x + 3.9, z - 0.75) < 2.2) return false; // 保留小屋門口動線
      if (easelPos && Math.hypot(x - easelPos.x, z - easelPos.z) < 2.4) return false;
      if (decPos && Math.hypot(x - decPos.x, z - decPos.z) < 2.6) return false;
      if (trees.some(t => Math.hypot(x - t.g.position.x, z - t.g.position.z) < 2.4)) return false;
      if (!App.free(x, z, GATE_RADIUS)) return false;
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
    return [3.8, -3.5];
  }

  const [GX, GZ] = pickGateSpot();
  if (isJanuary() && typeof App.addObstacle === 'function') {
    App.addObstacle(GX, GZ, GATE_RADIUS);
  }

  // ========== 2. 工具：春聯與紅包貼圖產生器 ==========
  function mkCoupletTex(text, vertical) {
    const c = document.createElement('canvas');
    c.width = vertical ? 128 : 512;
    c.height = vertical ? 640 : 128;
    const x = c.getContext('2d');

    x.fillStyle = '#d9383a';
    x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = '#ffd66b';
    x.lineWidth = 8;
    x.strokeRect(8, 8, c.width - 16, c.height - 16);

    x.fillStyle = '#fff3b8';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    if (vertical) {
      x.font = 'bold 74px "Noto Sans TC", "Microsoft JhengHei", serif';
      const chars = [...text];
      const step = (c.height - 80) / Math.max(1, chars.length);
      chars.forEach((ch, i) => x.fillText(ch, 64, 40 + step * (i + 0.5)));
    } else {
      x.font = 'bold 68px "Noto Sans TC", "Microsoft JhengHei", serif';
      x.fillText(text, 256, 66);
    }
    return new THREE.CanvasTexture(c);
  }

  function mkRedPacketTex(char) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 176;
    const x = c.getContext('2d');

    // 紅包底色與金邊
    x.fillStyle = '#e23e46';
    x.fillRect(0, 0, 128, 176);
    x.strokeStyle = '#ffd66b';
    x.lineWidth = 5;
    x.strokeRect(5, 5, 118, 166);

    // 封口三角線
    x.fillStyle = '#c82b33';
    x.beginPath();
    x.moveTo(6, 6);
    x.lineTo(122, 6);
    x.lineTo(64, 58);
    x.closePath();
    x.fill();
    x.strokeStyle = '#ffd66b';
    x.lineWidth = 3;
    x.stroke();

    // 金色圓章祝福字
    x.fillStyle = '#ffd66b';
    x.beginPath();
    x.arc(64, 108, 28, 0, PI * 2);
    x.fill();
    x.fillStyle = '#c82b33';
    x.font = 'bold 34px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(char, 64, 110);

    return new THREE.CanvasTexture(c);
  }

  // ========== 3. 舞龍春聯門（紅色拱門＋兩側燈籠柱） ==========
  const gateGrp = new THREE.Group();
  gateGrp.position.set(GX, 0, GZ);
  gateGrp.rotation.y = rnd(-0.45, 0.45);
  gateGrp.visible = isJanuary();
  sc.add(gateGrp);

  const redMat = M(0xd94b4b, { roughness: 0.72 });
  const redDarkMat = M(0xb83538, { roughness: 0.8 });
  const goldMat = M(0xf4c44e, { roughness: 0.38, metalness: 0.25 });
  const stoneBase = 0xf2e6d8;
  const stoneMat = M(stoneBase, { roughness: 0.92 });
  const roofBase = 0xc93b3e;
  const roofMat = M(roofBase, { roughness: 0.78 });

  // 3-1 兩側主門柱（x = ±0.88）
  [-0.88, 0.88].forEach((x, idx) => {
    add(new THREE.CylinderGeometry(0.22, 0.26, 0.24, 14), stoneMat, x, 0.12, 0, gateGrp);
    add(new THREE.CylinderGeometry(0.145, 0.165, 2.7, 14), redMat, x, 1.47, 0, gateGrp);
    const ring = add(new THREE.TorusGeometry(0.165, 0.025, 8, 16), goldMat, x, 2.55, 0, gateGrp);
    ring.rotation.x = PI / 2;
    add(new THREE.SphereGeometry(0.16, 12, 10), goldMat, x, 2.86, 0, gateGrp);

    // 左右直聯（右聯：龍舞春風暖、左聯：福滿高雄城）
    const coupletTex = mkCoupletTex(idx === 0 ? '福滿高雄城' : '龍舞春風暖', true);
    const couplet = new THREE.Mesh(
      new THREE.PlaneGeometry(0.21, 1.75),
      new THREE.MeshStandardMaterial({ map: coupletTex, roughness: 0.8 })
    );
    couplet.position.set(x, 1.38, 0.17);
    gateGrp.add(couplet);
  });

  // 3-2 門框兩側紅包底板（x = ±1.29，接連主柱與燈籠柱）
  [-1.29, 1.29].forEach(x => {
    add(new THREE.BoxGeometry(0.54, 2.38, 0.10), redDarkMat, x, 1.38, 0, gateGrp);
    add(new THREE.BoxGeometry(0.56, 0.08, 0.14), goldMat, x, 2.59, 0, gateGrp);
    add(new THREE.BoxGeometry(0.56, 0.10, 0.14), stoneMat, x, 0.16, 0, gateGrp);
  });

  // 3-3 紅色半圓拱門與門楣橫批
  const arch = add(new THREE.TorusGeometry(0.88, 0.13, 10, 26, PI), redMat, 0, 2.66, 0, gateGrp);
  arch.castShadow = true;

  // 門楣橫樑與橫批「龍躍新春」
  add(new THREE.BoxGeometry(2.1, 0.28, 0.30), redMat, 0, 2.68, 0, gateGrp);
  add(new THREE.BoxGeometry(2.45, 0.12, 0.44), roofMat, 0, 2.88, 0, gateGrp);
  [-1.26, 1.26].forEach((x, i) => {
    const eave = add(new THREE.BoxGeometry(0.32, 0.10, 0.44), roofMat, x, 2.93, 0, gateGrp);
    eave.rotation.z = i === 0 ? -0.35 : 0.35;
  });
  const topCouplet = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.25),
    new THREE.MeshStandardMaterial({ map: mkCoupletTex('龍躍新春', false), roughness: 0.8 })
  );
  topCouplet.position.set(0, 2.68, 0.16);
  gateGrp.add(topCouplet);

  // 3-4 兩側燈籠柱（x = ±1.68）與會晃動的發光紅燈籠
  const lanterns = [];
  [-1, 1].forEach((side, idx) => {
    const px = side * 1.68;
    add(new THREE.CylinderGeometry(0.18, 0.22, 0.20, 12), stoneMat, px, 0.10, 0, gateGrp);
    add(new THREE.CylinderGeometry(0.11, 0.125, 2.35, 12), redMat, px, 1.27, 0, gateGrp);
    add(new THREE.SphereGeometry(0.135, 12, 10), goldMat, px, 2.50, 0, gateGrp);
    // 向外側伸出的懸燈橫桿
    add(new THREE.BoxGeometry(0.38, 0.07, 0.07), goldMat, px + side * 0.15, 2.40, 0, gateGrp);

    const pivot = new THREE.Group();
    pivot.position.set(px + side * 0.30, 2.38, 0);
    gateGrp.add(pivot);

    add(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 6), goldMat, 0, -0.09, 0, pivot);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xff4d4d,
      roughness: 0.45,
      emissive: 0xff7b39,
      emissiveIntensity: 0.12
    });
    const body = add(new THREE.SphereGeometry(0.24, 16, 12), bodyMat, 0, -0.36, 0, pivot);
    body.scale.set(1, 1.15, 1);
    add(new THREE.CylinderGeometry(0.13, 0.15, 0.05, 12), goldMat, 0, -0.15, 0, pivot);
    add(new THREE.CylinderGeometry(0.15, 0.13, 0.05, 12), goldMat, 0, -0.57, 0, pivot);
    add(new THREE.CylinderGeometry(0.025, 0.055, 0.22, 8), goldMat, 0, -0.70, 0, pivot);

    lanterns.push({ pivot, bodyMat, ph: idx * 1.9 });
  });

  // 3-5 拱門上方 Q 版舞龍（隨時間輕快擺動）
  const dragonGrp = new THREE.Group();
  dragonGrp.position.set(0, 3.55, 0.02);
  gateGrp.add(dragonGrp);

  const dBodyCols = [0xf4c44e, 0xe85252];
  const dSegs = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = -0.85 + t * 1.70;
    const r = 0.145 - Math.abs(t - 0.5) * 0.05;
    const seg = new THREE.Group();
    seg.position.set(x, Math.sin(t * PI * 2) * 0.12, 0);
    add(new THREE.SphereGeometry(r, 12, 10), M(dBodyCols[i % 2], { roughness: 0.5 }), 0, 0, 0, seg);
    add(new THREE.ConeGeometry(r * 0.45, r * 0.9, 6), goldMat, 0, r * 0.95, 0, seg);
    dragonGrp.add(seg);
    dSegs.push({ seg, x, baseY: Math.sin(t * PI * 2) * 0.12, t });
  }

  // 舞龍頭（左側）
  const dHead = new THREE.Group();
  dHead.position.set(-0.98, 0.12, 0.05);
  dragonGrp.add(dHead);
  add(new THREE.SphereGeometry(0.20, 14, 12), M(0xf4c44e, { roughness: 0.45 }), 0, 0, 0, dHead).scale.set(1.15, 0.95, 1);
  add(new THREE.SphereGeometry(0.11, 10, 8), M(0xe85252), -0.13, -0.04, 0.04, dHead); // 可愛龍鼻
  [-0.1, 0.1].forEach(z => {
    const horn = add(new THREE.ConeGeometry(0.035, 0.16, 6), goldMat, 0.05, 0.21, z, dHead);
    horn.rotation.z = -0.35;
    add(new THREE.SphereGeometry(0.036, 8, 8), M(0x3b2e2a), -0.10, 0.07, z * 1.25, dHead);
    add(new THREE.SphereGeometry(0.045, 8, 8), M(0xff9aa2), -0.06, -0.04, z * 1.45, dHead).scale.z = 0.4;
  });

  // 夜晚門柱暖光燈
  const gateLamp = new THREE.PointLight(0xffcb88, 0, 7.5, 1.5);
  gateLamp.position.set(0, 2.25, 0.85);
  gateGrp.add(gateLamp);

  // ========== 4. 每日 +1 張紅包貼片（貼滿門框兩側，最多 31 張） ==========
  const packetChars = ['福', '春', '吉', '財'];
  const packetMats = packetChars.map(ch => new THREE.MeshStandardMaterial({
    map: mkRedPacketTex(ch),
    roughness: 0.72
  }));
  const packetGeo = new THREE.BoxGeometry(0.165, 0.225, 0.022);
  const packets = [];

  // 兩側門框各 2 欄 x 8 列 = 32 格，左右交替由上而下貼滿（1/1～1/31 共 31 張）
  const slots = [];
  for (let r = 0; r < 8; r++) {
    const y = 2.36 - r * 0.275;
    for (let c = 0; c < 2; c++) {
      const dx = c === 0 ? -0.115 : 0.115;
      slots.push({ x: -1.29 + dx, y }); // 左門框
      slots.push({ x: 1.29 - dx, y });  // 右門框
    }
  }

  for (let i = 0; i < 31; i++) {
    const s = slots[i];
    const m = new THREE.Mesh(packetGeo, packetMats[i % packetMats.length]);
    m.position.set(s.x, s.y, 0.062);
    m.rotation.z = ((i % 5) - 2) * 0.035; // 微微自然貼歪感
    m.castShadow = m.receiveShadow = true;
    m.visible = false;
    gateGrp.add(m);
    packets.push(m);
  }

  let curDayCount = -1;
  let overrideDay = null;

  function syncRedPackets() {
    const active = overrideDay !== null || isJanuary();
    gateGrp.visible = active;
    if (!active) return;

    const count = cl(overrideDay !== null ? overrideDay : twDay(), 1, 31);
    if (count === curDayCount) return;
    curDayCount = count;
    packets.forEach((p, i) => { p.visible = i < count; });
  }
  syncRedPackets();

  // ========== 5. 夜晚點燈、燈籠搖晃、舞龍與雪景連動 ==========
  App.onNightUpdate((dt, w, LV) => {
    syncRedPackets();
    if (!gateGrp.visible) return;

    const tm = runtime.tm;
    const snowF = w && w.s ? 0.65 : 0;
    roofMat.color.set(roofBase).lerp(tmp.set(0xf3f7fa), snowF);
    stoneMat.color.set(stoneBase).lerp(tmp.set(0xffffff), snowF * 0.5);

    gateLamp.intensity = 1.55 * LV;

    // 兩側燈籠隨風輕輕擺動與夜晚點亮
    const swayAmp = 0.04 + cl(S.wind / 60, 0, 1) * 0.18;
    lanterns.forEach(l => {
      l.bodyMat.emissiveIntensity = 0.12 + 1.35 * LV;
      l.pivot.rotation.z = Math.sin(tm * 2.1 + l.ph) * swayAmp;
      l.pivot.rotation.x = Math.cos(tm * 1.6 + l.ph) * swayAmp * 0.6;
    });

    // Q 版舞龍柔和波浪舞動
    dSegs.forEach((d, i) => {
      d.seg.position.y = d.baseY + Math.sin(tm * 3.4 - i * 0.65) * 0.07;
      d.seg.position.z = Math.cos(tm * 2.6 - i * 0.5) * 0.05;
    });
    dHead.position.y = 0.12 + Math.sin(tm * 3.4) * 0.09;
    dHead.rotation.z = Math.sin(tm * 3.4 + 0.5) * 0.14;
  });

  App.january = {
    group: gateGrp,
    packets,
    setDay(d) {
      overrideDay = cl(Math.round(d), 1, 31);
      curDayCount = -1;
      syncRedPackets();
    },
    resetToToday() {
      overrideDay = null;
      curDayCount = -1;
      syncRedPackets();
    },
    getDayCount: () => (gateGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);