/* Апта үздіктерін серверден алу. Сервер тек қысқартылған есім мен ұпай береді. */
function uzCache() { try { return JSON.parse(localStorage.getItem('shyn140_uzdik')).w; } catch (e) { return null; } }
function uzLoad() {
  var u = window.BQ_URL, keep = function (w) { try { localStorage.setItem('shyn140_uzdik', JSON.stringify({ t: Date.now(), w: w })); } catch (e) {} return w; };
  if (!u) return Promise.reject(Error('url'));
  return fetch(u + '?a=top&t=' + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
    if (j.ok && j.weeks) return keep(j.weeks);
    throw Error(j.error || 'top');
  });
}
