const progress = document.getElementById("progress");
const song = document.getElementById("song");
const ctrlIcon = document.getElementById("ctrlIcon");
const playBtn = document.getElementById("playBtn");
const rewindBtn = document.getElementById("rewindBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const forwardBtn = document.getElementById("forwardBtn");
const backNav = document.getElementById("backNav");
const menuBtn = document.getElementById("menuBtn");
const volumeSlider = document.getElementById("volume");
const muteIcon = document.getElementById("muteIcon");
const songImg = document.getElementById("songImg");
const songTitle = document.getElementById("songTitle");
const songArtist = document.getElementById("songArtist");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const playlistEl = document.getElementById("playlist");
const playlistCard = document.querySelector(".playlist-card");

const playlist = [
  {
    title: "Sanam Re",
    artist: "Arijit Singh",
    src: "Sanam Re (PenduJatt.Com.Se).mp3",
    img: "468-thumbnail.png"
  },
  {
    title: "Tum Hi Ho",
    artist: "Arijit Singh",
    src: "Tum Hi Ho-(Mr-Jat.in).mp3",
    img: "468-thumbnail.png"
  },
  {
    title: "Meri Aashiqui",
    artist: "Arijit Singh",
    src: "Meri Aashiqui (Aashiqui 2)-(Mr-Jat.in).mp3",
    img: "468-thumbnail.png"
  }
];

let currentSongIndex = 0;
let isSeeking = false;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60) || 0;
  const secs = Math.floor(seconds % 60) || 0;
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

function renderPlaylist() {
  playlistEl.innerHTML = playlist
    .map(
      (track, index) => `
        <li class="${index === currentSongIndex ? "active" : ""}" data-index="${index}">
          <span class="track-title">
            ${track.title}
            ${index === currentSongIndex ? '<i class="fa-solid fa-circle-play current-icon" aria-hidden="true"></i>' : ''}
          </span>
          <small>${track.artist}</small>
        </li>`
    )
    .join("");
}

playlistEl.addEventListener("click", (event) => {
  const item = event.target.closest("li");
  if (!item || !playlistEl.contains(item)) {
    return;
  }

  const index = Number(item.dataset.index);
  if (Number.isNaN(index)) {
    return;
  }

  if (index === currentSongIndex) {
    playPause();
    return;
  }

  currentSongIndex = index;
  loadSong(currentSongIndex, true);
});

function updateMuteIcon() {
  if (song.volume <= 0) {
    muteIcon.classList.remove("fa-volume-high");
    muteIcon.classList.add("fa-volume-xmark");
  } else {
    muteIcon.classList.remove("fa-volume-xmark");
    muteIcon.classList.add("fa-volume-high");
  }
}

function updateProgress() {
  if (!isSeeking) {
    progress.max = song.duration || 0;
    progress.value = song.currentTime;
  }

  currentTimeEl.textContent = formatTime(song.currentTime);
  durationEl.textContent = formatTime(song.duration || 0);
}

function updatePlayIcon() {
  if (song.paused) {
    ctrlIcon.classList.remove("fa-pause");
    ctrlIcon.classList.add("fa-play");
  } else {
    ctrlIcon.classList.remove("fa-play");
    ctrlIcon.classList.add("fa-pause");
  }
}

function loadSong(index, autoPlay = false) {
  const currentSong = playlist[index];
  const wasPlaying = !song.paused;

  song.src = currentSong.src;
  songTitle.textContent = currentSong.title;
  songArtist.textContent = currentSong.artist;
  songImg.src = currentSong.img;
  songImg.alt = `${currentSong.title} artwork`;
  document.title = `${currentSong.title} · Music App`;
  song.volume = volumeSlider.value / 100;
  song.currentTime = 0;
  song.load();

  renderPlaylist();
  updateMuteIcon();
  updatePlayIcon();

  if (autoPlay || wasPlaying) {
    song.play().catch(() => {
      updatePlayIcon();
    });
  }
}

function playPause() {
  if (song.paused) {
    song.play();
  } else {
    song.pause();
  }
  updatePlayIcon();
}

function skipTime(seconds) {
  const duration = song.duration;
  let targetTime = song.currentTime + seconds;

  if (!isNaN(duration)) {
    targetTime = Math.max(0, Math.min(duration, targetTime));
  } else {
    targetTime = Math.max(0, targetTime);
  }

  song.currentTime = targetTime;
  updateProgress();
}

function nextSong() {
  currentSongIndex = (currentSongIndex + 1) % playlist.length;
  loadSong(currentSongIndex, true);
}

function prevSong() {
  currentSongIndex = (currentSongIndex - 1 + playlist.length) % playlist.length;
  loadSong(currentSongIndex, true);
}

song.addEventListener("loadedmetadata", () => {
  progress.max = song.duration || 0;
  updateProgress();
});

song.addEventListener("timeupdate", updateProgress);

song.addEventListener("ended", nextSong);

progress.addEventListener("input", () => {
  isSeeking = true;
  song.currentTime = progress.value;
  currentTimeEl.textContent = formatTime(progress.value);
});

progress.addEventListener("change", () => {
  isSeeking = false;
  song.currentTime = progress.value;
});

playBtn.addEventListener("click", playPause);
rewindBtn.addEventListener("click", () => skipTime(-10));
prevBtn.addEventListener("click", prevSong);
nextBtn.addEventListener("click", nextSong);
forwardBtn.addEventListener("click", () => skipTime(10));
backNav.addEventListener("click", prevSong);
menuBtn.addEventListener("click", () => {
  playlistCard.classList.toggle("hide");
});

volumeSlider.addEventListener("input", () => {
  song.volume = volumeSlider.value / 100;
  updateMuteIcon();
});

muteIcon.addEventListener("click", () => {
  if (song.volume > 0) {
    song.volume = 0;
    volumeSlider.value = 0;
  } else {
    song.volume = 1;
    volumeSlider.value = 100;
  }
  updateMuteIcon();
});

song.addEventListener("volumechange", () => {
  volumeSlider.value = song.volume * 100;
  updateMuteIcon();
});

volumeSlider.value = 100;
song.volume = 1.0;

renderPlaylist();
loadSong(currentSongIndex);
