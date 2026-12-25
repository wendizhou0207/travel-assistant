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

function formatReviews(list) {
  return list.map(item =>
    Object.assign({}, item, {
      starText: '★'.repeat(item.stars) + '☆'.repeat(5 - item.stars)
    })
  );
}

Page({
  data: {
    cityId: '',
    city: null,
    landmarkUrl: '',
    photoUrls: [],
    currentPhotoIdx: 0,
    isFav: false,
    isVisited: false,
    user: null,
    defaultAvatar: store.DEFAULT_AVATAR,
    ratingStars: 5,
    commentDraft: '',
    reviews: []
  },

  onLoad(options) {
    const cityId = (options && options.id) || 'shanghai_01';
    const city = findCityById(cityId) || CITY_DB.shanghai.destinations[0];
    const photoUrls = (city.photos || [])
      .map(p => resolveImageUrl(p.src))
      .filter(Boolean);
    const landmarkUrl = resolveImageUrl(city.landmark);

    xhs.setNavigationBarTitle({ title: city.dest });
    this.setData({
      cityId: city.id,
      city,
      landmarkUrl,
      photoUrls,
      currentPhotoIdx: 0
    });
    this.syncDynamicState();
  },

  onShow() {
    if (this.data.cityId) {
      this.syncDynamicState();
    }
  },

  syncDynamicState() {
    const st = store.loadState();
    const id = this.data.cityId;
    const rawReviews = store.getCityReviews(id);
    this.setData({
      isFav: st.favorites.indexOf(id) >= 0,
      isVisited: st.visited.indexOf(id) >= 0,
      user: store.getUserProfile(),
      reviews: formatReviews(rawReviews)
    });
  },

  onSwiperChange(e) {
    this.setData({ currentPhotoIdx: e.detail.current });
  },

  selectThumb(e) {
    this.setData({ currentPhotoIdx: Number(e.currentTarget.dataset.idx) || 0 });
  },

  previewPhoto(e) {
    const idx = Number(e.currentTarget.dataset.idx) || 0;
    const urls = this.data.photoUrls;
    if (!urls.length) return;
    xhs.previewImage({
      current: urls[idx],
      urls
    });
  },

  previewLandmark() {
    if (!this.data.landmarkUrl) return;
    xhs.previewImage({
      current: this.data.landmarkUrl,
      urls: [this.data.landmarkUrl]
    });
  },

  toggleFav() {
    store.toggleList('favorites', this.data.cityId);
    this.syncDynamicState();
  },

  toggleVisited() {
    store.toggleList('visited', this.data.cityId);
    this.syncDynamicState();
  },

  goLogin() {
    xhs.navigateTo({ url: '/pages/login/login' });
  },

  pickStar(e) {
    this.setData({ ratingStars: Number(e.currentTarget.dataset.star) || 5 });
  },

  onCommentInput(e) {
    this.setData({ commentDraft: e.detail.value });
  },

  submitReview() {
    const user = store.getUserProfile();
    if (!user) {
      xhs.showModal({
        title: '需要先登录哦 🍮',
        content: '登录后即可保存星级好评并在城市页展示你的评论！',
        confirmText: '去登录',
        success: res => {
          if (res.confirm) {
            xhs.navigateTo({ url: '/pages/login/login' });
          }
        }
      });
      return;
    }
    const text = (this.data.commentDraft || '').trim();
    if (!text) {
      xhs.showToast({ title: '先写一句旅行体验吧', icon: 'none' });
      return;
    }
    const updated = store.addCityReview(this.data.cityId, {
      stars: this.data.ratingStars,
      comment: text,
      user
    });
    this.setData({
      commentDraft: '',
      reviews: formatReviews(updated)
    });
    xhs.showToast({ title: '好评已保存到城市页！', icon: 'success' });
  },

  onShareAppMessage() {
    const c = this.data.city;
    return {
      title: c ? `周末去「${c.dest}」吧！${c.vibe} · ${c.budget}` : '周末去哪儿？',
      path: `/pages/detail/detail?id=${this.data.cityId}`,
      imageUrl: this.data.photoUrls[0] || this.data.landmarkUrl || ''
    };
  }
});
