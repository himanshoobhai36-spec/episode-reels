console.log("RENDER FILE LOADED", !!window.db);
let toastTimer;
const episodes = [
{
id: 1,
title: "Two Little Friends",
category: "Comedy",
language: "Hindi",
duration: "3:12",
views: "2.5M",
image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=500&q=80",
video: "",
section: "popular"
},
{
id: 2,
title: "Baby Police Mission",
category: "Action",
language: "Hindi",
duration: "3:08",
views: "1.8M",
image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=500&q=80",
video: "",
section: "popular"
},
{
id: 3,
title: "Farm Fun With Friends",
category: "Kids",
language: "Hindi",
duration: "3:15",
views: "1.6M",
image: "https://images.unsplash.com/photo-1476231682828-37e571bc172f?auto=format&fit=crop&w=500&q=80",
video: "",
section: "popular"
},
{
id: 4,
title: "Funny Baby Adventure",
category: "Comedy",
language: "English",
duration: "3:10",
views: "900K",
image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=500&q=80",
video: "",
section: "trending"
},
{
id: 5,
title: "Cute Love Story",
category: "Romance",
language: "Hindi",
duration: "3:14",
views: "800K",
image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=500&q=80",
video: "",
section: "trending"
},
{
id: 6,
title: "Little Riders",
category: "Action",
language: "Dubbed",
duration: "3:09",
views: "700K",
image: "https://images.unsplash.com/photo-1476231682828-37e571bc172f?auto=format&fit=crop&w=500&q=80",
video: "",
section: "trending"
},
{
id: 7,
title: "The Magic Forest",
category: "Fantasy",
language: "English",
duration: "4:20",
views: "500K",
image: "https://images.unsplash.com/photo-1476231682828-37e571bc172f?auto=format&fit=crop&w=500&q=80",
video: "",
section: "latest"
},
{
id: 8,
title: "Animal Friends",
category: "Animal",
language: "Hindi",
duration: "3:40",
views: "450K",
image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=500&q=80",
video: "",
section: "latest"
}
];

function createCard(episode) {
return `
<div class="episode-card">
<div class="episode-image"  
style="background-image:url('${episode.image}')">

<span class="episode-number">
  EP. ${String(
    episodes
      .filter(e => e.section === episode.section)
      .findIndex(e => String(e.id) === String(episode.id)) + 1
  ).padStart(2, "0")}
</span>

    <span class="episode-duration">  
      <i class="fas fa-play"></i>  
      ${episode.duration}  
    </span>  
  </div>  

  <div class="episode-info">  
    <h3>${episode.title}</h3>  

    <div class="episode-meta">  
      <small>  
        <i class="fas fa-eye"></i>  
        ${episode.views}  
      </small>  

      <button class="watch-btn"  
       onclick="openEpisode('${episode.id}')" >  
        Watch  
      </button>  
    </div>  
  </div>  
</div>

`;
}

function renderEpisodes(list) {
document.getElementById("popularEpisodes").innerHTML =
list.filter(e => e.section === "popular")
.map(createCard).join("");

document.getElementById("trendingEpisodes").innerHTML =
list.filter(e => e.section === "trending")
.map(createCard).join("");

document.getElementById("latestEpisodes").innerHTML =
list.filter(e => e.section === "latest")
.map(createCard).join("");
}


function showAllEpisodes(section, button) {
  const containerId =
    section === "popular"
      ? "popularEpisodes"
      : section === "trending"
        ? "trendingEpisodes"
        : "latestEpisodes";

  const container = document.getElementById(containerId);

  const expanded = container.classList.toggle("show-all");

  button.innerHTML = expanded
    ? 'Show Less <i class="fas fa-arrow-up"></i>'
    : 'See All <i class="fas fa-arrow-right"></i>';

  container.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}


renderEpisodes(episodes);

