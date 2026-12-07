// data/videos.js —— 非遗科普视频讲解模块数据源
// 说明：视频统一放在微信云存储（云开发控制台 → 存储）中播放，通过 cloud:// fileID 加载，
// 页面会调用 wx.cloud.getTempFileURL 把 fileID 转成临时 https 链接再交给 <video> 播放，
// 长期稳定、不受第三方防盗链影响。
//
// 使用说明：视频已上传至云存储根目录，下面 fileID 为实际地址，页面加载时自动转临时链接播放。
const VIDEOS = [
  {
    id: 1,
    title: '面具阳戏：面藏武陵雾，傩舞敬巴渝',
    desc: '走进重庆酉阳，认识土家面具阳戏——雕木为面、戴面起舞，傩风古韵里敬献巴渝山水。',
    duration: '40 秒',
    tag: '戏曲文化',
    fileID: 'cloud://cloud1-d1gk4odan6d7845a4.636c-cloud1-d1gk4odan6d7845a4-1439677687/mianjuyangxi.mp4',
    src: '',
    poster: ''
  },
  {
    id: 2,
    title: '西兰卡普：不褪色的时光织锦',
    desc: '丝线里藏日月星辰、廊桥遗梦，一梭一线织出山河年轮，千年西兰卡普的经纬史诗徐徐展开。',
    duration: '47 秒',
    tag: '织造技艺',
    fileID: 'cloud://cloud1-d1gk4odan6d7845a4.636c-cloud1-d1gk4odan6d7845a4-1439677687/xilankapu.mp4',
    src: '',
    poster: ''
  },
  {
    id: 3,
    title: '摆手舞：千年诗韵，踏歌而舞',
    desc: '溯源《后汉书》的土家摆手舞，银饰叮铃、踏歌而舞，踏响千年巴渝魂魄。',
    duration: '59 秒',
    tag: '国家级非遗',
    fileID: 'cloud://cloud1-d1gk4odan6d7845a4.636c-cloud1-d1gk4odan6d7845a4-1439677687/baishouwu.mp4',
    src: '',
    poster: ''
  }
];

module.exports = VIDEOS;
