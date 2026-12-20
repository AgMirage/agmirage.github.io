/* NightQuill detail counters, shared by every site on agmirage.github.io.
   Use: <script src="/js/nq-detail.js" data-ns="agmirage-xxx" defer></script>
   Once per visit it counts: device (phone/tablet/computer), rough region (from the
   visitor's time zone, no IP lookup), whether they came back on a later day, and how
   long the tab stayed open and visible (1 / 3 / 10 / 30 min marks).
   the owner's own browser is skipped (stats.html marks it). Shown on agmirage.github.io/stats.html. */
(function () {
  try {
    var me = document.currentScript, NS = me && me.getAttribute('data-ns');
    if (!NS || location.hostname !== 'agmirage.github.io') return;
    var OWN = ['hubOwner', 'encOwner', 'czOwner', 'esOwner', 'igOwner', 'sgOwner', 'ewOwner', 'elOwner', 'wtOwner','m17Owner','izOwner'];
    if (OWN.some(function (k) { return localStorage.getItem(k); })) return;
    var B = 'https://abacus.jasoncameron.dev/hit/' + NS + '/';
    var hit = function (k) { try { fetch(B + k, { keepalive: true, mode: 'no-cors' }).catch(function () {}); } catch (e) {} };
    var SK = 'nqD-' + NS;
    if (sessionStorage.getItem(SK)) return; /* already counted this visit */
    sessionStorage.setItem(SK, '1');

    /* device */
    var ua = navigator.userAgent || '', touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    hit('d-' + (/iPad|Tablet|PlayBook|Silk/.test(ua) || touchMac || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'tablet'
      : /Mobi|iPhone|iPod|Android/.test(ua) ? 'phone' : 'computer'));

    /* region from time zone */
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var NA = /^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Adak|Boise|Detroit|Indiana|Kentucky|North_Dakota|Juneau|Sitka|Metlakatla|Yakutat|Nome|Menominee|Toronto|Vancouver|Edmonton|Winnipeg|Regina|Halifax|St_Johns|Moncton|Glace_Bay|Goose_Bay|Whitehorse|Dawson|Yellowknife|Iqaluit|Rankin_Inlet|Resolute|Cambridge_Bay|Inuvik|Swift_Current|Atikokan|Creston|Fort_Nelson|Dawson_Creek|Rainy_River|Thunder_Bay|Nipigon|Pangnirtung|Montreal)/;
    var r = /^(US|Canada)\//.test(tz) || NA.test(tz) || tz === 'Pacific/Honolulu' ? 'na'
      : /^America\//.test(tz) ? 'latam'
      : /^Europe\//.test(tz) || /^Atlantic\/(Reykjavik|Canary|Faroe|Madeira|Azores)$/.test(tz) ? 'europe'
      : /^Asia\//.test(tz) ? 'asia'
      : /^(Australia|Pacific)\//.test(tz) ? 'oceania'
      : /^Africa\//.test(tz) ? 'africa' : 'other';
    hit('r-' + r);
    /* US + Canada split by time zone (standard-time offset, so daylight saving doesn't matter) */
    if (r === 'na') {
      var off = -new Date(new Date().getFullYear(), 0, 1).getTimezoneOffset() / 60;
      hit('r-na-' + (off === -5 ? 'east' : off === -6 ? 'central' : off === -7 ? 'mountain' : off === -8 ? 'pacific'
        : off === -9 ? 'alaska' : off === -10 ? 'hawaii' : off === -4 || off === -3.5 ? 'atlantic' : 'other'));
    }

    /* came back on a later day */
    var LK = 'nqLast-' + NS, today = new Date().toDateString(), last = localStorage.getItem(LK);
    if (last && last !== today) {
      hit('back');
      if (!localStorage.getItem('nqRet-' + NS)) { localStorage.setItem('nqRet-' + NS, '1'); hit('back-people'); }
    }
    localStorage.setItem(LK, today);

    /* time on site: counts only while the tab is visible */
    var spent = 0, from = document.hidden ? 0 : Date.now(), marks = [1, 3, 10, 30], i = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (from) spent += Date.now() - from; from = 0; } else from = Date.now();
    });
    var iv = setInterval(function () {
      var t = spent + (from ? Date.now() - from : 0);
      while (i < marks.length && t >= marks[i] * 60000) { hit('m-' + marks[i]); i++; }
      if (i >= marks.length) clearInterval(iv);
    }, 5000);
  } catch (e) {}
})();
