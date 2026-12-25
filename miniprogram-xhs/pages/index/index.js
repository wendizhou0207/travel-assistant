const { HUB_ORDER, CITY_DB } = require('../../data/cities');
const { resolveImageUrl } = require('../../config');
const store = require('../../utils/store');

function findCityById(cityId) {
  for (let i = 0; i < HUB_ORDER.length; i++) {
    const hub = CITY_DB[HUB_ORDER[i]];
    const found = hub.destinations.find(d => d.id === cityId);
    if (found) return found;
  }
  return null;
}

Page({
  data: {
    hubs: HUB_ORDER.map(k => ({ key: k, name: CITY_DB[k].name })),
    hubKey: 'shanghai',
    currentHubName: '上海',
    transportFilter: 'all',
    filteredCount: 30,
    rolling: false,
    rollingLabel: '',
    result: null,
    historyList: [],
    user: null,
    defaultAvatar: store.DEFAULT_AVATAR
  },

  onShow() {
    const hubKey = store.getSelectedHub();
    this.setData({
      hubKey,
      currentHubName: CITY_DB[hubKey].name,
      user: store.getUserProfile()
    });
    this.refreshPool();
    this.refreshHistory();
  },

  getPool() {
    const dests = CITY_DB[this.data.hubKey].destinations;
    const mode = this.data.transportFilter;
    if (mode === 'hsr') return dests.filter(d => d.hasHsr);
    if (mode === 'drive') return dests.filter(d => d.hasDrive);
    return dests;
  },

  refreshPool() {
    const pool = this.getPool();
    this.setData({ filteredCount: pool.length });
  },

  refreshHistory() {
    const st = store.loadState();
    const list = st.history.map(findCityById).filter(Boolean);
    this.setData({ historyList: list });
  },

  selectHub(e) {
    const hubKey = e.currentTarget.dataset.hub;
    if (!CITY_DB[hubKey]) return;
    store.setSelectedHub(hubKey);
    this.setData({
      hubKey,
      currentHubName: CITY_DB[hubKey].name,
      result: null
    });
    this.refreshPool();
  },

  selectTransport(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({ transportFilter: mode, result: null });
    this.refreshPool();
  },

  drawBlindbox() {
    if (this.data.rolling) return;
    const pool = this.getPool();
    if (!pool.length) {
      xhs.showToast({ title: '当前筛选暂无目的地', icon: 'none' });
      return;
    }

    this.setData({ rolling: true, result: null });
    let tick = 0;
    const timer = setInterval(() => {
      const sample = pool[Math.floor(Math.random() * pool.length)];
      this.setData({ rollingLabel: '正在摇出：' + sample.dest + ' ...' });
      tick += 1;
      if (tick >= 8) {
        clearInterval(timer);
        const picked = pool[Math.floor(Math.random() * pool.length)];
        const decorated = Object.assign({}, picked, {
          landmarkUrl: resolveImageUrl(picked.landmark)
        });
        store.pushHistory(picked.id);
        this.setData({
          rolling: false,
          result: decorated
        });
        this.refreshHistory();
      }
    }, 85);
  },

  openResultDetail() {
    if (!this.data.result) return;
    xhs.navigateTo({ url: '/pages/detail/detail?id=' + this.data.result.id });
  },

  openHistoryDetail(e) {
    const id = e.currentTarget.dataset.id;
    xhs.navigateTo({ url: '/pages/detail/detail?id=' + id });
  },

  goLogin() {
    xhs.navigateTo({ url: '/pages/login/login' });
  },

  onShareAppMessage() {
    const picked = this.data.result;
    return {
      title: picked
        ? `周末盲盒抽中了「${picked.dest}」！要不要一起出发？`
        : '周末去哪儿？全国 7 城 210 目的地盲盒等你来拆！',
      path: picked ? `/pages/detail/detail?id=${picked.id}` : '/pages/splash/splash'
    };
  }
});
