const audio = document.getElementById("audio");
const player = document.getElementById("player");

const playButton = document.getElementById("playButton");
const playIcon = document.getElementById("playIcon");

const progress = document.getElementById("progress");
const volume = document.getElementById("volume");

const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");

const trackName = document.getElementById("trackName");
const artistName = document.getElementById("artistName");
const cover = document.getElementById("cover");

const volumeValue = document.getElementById("volumeValue");
const status = document.getElementById("status");

let isSeeking = false;
let coverURL = null;

// =============================
// FORMAT TIME
// =============================

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);

    return `${min}:${String(sec).padStart(2, "0")}`;
}

// =============================
// LOAD SONG
// =============================

async function loadSong() {
    try {
        status.textContent = "Loading music...";

        const response = await fetch("./song1.mp3");

        if (!response.ok) {
            throw new Error("song1.mp3 not found");
        }

        const blob = await response.blob();

        // Load audio
        audio.src = URL.createObjectURL(blob);
        audio.load();

        // Check metadata library
        if (!window.jsmediatags) {
            throw new Error("Metadata library not loaded");
        }

        // Read ID3 tags
        const file = new File(
            [blob],
            "song1.mp3",
            { type: "audio/mpeg" }
        );

        window.jsmediatags.read(file, {

            onSuccess: function(result) {
                const tags = result.tags;

                trackName.textContent =
                    tags.title || "Unknown Title";

                artistName.textContent =
                    tags.artist || "Unknown Artist";

                // Extract embedded cover
                if (tags.picture) {
                    const picture = tags.picture;

                    const imageData = new Uint8Array(
                        picture.data
                    );

                    const imageBlob = new Blob(
                        [imageData],
                        { type: picture.format }
                    );

                    if (coverURL) {
                        URL.revokeObjectURL(coverURL);
                    }

                    coverURL = URL.createObjectURL(imageBlob);
                    cover.src = coverURL;
                }

                status.textContent = "Ready to play";

                console.log("MP3 metadata:", tags);
            },

            onError: function(error) {
                console.error("Metadata error:", error);

                trackName.textContent = "Unknown Title";
                artistName.textContent = "Unknown Artist";

                status.textContent = "Metadata read error";
            }

        });

    } catch (error) {
        console.error(error);
        status.textContent = error.message;
    }
}

// =============================
// PLAY / PAUSE
// =============================

playButton.addEventListener("click", async () => {
    if (audio.paused) {
        try {
            await audio.play();
        } catch (error) {
            status.textContent = "Playback error";
            console.error(error);
        }
    } else {
        audio.pause();
    }
});

audio.addEventListener("play", () => {
    playIcon.textContent = "Ⅱ";
    playButton.setAttribute("aria-label", "Pause");
    player.classList.add("playing");
    status.textContent = "Playing";
});

audio.addEventListener("pause", () => {
    playIcon.textContent = "▶";
    playButton.setAttribute("aria-label", "Play");
    player.classList.remove("playing");

    if (!audio.ended) {
        status.textContent = "Paused";
    }
});

// =============================
// TIMELINE
// =============================

audio.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", () => {
    currentTime.textContent = formatTime(audio.currentTime);

    if (!isSeeking && Number.isFinite(audio.duration)) {
        progress.value =
            (audio.currentTime / audio.duration) * 100;
    }
});

progress.addEventListener("input", () => {
    isSeeking = true;

    if (Number.isFinite(audio.duration)) {
        currentTime.textContent = formatTime(
            progress.value / 100 * audio.duration
        );
    }
});

progress.addEventListener("change", () => {
    if (Number.isFinite(audio.duration)) {
        audio.currentTime =
            progress.value / 100 * audio.duration;
    }

    isSeeking = false;
});

// =============================
// VOLUME
// =============================

audio.volume = 0.5;

volume.addEventListener("input", () => {
    audio.volume = volume.value / 100;
    volumeValue.textContent = volume.value + "%";
});

// =============================
// PREVIOUS / NEXT
// =============================

document.getElementById("prevButton").onclick = () => {
    audio.currentTime = 0;
};

document.getElementById("nextButton").onclick = () => {
    audio.currentTime = 0;
    audio.play().catch(console.error);
};

// =============================
// SONG END
// =============================

audio.addEventListener("ended", () => {
    progress.value = 0;
    playIcon.textContent = "▶";
    player.classList.remove("playing");
    status.textContent = "Finished";
});

audio.addEventListener("error", () => {
    status.textContent = "Audio loading error";
    console.error("Audio error:", audio.error);
});

// =============================
// START
// =============================

loadSong();