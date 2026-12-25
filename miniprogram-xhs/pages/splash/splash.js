const QUIPS = [
  '走呀！去看看世界～',
  '猜猜这周末会抽中哪儿？',
  '好想去吹吹湖风吃好吃的！',
  '带上好心情，立刻出发！',
  '高铁还是自驾？我都行～',
  '周末就是要去溜达呀！'
];

Page({
  data: {
    quip: QUIPS[0],
    quipIndex: 0,
    isHopping: false
  },

  onTapMascot() {
    const nextIdx = (this.data.quipIndex + 1) % QUIPS.length;
    if (xhs.vibrateShort) {
      xhs.vibrateShort({ type: 'light' });
    }
    if (this._hopTimer) clearTimeout(this._hopTimer);
    this.setData({
      quipIndex: nextIdx,
      quip: QUIPS[nextIdx],
      isHopping: true
    });
    this._hopTimer = setTimeout(() => {
      this.setData({ isHopping: false });
    }, 260);
  },

  onEnterBlindbox() {
    xhs.switchTab({ url: '/pages/index/index' });
  }
});
