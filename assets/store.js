/* Per-device lists kept in localStorage: recently played, favorites and how
   many times this browser opened each game. Nothing is sent anywhere. */
(function () {
  function read(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  window.FarlandStore = {
    recent: function () { return read("farland-recent", []); },
    favorites: function () { return read("farland-favorites", []); },
    plays: function () { return read("farland-plays", {}); },
    isFavorite: function (id) { return this.favorites().indexOf(id) >= 0; },
    toggleFavorite: function (id) {
      var list = this.favorites(), at = list.indexOf(id);
      if (at >= 0) list.splice(at, 1); else list.unshift(id);
      write("farland-favorites", list);
      return at < 0;
    },
    played: function (id) {
      var recent = this.recent().filter(function (x) { return x !== id; });
      recent.unshift(id);
      write("farland-recent", recent.slice(0, 12));
      var plays = this.plays();
      plays[id] = (plays[id] || 0) + 1;
      write("farland-plays", plays);
    }
  };
})();
