/*
  garden.js — saves and loads community garden pieces from Supabase.
  You should not need to edit this file; settings live in config.js.
*/
(function () {
  var MINE_KEY = 'salina-garden-mine';
  var KEEP_DAYS = 30;
  var cfg = window.SALINA_CONFIG || {};
  var base = (cfg.supabaseUrl || '').replace(/\/+$/, '');
  var key = cfg.supabaseKey || '';
  var connected = !!(base && key);

  function headers(extra) {
    return Object.assign({ apikey: key, 'Content-Type': 'application/json' }, extra || {});
  }

  function readMine() {
    try {
      var list = JSON.parse(localStorage.getItem(MINE_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function writeMine(list) {
    try { localStorage.setItem(MINE_KEY, JSON.stringify(list)); } catch (e) { /* storage full or blocked */ }
  }

  window.gardenStore = {
    connected: connected,

    // pieces everyone can see, oldest first. unticking approved in supabase hides one
    loadShared: function () {
      if (!connected) return Promise.resolve([]);
      var url = base + '/rest/v1/garden_pieces?select=id,kind,piece,x,y,maker,site&approved=is.true&order=created_at.desc&limit=60';
      return fetch(url, { headers: headers() }).then(function (res) {
        if (!res.ok) throw new Error('garden load failed: ' + res.status);
        return res.json();
      }).then(function (rows) {
        return Array.isArray(rows) ? rows.reverse() : [];
      });
    },

    // resolves true when saved to the shared garden, false when not connected
    plant: function (row) {
      if (!connected) return Promise.resolve(false);
      return fetch(base + '/rest/v1/garden_pieces', {
        method: 'POST',
        headers: headers({ Prefer: 'return=minimal' }),
        body: JSON.stringify(row)
      }).then(function (res) {
        if (!res.ok) throw new Error('garden save failed: ' + res.status);
        return true;
      });
    },

    // pieces this visitor planted that the shared garden isn't showing yet
    loadMine: function () {
      var cutoff = Date.now() - KEEP_DAYS * 864e5;
      return readMine().filter(function (m) { return m && m.at > cutoff && m.row; }).map(function (m) { return m.row; });
    },
    rememberMine: function (row) {
      var list = readMine();
      list.push({ at: Date.now(), row: row });
      writeMine(list.slice(-20));
    },
    forgetMine: function (approvedIds) {
      var cutoff = Date.now() - KEEP_DAYS * 864e5;
      writeMine(readMine().filter(function (m) { return m && m.row && m.at > cutoff && !approvedIds.has(m.row.id); }));
    }
  };
})();
