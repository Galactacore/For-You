const countrySelect = document.getElementById('countrySelect');
const loadSongsBtn = document.getElementById('loadSongsBtn');
const songList = document.getElementById('songList');
const peopleChoiceList = document.getElementById('peopleChoiceList');
const statusEl = document.getElementById('status');
const currentRegion = document.getElementById('currentRegion');
const songInfo = document.getElementById('songInfo');
const customVoteForm = document.getElementById('customVoteForm');
const customSongTitle = document.getElementById('customSongTitle');
const customArtist = document.getElementById('customArtist');

const countryNames = {
  us: 'United States',
  gb: 'United Kingdom',
  ca: 'Canada',
  in: 'India',
  au: 'Australia',
  ng: 'Nigeria',
  za: 'South Africa',
  jp: 'Japan',
  br: 'Brazil',
  de: 'Germany',
};

const peopleChoiceStorageKey = 'pulseplay-people-choice';
let songsCache = [];
let peopleChoice = loadPeopleChoice();

function loadPeopleChoice() {
  const saved = localStorage.getItem(peopleChoiceStorageKey);
  if (!saved) return [];

  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

function savePeopleChoice() {
  localStorage.setItem(peopleChoiceStorageKey, JSON.stringify(peopleChoice));
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? 'var(--danger)' : 'var(--muted)';
}

async function fetchTrendingSongs(countryCode) {
  const endpoint = `https://rss.applemarketingtools.com/api/v2/${countryCode}/music/most-played/25/songs.json`;
  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error('Unable to fetch trending songs at this time.');
  }

  const data = await response.json();
  return data?.feed?.results || [];
}

function upsertPeopleChoice(title, artist) {
  const id = `${title.toLowerCase()}-${artist.toLowerCase()}`;
  const existing = peopleChoice.find((entry) => entry.id === id);

  if (existing) {
    existing.votes += 1;
  } else {
    peopleChoice.push({ id, title, artist, votes: 1 });
  }

  peopleChoice.sort((a, b) => b.votes - a.votes);
  savePeopleChoice();
  renderPeopleChoice();
}

function buildSongInfo(song) {
  const releaseDate = song.releaseDate ? new Date(song.releaseDate).toLocaleDateString() : 'Unknown';

  songInfo.classList.remove('empty');
  songInfo.innerHTML = `
    <strong>${song.name}</strong><br />
    Artist: ${song.artistName}<br />
    Album: ${song.collectionName || 'N/A'}<br />
    Release Date: ${releaseDate}<br />
    Genre: ${song.genres?.map((genre) => genre.name).join(', ') || 'N/A'}<br />
    ${song.url ? `<a href="${song.url}" target="_blank" rel="noopener noreferrer">Open in Apple Music ↗</a>` : ''}
  `;
}

function renderTrendingSongs(songs) {
  songList.innerHTML = '';

  if (!songs.length) {
    songList.innerHTML = '<li class="song-item">No songs found for this location.</li>';
    return;
  }

  songs.forEach((song, index) => {
    const item = document.createElement('li');
    item.className = 'song-item';

    item.innerHTML = `
      <div class="song-title">#${index + 1} ${song.name}</div>
      <div class="song-meta">${song.artistName}</div>
      <div class="song-actions">
        <button class="info-btn" data-action="info" data-id="${song.id}">Info</button>
        <button class="vote-btn" data-action="vote" data-id="${song.id}">Vote</button>
      </div>
    `;

    songList.appendChild(item);
  });
}

function renderPeopleChoice() {
  peopleChoiceList.innerHTML = '';

  if (!peopleChoice.length) {
    peopleChoiceList.innerHTML = '<li class="choice-item">No community votes yet. Vote on songs to start.</li>';
    return;
  }

  peopleChoice.slice(0, 15).forEach((entry) => {
    const item = document.createElement('li');
    item.className = 'choice-item';
    item.innerHTML = `
      <div class="song-title">${entry.title}</div>
      <div class="song-meta">${entry.artist}</div>
      <div class="choice-count">${entry.votes} vote${entry.votes === 1 ? '' : 's'}</div>
    `;

    peopleChoiceList.appendChild(item);
  });
}

async function loadSongs() {
  const code = countrySelect.value;
  currentRegion.textContent = countryNames[code] || code.toUpperCase();
  setStatus('Loading trending songs...');

  try {
    const songs = await fetchTrendingSongs(code);
    songsCache = songs;
    renderTrendingSongs(songs);
    setStatus(`Loaded ${songs.length} trending songs for ${currentRegion.textContent}.`);
  } catch (error) {
    console.error(error);
    setStatus(error.message, true);
  }
}

songList.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;

  const song = songsCache.find((entry) => entry.id === target.dataset.id);
  if (!song) return;

  if (target.dataset.action === 'info') {
    buildSongInfo(song);
  }

  if (target.dataset.action === 'vote') {
    upsertPeopleChoice(song.name, song.artistName);
    setStatus(`Thanks! You voted for "${song.name}".`);
  }
});

customVoteForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = customSongTitle.value.trim();
  const artist = customArtist.value.trim();

  if (!title || !artist) return;

  upsertPeopleChoice(title, artist);
  setStatus(`Added and voted for "${title}" by ${artist}.`);

  customVoteForm.reset();
});

loadSongsBtn.addEventListener('click', loadSongs);

renderPeopleChoice();
loadSongs();
