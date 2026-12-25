const store = require('../../utils/store');

const SPEECHES = [
  '走呀！去看看世界～',
  '这个周末别宅啦，拆盒去！',
  '高铁 2 小时，快乐翻倍 🚄',
  '山海古镇，还是干饭圣地？',
  '点我干嘛，快拆盲盒啦 🍮'
];

Page({
  data: {
    user: null,
    defaultAvatar: store.DEFAULT_AVATAR,
    speechIdx: 0,
    speechText: SPEECHES[0],
    bouncing: false
  },

  onShow() {
    this.setData({ user: store.getUserProfile() });
  },

  tapMascot() {
    const nextIdx = (this.data.speechIdx + 1) % SPEECHES.length;
    this.setData({
      speechIdx: nextIdx,
      speechText: SPEECHES[nextIdx],
      bouncing: true
    });
    setTimeout(() => {
      this.setData({ bouncing: false });
    }, 220);
  },

  goLogin() {
    xhs.navigateTo({ url: '/pages/login/login' });
  },

  enterApp() {
    xhs.switchTab({ url: '/pages/index/index' });
  }
});