async function loadEpisodesFromFirebase() {
try {
console.log("Firebase episodes:", episodes);
const snapshot = await window.db
.collection("episodes")
.get();

if (snapshot.empty) {
  showMessage("Firebase में अभी episodes नहीं हैं");

  await restoreLocalEpisodes();

  return;
}

const firebaseEpisodes = snapshot.docs.map((doc, index) => {  
  const data = doc.data();  

  return {  
    id: doc.id,  
    firebaseId: doc.id,  
    title: data.title || data.name || `Episode ${index + 1}`,
    description: data.description || "",  
    category: data.category || "Comedy",  
    language: data.language || "Hindi",  
    duration: data.duration || "3:00",  
    views: data.views || 0,  
   image: (() => {
  const thumb = String(data.thumbnail || data.image || "").trim();

  return thumb.startsWith("http")
    ? thumb
    : "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=500&q=80";
})(),
    video: data.videoUrl || data.video || "",  
    section:
  index < 4
    ? "popular"
    : index < 8
      ? "trending"
      : "latest" 
  };  
});  

episodes.splice(  
  0,  
  episodes.length,  
  ...firebaseEpisodes  
);  

renderEpisodes(episodes);

await restoreLocalEpisodes();

console.log("Firebase episodes loaded:", episodes);

showMessage("Firebase Episodes Loaded!");

} catch (error) {
console.error(
"Firebase error:",
error.code,
error.message,
error
);
showMessage("Firebase connection error");
}
}

// SLIDER
let currentSlide = 0;

function showSlide(index) {
const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");

currentSlide = (index + slides.length) % slides.length;

slides.forEach((slide, i) => {
slide.classList.toggle("active", i === currentSlide);
});

dots.forEach((dot, i) => {
dot.classList.toggle("active", i === currentSlide);
});
}

function changeSlide(direction) {
showSlide(currentSlide + direction);
}

setInterval(() => {
changeSlide(1);
}, 5000);

// SEARCH
function toggleSearch() {
document.getElementById("searchBox")
.classList.toggle("hidden");

document.getElementById("searchInput").focus();
}

function searchEpisodes() {
const value = document.getElementById("searchInput")
.value.toLowerCase();

const filtered = episodes.filter(episode =>
episode.title.toLowerCase().includes(value) ||
episode.category.toLowerCase().includes(value) ||
episode.language.toLowerCase().includes(value)
);
renderEpisodes(filtered);

if (filtered.length === 0) {
  showMessage("No Episodes Found");
}
}


// TOP FILTER
function filterTop(type, button) {
document.querySelectorAll("#topTabs button")
.forEach(btn => btn.classList.remove("active"));

button.classList.add("active");

if (type === "Popular") {
renderEpisodes(episodes);
return;
}

const filtered = episodes.filter(episode =>
episode.category === type ||
episode.language === type
);

renderEpisodes(filtered);
}

// CATEGORY FILTER
function filterCategory(category) {
const filtered = episodes.filter(episode =>
episode.category === category
);

renderEpisodes(filtered);

showMessage(category + " Episodes");
}



// NAVIGATION

function changeNav(button, name) {
document.querySelectorAll(".nav-item")
.forEach(item => item.classList.remove("active"));

button.classList.add("active");

if (name === "Home") {
showHomePage();
} else if (name === "My List") {
showMyList();
} else if (name === "Profile") {
showProfile();
} else if (name === "Premium") {
hideAllPages();
showMessage("Premium Coming Soon");
} else if (name === "Shorts") {
hideAllPages();
showMessage("Shorts Coming Soon");
}
}

// TOAST MESSAGE

function showMessage(message) {
const toast = document.getElementById("toast");

toast.textContent = message;
toast.style.display = "block";

clearTimeout(toastTimer);

toastTimer = setTimeout(() => {
toast.style.display = "none";
}, 2200);
}

let selectedEpisode = null;

let myList = JSON.parse(
localStorage.getItem("episodeReelsMyList") || "[]"
);

function openFeaturedEpisode(index) {
  const episode = episodes[index];

  if (!episode) {
    showMessage("Episode नहीं मिला");
    return;
  }

  openEpisode(episode.id);
}


