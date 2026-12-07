// pages/ar/ar.js —— 数字展示：IP 人设 3D / 剪纸 3D / 非遗科普视频（三种形式展示项目非遗）
const VIDEOS = require('../../data/videos');

Page({
  data: {
    // 三段切换：ip 人设 / paper 剪纸 / video 科普视频
    activeTab: 'ip',

    // ═══ IP 人设 3D 展示 ═══
    ipCharacters: [
      {
        id: 'baxiaoyi',
        name: '酉酉',
        glyph: '酉',
        hasModel: true,
        role: '非遗数字人讲解员',
        slogan: '让非遗开口说话',
        color: '#1F3830',
        gradient: 'linear-gradient(135deg, #1F3830 0%, #14241F 100%)',
        desc: '艺韵巴蜀的AI数字人讲解员，扎根酉阳非遗知识库，24小时在线为你讲解西兰卡普、傩戏、苗银、摆手舞与土家美食背后的故事。'
      }
    ],
    currentIp: 0,

    // ═══ 3D 旋转状态（IP 卡片与剪纸模型共用） ═══
    rotateX: -15,
    rotateY: 25,
    touching: false,
    touchStartX: 0,
    touchStartY: 0,
    startRotateX: 0,
    startRotateY: 0,
    momentum: false,
    velocityX: 0,
    velocityY: 0,
    isAutoRotate: true,
    autoRotateTimer: null,
    ipAutoRotate: true,

    // ═══ 剪纸 3D 展示 ═══
    currentModel: 0,
    models: [
      { id: 'papercut1', name: '花开富贵', type: '剪纸窗花', desc: '以牡丹与缠枝为主纹，牡丹雍容、枝蔓连绵，取“花开富贵”吉意，是年节与乔迁时最受欢迎的窗花样式。' },
      { id: 'papercut2', name: '双蝶戏花', type: '剪纸窗花', desc: '双蝶绕花、对对成双，蝶谐“耋”、花同“华”，寓意福寿绵长，多见于婚庆喜花与新春窗花。' },
      { id: 'papercut3', name: '连年有余', type: '剪纸窗花', desc: '莲花并蒂、游鱼成对，莲谐“连”、鱼谐“余”，象征连年有余、丰衣足食，是武陵山区最经典的吉祥剪纸。' }
    ],
    exhibitInfo: null,
    exhibits: [
      {
        id: 'papercut',
        name: '非遗剪纸',
        category: '传统美术',
        description: '剪纸是中国最古老的民间艺术之一，一把剪刀、一张红纸，便能剪出山河花鸟与世间祝愿。基地以立体展示让传统纹样在指尖转动，感受一刀一剪里的民俗之美。',
        history: '剪纸起源于汉代，与造纸术相伴而生，至今已逾两千年。在武陵山区，土家、苗家百姓逢年过节、婚丧嫁娶都要剪纸贴花，红纸纹样里藏着代代相传的生活祈愿。',
        technique: '剪纸分阳刻、阴刻与阴阳刻结合：阳刻线线相连，玲珑剔透；阴刻线线相断，厚重古朴。讲究线条如银丝，构图求对称饱满。'
      },
      {
        id: 'windowflower',
        name: '窗花灯影',
        category: '岁时民俗',
        description: '窗花是贴在窗棂上的剪纸，逢春节换新，红梅、喜鹊、门神、瑞兽跃然纸上，光影透过红纸洒进屋内，是年味最浓的一抹颜色。',
        history: '贴窗花的习俗盛行于唐宋，延续至今。土家山寨的除夕，家家户户剪窗花、糊新窗，以红纸压胜避邪，迎接新春进门。',
        technique: '窗花多用阳刻，线条细密而不杂乱，需适应窗格的方圆形状构图，讲究"图中有意，意中吉祥"。'
      },
      {
        id: 'happinessflower',
        name: '喜花团花',
        category: '婚俗礼俗',
        description: '喜花是婚嫁喜庆时的专用剪纸，双喜扣合、鸳鸯并蒂、蝶戏牡丹，多剪成圆形团花，寓意花好月圆、圆满和美。',
        history: '团花是剪纸中最古老的形制，出土的唐代皮革团花已见对称纹样雏形。土苗婚俗中，喜花贴于嫁妆、喜堂与洞房，是仪式中不可缺少的祝福。',
        technique: '团花采用折叠对称剪法：红纸数折，一剪展开即成辐射对称图案，最见手艺人的构图功夫。'
      }
    ],

    // ═══ 非遗科普视频 ═══
    videos: VIDEOS,
    currentVideo: 0
  },

  onLoad() {
    this.setData({ statusBarHeight: wx.getWindowInfo().statusBarHeight || 0 });
    this.resolveVideoUrls();
  },

  // 把云存储 fileID 转成可播放的临时 https 链接（cloud:// 无法被 <video> 稳定识别）
  resolveVideoUrls() {
    const videos = this.data.videos || [];
    const fileIDs = videos.map(v => v.fileID).filter(Boolean);
    if (!fileIDs.length || !wx.cloud) return;
    wx.cloud.getTempFileURL({ fileList: fileIDs })
      .then((res) => {
        const map = {};
        (res.fileList || []).forEach((f) => {
          if (f.status === 0 && f.tempFileURL) map[f.fileID] = f.tempFileURL;
        });
        const updated = videos.map((v) => {
          const temp = map[v.fileID];
          return temp ? Object.assign({}, v, { src: temp }) : v;
        });
        this.setData({ videos: updated });
      })
      .catch((err) => {
        console.error('[ar] 视频临时链接获取失败：', err);
      });
  },

  onReady() {
    // 酉酉 3D 模型初始视角（用于"重置视角"）
    this._ipInitialOrbit = this._computeOrbit([0, 1.0, 2.7], [0, 0, 0]);
    this._initIpViewer();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
    this._resumeActiveRotation();
  },

  onHide() {
    this.stopAutoRotate();
    this.stopIpAutoRotate();
  },

  onUnload() {
    this.stopAutoRotate();
    this.stopIpAutoRotate();
  },

  // ─── 三段切换 ───
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    if (tab === this.data.activeTab) return;
    this.setData({ activeTab: tab }, () => {
      if (tab === 'ip') {
        // 切回 ip 时组件被 wx:if 重建，需重新挂载 3D 模型
        this._initIpViewer();
      } else {
        this._resumeActiveRotation();
      }
    });
  },

  // 左上角返回键：回首页
  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  // ─── IP 人设切换 ───
  selectIp(e) {
    const index = e.currentTarget.dataset.index;
    const wasModel = this.data.ipCharacters[this.data.currentIp].hasModel;
    const isModel = this.data.ipCharacters[index].hasModel;
    // 切换离开 3D 模型时停止自转、释放组件引用
    this.stopIpAutoRotate();
    this._ipViewer = null;
    this.setData({ currentIp: index }, () => {
      // 从字卡切回酉酉：组件被 wx:if 重建，需重新加载模型
      if (isModel && !wasModel) {
        this._initIpViewer();
      }
    });
    wx.vibrateShort({ type: 'light' });
  },

  // ─── 视频切换 ───
  selectVideo(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ currentVideo: index });
  },

  onVideoError() {
    wx.showToast({ title: '视频加载失败，请检查网络后重试', icon: 'none' });
  },

  // ══════════════ IP 人设 真实 3D 模型（酉酉） ══════════════

  _initIpViewer() {
    this._ipViewer = this.selectComponent('#ipViewer');
    if (this._ipViewer) {
      this._ipViewer.loadScene(this.buildIpSceneConfig()).catch((err) => {
        console.error('[ar] 酉酉 3D 模型加载失败：', err);
      });
    }
    this._resumeActiveRotation();
  },

  buildIpSceneConfig() {
    return {
      renderer: {
        clearColor: '#F6F0E2',
        clearAlpha: 1,
        shadowMapEnabled: false,
        outputEncoding: 'sRGB',
        toneMapping: 'ACESFilmic',
        toneMappingExposure: 1.0
      },
      environment: { showDragGrid: false, showBounds: false },
      camera: {
        controlMode: 'orbit',
        position: [0, 1.0, 2.7],
        lookAt: [0, 0, 0],
        fov: 45,
        near: 0.1,
        far: 100
      },
      models: [
        {
          id: 'baxiaoyi',
          type: 'gltf',
          url: 'models/baxiaoyi.glb',
          normalize: true
        }
      ],
      lights: [
        { type: 'ambient', color: '#ffffff', intensity: 1.0 },
        { type: 'directional', color: '#ffffff', intensity: 1.3, position: [3, 6, 4] },
        { type: 'directional', color: '#ffe9c7', intensity: 0.6, position: [-4, 2, -3] }
      ]
    };
  },

  _computeOrbit(position, lookAt) {
    const ox = position[0] - lookAt[0];
    const oy = position[1] - lookAt[1];
    const oz = position[2] - lookAt[2];
    const radius = Math.sqrt(ox * ox + oy * oy + oz * oz);
    const theta = Math.atan2(ox, oz);
    const phi = Math.acos(Math.max(-1, Math.min(1, oy / radius)));
    return { theta: theta, phi: phi, radius: radius };
  },

  _resumeActiveRotation() {
    this.stopIpAutoRotate();
    this.stopAutoRotate();
    if (this.data.activeTab === 'ip') {
      if (this.data.ipAutoRotate) this.startIpAutoRotate();
    } else if (this.data.activeTab === 'paper') {
      this.startAutoRotate();
    }
  },

  startIpAutoRotate() {
    if (this._ipRotateTimer) return;
    this._ipRotateTimer = setInterval(() => {
      const renderer = this._ipViewer && this._ipViewer._renderer;
      if (!renderer || !renderer._orbit || this._ipTouching) return;
      renderer._orbit.theta += 0.01;
      renderer._requestRender();
    }, 16);
  },

  stopIpAutoRotate() {
    if (this._ipRotateTimer) {
      clearInterval(this._ipRotateTimer);
      this._ipRotateTimer = null;
    }
  },

  toggleIpAutoRotate() {
    if (this.data.ipAutoRotate) {
      this.setData({ ipAutoRotate: false });
      this.stopIpAutoRotate();
    } else {
      this.setData({ ipAutoRotate: true });
      this.startIpAutoRotate();
    }
  },

  onIpTouchStart() {
    this._ipTouching = true;
  },

  onIpTouchEnd() {
    this._ipTouching = false;
  },

  onIpTouchCancel() {
    this._ipTouching = false;
  },

  resetIpView() {
    const renderer = this._ipViewer && this._ipViewer._renderer;
    if (!renderer || !renderer._orbit || !this._ipInitialOrbit) return;
    renderer._orbit.theta = this._ipInitialOrbit.theta;
    renderer._orbit.phi = this._ipInitialOrbit.phi;
    renderer._orbit.radius = this._ipInitialOrbit.radius;
    renderer._requestRender();
  },

  // ══════════════ 3D 旋转（触摸/惯性/自转） ══════════════

  onTouchStart(e) {
    const touch = e.touches[0];
    this.stopAutoRotate();
    this.setData({
      touching: true,
      momentum: false,
      touchStartX: touch.clientX,
      touchStartY: touch.clientY,
      startRotateX: this.data.rotateX,
      startRotateY: this.data.rotateY,
      isAutoRotate: false
    });
  },

  onTouchMove(e) {
    if (!this.data.touching) return;
    const touch = e.touches[0];
    const deltaX = touch.clientX - this.data.touchStartX;
    const deltaY = touch.clientY - this.data.touchStartY;
    const sensitivity = 0.4;
    const newRotateY = this.data.startRotateY + deltaX * sensitivity;
    const newRotateX = this.data.startRotateX - deltaY * sensitivity;
    const clampedX = Math.max(-60, Math.min(60, newRotateX));
    this.setData({
      rotateY: newRotateY,
      rotateX: clampedX,
      velocityX: deltaX,
      velocityY: deltaY
    });
  },

  onTouchEnd() {
    if (!this.data.touching) return;
    const absVX = Math.abs(this.data.velocityX);
    const absVY = Math.abs(this.data.velocityY);
    this.setData({ touching: false });
    if (absVX > 10 || absVY > 10) {
      this.applyMomentum();
    } else {
      this.scheduleAutoRotate();
    }
  },

  applyMomentum() {
    let vx = this.data.velocityX * 0.15;
    let vy = this.data.velocityY * 0.15;
    const friction = 0.92;
    const threshold = 0.1;

    const step = () => {
      if (Math.abs(vx) < threshold && Math.abs(vy) < threshold) {
        this.setData({ momentum: false });
        this.scheduleAutoRotate();
        return;
      }
      vx *= friction;
      vy *= friction;
      let newX = this.data.rotateX - vy * 0.3;
      const newY = this.data.rotateY + vx * 0.3;
      newX = Math.max(-60, Math.min(60, newX));
      this.setData({ rotateX: newX, rotateY: newY, momentum: true });
      setTimeout(step, 16);
    };

    this.setData({ momentum: true });
    step();
  },

  startAutoRotate() {
    this.stopAutoRotate();
    this.setData({ isAutoRotate: true });
    this.data.autoRotateTimer = setInterval(() => {
      if (this.data.touching) return;
      this.setData({ rotateY: this.data.rotateY + 0.3 });
    }, 16);
  },

  stopAutoRotate() {
    if (this.data.autoRotateTimer) {
      clearInterval(this.data.autoRotateTimer);
      this.data.autoRotateTimer = null;
    }
  },

  scheduleAutoRotate() {
    if (this.data._resumeTimeout) {
      clearTimeout(this.data._resumeTimeout);
    }
    this.data._resumeTimeout = setTimeout(() => {
      this.startAutoRotate();
    }, 1500);
  },

  toggleAutoRotate() {
    if (this.data.isAutoRotate) {
      this.stopAutoRotate();
      this.setData({ isAutoRotate: false });
    } else {
      this.startAutoRotate();
      this.setData({ isAutoRotate: true });
    }
  },

  resetView() {
    this.stopAutoRotate();
    this.setData({ rotateX: -15, rotateY: 25, momentum: true });
    setTimeout(() => {
      this.setData({ momentum: false });
      this.startAutoRotate();
    }, 600);
  },

  // ─── 剪纸模型/展品切换 ───
  selectModel(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      currentModel: index,
      rotateY: this.data.rotateY + 360
    });
  },

  selectExhibit(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ exhibitInfo: this.data.exhibits[index] });
  },

  onShareAppMessage() {
    return { title: '艺韵巴蜀数字展示｜IP人设·剪纸3D·非遗科普', path: '/pages/index/index' };
  }
});
