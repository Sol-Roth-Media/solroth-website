(() => {
  const audio = document.querySelector('#ghost audio');
  const vinyl = document.querySelector('#ghost figure.vinyl');
  if (!audio || !vinyl) return;

  const setPlaying = () => { vinyl.dataset.state = 'playing'; };
  const clearPlaying = () => { delete vinyl.dataset.state; };

  audio.addEventListener('play', setPlaying);
  audio.addEventListener('pause', clearPlaying);
  audio.addEventListener('ended', clearPlaying);
})();
