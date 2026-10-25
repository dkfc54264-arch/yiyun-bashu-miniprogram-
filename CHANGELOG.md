# 更新日志（CHANGELOG）

本文件记录项目关键变更，按时间倒序排列，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/)。

## [未发布] - 2026-10-25

### 优化

- 数字展示页（`pages/ar`）顶部导航去重：移除页面内重复标题，仅保留原生导航栏「数字展示」，将返回键以圆形按钮并入页面左上角。
- 修复 `pages/shop`、`pages/ai` 页面内标题重复：移除重复标题，统一由原生导航栏显示。

### 变更

- IP 形象调整：删除「酉小趣」模块，仅保留「巴小艺」并重命名为「酉酉」，同步更新全部文案、注释、AI 人设、README 与内部规划文档。

### 修复

- 修复「网络异常，请重试」误报：重构 `miniprogram/utils/request.js`，区分业务失败 / 后台静默请求 / 云函数未部署，未部署时给出一次性准确提示，避免全局误弹。
- 3D 数字展馆模型加载：改用 `KHR_mesh_quantization`（纯 JS 解码）替代 meshopt 压缩，移除 WebAssembly 依赖，解决真机无法加载 3D 模型的问题（新增 `miniprogram/components/` 与 `miniprogram/models/`，删除旧 IP 图片）。
- 科普视频：清理未授权的占位外链视频源（`miniprogram/data/videos.js`），修复真机联网错误。

### 数据与后端

- 云函数 `aiChat` 人设由「巴小艺」更新为「酉酉」。
- 数据脚本 `miniprogram/data/scripts.js` 文案同步更新。