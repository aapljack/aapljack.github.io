(function () {
  'use strict';

  // Escape text for safe insertion into HTML.
  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function validURL(url) {
    if (!url) return '';
    return /^https?:\/\//i.test(url) ? url : 'https://' + url;
  }

  // Last.fm top albums chart
  // ---------------------------------------- //

  function lastfmTopAlbums(el, opts) {
    el.classList.add('lastFM');

    var params = new URLSearchParams({
      method: 'user.getTopAlbums',
      user: opts.username,
      period: opts.period,
      api_key: opts.apiKey,
      limit: opts.limit,
      format: 'json'
    });

    fetch('https://ws.audioscrobbler.com/2.0/?' + params.toString())
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        var albums = data && data.topalbums && data.topalbums.album;
        var html = '<div class="lastFMBody topalbums">';

        if (albums && albums.length) {
          html += '<ul>';
          albums.slice(0, opts.limit).forEach(function (album, i) {
            var url = escapeHTML(validURL(album.url));
            var name = escapeHTML(album.name);
            var artistName = escapeHTML(album.artist.name);
            var artistURL = escapeHTML(validURL(album.artist.url));

            html += '<li class="itemRow ' + (i % 2 === 0 ? 'odd' : 'even') + '">' +
              '<div class="itemName"><a href="' + url + '" title="Listen to ' + name + ' on Last.FM">' + name + '</a></div>' +
              '<div class="itemArtist"><a href="' + artistURL + '" title="More about ' + artistName + ' on Last.FM">' + artistName + '</a></div>' +
              '<div class="itemPlaycount">' + escapeHTML(album.playcount) + ' plays from this album</div>' +
              '</li>';
          });
          html += '</ul>';
        } else {
          html += '<p>No items to display</p>';
        }

        html += '</div>';
        el.insertAdjacentHTML('beforeend', html);
      })
      .catch(function () {
        el.innerHTML = '<p>LastFM request failed</p>';
      });
  }

  // Theme toggle
  // ----------------------------------------
  // The page starts in the OS theme. The button (or "t") flips between light
  // and dark. A choice that differs from the OS is saved as an override; a
  // choice that matches the OS clears it, so the site follows the OS again.
  // The inline script in default.html applies the starting theme.

  function initThemeToggle() {
    var root = document.documentElement;
    var btn = document.querySelector('.theme-toggle');
    var mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    function osTheme() {
      return mql && mql.matches ? 'dark' : 'light';
    }

    function readSaved() {
      try {
        var t = localStorage.getItem('theme');
        if (t === 'dark' || t === 'light') return t;
      } catch (e) {}
      return null;
    }

    function save(value) {
      try {
        if (value) localStorage.setItem('theme', value);
        else localStorage.removeItem('theme');
      } catch (e) {}
    }

    var override = readSaved();

    // An override that matches the OS isn't one: drop it, so the site keeps
    // following the OS. (Also tidies values saved by the older toggle.)
    function normalize() {
      if (override && override === osTheme()) {
        override = null;
        save(null);
      }
    }

    function render() {
      var theme = override || osTheme();
      root.setAttribute('data-theme', theme);
      if (btn) btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      // Match the browser toolbar to the chosen theme, not just the OS one.
      var surface = getComputedStyle(root).getPropertyValue('--surface').trim();
      document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
        m.setAttribute('content', surface);
      });
    }

    function toggle() {
      var next = (override || osTheme()) === 'dark' ? 'light' : 'dark';
      override = next === osTheme() ? null : next;
      save(override);
      render();
    }

    // Don't steal "t" while someone is typing.
    function isTyping(el) {
      if (!el) return false;
      var tag = el.tagName;
      return el.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    }

    normalize();
    render();
    if (btn) btn.addEventListener('click', toggle);

    document.addEventListener('keydown', function (e) {
      if (e.key !== 't' && e.key !== 'T') return;
      // Leave browser shortcuts (Cmd/Ctrl+T, Alt+T) alone.
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.defaultPrevented || isTyping(e.target)) return;
      toggle();
    });

    // Follow OS changes; aria-pressed stays in sync because render() sets it.
    if (mql) {
      var onOSChange = function () { normalize(); render(); };
      if (mql.addEventListener) mql.addEventListener('change', onOSChange);
      else if (mql.addListener) mql.addListener(onOSChange);
    }

    // Keep other open tabs in step.
    window.addEventListener('storage', function (e) {
      if (e.key === 'theme' || e.key === null) {
        override = readSaved();
        render();
      }
    });
  }

  // Init
  // ---------------------------------------- //

  function init() {
    initThemeToggle();

    document.querySelectorAll('.lastfm-chart').forEach(function (el) {
      lastfmTopAlbums(el, {
        username: 'aapljack',
        apiKey: 'b0e1322b37733fc5b86ddbe053e953c7',
        period: '1month',
        limit: 5
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