async function incrementEpisodeViews(id) {
  try {
    const index = episodes.findIndex(
      e => String(e.id) === String(id)
    );

    if (index === -1) return;

    const newViews =
      (parseInt(episodes[index].views, 10) || 0) + 1;

    episodes[index].views = String(newViews);

    const db = await openLocalDB();

    await new Promise((resolve, reject) => {
      const transaction = db.transaction(
        LOCAL_STORE,
        "readwrite"
      );

      const store = transaction.objectStore(LOCAL_STORE);
      const request = store.get(Number(id));

      request.onsuccess = () => {
        const savedEpisode = request.result;

        if (savedEpisode) {
          savedEpisode.views = String(newViews);
          store.put(savedEpisode);
        }
      };

      request.onerror = () => reject(request.error);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });

    db.close();

    renderEpisodes(episodes);

  } catch (error) {
    console.error("Views Update Error:", error);
  }
}


async function openEpisode(id) {
  
  const myVideosPopup =
  document.getElementById("myVideosPopup");

if (myVideosPopup) {
  myVideosPopup.remove();
}
  selectedEpisode = episodes.find(
    e => String(e.id) === String(id)
  );

  if (!selectedEpisode) {
    showMessage("Episode नहीं मिला");
    return;
  }

  await incrementEpisodeViews(id);
  
  document.getElementById("detailsImage").src =
    selectedEpisode.image || "";

  document.getElementById("detailsEpisode").textContent =
    "EPISODE " + String(selectedEpisode.id).padStart(2, "0");

  document.getElementById("detailsTitle").textContent =
    selectedEpisode.title;

  document.getElementById("detailsDescription").textContent =
    selectedEpisode.description || "Watch this amazing episode.";

  document.getElementById("detailsDuration").textContent =
    selectedEpisode.duration || "";

  document.getElementById("detailsLanguage").textContent =
    selectedEpisode.language || "";

  document.getElementById("detailsCategory").textContent =
    selectedEpisode.category || "";

  updateListButton();

  document.getElementById("episodeDetails")
    .classList.remove("hidden");

  renderMoreEpisodes();
}

function closeDetails() {
document.getElementById("episodeDetails")
.classList.add("hidden");
}


let currentVideoURL = null;

function playSelectedEpisode() {
  if (!selectedEpisode) return;

  const video = document.getElementById("episodeVideo");

  document.getElementById("playerTitle").textContent =
    selectedEpisode.title;

  document.getElementById("playerEpisodeName").textContent =
    selectedEpisode.title;

  video.pause();

  if (currentVideoURL) {
    URL.revokeObjectURL(currentVideoURL);
    currentVideoURL = null;
  }

  video.removeAttribute("src");
  video.load();

  if (selectedEpisode.videoBlob instanceof Blob) {
    currentVideoURL = URL.createObjectURL(
      selectedEpisode.videoBlob
    );
  } else if (selectedEpisode.video) {
    currentVideoURL = selectedEpisode.video;
  } else {
    showMessage("Video file नहीं मिली");
    return;
  }

  video.src = currentVideoURL;

  document.getElementById("videoPlayer")
    .classList.remove("hidden");

  video.load();

  video.play().catch(error => {
    console.log("Video Error:", error);
    showMessage("Play बटन दबाकर वीडियो चलाएँ");
  });
}


function closePlayer() {
const video = document.getElementById("episodeVideo");

video.pause();
video.removeAttribute("src");
video.load();

document.getElementById("videoPlayer")
.classList.add("hidden");
}

function playNextEpisode() {
  if (!selectedEpisode) return;

  const currentIndex = episodes.findIndex(
    e => String(e.id) === String(selectedEpisode.id)
  );

  const next = episodes[currentIndex + 1];

  if (!next) {
    showMessage("No next episode available");
    return;
  }

  selectedEpisode = next;
  playSelectedEpisode();
}

function toggleMyList() {
if (!selectedEpisode) return;

const exists = myList.some(
e => String(e.id) === String(selectedEpisode.id)
);

if (exists) {
myList = myList.filter(
  e => String(e.id) !== String(selectedEpisode.id)
);
showMessage("Removed from My List");
} else {
myList.push(selectedEpisode);
showMessage("Added to My List");
}

localStorage.setItem(
"episodeReelsMyList",
JSON.stringify(myList)
);

updateListButton();
}

function updateListButton() {
  if (!selectedEpisode) return;

  const exists = myList.some(
    e => String(e.id) === String(selectedEpisode.id)
  );

  document.getElementById("listButtonText").textContent =
    exists ? "Remove from My List" : "Add to My List";
}

