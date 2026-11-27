
const projectList = document.getElementById("project-list");
const homeScreen = document.getElementById("home-screen");

let projects = JSON.parse(localStorage.getItem("vyro-projects") || "[]");
let currentProject = null;
let currentMediaUrl = null;
let currentEffect = "none";

// DATABASE FOR MEDIA STORAGE

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("VyroStudio", 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("media")) {
        db.createObjectStore("media", { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveMedia(id, file) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("media", "readwrite");
    transaction.objectStore("media").put({
      id,
      file,
      name: file.name,
      type: file.type
    });

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

async function getMedia(id) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const request = db.transaction("media")
      .objectStore("media").get(id);

    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

async function deleteMedia(id) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("media", "readwrite");
    transaction.objectStore("media").delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

// PROJECT STORAGE

function saveProjects() {
  localStorage.setItem("vyro-projects", JSON.stringify(projects));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function renderProjects() {
  document.getElementById("project-count").textContent =
    `${projects.length} PROJECT${projects.length === 1 ? "" : "S"}`;

  if (!projects.length) {
    projectList.innerHTML = `
      <div class="empty-state">
        <span>◇</span>
        <h3>No projects yet</h3>
        <p>Your creative projects will appear here.</p>
      </div>
    `;
    return;
  }

  projectList.innerHTML = "";

  projects.forEach(project => {
    const button = document.createElement("button");
    button.className = "recent-project";

    button.innerHTML = `
      <span class="recent-type">${escapeHTML(project.type.toUpperCase())}</span>
      <strong>${escapeHTML(project.name)}</strong>
      <small>${escapeHTML(project.fileName || "No media uploaded")}</small>
    `;

    button.addEventListener("click", () => openProject(project.id));

    projectList.appendChild(button);
  });
}

function createProject(type) {
  const name = prompt(`Name your new ${type} project:`);

  if (!name || !name.trim()) return;

  const project = {
    id: crypto.randomUUID(),
    name: name.trim(),
    type,
    fileName: "",
    created: new Date().toLocaleDateString()
  };

  projects.unshift(project);
  saveProjects();
  renderProjects();
  openProject(project.id);
}

// EDITOR

function closeEditor() {
  if (currentMediaUrl) {
    URL.revokeObjectURL(currentMediaUrl);
    currentMediaUrl = null;
  }

  document.getElementById("vyro-editor").innerHTML = "";
  currentProject = null;
  homeScreen.style.display = "";
  document.querySelector(".main-header").style.display = "";
  document.querySelector(".bottom-nav").style.display = "";
}

async function openProject(id) {
  const project = projects.find(item => item.id === id);
  if (!project) return;

  closeEditor();

  currentProject = project;
  currentEffect = "none";

  homeScreen.style.display = "none";
  document.querySelector(".main-header").style.display = "none";
  document.querySelector(".bottom-nav").style.display = "none";

  const editor = document.getElementById("vyro-editor");

  editor.innerHTML = `
    <div class="editor-overlay">

      <header class="editor-topbar">
        <button class="editor-back" id="back-button">← Back</button>
        <strong>VYRO <span>STUDIO</span></strong>
        <button class="save-button" id="save-button">SAVE</button>
      </header>

      <main class="editor-content">

        <div class="editor-heading">
          <span class="eyebrow">WORKSPACE / ${project.type.toUpperCase()}</span>
          <h2>${escapeHTML(project.name)}</h2>
        </div>

        <div class="editor-layout">

          <aside class="editor-panel">
            <div class="panel-title">PROJECT MEDIA</div>
            <p id="media-name" class="muted">No media imported</p>

            <label class="import-button">
              + IMPORT MEDIA
              <input type="file" id="media-upload"
                accept="${project.type === "photo" ? "image/*" : "video/*"}"
                hidden>
            </label>

            <div class="panel-title" style="margin-top:25px">TOOLS</div>
            <p class="muted">Choose an effect below to edit your media.</p>
          </aside>

          <section>
            <div class="editor-panel">
              <div class="panel-title">COMPOSITION VIEW</div>

              <div class="media-preview" id="media-preview">
                <div class="preview-placeholder">
                  <span>◇</span>
                  <p>Import media to begin editing</p>
                </div>
              </div>

              <div class="editor-toolbar">
                <button class="tool-button" data-effect="none">Original</button>
                <button class="tool-button" data-effect="grayscale(1)">B&W</button>
                <button class="tool-button" data-effect="contrast(1.3)">Contrast</button>
                <button class="tool-button" data-effect="brightness(1.2)">Bright</button>
                <button class="tool-button" data-effect="sepia(.7)">Vintage</button>
                <button class="tool-button" data-effect="blur(2px)">Blur</button>
              </div>
            </div>

            <div class="editor-panel timeline-panel">
              <div class="panel-title">TIMELINE</div>

              <div class="timeline-ruler">
                <span>00:00</span>
                <span>00:05</span>
                <span>00:10</span>
                <span>00:15</span>
                <span>00:20</span>
              </div>

              <div class="timeline-track">
                <span class="track-name">VIDEO 01</span>
                <div class="track-bar"></div>
              </div>

              <div class="timeline-track">
                <span class="track-name">OVERLAY</span>
                <div class="track-bar overlay"></div>
              </div>

              <div class="timeline-track">
                <span class="track-name">AUDIO 01</span>
                <div class="track-bar audio"></div>
              </div>
            </div>
          </section>

          <aside class="editor-panel">
            <div class="panel-title">PROPERTIES</div>

            <div class="properties-panel">
              <div class="panel-title">TRANSFORM</div>

              <div class="property-field">
                <label>Position X</label>
                <input type="number" value="0">
              </div>

              <div class="property-field">
                <label>Position Y</label>
                <input type="number" value="0">
              </div>

              <div class="property-field">
                <label>Scale</label>
                <input type="number" value="100">
              </div>

              <div class="property-field">
                <label>Rotation</label>
                <input type="number" value="0">
              </div>
            </div>

            <div class="panel-title" style="margin-top:25px">LAYER INFO</div>
            <p class="muted">Import media to create your first layer.</p>
          </aside>

        </div>
      </main>
    </div>
  `;

  document.getElementById("back-button").onclick = closeEditor;

  document.getElementById("save-button").onclick = () => {
    saveProjects();
    alert("Project saved successfully!");
  };

  editor.querySelectorAll("[data-effect]").forEach(button => {
    button.addEventListener("click", () => {
      applyEffect(button.dataset.effect);
    });
  });

  document.getElementById("media-upload").addEventListener("change", async event => {
    const file = event.target.files[0];
    if (!file) return;

    const correctType = project.type === "photo"
      ? file.type.startsWith("image/")
      : file.type.startsWith("video/");

    if (!correctType) {
      alert("Please choose the correct type of media.");
      event.target.value = "";
      return;
    }

    try {
      await saveMedia(project.id, file);

      project.fileName = file.name;
      saveProjects();
      renderProjects();

      showMedia(file);
    } catch (error) {
      alert("Could not save this media. Try a smaller file.");
      console.error(error);
    }
  });

  try {
    const savedMedia = await getMedia(project.id);
    if (savedMedia) {
      showMedia(savedMedia.file);
    }
  } catch (error) {
    console.error("Could not load saved media:", error);
  }
}

function showMedia(file) {
  if (currentMediaUrl) {
    URL.revokeObjectURL(currentMediaUrl);
  }

  currentMediaUrl = URL.createObjectURL(file);

  const preview = document.getElementById("media-preview");

  document.getElementById("media-name").textContent = file.name;

  if (file.type.startsWith("image/")) {
    preview.innerHTML = `
      <img id="media-element" src="${currentMediaUrl}" alt="Photo preview">
    `;
  } else {
    preview.innerHTML = `
      <video id="media-element"
        src="${currentMediaUrl}"
        controls playsinline></video>
    `;
  }

  applyEffect(currentEffect);
}

function applyEffect(effect) {
  currentEffect = effect;

  const media = document.getElementById("media-element");

  if (!media) {
    alert("Import media first!");
    return;
  }

  media.style.filter = effect;
}

// NAVIGATION

document.querySelectorAll("[data-create]").forEach(button => {
  button.addEventListener("click", () => {
    createProject(button.dataset.create);
  });
});

document.getElementById("nav-settings").addEventListener("click", () => {
  alert("VYRO settings are coming soon.");
});

document.getElementById("settings-button").addEventListener("click", () => {
  alert("VYRO settings are coming soon.");
});

renderProjects();
