// data/videos.js —— 非遗科普视频讲解模块数据源
// 说明：src 为小红书 CDN 视频直链（科普短视频来源：小红书 @酉阳文旅 / 黔江文旅 等官方账号），
// 小程序 <video> 组件可直接播放 https 直链（媒体资源不占用合法域名名额）。
// 若长期演示后出现链接失效，可将视频下载后上传云存储，替换为 fileID
// （如 cloud://cloud1-d9gh6b85b2c0f6570.xxxx/video/baijiawu.mp4）更稳妥。
const VIDEOS = [
  {
    id: 1,
    title: '面具阳戏：面藏武陵雾，傩舞敬巴渝',
    desc: '走进重庆酉阳，认识土家面具阳戏——雕木为面、戴面起舞，傩风古韵里敬献巴渝山水。',
    duration: '40 秒',
    tag: '戏曲文化',
    src: 'https://sns-video-v6.xhscdn.com/stream/1/110/109/01e882e51481123201037001983f615ec3_109.mp4?sign=fa283ae1572a1c88433ea38aa8160d2c&t=6ae3796c',
    poster: ''
  },
  {
    id: 2,
    title: '西兰卡普：不褪色的时光织锦',
    desc: '丝线里藏日月星辰、廊桥遗梦，一梭一线织出山河年轮，千年西兰卡普的经纬史诗徐徐展开。',
    duration: '47 秒',
    tag: '织造技艺',
    src: 'https://sns-video-v6.xhscdn.com/stream/1/110/77/01e865e3132e49bf0103700197ce10ddae_77.mp4?sign=1e4f657624a3abf325ce7f1043dbec3c&t=6ae379a6',
    poster: ''
  },
  {
    id: 3,
    title: '摆手舞：千年诗韵，踏歌而舞',
    desc: '溯源《后汉书》的土家摆手舞，银饰叮铃、踏歌而舞，踏响千年巴渝魂魄。',
    duration: '59 秒',
    tag: '国家级非遗',
    src: 'https://sns-video-v6.xhscdn.com/stream/1/110/77/01e86b8f724933150103700197e4397baa_77.mp4?sign=efd48dfb457d8fafa5615430f16fcda5&t=6ae37a1f',
    poster: ''
  }
];

module.exports = VIDEOS;