function renderMoreEpisodes() {
  const container = document.getElementById("moreEpisodes");

  if (!container || !selectedEpisode) return;

  container.innerHTML = episodes
    .filter(e => String(e.id) !== String(selectedEpisode.id))
    .slice(0, 5)
    .map(e => `
      <button onclick="openEpisode('${e.id}')">
        EP. ${e.id}<br>
        ${e.title}
      </button>
    `)
    .join("");
}

function openUploadPanel() {
document.getElementById("uploadPanel")
.classList.remove("hidden");
}

function closeUploadPanel() {
document.getElementById("uploadPanel")
.classList.add("hidden");
}


const LOCAL_DB_NAME = "EpisodeReelsLocalDB";
const LOCAL_STORE = "localEpisodes";

function openLocalDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(LOCAL_DB_NAME, 1);

    request.onupgradeneeded = function () {
      const db = request.result;

      if (!db.objectStoreNames.contains(LOCAL_STORE)) {
        db.createObjectStore(LOCAL_STORE, {
          keyPath: "id"
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveLocalEpisode(episode) {
  const db = await openLocalDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      LOCAL_STORE,
      "readwrite"
    );

    transaction.objectStore(LOCAL_STORE).put(episode);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

async function restoreLocalEpisodes() {
  try {
    const db = await openLocalDB();

    const saved = await new Promise((resolve, reject) => {
      const transaction = db.transaction(
        LOCAL_STORE,
        "readonly"
      );

      const request = transaction
        .objectStore(LOCAL_STORE)
        .getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    db.close();

    saved.sort((a, b) => b.id - a.id);

    saved.forEach(item => {
      const existingIndex = episodes.findIndex(
        e => String(e.id) === String(item.id)
      );

      const episode = {
        ...item,
        image: URL.createObjectURL(item.thumbnailBlob),
        video: URL.createObjectURL(item.videoBlob)
      };

      if (existingIndex >= 0) {
        episodes.splice(existingIndex, 1);
      }

      episodes.unshift(episode);
    });

    renderEpisodes(episodes);
renderMyList();

console.log("Local episodes restored:", saved.length);

  } catch (error) {
    console.error("Restore error:", error);
    showMessage("Saved videos load नहीं हुए");
  }
}

document.getElementById("uploadForm")
.addEventListener("submit", async function(event) {
  event.preventDefault();

  const title = document.getElementById("uploadTitle").value;
  const description = document.getElementById("uploadDescription").value;
  const category = document.getElementById("uploadCategory").value;
  const language = document.getElementById("uploadLanguage").value;

  const thumbnailFile =
    document.getElementById("uploadThumbnail").files[0];

  const videoFile =
    document.getElementById("uploadVideo").files[0];

  if (!thumbnailFile || !videoFile) {
    showMessage("Thumbnail और Video चुनें");
    return;
  }

  const id = Date.now();

  const newEpisode = {
    id,
    title,
    description,
    category,
    language,
    duration: "New",
    views: "0",
    section: "latest",
    thumbnailBlob: thumbnailFile,
    videoBlob: videoFile
  };

  try {
    await saveLocalEpisode(newEpisode);

    newEpisode.image = URL.createObjectURL(thumbnailFile);
    newEpisode.video = URL.createObjectURL(videoFile);

    episodes.unshift(newEpisode);

    renderEpisodes(episodes);

    showMessage("Episode मोबाइल में सेव हो गया!");

    closeUploadPanel();
    this.reset();

  } catch (error) {
    console.error("Save error:", error);
    showMessage("वीडियो सेव नहीं हुआ");
  }
});


async function showMyVideos() {
  try {
    const db = await openLocalDB();

    const saved = await new Promise((resolve, reject) => {
      const transaction = db.transaction(
        LOCAL_STORE,
        "readonly"
      );

      const request = transaction
        .objectStore(LOCAL_STORE)
        .getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    db.close();

    const overlay = document.createElement("div");

    overlay.id = "myVideosPopup";

    overlay.style.cssText = `
      position:fixed;
      inset:0;
      z-index:99999;
      background:#090909;
      color:white;
      overflow-y:auto;
      padding:20px;
      box-sizing:border-box;
    `;

    overlay.innerHTML = `
      <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        margin-bottom:20px;
      ">
        <h2 style="margin:0;color:#e83e9b">
          My Videos (${saved.length})
        </h2>

        <button onclick="document.getElementById('myVideosPopup').remove()"
          style="
            background:#e83e9b;
            color:white;
            border:0;
            padding:10px 16px;
            border-radius:8px;
          ">
          Close ✕
        </button>
      </div>

      <div id="myUploadedVideos"
        style="
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:12px;
        ">
      </div>
    `;

    document.body.appendChild(overlay);

    const container =
      document.getElementById("myUploadedVideos");

    if (saved.length === 0) {
      container.innerHTML = `
        <p style="color:#aaa;grid-column:1/-1">
          अभी आपने कोई वीडियो Upload नहीं किया है।
        </p>
      `;
      return;
    }

    saved.sort((a, b) => b.id - a.id);

    const uploadedEpisodes = saved.map(item => ({
      ...item,
      image: URL.createObjectURL(item.thumbnailBlob),
      video: URL.createObjectURL(item.videoBlob)
    }));
    
    
uploadedEpisodes.forEach(item => {
  const existingIndex = episodes.findIndex(
    e => String(e.id) === String(item.id)
  );

  if (existingIndex >= 0) {
    episodes.splice(existingIndex, 1);
  }

  episodes.unshift(item);
});


    

container.innerHTML = uploadedEpisodes
  .map(item => `
    <div style="margin-bottom:15px;">
      ${createCard(item)}
      
      
     
<div style="padding:8px 5px;margin:5px 0;">
  <p
    id="desc-${item.id}"
    style="
      color:#bbb;
      font-size:13px;
      line-height:1.5;
      display:-webkit-box;
      -webkit-line-clamp:2;
      -webkit-box-orient:vertical;
      overflow:hidden;
    "
  >${item.description || "No description available"}</p>

  <button
    onclick="toggleDescription('${item.id}')"
    style="background:transparent;color:#ff168b;padding:6px 0;"
  >Read More</button>
</div>

               <button
        onclick="shareEpisodeVideo('${item.id}')"
        style="
          width:100%;
          padding:11px;
          margin-top:5px;
          background:#25D366;
          color:white;
          border:0;
          border-radius:8px;
          font-weight:bold;
        ">
        <i class="fas fa-share-alt"></i>
        Share Video
      </button>

      <button
        onclick="editEpisode('${item.id}')"
        style="
          width:100%;
          padding:11px;
          margin-top:5px;
          background:#2196f3;
          color:white;
          border:0;
          border-radius:8px;
          font-weight:bold;
        ">
        <i class="fas fa-edit"></i>
        Edit Video
      </button>

      <button
        onclick="deleteEpisode('${item.id}')"
        style="
          width:100%;
          padding:11px;
          margin-top:5px;
          background:#e53935;
          color:white;
          border:0;
          border-radius:8px;
          font-weight:bold;
        ">
        <i class="fas fa-trash"></i>
        Delete Video
      </button>
    </div>
  `)
  .join("");



  } catch (error) {
    console.error("My Videos Error:", error);
    showMessage("My Videos खुल नहीं सके");
  }
}



function hideAllPages() {
document.querySelectorAll(".app-page")
.forEach(page => page.classList.add("hidden"));

document.querySelector("main").classList.add("hidden");
document.querySelector(".hero-section").classList.add("hidden");
document.querySelector(".top-tabs").classList.add("hidden");
document.querySelector(".bottom-nav").classList.remove("hidden");
}

function showHomePage() {
document.querySelectorAll(".app-page")
.forEach(page => page.classList.add("hidden"));

document.querySelector("main").classList.remove("hidden");
document.querySelector(".hero-section").classList.remove("hidden");
document.querySelector(".top-tabs").classList.remove("hidden");
}

function showMyList() {
hideAllPages();

document.getElementById("myListPage")
.classList.remove("hidden");

renderMyList();
}

function renderMyList() {
const container = document.getElementById("myListEpisodes");

const savedEpisodes = episodes.filter(episode =>
myList.some(
  saved => String(saved.id) === String(episode.id)
)
);


if (savedEpisodes.length === 0) {
  container.innerHTML = `
    <div class="empty-list">
      <div style="font-size:50px;">🎬</div>
      <h3>Your List is Empty</h3>
      <p>Add your favorite episodes to watch later.</p>
      <button onclick="showHomePage()">
        Explore Episodes
      </button>
    </div>
  `;
  return;
}


container.innerHTML = savedEpisodes
.map(createCard)
.join("");
}

function showProfile() {
hideAllPages();

document.getElementById("profilePage")
.classList.remove("hidden");

loadProfile();
}


function editProfile() {
  const oldName =
    localStorage.getItem("episodeReelsName") ||
    "Episode Reels User";

  // Popup background
  const overlay = document.createElement("div");
  overlay.style.cssText = `
    position:fixed;
    inset:0;
    background:rgba(0,0,0,0.75);
    display:flex;
    align-items:center;
    justify-content:center;
    z-index:99999;
    padding:20px;
  `;

  // Popup box
  const box = document.createElement("div");
  box.style.cssText = `
    width:100%;
    max-width:340px;
    background:#191919;
    color:white;
    padding:24px;
    border-radius:18px;
    font-family:Arial,sans-serif;
    box-shadow:0 10px 40px #000;
  `;

  box.innerHTML = `
    <h2 style="margin:0 0 8px;color:#e83e9b">
      Edit Profile
    </h2>

    <p style="color:#bbb;margin-bottom:18px">
      अपना प्रोफाइल नाम बदलें
    </p>
    
    <button id="changeProfilePhoto"
  style="
    width:100%;
    padding:12px;
    margin-bottom:15px;
    border:1px solid #e83e9b;
    border-radius:10px;
    background:#292929;
    color:#e83e9b;
    font-weight:bold;
  ">
  📷 Change Profile Photo
</button>
    
    
<input id="editProfileUsername"
  type="text"
  maxlength="25"
  placeholder="Enter username"
  style="width:100%;box-sizing:border-box;padding:12px;margin-bottom:12px;border-radius:10px;background:#292929;color:white;border:1px solid #555;">

<textarea id="editProfileBio"
  maxlength="150"
  placeholder="Write your bio..."
  style="width:100%;box-sizing:border-box;padding:12px;margin-bottom:12px;border-radius:10px;background:#292929;color:white;border:1px solid #555;"></textarea>

    
    <input id="editProfileName"
      type="text"
      maxlength="40"
      placeholder="Enter your name"
      style="
        width:100%;
        box-sizing:border-box;
        padding:13px;
        border-radius:10px;
        border:1px solid #555;
        background:#292929;
        color:white;
        font-size:16px;
        outline:none;
      ">

    <div style="
      display:flex;
      gap:10px;
      margin-top:20px;
    ">
      <button id="cancelProfileEdit"
        style="
          flex:1;
          padding:12px;
          border:0;
          border-radius:10px;
          background:#333;
          color:white;
        ">
        Cancel
      </button>

      <button id="saveProfileEdit"
        style="
          flex:1;
          padding:12px;
          border:0;
          border-radius:10px;
          background:#e83e9b;
          color:white;
          font-weight:bold;
        ">
        Save
      </button>
    </div>
  `;

  overlay.appendChild(box);
  document.body.appendChild(overlay);

  const input = box.querySelector("#editProfileName");
  input.value = oldName;
  input.focus();
  
  box.querySelector("#editProfileUsername").value =
  localStorage.getItem("episodeReelsUsername") || "episodeuser";

box.querySelector("#editProfileBio").value =
  localStorage.getItem("episodeReelsBio") ||
  "Welcome to my Episode Reels profile!";
  
  box.querySelector("#changeProfilePhoto")
  .onclick = function() {
    closePopup();

    document.getElementById("profilePhotoInput").click();
  };

  function closePopup() {
    overlay.remove();
  }

  box.querySelector("#cancelProfileEdit")
    .onclick = closePopup;

  overlay.onclick = function(event) {
    if (event.target === overlay) {
      closePopup();
    }
  };

  box.querySelector("#saveProfileEdit")
    .onclick = function() {
      const name = input.value.trim();

      if (!name) {
        input.focus();
        return;
      }

      localStorage.setItem("episodeReelsName", name);
      
      const username =
  box.querySelector("#editProfileUsername").value.trim();

const bio =
  box.querySelector("#editProfileBio").value.trim();

localStorage.setItem(
  "episodeReelsUsername",
  username.replace(/^@/, "")
);

localStorage.setItem("episodeReelsBio", bio);

      loadProfile();
      closePopup();

      showMessage("Profile Updated");
    };
}



function loadProfile() {
  const name = localStorage.getItem("episodeReelsName")
    || "Episode Reels User";

  document.getElementById("profileName").textContent = name;
  
  
document.getElementById("profileUsername").textContent =
  "@" + (localStorage.getItem("episodeReelsUsername") || "episodeuser");

document.getElementById("profileBio").textContent =
  localStorage.getItem("episodeReelsBio") ||
  "Welcome to my Episode Reels profile!";


  const photo = localStorage.getItem("episodeReelsProfilePhoto");

  const profilePhoto = document.getElementById("profilePhoto");
  const defaultIcon = document.getElementById("profileDefaultIcon");

  if (photo) {
    profilePhoto.src = photo;
    profilePhoto.classList.remove("hidden");
    defaultIcon.classList.add("hidden");
  } else {
    profilePhoto.classList.add("hidden");
    defaultIcon.classList.remove("hidden");
  }
}


async function updateMyVideosCount() {
  const countElement =
    document.getElementById("myVideosCount");

  if (!countElement) return;

  try {
    const db = await openLocalDB();

    const transaction = db.transaction(
      LOCAL_STORE,
      "readonly"
    );

    const request = transaction
      .objectStore(LOCAL_STORE)
      .count();

    request.onsuccess = function () {
      countElement.textContent = request.result;
    };

    request.onerror = function () {
      countElement.textContent = "0";
    };

    transaction.oncomplete = function () {
      db.close();
    };

    transaction.onerror = function () {
      db.close();
      countElement.textContent = "0";
    };

  } catch (error) {
    countElement.textContent = "0";
  }
}


updateMyVideosCount();

function uploadProfilePhoto(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showMessage("Image चुनें");
    return;
  }

  const reader = new FileReader();

  reader.onload = function () {
    const image = new Image();

    image.onload = function () {
      const canvas = document.createElement("canvas");

      const size = 400;
      const scale = Math.min(
        size / image.width,
        size / image.height,
        1
      );

      canvas.width = image.width * scale;
      canvas.height = image.height * scale;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

      const photo = canvas.toDataURL("image/jpeg", 0.75);

      try {
        localStorage.setItem(
          "episodeReelsProfilePhoto",
          photo
        );

        const profilePhoto =
          document.getElementById("profilePhoto");

        const defaultIcon =
          document.getElementById("profileDefaultIcon");

        profilePhoto.src = photo;
        profilePhoto.classList.remove("hidden");
        defaultIcon.classList.add("hidden");

        showMessage("Profile Photo Updated!");
      } catch (error) {
        showMessage("Photo बहुत बड़ी है");
      }
    };

    image.src = reader.result;
  };

  reader.readAsDataURL(file);
}



function showAdminDashboard() {
hideAllPages();

document.getElementById("adminPage")
.classList.remove("hidden");

renderAdminDashboard();
}

function renderAdminDashboard() {
document.getElementById("adminTotalEpisodes").textContent =
episodes.length;

document.getElementById("adminSavedEpisodes").textContent =
myList.length;

const container = document.getElementById("adminEpisodeList");

container.innerHTML = episodes.map(episode => `
<div class="admin-episode">

<img src="${episode.image}" alt="">  

  <div class="admin-episode-info">  
    <h4>${episode.title}</h4>  
    <p>EP ${episode.id} • ${episode.category}</p>  
  </div>  

  <button class="delete-episode"  
    onclick="deleteEpisode('${episode.id}')">  
    <i class="fas fa-trash"></i>  
  </button>  

</div>

`).join("");
}



async function deleteEpisode(id) {
  const confirmed = confirm("Delete this episode?");

  if (!confirmed) return;

  const index = episodes.findIndex(
    e => String(e.id) === String(id)
  );

  try {
    // IndexedDB से episode delete करें
    const db = await openLocalDB();

    await new Promise((resolve, reject) => {
      const transaction = db.transaction(
        LOCAL_STORE,
        "readwrite"
      );

      transaction.objectStore(LOCAL_STORE)
        .delete(Number(id));

      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });

    db.close();

    // Main list से भी हटाएँ, अगर मौजूद है
    if (index !== -1) {
      episodes.splice(index, 1);
    }

    myList = myList.filter(
      e => String(e.id) !== String(id)
    );

    localStorage.setItem(
      "episodeReelsMyList",
      JSON.stringify(myList)
    );

    renderEpisodes(episodes);
    renderAdminDashboard();
    renderMyList();

    showMessage("Episode Deleted");

    // My Videos popup को फिर से खोलकर list refresh करें
    const popup = document.getElementById("myVideosPopup");
    if (popup) {
      popup.remove();
      showMyVideos();
    }

    updateMyVideosCount();

  } catch (error) {
    console.error("Delete error:", error);
    showMessage("Episode delete नहीं हुआ");
  }
}


async function editEpisode(id) {
  const episode = episodes.find(
    e => String(e.id) === String(id)
  );

  if (!episode) {
    showMessage("Video नहीं मिला");
    return;
  }

  const newTitle = prompt(
    "नया Video Title लिखें:",
    episode.title || ""
  );

  if (newTitle === null || !newTitle.trim()) return;

  const newDescription = prompt(
    "नया Description लिखें:",
    episode.description || ""
  );

  if (newDescription === null) return;

  try {
    const db = await openLocalDB();

    const updatedEpisode = {
      ...episode,
      title: newTitle.trim(),
      description: newDescription.trim()
    };

    await new Promise((resolve, reject) => {
      const transaction = db.transaction(
        LOCAL_STORE,
        "readwrite"
      );

      transaction.objectStore(LOCAL_STORE)
        .put(updatedEpisode);

      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });

    db.close();

    const index = episodes.findIndex(
      e => String(e.id) === String(id)
    );

    if (index !== -1) {
      episodes[index] = {
        ...episodes[index],
        title: newTitle.trim(),
        description: newDescription.trim()
      };
    }

    renderEpisodes(episodes);

    showMessage("Video Update हो गया!");

    const popup = document.getElementById("myVideosPopup");

    if (popup) {
      popup.remove();
      showMyVideos();
    }

  } catch (error) {
    console.error("Edit Video Error:", error);
    showMessage("Video Update नहीं हुआ");
  }
}


if (window.db) {
console.log("Firebase DB मिल गया!");
loadEpisodesFromFirebase();
} else {
  console.error("Firebase DB नहीं मिला!");
  restoreLocalEpisodes();
}



function toggleDescription(id) {
  const desc = document.getElementById("desc-" + id);

  if (!desc) return;

  const button = desc.nextElementSibling;

  if (desc.dataset.expanded === "true") {
    desc.style.display = "-webkit-box";
    desc.style.webkitLineClamp = "2";
    desc.style.webkitBoxOrient = "vertical";
    desc.style.overflow = "hidden";
    desc.dataset.expanded = "false";

    if (button) button.textContent = "Read More";

  } else {
    desc.style.display = "block";
    desc.style.webkitLineClamp = "unset";
    desc.style.webkitBoxOrient = "initial";
    desc.style.overflow = "visible";
    desc.dataset.expanded = "true";

    if (button) button.textContent = "Read Less";
  }
}

async function shareEpisodeVideo(id) {
  try {
    const db = await openLocalDB();

    const episode = await new Promise((resolve, reject) => {
      const request = db.transaction(LOCAL_STORE, "readonly")
        .objectStore(LOCAL_STORE).get(Number(id));

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    db.close();

    if (!episode || !episode.videoBlob) {
      alert("Video नहीं मिला");
      return;
    }

    const url = URL.createObjectURL(episode.videoBlob);
    const link = document.createElement("a");

    link.href = url;
    link.download = (episode.title || "Episode") + ".mp4";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 60000);

    alert("Video डाउनलोड शुरू हो गया है। अब इसे मोबाइल से Share कर सकते हैं।");

  } catch (error) {
    console.error("Download error:", error);
    alert("Video डाउनलोड नहीं हुआ।");
  }
}