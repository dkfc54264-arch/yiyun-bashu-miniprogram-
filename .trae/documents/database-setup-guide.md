# 数据库建立与部署操作手册

> 本文档指导你在微信云开发平台建立数据库、部署云函数、导入种子数据，并验证新用户数据能正确存储。
> 项目 AppID：`wxdc6cf3754be8a96f`，云函数根目录：`cloudfunctions/`。

## 一、后端数据模型总览

小程序前后端共使用 **6 个集合**，字段与前端代码严格对齐：

### 1. users（用户）
| 字段 | 类型 | 说明 |
|---|---|---|
| openid | string | 微信 openid（唯一标识） |
| nickname | string | 昵称，默认"研学旅人" |
| avatar | string | 头像 URL，可为空 |
| score | number | 积分，默认 0 |
| level | number | 会员等级 1~5 |
| levelName | string | 等级名（普通会员/青铜/白银/黄金/钻石守护人） |
| createTime | number | 注册时间戳 |
| demo | boolean | 离线演示标记（可选，云端不生成） |

### 2. sessions（研学场次）
| 字段 | 类型 | 说明 |
|---|---|---|
| scriptVersion | string | 剧本版本：kids / advance / deep |
| date | string | 场次日期 YYYY-MM-DD |
| time | string | 场次时段 |
| capacity | number | 场次容量 |
| booked | number | 已预约人数 |

> `remaining`、`versionName` 为 biz 云函数 `getSessions` 动态计算，无需存储。

### 3. bookings（订单/门票）
| 字段 | 类型 | 说明 |
|---|---|---|
| openid | string | 下单用户 openid |
| sessionId | string | 关联 sessions._id |
| scriptVersion | string | 剧本版本 |
| versionName | string | 版本名称 |
| date / time | string | 场次日期/时段（冗余） |
| name / phone | string | 联系人/手机号 |
| count | number | 预约人数 |
| amount | number | 实付金额（元） |
| price | number | 单价（元） |
| status | string | pending / paid / used |
| checkCode | string | 6 位核销码 |
| createTime / payTime | number | 下单/支付时间戳 |

### 4. user_tasks（关卡任务）
| 字段 | 类型 | 说明 |
|---|---|---|
| openid | string | 用户 openid |
| gateId | number | 关卡编号 1~5 |
| status | number | 0 未完成 / 1 已完成 |
| score | number | 该关获得积分 |
| clueUnlocked | boolean | 是否解锁文化线索 |
| quizRight | number | 答对题数 |
| updateTime | number | 更新时间戳 |

### 5. reports（研学报告）
| 字段 | 类型 | 说明 |
|---|---|---|
| openid | string | 用户 openid |
| date | number | 报告日期时间戳 |
| content | string | 报告正文 |
| overview | object | 报告概览数据（任务进度/积分/排名等） |

### 6. products（文创商品）
| 字段 | 类型 | 说明 |
|---|---|---|
| name | string | 商品名 |
| glyph | string | 图标 emoji |
| desc | string | 商品描述 |
| points | number | 兑换所需积分 |
| price | number | 参考售价（元） |
| stock | number | 库存 |
| tag | string | 标签（热销/新品等） |

---

## 二、推荐方案：initDB 云函数一键初始化（最省事）

我已新增 `cloudfunctions/initDB` 云函数，可自动创建 6 个集合并灌入场次/商品种子数据。

### 步骤

1. **部署 initDB 云函数**
   - 微信开发者工具左侧「云开发」→「云函数」→ 右键 `initDB` →「上传并部署：云端安装依赖」
   - 等待部署完成。

2. **运行 initDB**
   - 「云开发控制台」→「云函数」→ 点击 `initDB` →「测试」（云函数侧可直接触发，无需登录）
   - 或在小程序内临时调用一次：
     ```js
     wx.cloud.callFunction({ name: 'initDB' }).then(console.log)
     ```
   - 返回结果示例：`{ ok: true, report: { created: [...6个集合], seeded: ['sessions × 6', 'products × 6'], ... } }`

