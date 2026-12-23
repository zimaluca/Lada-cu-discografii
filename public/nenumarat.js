/* Butonul „Nu mă număra” din /confidentialitate (cheia o citește vizite.js) */
(function () {
  var b = document.getElementById('nenum'), K = 'lada-nenumarat';
  var off = function () { try { return localStorage.getItem(K) === '1'; } catch (e) { return false; } };
  var arata = function () { b.textContent = off() ? 'Nu ești numărat. Numără-mă din nou / Count me again' : 'Nu mă număra / Don\'t count me'; };
  b.onclick = function () { try { off() ? localStorage.removeItem(K) : localStorage.setItem(K, '1'); } catch (e) {} arata(); };
  arata();
})();
