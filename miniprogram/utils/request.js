// utils/request.js —— 云函数调用统一封装
/**
 * 调用云函数（action 路由式）
 * @param {string} name 云函数名：user | biz | aiChat
 * @param {string} action 操作名
 * @param {object} data 业务参数
 * @param {object} opts { loading: 是否显示loading, loadingText }
 * @returns {Promise<object>} 云函数返回值（ok=false 时抛出 toast 并 reject）
 */

// 云服务未就绪时只在会话内提示一次，避免每个模块重复弹“网络异常”
let cloudUnavailableNotified = false;

function callCloud(name, action, data = {}, opts = {}) {
  const { loading = true, loadingText = '加载中', silentError = false } = opts;
  if (loading) wx.showLoading({ title: loadingText, mask: true });
  return wx.cloud.callFunction({
    name,
    data: { action, ...data }
  }).then(res => {
    if (loading) wx.hideLoading();
    const r = res.result || {};
    if (r.ok === false) {
      wx.showToast({ title: r.msg || '操作失败', icon: 'none' });
      return Promise.reject(r);
    }
    return r;
  }).catch(err => {
    if (loading) wx.hideLoading();
    const errMsg = (err && err.errMsg) ? String(err.errMsg) : '';
    // 业务性 reject（ok=false，无 errMsg）已在上面弹过 toast，这里不重复提示
    if (!errMsg) return Promise.reject(err);
    // 静默调用（loading:false，如首页后台预取）或页面自行兜底的调用，失败不弹全局提示
    if (!loading || silentError) return Promise.reject(err);

    // 云函数未部署 / 云环境未初始化（非网络问题），给出准确提示，会话内仅一次
    const notDeployed = /FunctionName|-501000|not found|not exist|is not defined|FUNCTION_NOT_FOUND|env not exist/i.test(errMsg);
    if (notDeployed) {
      if (!cloudUnavailableNotified) {
        cloudUnavailableNotified = true;
        wx.showToast({ title: '云服务未连接，部分功能暂不可用', icon: 'none', duration: 2500 });
      }
      return Promise.reject(err);
    }
    wx.showToast({ title: '网络异常，请重试', icon: 'none' });
    return Promise.reject(err);
  });
}

module.exports = { callCloud };