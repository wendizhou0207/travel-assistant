const STATE_KEY = 'weekend_blindbox_state_v2';
const USER_KEY = 'weekend_blindbox_user_v2';
const RATINGS_KEY = 'weekend_blindbox_ratings_v2';
const HUB_KEY = 'weekend_blindbox_hub_v2';

const DEFAULT_AVATAR = '/assets/avatars/pudding_travel.png';

function loadState() {
  try {
    const raw = xhs.getStorageSync(STATE_KEY);
    if (raw && typeof raw === 'object') {
      return {
        favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
        visited: Array.isArray(raw.visited) ? raw.visited : [],
        history: Array.isArray(raw.history) ? raw.history : []
      };
    }
  } catch (e) {}
  return { favorites: [], visited: [], history: [] };
}

function saveState(state) {
  try {
    xhs.setStorageSync(STATE_KEY, state);
  } catch (e) {}
}

function toggleList(field, cityId) {
  const state = loadState();
  const idx = state[field].indexOf(cityId);
  if (idx >= 0) {
    state[field].splice(idx, 1);
  } else {
    state[field].unshift(cityId);
  }
  saveState(state);
  return state;
}

function pushHistory(cityId) {
  const state = loadState();
  state.history = [cityId].concat(state.history.filter(id => id !== cityId)).slice(0, 12);
  saveState(state);
  return state;
}

function getSelectedHub() {
  try {
    const hub = xhs.getStorageSync(HUB_KEY);
    if (hub && typeof hub === 'string') return hub;
  } catch (e) {}
  return 'shanghai';
}

function setSelectedHub(hubKey) {
  try {
    xhs.setStorageSync(HUB_KEY, hubKey);
  } catch (e) {}
}

function getUserProfile() {
  try {
    const raw = xhs.getStorageSync(USER_KEY);
    if (raw && typeof raw === 'object' && raw.nickname) {
      return {
        nickname: String(raw.nickname),
        avatar: raw.avatar || DEFAULT_AVATAR,
        avatarLabel: raw.avatarLabel || '元气出发',
        loggedInAt: raw.loggedInAt || ''
      };
    }
  } catch (e) {}
  return null;
}

function saveUserProfile(profile) {
  const now = new Date();
  const pad = n => (n < 10 ? '0' + n : '' + n);
  const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const clean = {
    nickname: String(profile.nickname || '').trim() || '布丁旅行家',
    avatar: profile.avatar || DEFAULT_AVATAR,
    avatarLabel: profile.avatarLabel || '元气出发',
    loggedInAt: ts
  };
  try {
    xhs.setStorageSync(USER_KEY, clean);
  } catch (e) {}
  return clean;
}

function clearUserProfile() {
  try {
    xhs.removeStorageSync(USER_KEY);
  } catch (e) {}
}

function loadAllRatings() {
  try {
    const raw = xhs.getStorageSync(RATINGS_KEY);
    if (raw && typeof raw === 'object') return raw;
  } catch (e) {}
  return {};
}

function getCityReviews(cityId) {
  const all = loadAllRatings();
  const list = all[cityId];
  return Array.isArray(list) ? list : [];
}

function addCityReview(cityId, { stars, comment, user }) {
  const all = loadAllRatings();
  const list = Array.isArray(all[cityId]) ? all[cityId] : [];
  const now = new Date();
  const pad = n => (n < 10 ? '0' + n : '' + n);
  const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const item = {
    id: 'rev_' + Date.now(),
    stars: Math.max(1, Math.min(5, Number(stars) || 5)),
    comment: String(comment || '').trim(),
    nickname: (user && user.nickname) || '布丁旅行家',
    avatar: (user && user.avatar) || DEFAULT_AVATAR,
    createdAt: dateStr
  };
  list.unshift(item);
  all[cityId] = list.slice(0, 50);
  try {
    xhs.setStorageSync(RATINGS_KEY, all);
  } catch (e) {}
  return all[cityId];
}

module.exports = {
  DEFAULT_AVATAR,
  loadState,
  toggleList,
  pushHistory,
  getSelectedHub,
  setSelectedHub,
  getUserProfile,
  saveUserProfile,
  clearUserProfile,
  getCityReviews,
  addCityReview
};
