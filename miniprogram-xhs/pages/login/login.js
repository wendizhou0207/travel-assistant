const avatars = require('../../data/avatars');
const store = require('../../utils/store');

Page({
  data: {
    avatars,
    nickname: '',
    selectedAvatar: store.DEFAULT_AVATAR,
    selectedLabel: '元气出发',
    isLoggedIn: false
  },

  onLoad() {
    const user = store.getUserProfile();
    if (user) {
      this.setData({
        nickname: user.nickname,
        selectedAvatar: user.avatar,
        selectedLabel: user.avatarLabel || '元气出发',
        isLoggedIn: true
      });
    }
  },

  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value });
  },

  selectAvatar(e) {
    const { src, label } = e.currentTarget.dataset;
    this.setData({
      selectedAvatar: src,
      selectedLabel: label
    });
  },

  chooseCustomAvatar() {
    xhs.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: res => {
        const path = res.tempFilePaths && res.tempFilePaths[0];
        if (path) {
          this.setData({
            selectedAvatar: path,
            selectedLabel: '自定义相册'
          });
        }
      }
    });
  },

  handleSave() {
    const nick = (this.data.nickname || '').trim();
    if (!nick) {
      xhs.showToast({ title: '先填一个旅行昵称吧', icon: 'none' });
      return;
    }
    store.saveUserProfile({
      nickname: nick,
      avatar: this.data.selectedAvatar,
      avatarLabel: this.data.selectedLabel
    });
    xhs.showToast({ title: '登录成功！', icon: 'success' });
    setTimeout(() => {
      const pages = getCurrentPages();
      if (pages.length > 1) {
        xhs.navigateBack();
      } else {
        xhs.switchTab({ url: '/pages/index/index' });
      }
    }, 500);
  },

  handleLogout() {
    store.clearUserProfile();
    this.setData({
      nickname: '',
      selectedAvatar: store.DEFAULT_AVATAR,
      selectedLabel: '元气出发',
      isLoggedIn: false
    });
    xhs.showToast({ title: '已退出登录', icon: 'none' });
  }
});
