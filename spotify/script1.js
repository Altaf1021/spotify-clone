console.log("i am js");
let currFolder;
let currentSong = new Audio();
let songs = [];

// --- Time Formatting Function ---
function formatTime(seconds) {
    if (isNaN(seconds) || seconds === undefined || seconds === null) {
        return '00:00';
    }
    const totalSeconds = Math.floor(seconds);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    const formattedMins = mins < 10 ? '0' + mins : mins;
    const formattedSecs = secs < 10 ? '0' + secs : secs;
    return formattedMins + ':' + formattedSecs;
}

// --- Get Songs Function ---
async function getSongs(folder) {
    songs = [];
    currFolder = folder;
    let a = await fetch(`/${currFolder}/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/${currFolder}/`)[1]);
        }
    }

    let songUL = document.querySelector(".songList ul");
    songUL.innerHTML = "";

    for (const song of songs) {
        const li = document.createElement('li');
        li.dataset.song = song;
        const displayName = song.replaceAll("%20", " ").replace(".mp3", "");

        li.innerHTML = `<img class="invert" src="./svgs/music.svg" alt="music">
                        <div class="info">
                            <div>${displayName}</div>
                            <div>Artist</div>
                        </div>
                        <div class="playnow">
                            <img class="invert" src="./svgs/play.svg" alt="play">
                        </div>`;

        li.addEventListener('click', () => {
            playMusic(li.dataset.song);
        });

        songUL.appendChild(li);
    }
    return songs;
}

// --- Play Music Function ---
const playMusic = (track, pause = false) => {
    document.querySelector(".songinfo").innerHTML = track.replaceAll("%20", " ").replace(".mp3", "");
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
    currentSong.src = `/${currFolder}/` + track;
    if (!pause) {
        currentSong.play();
        play.src = "./svgs/pause.svg";
    }
};

// --- Display Albums Function (HYPER-DEBUG MODE) ---
// REPLACE your old displayAlbums function with this one
async function displayAlbums() {
    const songsUrl = 'http://127.0.0.1:5500/songs/';
    let cardContainer = document.querySelector(".cardContainer");
    cardContainer.innerHTML = ""; // Clear it
    let cardHTMLs = []; 

    try {
        let a = await fetch(songsUrl);
        let response = await a.text();
        let div = document.createElement("div");
        div.innerHTML = response;
        let anchors = div.getElementsByTagName('a');

        for (const e of Array.from(anchors)) {
            const fullUrl = e.href;

            // --- FIX #1: Removed the "endsWith('/')" check ---
            if (fullUrl.startsWith(songsUrl) && fullUrl !== songsUrl) {
                
                // --- FIX #2: Removed "fullUrl.length - 1" to get the correct name ---
                let folder = fullUrl.substring(songsUrl.length);
                

                if (!folder) {
                    continue;
                }

                try {
                    const infoUrl = `http://127.0.0.1:5500/songs/${folder}/info.json`;
                    let meta = await fetch(infoUrl);
                    
                    if (!meta.ok) {
                        continue;
                    }

                    const contentType = meta.headers.get("content-type");
                    if (!contentType || !contentType.includes("application/json")) {
                         continue;
                    }
                    
                    let info = await meta.json(); 

                    cardHTMLs.push(`<div data-folder="${folder}" class="card">
                            <img src="/songs/${folder}/cover.jpeg" alt="">
                            <h4>${info.title}</h4>
                            <p>${info.description}</p>
                            <svg class="play" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" role="img"
                                aria-hidden="true" width="100" height="100">
                                <circle cx="12" cy="12" r="12" fill="green" />
                                <path
                                    d="m7.05 3.606 13.49 7.788a.7.7 0 0 1 0 1.212L7.05 20.394A.7.7 0 0 1 6 19.788V4.212a.7.7 0 0 1 1.05-.606"
                                    fill="black" />
                            </svg>
                        </div>`);

                } catch (error) {
                    continue; 
                }
            } else {
            }
        } // --- End of loop ---

        cardContainer.innerHTML = cardHTMLs.join('');

    } catch (error) {
        console.error("displayAlbums itself crashed:", error);
    }
}

// --- Main Function (Corrected) ---
async function main() {

    // Load initial song
    songs = await getSongs("songs/cs");
    if (songs && songs.length > 0) {
        playMusic(songs[0], true);
    }

    // Wait for albums to fully load and appear on the page
    await displayAlbums();
    
    // song play and pause
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "./svgs/pause.svg";
        } else {
            currentSong.pause();
            play.src = "./svgs/play.svg";
        }
    })
    // time updates
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML = `${formatTime(currentSong.currentTime)}/
        ${formatTime(currentSong.duration)}`;
        document.querySelector(".circle").style.left =
            (currentSong.currentTime / currentSong.duration) * 100 + "%";
    })
    // seekbar operation function
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = (currentSong.duration * percent) / 100;
    })
    // add an event listner for hambergur/menu
    document.querySelector(".menu").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    })
    // add an event listner for cancel
    document.querySelector(".cancel").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-100%";
    })
    // add an event listner for prev song
    previous.addEventListener("click", () => {
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        if (index - 1 < 0) {
            index = songs.length;
            playMusic(songs[index - 1])
        } else
            playMusic(songs[(index - 1) % songs.length])
    })
    // add an event listner for next song
    next.addEventListener("click", () => {
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        playMusic(songs[(index + 1) % songs.length])
    })
    
    // volume seekbar
    const volSeekBar = document.querySelector(".volseekbar");
    const volCircle = document.querySelector(".volcircle");
    let isDragging = false;
    function setVolume(e) {
        let rect = volSeekBar.getBoundingClientRect();
        let offsetX = e.clientX - rect.left;
        let percent = (offsetX / rect.width) * 100;
        percent = Math.max(0, Math.min(100, percent));
        volCircle.style.left = percent + "%";
        if (currentSong) {
            currentSong.volume = percent / 100;
        }
    }
    volSeekBar.addEventListener("mousedown", e => {
        isDragging = true;
        setVolume(e);
    });
    window.addEventListener("mousemove", e => {
        if (isDragging) {
            setVolume(e);
        }
    });
    window.addEventListener("mouseup", e => {
        isDragging = false;
    });

    // Add event listner to mute the song
    document.querySelector(".volume").addEventListener("click",e=>{
        if(e.target.src.includes("volume.svg") && currentSong.volume>=0){
            e.target.src=e.target.src.replace("volume.svg","mute.svg")
            currentSong.volume=0;
            volCircle.style.left = 0 + "%";
        }
        else{
            e.target.src=e.target.src.replace("mute.svg","volume.svg")
            currentSong.volume=0.1;
            volCircle.style.left = 10 + "%";
        }
    })

    // This code now runs AFTER await displayAlbums() is finished.
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        
        e.addEventListener("click", async item => {
            let folder = item.currentTarget.dataset.folder;
            
            songs = await getSongs(`songs/${folder}`);
            
            if (songs && songs.length > 0) {
                playMusic(songs[0]);
            }
        })
    })
    
}

// Run the app
main();