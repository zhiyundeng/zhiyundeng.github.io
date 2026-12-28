// Short muted clips that stay still by default: each plays once when first
// seen, then only while the pointer or keyboard focus is on its item.
(function () {
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function play(video, loop) {
    video.loop = loop;
    var p = video.play();
    if (p) p.catch(function () {}); // autoplay blocked: the still image stays
  }

  document.querySelectorAll('[data-motion]').forEach(function (item) {
    var video = item.querySelector('video');

    // Buttons that switch the clip, e.g. between flight areas
    var tabs = item.querySelectorAll('[data-clip]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t === tab)); });
        video.poster = tab.dataset.poster;
        video.src = tab.dataset.clip;
        if (!reduced) play(video, item.matches(':hover'));
      });
    });

    if (reduced) return;

    if ('IntersectionObserver' in window) {
      var seen = new IntersectionObserver(function (entries) {
        if (!entries[entries.length - 1].isIntersecting) return;
        seen.disconnect();
        play(video, false);
      }, { threshold: 0.8 });
      seen.observe(video);
    }

    // On leaving, finish the current pass instead of freezing halfway
    function rest() { video.loop = false; }
    item.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') play(video, true); });
    item.addEventListener('pointerleave', rest);
    item.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) play(video, true); });
    item.addEventListener('focusout', rest);
  });
})();
