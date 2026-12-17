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

  // Pinboard "Elsewhere" links (RSS via the FeedEk JSON service)
  // ---------------------------------------- //

  function feedList(el, opts) {
    var params = new URLSearchParams({
      url: opts.feedUrl,
      maxCount: opts.maxCount,
      dateCulture: 'en',
      dateFormat: '',
      offset: 0
    });

    fetch('https://feed.jquery-plugins.net/load?' + params.toString())
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || !data.data) return;

        var html = '<ul class="feedEkList">';
        data.data.forEach(function (item) {
          html += '<li>' +
            '<div class="itemTitle"><a href="' + escapeHTML(item.link) + '" target="_blank" rel="noopener">' + item.title + '</a></div>' +
            '<div class="itemContent">' + item.description + '</div>' +
            '</li>';
        });
        html += '</ul>';

        el.innerHTML = html;
      })
      .catch(function () {});
  }

  // Theme toggle
  // ----------------------------------------
  // The resolved theme is already on <html data-theme="..."> from the inline
  // script in default.html — this only wires the button's click.

  function initThemeToggle() {
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;

    function current() {
      return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    btn.setAttribute('aria-pressed', current() === 'dark' ? 'true' : 'false');

    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      btn.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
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

    var elsewhere = document.getElementById('elsewhere');
    if (elsewhere) {
      feedList(elsewhere, {
        feedUrl: 'https://feeds.pinboard.in/rss/u:aapljack/t:centerweight',
        maxCount: 4
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
