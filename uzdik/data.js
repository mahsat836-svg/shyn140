/* Апта үздіктерін серверден алу. Серверде ?a=top болса, тек қысқартылған есім келеді; болмаса бұрынғы кілтпен есептеледі. */
function uzCache() { try { return JSON.parse(localStorage.getItem('shyn140_uzdik')).w; } catch (e) { return null; } }
function uzLoad() {
  var u = window.BQ_URL, keep = function (w) { try { localStorage.setItem('shyn140_uzdik', JSON.stringify({ t: Date.now(), w: w })); } catch (e) {} return w; };
  if (!u) return Promise.reject(Error('url'));
  return fetch(u + '?a=top&t=' + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
    if (j.ok && j.weeks) return keep(j.weeks);
    if (!window.BQ_KEY) throw Error('top');
    return fetch(u + '?key=' + encodeURIComponent(window.BQ_KEY) + '&since=' + (uzWeek(Date.now()) - 9 * 7 * UZ_DAY) + '&t=' + Date.now()).then(function (r) { return r.json(); }).then(function (k) { if (!k.ok) throw Error(k.error); return keep(uzTop(k.rows)); });
  });
}
