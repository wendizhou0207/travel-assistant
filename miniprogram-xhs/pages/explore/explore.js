const { HUB_ORDER, CITY_DB } = require('../../data/cities');
const { resolveImageUrl } = require('../../config');
const store = require('../../utils/store');

Page({
  data: {
    hubs: HUB_ORDER.map(k => ({ key: k, name: CITY_DB[k].name })),
    hubKey: 'shanghai',
    keyword: '',
    filter: 'all',
    totalInHub: 30,
    list: []
  },

  onShow() {
    const hubKey = store.getSelectedHub();
    this.setData({ hubKey });
    this.rebuildList();
  },

  selectHub(e) {
    const hubKey = e.currentTarget.dataset.hub;
    if (!CITY_DB[hubKey]) return;
    store.setSelectedHub(hubKey);
    this.setData({ hubKey });
    this.rebuildList();
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
    this.rebuildList();
  },

  clearSearch() {
    this.setData({ keyword: '' });
    this.rebuildList();
  },

  selectFilter(e) {
    this.setData({ filter: e.currentTarget.dataset.f });
    this.rebuildList();
  },

  rebuildList() {
    const hub = CITY_DB[this.data.hubKey];
    const st = store.loadState();
    const favSet = new Set(st.favorites);
    const visSet = new Set(st.visited);
    const kw = (this.data.keyword || '').trim().toLowerCase();
    const filter = this.data.filter;

    const list = hub.destinations
      .filter(d => {
        if (filter === 'fav' && !favSet.has(d.id)) return false;
        if (filter === 'visited' && !visSet.has(d.id)) return false;
        if (filter === 'hsr' && !d.hasHsr) return false;
        if (kw) {
          const hay = (d.dest + d.vibe + d.spot + d.food + d.note).toLowerCase();
          if (hay.indexOf(kw) < 0) return false;
        }
        return true;
      })
      .map(d => {
        const firstPhoto = d.photos && d.photos[0] ? resolveImageUrl(d.photos[0].src) : '';
        return {
          id: d.id,
          dest: d.dest,
          vibe: d.vibe,
          budget: d.budget,
          hasHsr: d.hasHsr,
          isFav: favSet.has(d.id),
          isVisited: visSet.has(d.id),
          coverUrl: firstPhoto || resolveImageUrl(d.landmark)
        };
      });

    this.setData({
      totalInHub: hub.destinations.length,
      list
    });
  },

  openDetail(e) {
    const id = e.currentTarget.dataset.id;
    xhs.navigateTo({ url: '/pages/detail/detail?id=' + id });
  }
});