3. **验证**
   - 「云开发控制台」→「数据库」应看到 6 个集合
   - `sessions` 有 6 条场次、`products` 有 6 件商品
   - 重复运行 initDB 是幂等的，不会重复灌数据。

---

## 三、备选方案：手动建集合 + 导入种子数据

若不想用 initDB 云函数，可手动操作：

### A. 创建 6 个集合
「云开发控制台」→「数据库」→「+ 新建集合」，依次创建以下 6 个集合（名称需完全一致）：
`users`、`sessions`、`bookings`、`user_tasks`、`reports`、`products`

> 集合权限建议设为：「所有用户可读，仅创建者可读写」。因为所有写操作都走云函数（云函数拥有管理权限，不受前端权限限制），此设置不影响功能。

### B. 导入种子数据
- `sessions` 集合：选择「导入」，上传 [sessions.jsonl](../cloudfunctions/initDB/seed/sessions.jsonl)（JSON Lines 格式）
- `products` 集合：选择「导入」，上传 [products.jsonl](../cloudfunctions/initDB/seed/products.jsonl)

> 注意：`.jsonl` 中 `sessions` 的日期为静态示例，若已过期请手动改为未来日期，或直接用 initDB 方案自动生成未来日期。

---

## 四、部署业务云函数

三个业务云函数（依赖 wx-server-sdk）都需「上传并部署：云端安装依赖」：

| 云函数 | 作用 |
|---|---|
| user | 登录 / 积分 / 会员 / 资料 |
| biz | 场次 / 订单 / 任务 / 报告 / 排行 / 商城 |
| aiChat | AI 数字人"酉酉"问答（智谱 GLM） |

### aiChat 需配置 API Key（二选一）
- 方式一（推荐）：「云开发控制台」→「云函数」→ `aiChat` →「配置」→「环境变量」新增 `ZHIPU_API_KEY`，值填你的智谱 API Key
- 方式二：编辑 `cloudfunctions/aiChat/config.js`，填入 `API_KEY`（该文件已在 `.gitignore`，不会提交到 Git）

---

## 五、验证新用户数据是否正确存储

按以下流程在真机/模拟器走一遍，确认数据库落库：

1. **登录/注册**
   - 首次打开小程序，`user/login` 静默执行
   - 验证：`users` 集合新增一条 `openid` 为当前用户、`score: 0`、`levelName: '普通会员'` 的记录

2. **预约购票**
   - 首页 → 预约购票 → 选版本 → 选场次 → 填联系人 → 下单 → 模拟支付
   - 验证：`bookings` 集合新增订单（`status: 'paid'`）；`sessions` 对应场次 `booked` 值 +1；`user_tasks` 集合新增 5 条关卡任务

3. **研学答题**
   - 研学 → 关卡任务 → 完成某关答题（答对 2 题过关）
   - 验证：`user_tasks` 对应 `gateId` 的 `status` 变 1、`clueUnlocked=true`、`score=100`；`users.score` 增加 100

4. **文创兑换**
   - 商城 → 兑换商品
   - 验证：`products` 对应商品 `stock` 减 1；`users.score` 扣除对应积分

5. **研学报告**
   - 我的 → 研学报告 → 保存
   - 验证：`reports` 集合新增一条报告记录

6. **排行榜**
   - 我的 → 积分排行
   - 验证：返回积分降序的 `users` 列表，含当前用户排名

---

## 六、常见问题排查

| 现象 | 原因 | 解决 |
|---|---|---|
| 前端提示"云服务未连接" | 云函数未部署 / 环境未初始化 | 检查云函数是否「云端安装依赖」部署；确认 app.js 中 `wx.cloud.init` 的 env 正确 |
| 购票看不到场次 | sessions 集合为空 | 运行 initDB 或手动导入 sessions.jsonl |
| 商城看不到商品 | products 集合为空 | 运行 initDB 或手动导入 products.jsonl |
| AI 问答报"未配置 API Key" | aiChat 未配密钥 | 配置环境变量 ZHIPU_API_KEY 或 config.js |
| 集合报"不存在" | 集合未创建 | 运行 initDB 或手动新建对应集合 |