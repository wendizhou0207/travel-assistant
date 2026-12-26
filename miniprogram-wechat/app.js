const store = require('./utils/store');
const config = require('./config');

App({
  onLaunch() {
    if (config.CLOUD_ENV_ID && wx.cloud) {
      wx.cloud.init({
        env: config.CLOUD_ENV_ID,
        traceUser: true
      });
    }
    this.globalData = {
      platform: 'wechat',
      hubKey: store.getSelectedHub()
    };
  }
});
