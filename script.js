const tracks = [
  { title:'Late Night Drive',  artist:'Nova Skye',    src:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { title:'Golden Hour',       artist:'Marlow Bay',   src:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { title:'Static & Neon',     artist:'Vessel Coast', src:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { title:'Paper Planets',     artist:'June Arlo',    src:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
];

const audio = document.getElementById('audio');
const art = document.getElementById('art');
const titleEl = document.getElementById('title');
const artistEl = document.getElementById('artist');
const playBtn = document.getElementById('playBtn');
const progress = document.getElementById('progress');
const curTime = document.getElementById('curTime');
const durTime = document.getElementById('durTime');
const volume = document.getElementById('volume');
const playlistEl = document.getElementById('playlist');
const shuffleBtn = document.getElementById('shuffleBtn');
const repeatBtn = document.getElementById('repeatBtn');

let currentIndex = 0;
let isPlaying = false;
let shuffle = false;
let repeat = false;

const iconPlay = '<path d="M8 5v14l11-7z"/>';
const iconPause = '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>';

function fmt(sec){
  if(!isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function loadTrack(i, autoplay=true){
  currentIndex = i;
  const t = tracks[i];
  audio.src = t.src;
  titleEl.textContent = t.title;
  artistEl.textContent = t.artist;
  renderPlaylist();
  if(autoplay) playAudio(); else pauseAudio();
}

function setPlayIcon(html){
  const svg = playBtn.querySelector('svg');
  svg.innerHTML = html;
}

function playAudio(){
  audio.play().then(() => {
    isPlaying = true;
    setPlayIcon(iconPause);
    art.classList.add('playing');
  }).catch(()=>{});
}
function pauseAudio(){
  audio.pause();
  isPlaying = false;
  setPlayIcon(iconPlay);
  art.classList.remove('playing');
}
function togglePlay(){ isPlaying ? pauseAudio() : playAudio(); }

function nextTrack(){
  let i = shuffle ? Math.floor(Math.random() * tracks.length) : (currentIndex + 1) % tracks.length;
  loadTrack(i, true);
}
function prevTrack(){
  if(audio.currentTime > 3){ audio.currentTime = 0; return; }
  let i = shuffle ? Math.floor(Math.random() * tracks.length) : (currentIndex - 1 + tracks.length) % tracks.length;
  loadTrack(i, true);
}

playBtn.addEventListener('click', togglePlay);
document.getElementById('nextBtn').addEventListener('click', nextTrack);
document.getElementById('prevBtn').addEventListener('click', prevTrack);

shuffleBtn.addEventListener('click', () => {
  shuffle = !shuffle;
  shuffleBtn.classList.toggle('active', shuffle);
});
repeatBtn.addEventListener('click', () => {
  repeat = !repeat;
  repeatBtn.classList.toggle('active', repeat);
});

audio.addEventListener('loadedmetadata', () => {
  durTime.textContent = fmt(audio.duration);
  progress.max = audio.duration;
});
audio.addEventListener('timeupdate', () => {
  curTime.textContent = fmt(audio.currentTime);
  progress.value = audio.currentTime;
  const pct = (audio.currentTime / audio.duration) * 100 || 0;
  progress.style.setProperty('--progress', pct + '%');
});
audio.addEventListener('ended', () => {
  if(repeat){ audio.currentTime = 0; playAudio(); }
  else nextTrack();
});

progress.addEventListener('input', () => { audio.currentTime = progress.value; });
volume.addEventListener('input', () => { audio.volume = volume.value; });
audio.volume = volume.value;

function renderPlaylist(){
  playlistEl.innerHTML = tracks.map((t, i) => `
    <div class="playlist-item ${i === currentIndex ? 'active' : ''}" data-index="${i}">
      <span>${t.title} · ${t.artist}</span>
      <span class="dur">${i === currentIndex ? '♪' : ''}</span>
    </div>
  `).join('');
}
playlistEl.addEventListener('click', e => {
  const item = e.target.closest('.playlist-item');
  if(!item) return;
  loadTrack(Number(item.dataset.index), true);
});

loadTrack(0, false);
