const intro = document.querySelector(".intro");
const video = intro.querySelector(".intro-video");
const controls = intro.querySelector(".intro-controls");
const choices = controls.querySelectorAll("[data-background]");
const playbackButton = controls.querySelector(".intro-video-toggle");
const playLabel = playbackButton.getAttribute("aria-label");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let shouldPlay = !motionPreference.matches;

function updatePlaybackButton() {
  const label = video.paused ? playLabel : playbackButton.dataset.pauseLabel;
  playbackButton.setAttribute("aria-label", label);
  playbackButton.title = label;
  playbackButton.toggleAttribute("data-playing", !video.paused);
}

function playBackground() {
  video.play().catch(updatePlaybackButton);
}

function selectBackground(choice) {
  if (choice.getAttribute("aria-pressed") === "true" && !video.error) return;

  for (const button of choices) {
    button.setAttribute("aria-pressed", String(button === choice));
  }

  intro.dataset.background = choice.dataset.background;
  video.classList.remove("is-ready");
  video.pause();

  playbackButton.hidden = !choice.dataset.video;
  if (choice.dataset.video) {
    video.src = choice.dataset.video;
    if (shouldPlay) playBackground();
  } else if (video.hasAttribute("src")) {
    video.removeAttribute("src");
    video.load();
  }
  updatePlaybackButton();
}

function showCurrentFrame() {
  if (video.hasAttribute("src") && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    video.classList.add("is-ready");
  }
}

video.addEventListener("play", updatePlaybackButton);
video.addEventListener("pause", updatePlaybackButton);
video.addEventListener("loadeddata", showCurrentFrame);
video.addEventListener("playing", showCurrentFrame);
video.addEventListener("error", () => {
  video.classList.remove("is-ready");
  playbackButton.hidden = true;
});

playbackButton.addEventListener("click", () => {
  shouldPlay = video.paused;
  if (shouldPlay) {
    playBackground();
  } else {
    video.pause();
  }
  updatePlaybackButton();
});

motionPreference.addEventListener("change", () => {
  if (motionPreference.matches) {
    shouldPlay = false;
    video.pause();
  }
});

for (const choice of choices) {
  choice.addEventListener("click", () => selectBackground(choice));
}

selectBackground(controls.querySelector(shouldPlay ? '[data-background="droplet"]' : '[data-background="wgm"]'));
controls.hidden = false;
