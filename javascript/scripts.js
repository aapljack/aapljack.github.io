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
  // Three modes: light, dark and system (follow the OS). The inline script in
  // default.html sets the starting state; render() keeps <html data-theme>,
  // <html data-theme-mode> and the button's label in sync from then on.
  // localStorage.theme holds "light" or "dark"; no value means system.

  function initThemeToggle() {
    var root = document.documentElement;
    var btn = document.querySelector('.theme-toggle');
    var mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var NAMES = { light: 'Light', dark: 'Dark', system: 'System' };

    function osTheme() {
      return mql && mql.matches ? 'dark' : 'light';
    }

    function savedMode() {
      try {
        var t = localStorage.getItem('theme');
        if (t === 'dark' || t === 'light') return t;
      } catch (e) {}
      return 'system';
    }

    var mode = savedMode();

    function render() {
      var theme = mode === 'system' ? osTheme() : mode;
      root.setAttribute('data-theme', theme);
      root.setAttribute('data-theme-mode', mode);
      if (btn) {
        var label = 'Theme: ' + NAMES[mode] + (mode === 'system' ? ' (' + theme + ')' : '');
        btn.setAttribute('aria-label', label + '. Change theme');
        btn.title = label + ' \u2014 click or press T to change';
      }
    }

    // Order the cycle so the first press always changes what's on screen:
    // system -> the opposite of the OS -> the OS theme, pinned -> system.
    function nextMode() {
      var os = osTheme();
      if (mode === 'system') return os === 'dark' ? 'light' : 'dark';
      if (mode !== os) return os;
      return 'system';
    }

    function cycle() {
      mode = nextMode();
      try {
        if (mode === 'system') localStorage.removeItem('theme');
        else localStorage.setItem('theme', mode);
      } catch (e) {}
      render();
    }

    // Don't steal "t" while someone is typing.
    function isTyping(el) {
      if (!el) return false;
      var tag = el.tagName;
      return el.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    }

    render();
    if (btn) btn.addEventListener('click', cycle);

    document.addEventListener('keydown', function (e) {
      if (e.key !== 't' && e.key !== 'T') return;
      // Leave browser shortcuts (Cmd/Ctrl+T, Alt+T) alone.
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.defaultPrevented || isTyping(e.target)) return;
      cycle();
    });

    // Follow OS changes while in system mode.
    if (mql) {
      var onOSChange = function () { if (mode === 'system') render(); };
      if (mql.addEventListener) mql.addEventListener('change', onOSChange);
      else if (mql.addListener) mql.addListener(onOSChange);
    }

    // Keep other open tabs in step.
    window.addEventListener('storage', function (e) {
      if (e.key === 'theme' || e.key === null) {
        mode = savedMode();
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
