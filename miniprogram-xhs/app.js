const store = require('./utils/store');

App({
  onLaunch() {
    this.globalData = {
      platform: 'xhs',
      hubKey: store.getSelectedHub()
    };
  }
});
