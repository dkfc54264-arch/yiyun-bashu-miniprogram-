// 云函数 initDB —— 数据库初始化：一键创建集合 + 灌入种子数据（幂等，可重复执行）
// 使用方式：
//   1. 部署本云函数（云端安装依赖 wx-server-sdk）
//   2. 在「云开发控制台 → 云函数 → initDB」手动触发一次，或在小程序内临时调用一次
//   3. 完成后即可删除本云函数（可选），不影响业务
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;

// 需要创建的集合（与 user/biz 云函数保持一致）
const COLLECTIONS = ['users', 'sessions', 'bookings', 'user_tasks', 'reports', 'products'];

// 未来日期工具（YYYY-MM-DD），保证场次永不过期
function futureDate(offsetDays) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  const p = n => (n < 10 ? '0' + n : '' + n);
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

// 三版本场次种子（与前端 miniprogram/utils/demoStore.js getDemoSessions 对齐）
function buildSessions() {
  return [
    { scriptVersion: 'kids',    date: futureDate(1), time: '09:00-12:00', capacity: 30, booked: 0 },
    { scriptVersion: 'kids',    date: futureDate(3), time: '14:00-17:00', capacity: 30, booked: 0 },
    { scriptVersion: 'advance', date: futureDate(2), time: '09:00-12:00', capacity: 24, booked: 0 },
    { scriptVersion: 'advance', date: futureDate(4), time: '14:00-17:00', capacity: 24, booked: 0 },
    { scriptVersion: 'deep',    date: futureDate(2), time: '09:00-13:00', capacity: 16, booked: 0 },
    { scriptVersion: 'deep',    date: futureDate(5), time: '14:00-18:00', capacity: 16, booked: 0 }
  ];
}

// 六件文创商品种子（与前端 miniprogram/pages/shop/shop.js DEMO_PRODUCTS 对齐）
function buildProducts() {
  return [
    { name: '苗银蝴蝶挂件',       glyph: '🦋', desc: '苗银锻造工艺，蝴蝶妈妈图腾，寓意辟邪纳福', points: 800,  price: 68, stock: 9,  tag: '热销' },
    { name: '西兰卡普编织手环',   glyph: '🧶', desc: '四十八勾纹样手工织造，土家族"无字史书"', points: 600,  price: 49, stock: 12, tag: '新品' },
    { name: '傩戏面具钥匙扣',     glyph: '🎭', desc: '迷你开山莽将面具造型，附赠祈福卡一张', points: 400,  price: 29, stock: 20, tag: '人气' },
    { name: '摆手舞徽章套装',     glyph: '💃', desc: '单摆/双摆/回旋摆三枚一套，金属烤漆工艺', points: 350,  price: 25, stock: 15, tag: '纪念' },
    { name: '土家油茶汤礼盒',     glyph: '🍵', desc: '阴米、花生、茶叶原产配料，在家复刻土家味', points: 900,  price: 79, stock: 8,  tag: '特产' },
    { name: '守护人证书相框',     glyph: '🖼️', desc: '实木相框，装裱你的专属非遗守护人证书', points: 1200, price: 99, stock: 5,  tag: '限定' }
  ];
}

exports.main = async () => {
  const report = { created: [], seeded: [], skipped: [], errors: [] };

  // ── 1. 创建集合（已存在则跳过） ──
  for (const name of COLLECTIONS) {
    try {
      await db.createCollection(name);
      report.created.push(name);
    } catch (e) {
      // -501001: 集合已存在，属正常情况
      report.skipped.push(name);
    }
  }

  // ── 2. 场次种子（空集合时才灌入，避免重复） ──
  try {
    const sessions = await db.collection('sessions').limit(1).get();
    if (sessions.data.length === 0) {
      const list = buildSessions();
      for (const s of list) {
        await db.collection('sessions').add({ data: s });
      }
      report.seeded.push(`sessions × ${list.length}`);
    } else {
      report.skipped.push('sessions（已有数据）');
    }
  } catch (e) {
    report.errors.push('sessions 灌入失败: ' + e.message);
  }

  // ── 3. 商品种子（空集合时才灌入，避免重复） ──
  try {
    const products = await db.collection('products').limit(1).get();
    if (products.data.length === 0) {
      const list = buildProducts();
      for (const p of list) {
        await db.collection('products').add({ data: p });
      }
      report.seeded.push(`products × ${list.length}`);
    } else {
      report.skipped.push('products（已有数据）');
    }
  } catch (e) {
    report.errors.push('products 灌入失败: ' + e.message);
  }

  return { ok: report.errors.length === 0, report };
};