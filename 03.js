(function (App) {
  const { PI, S, cl, runtime, dirN } = App;
  const { sc, M, add, tmp } = App;

  const marGrp = new THREE.Group();
  marGrp.visible = false;
  sc.add(marGrp);

  // ========== 1. 港口邊海風風箏展示架（高雄港南側草地 x = -7.7, z = 6.1） ==========
  const RX = -7.7;
  const RZ = 6.1;
  const RACK_ROT = 0.72;

  const rackGrp = new THREE.Group();
  rackGrp.position.set(RX, 0, RZ);
  rackGrp.rotation.y = RACK_ROT;
  marGrp.add(rackGrp);

  if (typeof App.addObstacle === 'function') {
    App.addObstacle(RX, RZ, 1.15, () => marGrp.visible);
  }

  const woodMat = M(0xb98a5a, { roughness: 0.85 });
  const deckMat = M(0xdcc3a1, { roughness: 0.88 });
  const seaBlueMat = M(0x5fa8d3, { roughness: 0.65 });
  const whiteMat = M(0xfaf6ee, { roughness: 0.75 });

  // 木質甲板平台與四隅繩樁
  add(new THREE.BoxGeometry(2.25, 0.08, 0.92), deckMat, 0, 0.04, 0, rackGrp);
  [[-1.02, -0.36], [1.02, -0.36], [-1.02, 0.36], [1.02, 0.36]].forEach(p => {
    add(new THREE.CylinderGeometry(0.045, 0.055, 0.24, 8), whiteMat, p[0], 0.16, p[1], rackGrp);
  });

  // 雙立柱、橫樑與海藍斜簷
  [-0.92, 0.92].forEach(x => {
    add(new THREE.CylinderGeometry(0.06, 0.075, 2.15, 10), woodMat, x, 1.11, 0, rackGrp);
    add(new THREE.SphereGeometry(0.09, 10, 8), seaBlueMat, x, 2.22, 0, rackGrp);
  });
  add(new THREE.BoxGeometry(2.1, 0.1, 0.12), woodMat, 0, 1.94, 0, rackGrp);
  add(new THREE.BoxGeometry(2.0, 0.08, 0.1), woodMat, 0, 0.92, 0, rackGrp);
  const roof = add(new THREE.BoxGeometry(2.35, 0.09, 0.48), seaBlueMat, 0, 2.18, 0, rackGrp);
  roof.rotation.x = 0.15;

  // 下橫樑上的彩色繞線軸
  const spoolCols = [0xff8a8a, 0xffd166, 0x7ec8ff, 0x9be7a8, 0xc7a8ff];
  [-0.64, -0.32, 0, 0.32, 0.64].forEach((x, i) => {
    const sp = add(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 12), M(spoolCols[i]), x, 0.92, 0, rackGrp);
    sp.rotation.z = PI / 2;
    [-0.085, 0.085].forEach(dx => {
      const cap = add(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 12), woodMat, x + dx, 0.92, 0, rackGrp);
      cap.rotation.z = PI / 2;
    });
  });

  // 展示架動態風速木牌（顯示即時 Open-Meteo 風速與風向）
  const signCv = document.createElement('canvas');
  signCv.width = 512;
  signCv.height = 160;
  const signCtx = signCv.getContext('2d');
  const signTex = new THREE.CanvasTexture(signCv);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.56, 0.48),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  signMesh.position.set(0, 1.54, 0.06);
  rackGrp.add(signMesh);
  add(new THREE.BoxGeometry(1.64, 0.56, 0.07), whiteMat, 0, 1.54, 0.02, rackGrp);

  let signKey = '';
  function drawSign() {
    const ws = Math.round(S.wind);
    const dn = dirN(S.dir);
    const k = ws + '|' + dn;
    if (k === signKey) return;
    signKey = k;

    signCtx.fillStyle = '#fff9ee';
    signCtx.fillRect(0, 0, 512, 160);
    signCtx.strokeStyle = '#5fa8d3';
    signCtx.lineWidth = 10;
    signCtx.strokeRect(6, 6, 500, 148);
    signCtx.textAlign = 'center';
    signCtx.textBaseline = 'middle';
    signCtx.fillStyle = '#2d6a8a';
    signCtx.font = 'bold 42px "Noto Sans TC", sans-serif';
    signCtx.fillText('🪁 海風風箏展示架', 256, 54);
    signCtx.fillStyle = '#e0566b';
    signCtx.font = 'bold 36px "Noto Sans TC", sans-serif';
    signCtx.fillText(`海風 ${ws} km/h · ${dn}風`, 256, 114);
    signTex.needsUpdate = true;
  }
  drawSign();

  // 架頂小風車（隨風向轉向迎風，並依風速旋轉）
  const pinwheel = new THREE.Group();
  pinwheel.position.set(0.92, 2.42, 0.0);
  rackGrp.add(pinwheel);
  add(new THREE.CylinderGeometry(0.015, 0.015, 0.2, 6), woodMat, 0, -0.1, 0, pinwheel);
  const wheelSpin = new THREE.Group();
  wheelSpin.position.set(0, 0, 0.06);
  pinwheel.add(wheelSpin);
  const bladeCols = [0xff7a8a, 0xffd166, 0x6ec6ff, 0x8be0b0];
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Group();
    b.rotation.z = i * PI / 2;
    add(new THREE.ConeGeometry(0.08, 0.22, 4), M(bladeCols[i], { roughness: 0.5 }), 0, 0.12, 0, b).scale.set(1, 1, 0.25);
    wheelSpin.add(b);
  }
  add(new THREE.SphereGeometry(0.035, 8, 6), whiteMat, 0, 0, 0.02, wheelSpin);

  // 夜晚架頂小暖燈
  const rackBulb = add(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf1e6cc }), 0, 2.08, 0.24, rackGrp);
  rackBulb.castShadow = false;
  const rackLamp = new THREE.PointLight(0xffdca0, 0, 7.5, 1.5);
  rackLamp.position.set(0, 1.95, 0.55);
  rackGrp.add(rackLamp);

  // ========== 2. 每日 +1 隻風箏（1～31 隻，三種可愛造型與彩帶尾） ==========
  function mkKiteGeo(kind) {
    const s = new THREE.Shape();
    if (kind === 0) {
      // 菱形風箏
      s.moveTo(0, 0.34);
      s.lineTo(0.24, 0.06);
      s.lineTo(0, -0.30);
      s.lineTo(-0.24, 0.06);
    } else if (kind === 1) {
      // 可愛三角翼風箏
      s.moveTo(0, 0.30);
      s.lineTo(0.30, -0.22);
      s.lineTo(0, -0.10);
      s.lineTo(-0.30, -0.22);
    } else {
      // 日式六角風箏
      s.moveTo(0, 0.32);
      s.lineTo(0.22, 0.16);
      s.lineTo(0.20, -0.18);
      s.lineTo(0, -0.30);
      s.lineTo(-0.20, -0.18);
      s.lineTo(-0.22, 0.16);
    }
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: false });
    g.translate(0, 0, -0.009);
    return g;
  }

  const kiteGeos = [0, 1, 2].map(mkKiteGeo);
  const kitePalette = [0xff7a8a, 0xffd166, 0x6ec6ff, 0x8be0b0, 0xc7a8ff, 0xffa66b];
  const kiteMats = kitePalette.map(c => M(c, { roughness: 0.55 }));
  const sparMat = M(0xf5e9d4, { roughness: 0.8 });
  const tailGeo = new THREE.BoxGeometry(0.06, 0.14, 0.012);

  const MAX_KITES = 31;
  const kites = [];
  const cosR = Math.cos(RACK_ROT);
  const sinR = Math.sin(RACK_ROT);

  for (let i = 0; i < MAX_KITES; i++) {
    const kind = i % 3;
    const mat = kiteMats[i % kiteMats.length];
    const ribMat = kiteMats[(i + 2) % kiteMats.length];

    const kGrp = new THREE.Group();
    kGrp.rotation.order = 'YXZ';
    kGrp.visible = false;
    marGrp.add(kGrp);

    // 風箏本體與十字木骨架（骨架置於迎風面 -Z 側）
    add(kiteGeos[kind], mat, 0, 0, 0, kGrp);
    add(new THREE.BoxGeometry(0.016, 0.56, 0.018), sparMat, 0, 0.01, -0.006, kGrp);
    add(new THREE.BoxGeometry(kind === 1 ? 0.48 : 0.42, 0.016, 0.018), sparMat, 0, kind === 1 ? -0.12 : 0.06, -0.006, kGrp);

    // 迎風腹面提線錨點（bridle）
    const bridle = new THREE.Object3D();
    bridle.position.set(0, 0.04, -0.015);
    kGrp.add(bridle);

    // 3 節可愛彩帶尾（隨風飄動）
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, kind === 1 ? -0.12 : -0.28, 0);
    kGrp.add(tailPivot);
    const tailSegs = [];
    for (let s = 0; s < 3; s++) {
      const seg = new THREE.Group();
      seg.position.set(0, -0.11 - s * 0.15, 0);
      add(tailGeo, s % 2 === 0 ? ribMat : whiteMat, 0, 0, 0, seg);
      tailPivot.add(seg);
      tailSegs.push(seg);
    }

    // 展示架上的綁線錨點（轉為世界座標）
    const col = i % 11;
    const tier = Math.floor(i / 11);
    const axLocal = -0.85 + col * 0.17;
    const ayLocal = 1.94 + tier * 0.06;
    const ax = RX + axLocal * cosR;
    const az = RZ - axLocal * sinR;

    // 扇形錯落分布參數（避免 31 隻風箏重疊）
    const fanRatio = ((i % 7) - 3) / 3;
    const len = 2.6 + tier * 1.65 + (i % 4) * 0.42;
    const elev = 0.56 + tier * 0.14 + (i % 3) * 0.06;
    const spread = fanRatio * 0.52 + (tier - 1) * 0.1;

    kites.push({
      g: kGrp,
      bridle,
      tailPivot,
      tailSegs,
      ax,
      ay: ayLocal,
      az,
      len,
      elev,
      spread,
      ph: i * 0.77,
      kx: ax,
      ky: ayLocal,
      kz: az
    });
  }

  // 單一 LineSegments 繪製所有風箏線
  const linePos = new Float32Array(MAX_KITES * 6);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0xfff8e8,
    transparent: true,
    opacity: 0.75
  });
  const lineMesh = new THREE.LineSegments(lineGeo, lineMat);
  lineMesh.frustumCulled = false;
  marGrp.add(lineMesh);

  // ========== 3. 月份／日期切換與 Open-Meteo 風速物理驅動 ==========
  let curDayCount = -1;
  let curDx = 0.4;
  let curDz = -0.9;
  let windInit = false;
  const bridleWorld = new THREE.Vector3();

  function syncMarch() {
    const t = App.getMonthTarget();
    const active = t.month === 3;
    marGrp.visible = active;
    if (!active) {
      curDayCount = -1;
      return;
    }

    const count = cl(t.day, 1, MAX_KITES);
    if (count !== curDayCount) {
      curDayCount = count;
      kites.forEach((k, i) => { k.g.visible = i < count; });
      lineGeo.setDrawRange(0, count * 2);
    }
  }
  syncMarch();
  App.onMonthObjChange(syncMarch);

  App.onNightUpdate((dt, w, LV) => {
    syncMarch();
    if (!marGrp.visible) return;

    const tm = runtime.tm;
    const wd = Math.max(0, +S.wind || 0);
    const wr = (+S.dir || 0) * PI / 180;
    const tx = -Math.sin(wr);
    const tz = Math.cos(wr);

    if (!windInit) {
      curDx = tx;
      curDz = tz;
      windInit = true;
    } else {
      const f = Math.min(1, dt * 2.2);
      curDx += (tx - curDx) * f;
      curDz += (tz - curDz) * f;
      const dLen = Math.hypot(curDx, curDz) || 1;
      curDx /= dLen;
      curDz /= dLen;
    }

    drawSign();

    // 架頂小風車面對來風（-curDx, -curDz）並依風速旋轉
    const windInYaw = Math.atan2(-curDx, -curDz);
    pinwheel.rotation.y = windInYaw - RACK_ROT;
    wheelSpin.rotation.z -= (0.4 + wd * 0.35) * dt;

    // 夜晚燈光與下雪點綴
    rackLamp.intensity = 1.45 * LV;
    rackBulb.material.color.set(LV > 0.25 ? 0xffe08a : 0xf1e6cc);
    const snowF = w && w.s ? 0.55 : 0;
    deckMat.color.set(0xdcc3a1).lerp(tmp.set(0xf3f7fa), snowF);

    // 依 Open-Meteo 風速計算升力與迎風姿態
    const lift = cl(wd / 26, 0, 1);
    const yaw = Math.atan2(curDx, curDz); // local -Z 朝向來風與拉線端，local +Z 朝向下風處
    const perpX = -curDz;
    const perpZ = curDx;
    const bobFreq = 1.4 + wd * 0.13;
    const flutterAmp = 0.03 + cl(wd / 45, 0, 1) * 0.24;
    const visibleCount = Math.max(0, curDayCount);

    for (let i = 0; i < visibleCount; i++) {
      const k = kites[i];
      const sinE = Math.sin(k.elev);
      const cosE = Math.cos(k.elev);

      const activeLen = k.len * (0.12 + 0.88 * lift);
      const horiz = activeLen * cosE;
      const bobY = Math.sin(tm * bobFreq + k.ph) * (0.04 + 0.22 * lift);
      const swayLat = Math.sin(tm * (bobFreq * 0.68) + k.ph * 1.7) * (0.06 + 0.45 * lift);
      const latOffset = horiz * Math.sin(k.spread) + swayLat;
      const fwdOffset = horiz * Math.cos(k.spread);

      const targetX = k.ax + curDx * fwdOffset + perpX * latOffset;
      const targetZ = k.az + curDz * fwdOffset + perpZ * latOffset;
      const targetY = Math.max(0.55, k.ay - 0.85 * (1 - lift) + activeLen * sinE * lift + bobY);

      const lerpF = Math.min(1, dt * 6);
      k.kx += (targetX - k.kx) * lerpF;
      k.ky += (targetY - k.ky) * lerpF;
      k.kz += (targetZ - k.kz) * lerpF;

      k.g.position.set(k.kx, k.ky, k.kz);
      // 迎風姿態：鼻端（+Y）頂著風往來風側前傾（rotation.x 為負），使迎風腹面（-Z）朝下迎向海風產生升力
      k.g.rotation.y = yaw + Math.sin(tm * bobFreq * 0.8 + k.ph) * (0.04 + 0.14 * lift);
      k.g.rotation.x = -(0.08 + 0.88 * lift) + Math.cos(tm * bobFreq + k.ph) * flutterAmp * 0.35;
      k.g.rotation.z = Math.sin(tm * bobFreq * 1.1 + k.ph) * (0.04 + flutterAmp * 0.85);

      // 彩帶尾補償風箏前傾角度，順著下風處（+Z）飄揚
      const tailStream = 0.05 + 1.25 * lift;
      k.tailPivot.rotation.x = -k.g.rotation.x - tailStream;
      k.tailSegs.forEach((seg, sIdx) => {
        seg.rotation.z = Math.sin(tm * (3.2 + wd * 0.25) - sIdx * 0.9 + k.ph) * (0.08 + flutterAmp * 1.3);
        seg.rotation.x = Math.cos(tm * (2.8 + wd * 0.22) - sIdx * 0.7 + k.ph) * (0.05 + flutterAmp * 0.9);
      });

      k.g.updateMatrixWorld(true);
      k.bridle.getWorldPosition(bridleWorld);

      const o = i * 6;
      linePos[o] = k.ax;
      linePos[o + 1] = k.ay;
      linePos[o + 2] = k.az;
      linePos[o + 3] = bridleWorld.x;
      linePos[o + 4] = bridleWorld.y;
      linePos[o + 5] = bridleWorld.z;
    }

    if (visibleCount > 0) {
      lineGeo.attributes.position.needsUpdate = true;
    }
  });

  App.registerMonthObject(3, { name: '海風風箏展示架', file: '03.js', group: marGrp, sync: syncMarch });

  App.march = {
    group: marGrp,
    kites,
    setDay(d) {
      App.S.objMode = 'manual';
      App.S.objMonth = 3;
      App.S.objDay = cl(Math.round(d), 1, MAX_KITES);
      App.emitMonthObjChange();
      App.emitSyncUI();
    },
    getDayCount: () => (marGrp.visible ? curDayCount : 0)
  };
})(window.TownApp);