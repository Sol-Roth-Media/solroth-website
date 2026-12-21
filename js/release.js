(() => {
  document.querySelectorAll('article.card.release').forEach((card) => {
    const audio = card.querySelector('audio');
    const vinyl = card.querySelector('figure.vinyl');
    if (!audio || !vinyl) return;

    const setPlaying = () => { vinyl.dataset.state = 'playing'; };
    const clearPlaying = () => { delete vinyl.dataset.state; };

    audio.addEventListener('play', setPlaying);
    audio.addEventListener('pause', clearPlaying);
    audio.addEventListener('ended', clearPlaying);
  });
})();
