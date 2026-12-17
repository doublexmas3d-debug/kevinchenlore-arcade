// All the games live on one website, so they share one localStorage.
// This gives each game its own section ("arcade:<game>:...") so saves can't
// clash, and so one game's "clear" can't wipe another game's saves.
// Load it as the first script in each game's page.
(function () {
  var real;
  try { real = window.localStorage; } catch (e) { return; }
  var m = location.pathname.match(/\/games\/([^\/]+)\//);
  if (!real || !m) return;
  var ns = 'arcade:' + m[1] + ':';

  function ownKeys() {
    var out = [];
    for (var i = 0; i < real.length; i++) {
      var k = real.key(i);
      if (k && k.indexOf(ns) === 0) out.push(k.slice(ns.length));
    }
    return out;
  }
  var api = {
    getItem: function (k) { return real.getItem(ns + k); },
    setItem: function (k, v) { real.setItem(ns + k, String(v)); },
    removeItem: function (k) { real.removeItem(ns + k); },
    clear: function () { ownKeys().forEach(function (k) { real.removeItem(ns + k); }); },
    key: function (i) { var k = ownKeys()[i]; return k === undefined ? null : k; }
  };
  var store = new Proxy({}, {
    get: function (_, prop) {
      if (prop === 'length') return ownKeys().length;
      if (Object.prototype.hasOwnProperty.call(api, prop)) return api[prop];
      if (typeof prop !== 'string') return undefined;
      // Methods games sometimes add to Storage.prototype (e.g. getObject)
      if (prop in Storage.prototype) {
        var f = Storage.prototype[prop];
        return typeof f === 'function' ? f.bind(store) : f;
      }
      var v = real.getItem(ns + prop);
      return v === null ? undefined : v;
    },
    set: function (_, prop, v) { real.setItem(ns + String(prop), String(v)); return true; },
    deleteProperty: function (_, prop) { real.removeItem(ns + String(prop)); return true; },
    has: function (_, prop) { return real.getItem(ns + String(prop)) !== null; },
    ownKeys: function () { return ownKeys(); },
    getOwnPropertyDescriptor: function (_, prop) {
      var v = real.getItem(ns + String(prop));
      return v === null ? undefined : { value: v, writable: true, enumerable: true, configurable: true };
    }
  });
  try { Object.defineProperty(window, 'localStorage', { value: store, configurable: true }); } catch (e) {}
})();
