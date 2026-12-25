const STORAGE_KEY = 'shanghai_blindbox_state_v1';

function loadState() {
  try {
    const raw = xhs.getStorageSync(STORAGE_KEY);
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
    xhs.setStorageSync(STORAGE_KEY, state);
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
  state.history = [cityId].concat(state.history.filter(id => id !== cityId)).slice(0, 8);
  saveState(state);
  return state;
}

module.exports = {
  loadState,
  toggleList,
  pushHistory
};
