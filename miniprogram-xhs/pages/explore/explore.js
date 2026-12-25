const CITIES = require('../../data/cities.js');
const CONFIG = require('../../config.js');
const store = require('../../utils/store.js');

function buildPhotoUrl(city, relPath) {
  if (!CONFIG.IMAGE_BASE_URL || !relPath) return '';
  return `${CONFIG.IMAGE_BASE_URL}/${encodeURIComponent(city.folder)}/${relPath.split('/').map(encodeURIComponent).join('/')}`;
}

Page({
  data: {
    tierOptions: ['全部', '热门经典', '小众宝藏', '长线秘境', '想去', '已去过'],
    selectedTier: '全部',
    keyword: '',
    totalCount: CITIES.length,
    visitedCount: 0,
    favCount: 0,
    progressPct: 0,
    filteredCities: []
  },

  onShow() {
    this.refreshList();
  },

  refreshList() {
    const st = store.loadState();
    const { selectedTier, keyword } = this.data;
    const kw = (keyword || '').trim().toLowerCase();
    const filtered = CITIES.filter(c => {
      if (selectedTier === '想去' && st.favorites.indexOf(c.id) === -1) return false;
      if (selectedTier === '已去过' && st.visited.indexOf(c.id) === -1) return false;
      if (['热门经典', '小众宝藏', '长线秘境'].indexOf(selectedTier) >= 0 && c.tier !== selectedTier) return false;
      if (kw) {
        const hay = `${c.city} ${c.province} ${c.slogan} ${(c.tags || []).join(' ')}`.toLowerCase();
        if (hay.indexOf(kw) === -1) return false;
      }
      return true;
    }).map(c => ({
      id: c.id,
      shortName: c.shortName,
      subSpots: c.subSpots,
      province: c.province,
      tier: c.tier,
      driveTime: c.driveTime,
      hsrDuration: c.hsr && c.hsr.available ? c.hsr.duration : '需自驾/中转',
      recommendedMode: c.recommendedMode,
      coverUrl: buildPhotoUrl(c, c.coverPhoto),
      isVisited: st.visited.indexOf(c.id) >= 0,
      isFav: st.favorites.indexOf(c.id) >= 0
    }));

    this.setData({
      visitedCount: st.visited.length,
      favCount: st.favorites.length,
      progressPct: Math.round((st.visited.length / CITIES.length) * 100),
      filteredCities: filtered
    });
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value || '' }, () => this.refreshList());
  },

  onSelectTier(e) {
    const tier = e.currentTarget.dataset.tier;
    this.setData({ selectedTier: tier }, () => this.refreshList());
  },

  onOpenDetail(e) {
    const id = e.currentTarget.dataset.id;
    xhs.navigateTo({ url: `/pages/detail/detail?id=${id}` });
  }
});
