const CITIES = require('../../data/cities.js');
const CONFIG = require('../../config.js');
const store = require('../../utils/store.js');

function buildPhotoUrl(city, relPath) {
  if (!CONFIG.IMAGE_BASE_URL || !relPath) return '';
  return `${CONFIG.IMAGE_BASE_URL}/${encodeURIComponent(city.folder)}/${relPath.split('/').map(encodeURIComponent).join('/')}`;
}

Page({
  data: {
    city: null,
    photoUrls: [],
    currentSlide: 1,
    isFav: false,
    isVisited: false
  },

  onLoad(options) {
    const city = CITIES.find(c => c.id === options.id) || CITIES[0];
    const photoUrls = (city.photos || []).map(p => buildPhotoUrl(city, p)).filter(Boolean);
    const st = store.loadState();
    xhs.setNavigationBarTitle({ title: `${city.shortName} · 周末攻略` });
    this.setData({
      city,
      photoUrls,
      isFav: st.favorites.indexOf(city.id) >= 0,
      isVisited: st.visited.indexOf(city.id) >= 0
    });
  },

  onSwiperChange(e) {
    this.setData({ currentSlide: (e.detail.current || 0) + 1 });
  },

  onToggleFav() {
    const city = this.data.city;
    if (!city) return;
    const st = store.toggleList('favorites', city.id);
    const isFav = st.favorites.indexOf(city.id) >= 0;
    this.setData({ isFav });
    xhs.showToast({ title: isFav ? '已加入想去清单' : '已移出想去', icon: 'none' });
  },

  onToggleVisited() {
    const city = this.data.city;
    if (!city) return;
    const st = store.toggleList('visited', city.id);
    const isVisited = st.visited.indexOf(city.id) >= 0;
    this.setData({ isVisited });
    xhs.showToast({ title: isVisited ? '已盖章解锁' : '已取消打卡', icon: 'none' });
  },

  onShareAppMessage() {
    const city = this.data.city;
    return {
      title: `上海出发去${city.shortName}：${city.slogan}`,
      path: `/pages/detail/detail?id=${city.id}`
    };
  }
});
