(() => {
  const scriptEl = document.currentScript;
  const gaId = (scriptEl && scriptEl.dataset && scriptEl.dataset.gaId) || '';
  if (!gaId) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', gaId);

  const track = (eventName, params) => {
    window.gtag('event', eventName, Object.assign({
      page_host: window.location.hostname,
      page_path: window.location.pathname
    }, params));
  };

  const getTrackMeta = (audio) => {
    const rawSrc = audio.getAttribute('src') || audio.currentSrc || '';
    const cleanSrc = rawSrc.split('?')[0].split('#')[0];
    const trackSrc = cleanSrc.split('/').pop() || 'unknown';
    const aria = audio.getAttribute('aria-label');
    const card = audio.closest('article, section');
    const heading = card ? card.querySelector('h2, h3, h4') : null;
    const trackName = (aria && aria.trim()) || (heading && heading.textContent.trim()) || trackSrc;
    return { track_name: trackName.slice(0, 100), track_src: trackSrc.slice(0, 100) };
  };

  const bindAudio = () => {
    document.querySelectorAll('audio').forEach((audio) => {
      if (audio.dataset.gaBound === '1') return;
      audio.dataset.gaBound = '1';
      let played = false;
      let halfwaySent = false;

      audio.addEventListener('play', () => {
        const meta = getTrackMeta(audio);
        track('audio_play', Object.assign({ is_replay: played ? 'yes' : 'no' }, meta));
        played = true;
      });

      audio.addEventListener('timeupdate', () => {
        if (halfwaySent || !audio.duration || !Number.isFinite(audio.duration)) return;
        if ((audio.currentTime / audio.duration) >= 0.5) {
          halfwaySent = true;
          track('audio_halfway', getTrackMeta(audio));
        }
      });

      audio.addEventListener('ended', () => {
        track('audio_complete', getTrackMeta(audio));
      });
    });
  };

  document.addEventListener('click', (event) => {
    const link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;
    const href = link.getAttribute('href') || '';
    const fullHref = link.href || href;
    const linkText = (link.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);

    if (/sndo\.ffm\.to|open\.spotify\.com/i.test(fullHref)) {
      track('presave_click', { link_url: fullHref, link_text: linkText });
    } else if (/booking\.solroth\.com/i.test(fullHref) || /^mailto:booking@/i.test(href) || href === '#inquire') {
      track('booking_cta_click', { link_url: fullHref, link_text: linkText });
    } else if (/amazecommerce\.com/i.test(fullHref)) {
      track('merch_click', { link_url: fullHref, link_text: linkText });
    }
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!form || form.tagName !== 'FORM') return;
    const section = form.closest('section, article');
    const formId = form.id || (section && section.id) || 'form';
    track('lead_form_submit', {
      form_id: formId.slice(0, 80),
      form_action: (form.getAttribute('action') || '').slice(0, 200)
    });
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindAudio);
  } else {
    bindAudio();
  }
})();
