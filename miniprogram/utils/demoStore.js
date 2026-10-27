// utils/demoStore.js —— 云服务不可用时的本地演示数据层（离线兜底）
// 云调用失败时，答题判分/购票下单/积分兑换等流程回退到本地存储，保证演示可完整走通。
// 会员等级/积分规则与云函数 user/biz 保持一致。

const LEVELS = [
  { level: 1, name: '普通会员', min: 0 },
  { level: 2, name: '青铜守护人', min: 500 },
  { level: 3, name: '白银守护人', min: 2000 },
  { level: 4, name: '黄金守护人', min: 5000 },
  { level: 5, name: '钻石守护人', min: 10000 }
];

function calcLevel(score) {
  let lv = LEVELS[0];
  for (const l of LEVELS) {
    if (score >= l.min) lv = l;
  }
  return { level: lv.level, levelName: lv.name };
}

/* ═══════════ 本地用户 ═══════════ */

const USER_KEY = 'demoUser';

// 离线演示默认用户（620 分=青铜守护人，可立即体验积分兑换）
function getLocalUser() {
  let u = wx.getStorageSync(USER_KEY);
  if (!u || !u.openid) {
    u = {
      _id: 'demo-user', openid: 'demo', nickname: '研学旅人', avatar: '',
      score: 620, level: 2, levelName: '青铜守护人', demo: true
    };
    wx.setStorageSync(USER_KEY, u);
  }
  return u;
}

function saveLocalUser(patch) {
  const u = Object.assign({}, getLocalUser(), patch);
  const lv = calcLevel(u.score || 0);
  u.level = lv.level;
  u.levelName = lv.levelName;
  wx.setStorageSync(USER_KEY, u);
  return u;
}

function addLocalScore(delta) {
  return saveLocalUser({ score: Math.max(0, getLocalUser().score + delta) });
}

/* ═══════════ 本地关卡任务 ═══════════ */

const TASKS_KEY = 'demoTasks';

function getLocalTasks() {
  let list = wx.getStorageSync(TASKS_KEY);
  if (!list || !list.length) {
    list = [];
    for (let i = 1; i <= 5; i++) {
      list.push({ openid: 'demo', gateId: i, status: 0, score: 0, clueUnlocked: false, quizRight: 0, updateTime: Date.now() });
    }
    wx.setStorageSync(TASKS_KEY, list);
  }
  return list;
}

function updateLocalTask(gateId, patch) {
  const list = getLocalTasks();
  const t = list.find(x => x.gateId === gateId);
  if (t) Object.assign(t, patch, { updateTime: Date.now() });
  wx.setStorageSync(TASKS_KEY, list);
  return list;
}

/* ═══════════ 本地场次/订单 ═══════════ */

const ORDERS_KEY = 'demoOrders';

function futureDate(offsetDays) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  const p = n => (n < 10 ? '0' + n : '' + n);
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

// 演示场次：日期动态取未来几天，永不过期；与云函数 biz 的返回结构一致
function getDemoSessions() {
  return [
    { _id: 'demo-s1', scriptVersion: 'kids',    versionName: '亲子启蒙版', date: futureDate(1), time: '09:00-12:00', capacity: 30, booked: 26 },
    { _id: 'demo-s2', scriptVersion: 'kids',    versionName: '亲子启蒙版', date: futureDate(3), time: '14:00-17:00', capacity: 30, booked: 8 },
    { _id: 'demo-s3', scriptVersion: 'advance', versionName: '研学进阶版', date: futureDate(2), time: '09:00-12:00', capacity: 24, booked: 20 },
    { _id: 'demo-s4', scriptVersion: 'advance', versionName: '研学进阶版', date: futureDate(4), time: '14:00-17:00', capacity: 24, booked: 5 },
    { _id: 'demo-s5', scriptVersion: 'deep',    versionName: '深度沉浸版', date: futureDate(2), time: '09:00-13:00', capacity: 16, booked: 3 },
    { _id: 'demo-s6', scriptVersion: 'deep',    versionName: '深度沉浸版', date: futureDate(5), time: '14:00-18:00', capacity: 16, booked: 0 }
  ].map(s => Object.assign(s, { remaining: Math.max(0, s.capacity - s.booked) }));
}

function makeCheckCode() {
  let s = '';
  for (let i = 0; i < 6; i++) s += Math.floor(Math.random() * 10);
  return s;
}

function getLocalOrders() {
  return wx.getStorageSync(ORDERS_KEY) || [];
}

function addLocalOrder(order) {
  const list = getLocalOrders();
  list.unshift(order);
  wx.setStorageSync(ORDERS_KEY, list);
  return order;
}

function updateLocalOrder(id, patch) {
  const list = getLocalOrders();
  const o = list.find(x => x._id === id);
  if (o) Object.assign(o, patch);
  wx.setStorageSync(ORDERS_KEY, list);
  return o;
}

/* ═══════════ 演示商品库存 ═══════════ */

const STOCK_KEY = 'demoStock';

function getDemoStock(id, def) {
  const m = wx.getStorageSync(STOCK_KEY) || {};
  return m[id] !== undefined ? m[id] : def;
}

function decDemoStock(id, def) {
  const m = wx.getStorageSync(STOCK_KEY) || {};
  m[id] = Math.max(0, (m[id] !== undefined ? m[id] : def) - 1);
  wx.setStorageSync(STOCK_KEY, m);
  return m[id];
}

module.exports = {
  calcLevel,
  getLocalUser, saveLocalUser, addLocalScore,
  getLocalTasks, updateLocalTask,
  getDemoSessions, makeCheckCode, getLocalOrders, addLocalOrder, updateLocalOrder,
  getDemoStock, decDemoStock
};
