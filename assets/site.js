/* Keys Media Consulting: shared behaviour for every page. */

/* BOOKING LINK. Change this one line to switch every "Book a call" button on the site
   (all of them are <a data-book>). Example: '/book/' */
var KMC_BOOKING_URL = '/book/';

(function () {
  function applyBooking() {
    var links = document.querySelectorAll('a[data-book]');
    for (var i = 0; i < links.length; i++) links[i].href = KMC_BOOKING_URL;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyBooking);
  else applyBooking();

  /* Click-to-load YouTube player: nothing loads from YouTube until the button is pressed. */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.kmc-video__btn') : null;
    if (!btn) return;
    var box = btn.parentNode;
    var frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' +
      encodeURIComponent(box.getAttribute('data-yt')) + '?autoplay=1&playsinline=1&rel=0';
    frame.title = box.getAttribute('data-title') || 'YouTube video';
    frame.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    box.replaceChild(frame, btn);
    frame.focus();
  });
})();

/* GOOGLE ANALYTICS. Paste the Measurement ID (G-XXXXXXXXXX) to switch it on; empty = nothing loads.
   Update /privacy/ in the same push. Cookies stay off for visitors in the EEA, UK and Switzerland. */
var KMC_GA_ID = 'G-HRZXY0M0CD';

(function () {
  if (!KMC_GA_ID || location.hostname !== 'keysmediaconsulting.com') return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
    region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'] });
  gtag('js', new Date());
  gtag('config', KMC_GA_ID);
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + KMC_GA_ID;
  document.head.appendChild(s);
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var v = t.closest('.kmc-video__btn, .playfilm, lite-youtube');
    if (t.closest('a[data-book]')) gtag('event', 'book_call_click', { page_path: location.pathname });
    else if (t.closest('a[href^="mailto:"]')) gtag('event', 'email_click', { page_path: location.pathname });
    else if (v) gtag('event', 'site_video_play', { page_path: location.pathname });
  }, true);
  // The ad is a native video: count its first play (media events do not bubble, so capture)
  document.addEventListener('play', function (e) {
    var m = e.target;
    if (m.closest && m.closest('.viral-ad') && !m.dataset.kmcPlayed) {
      m.dataset.kmcPlayed = '1';
      gtag('event', 'site_video_play', { page_path: location.pathname });
    }
  }, true);
})();
