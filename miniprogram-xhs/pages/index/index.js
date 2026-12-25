const CITIES = require('../../data/cities.js');
const CONFIG = require('../../config.js');
const store = require('../../utils/store.js');

function buildPhotoUrl(city, relPath) {
  if (!CONFIG.IMAGE_BASE_URL || !relPath) return '';
  return `${CONFIG.IMAGE_BASE_URL}/${encodeURIComponent(city.folder)}/${relPath.split('/').map(encodeURIComponent).join('/')}`;
}

Page({
  data: {
    tierOptions: ['全部', '热门经典', '小众宝藏', '长线秘境'],
    modeOptions: [
      { key: 'all', label: '不限交通' },
      { key: 'hsr', label: '高铁直达' },
      { key: 'drive', label: '自驾畅游' },
      { key: 'short', label: '2.5h内近郊' }
    ],
    selectedTier: '全部',
    selectedMode: 'all',
    poolCount: CITIES.length,
    drawnCity: null,
    drawnCoverUrl: '',
    isShuffling: false,
    visitedCount: 0,
    recentCities: []
  },

  onShow() {
    this.syncState();
    this.updatePool();
  },

  syncState() {
    const st = store.loadState();
    const recentCities = st.history
      .map(id => CITIES.find(c => c.id === id))
      .filter(Boolean);
    this.setData({
      visitedCount: st.visited.length,
      recentCities
    });
  },

  getFilteredPool() {
    const { selectedTier, selectedMode } = this.data;
    return CITIES.filter(c => {
      if (selectedTier !== '全部' && c.tier !== selectedTier) return false;
      if (selectedMode === 'hsr' && !c.hsrAvailable) return false;
      if (selectedMode === 'drive' && c.transportModes.indexOf('自驾') === -1) return false;
      if (selectedMode === 'short' && !c.isShortTrip) return false;
      return true;
    });
  },

  updatePool() {
    const pool = this.getFilteredPool();
    this.setData({ poolCount: pool.length });
  },

  onSelectTier(e) {
    const tier = e.currentTarget.dataset.tier;
    if (tier === this.data.selectedTier) return;
    this.setData({ selectedTier: tier }, () => this.updatePool());
  },

  onSelectMode(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === this.data.selectedMode) return;
    this.setData({ selectedMode: mode }, () => this.updatePool());
  },

  onResetFilters() {
    this.setData({ selectedTier: '全部', selectedMode: 'all' }, () => this.updatePool());
  },

  onDrawBlindbox() {
    const pool = this.getFilteredPool();
    if (!pool.length) {
      xhs.showToast({ title: '当前筛选无匹配城市', icon: 'none' });
      return;
    }
    if (this._drawTimer) {
      clearTimeout(this._drawTimer);
    }
    let candidates = pool;
    if (pool.length > 1 && this.data.drawnCity) {
      candidates = pool.filter(c => c.id !== this.data.drawnCity.id);
    }
    const picked = candidates[Math.floor(Math.random() * candidates.length)];

    if (xhs.vibrateShort) {
      xhs.vibrateShort({ type: 'light' });
    }

    this.setData({ isShuffling: true });
    this._drawTimer = setTimeout(() => {
      const st = store.pushHistory(picked.id);
      const recentCities = st.history
        .map(id => CITIES.find(c => c.id === id))
        .filter(Boolean);
      this.setData({
        drawnCity: picked,
        drawnCoverUrl: buildPhotoUrl(picked, picked.coverPhoto),
        isShuffling: false,
        recentCities
      });
    }, 140);
  },

  onOpenDetail(e) {
    const id = e.currentTarget.dataset.id || (this.data.drawnCity && this.data.drawnCity.id);
    if (!id) return;
    xhs.navigateTo({ url: `/pages/detail/detail?id=${id}` });
  },

  onGoExplore() {
    xhs.switchTab({ url: '/pages/explore/explore' });
  },

  onShareAppMessage() {
    const city = this.data.drawnCity;
    if (city) {
      return {
        title: `周末盲盒抽中「${city.shortName}」！${city.slogan}`,
        path: `/pages/detail/detail?id=${city.id}`
      };
    }
    return {
      title: '沪上周末盲盒 · 30城高铁/自驾随机出发',
      path: '/pages/index/index'
    };
  }
});
