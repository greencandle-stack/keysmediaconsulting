/* Keys Media Consulting: shared behaviour for every page. */

/* BOOKING LINK. Change this one line to switch every "Book a call" button on the site
   (all of them are <a data-book>). Example: 'https://keys-media-consulting.com/optin' */
var KMC_BOOKING_URL = 'mailto:josh@keysmediaconsulting.com?subject=Keys%20Media%20Consulting%20Call';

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
