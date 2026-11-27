
const projectList = document.getElementById("project-list");
const homeScreen = document.getElementById("home-screen");

let projects = JSON.parse(localStorage.getItem("vyro-projects") || "[]");
let currentProject = null;
let currentMediaUrl = null;

// OFFICIAL VYRO PLUGINS

const VYRO_PLUGINS = [
  {
    id: "v_glow",
    name: "v_glow",
    category: "LIGHTING",
    description: "Glow, bloom and lighting effects.",
    control: "Glow intensity"
  },
  {
    id: "O_glitch",
    name: "O_glitch",
    category: "DISTORTION",
    description: "Digital glitches and RGB distortion.",
    control: "Glitch intensity"
  },
  {
    id: "v_somotion",
    name: "v_somotion",
    category: "MOTION",
    description: "Motion blur and movement effects.",
    control: "Blur intensity"
  },
  {
    id: "vyro chroma",
    name: "vyro chroma",
    category: "COLOR",
    description: "Professional color adjustments.",
    control: "Color intensity"
  },
  {
    id: "v_shift",
    name: "v_shift",
    category: "TRANSITIONS",
    description: "Zoom and rotation effects.",
    control: "Shift intensity"
  },
  {
    id: "o_type",
    name: "o_type",
    category: "TYPOGRAPHY",
    description: "Add animated-style text overlays.",
    control: "Text opacity"
  },
  {
    id: "vyro particle",
    name: "vyro particle",
    category: "SIMULATION",
    description: "Particles and atmospheric effects.",
    control: "Particle intensity"
  }
];

// EDITOR STYLES

const pluginStyles = document.createElement("style");

pluginStyles.textContent = `
.plugin-section {
  margin-top: 24px;
}

.plugin-browser {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 12px;
}

.plugin-add {
  background: #24262b;
  border: 1px solid #393c43;
  border-radius: 9px;
  color: #eee;
  padding: 12px 8px;
  text-align: left;
  cursor: pointer;
  min-width: 0;
}

.plugin-add:active {
  background: #393c43;
}

.plugin-add strong {
  display: block;
  font-size: 12px;
  margin-bottom: 5px;
  overflow-wrap: anywhere;
}

.plugin-add small {
  color: #92959e;
  font-size: 9px;
}

.plugin-card {
  background: #22242a;
  border: 1px solid #393c43;
  border-radius: 10px;
  padding: 12px;
  margin-top: 10px;
}

.plugin-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.plugin-card-header strong {
  font-size: 12px;
}

.plugin-card-header button {
  background: transparent;
  border: none;
  color: #aaa;
  cursor: pointer;
  padding: 5px;
}

.plugin-card input[type="range"] {
  width: 100%;
  accent-color: #c5c7cc;
  margin-top: 10px;
}

.plugin-card label {
  font-size: 10px;
  color: #aaa;
}

.plugin-card input[type="checkbox"] {
  accent-color: #c5c7cc;
}

.plugin-value {
  color: #fff;
  float: right;
}

.plugin-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
}

.plugin-empty {
  color: #92959e;
  font-size: 12px;
  padding: 12px 0;
}

.plugin-active {
  border-color: #777b85;
}

.plugin-browser-title {
  font-size: 11px;
  color: #aaa;
  margin-top: 20px;
}

.media-preview {
  position: relative;
  overflow: hidden;
}

.media-preview img,
.media-preview video {
  position: relative;
  z-index: 1;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  transform-origin: center;
}

.vyro-type-overlay {
  position: absolute;
  z-index: 4;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: clamp(22px, 5vw, 55px);
  font-weight: 900;
  letter-spacing: 5px;
  text-shadow: 0 2px 20px #000;
  pointer-events: none;
}

.vyro-particle-overlay {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background-image:
    radial-gradient(circle at 15% 20%, white 1px, transparent 3px),
    radial-gradient(circle at 70% 30%, white 2px, transparent 4px),
    radial-gradient(circle at 40% 75%, white 1px, transparent 3px),
    radial-gradient(circle at 85% 80%, white 2px, transparent 4px),
    radial-gradient(circle at 55% 45%, white 1px, transparent 3px);
  background-size: 150px 150px;
  animation: vyro-particles 8s linear infinite;
}

@keyframes vyro-particles {
  from { background-position: 0 0; }
  to { background-position: 100px -150px; }
}

.vyro-glitch {
  animation: vyro-glitch 0.3s infinite;
}

@keyframes vyro-glitch {
  0%, 100% { transform: translate(0); }
  25% { transform: translate(1px, -1px); }
  50% { transform: translate(-1px, 1px); }
  75% { transform: translate(1px, 1px); }
}

.plugin-controls-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.plugin-controls-heading span {
  font-size: 10px;
  color: #92959e;
}
`;

document.head.appendChild(pluginStyles);

// DATABASE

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
    effects: [],
    created: new Date().toLocaleDateString()
  };

  projects.unshift(project);

  saveProjects();
  renderProjects();
  openProject(project.id);
}

// EFFECT ENGINE

function addPlugin(pluginId) {
  if (!currentProject) return;

  if (!currentProject.effects) {
    currentProject.effects = [];
  }

  const plugin = VYRO_PLUGINS.find(item => item.id === pluginId);

  if (!plugin) return;

  const effect = {
    id: crypto.randomUUID(),
    plugin: pluginId,
    enabled: true,
    amount: 0.5,
    text: "VYRO"
  };

  currentProject.effects.push(effect);

  saveProjects();
  renderEffectStack();
  updateMediaEffects();
}

function removePlugin(effectId) {
  currentProject.effects =
    currentProject.effects.filter(effect => effect.id !== effectId);

  saveProjects();
  renderEffectStack();
  updateMediaEffects();
}

function updateEffect(effectId, property, value) {
  const effect = currentProject.effects.find(
    item => item.id === effectId
  );

  if (!effect) return;

  effect[property] = value;

  saveProjects();
  updateMediaEffects();
}

function renderEffectStack() {
  const container = document.getElementById("effect-stack");

  if (!container) return;

  if (!currentProject.effects || !currentProject.effects.length) {
    container.innerHTML = `
      <div class="plugin-empty">
        No effects applied yet.
        Select a plugin above to get started.
      </div>
    `;
    return;
  }

  container.innerHTML = currentProject.effects.map(effect => {
    const plugin = VYRO_PLUGINS.find(
      item => item.id === effect.plugin
    );

    if (!plugin) return "";

    return `
      <div class="plugin-card ${effect.enabled ? "plugin-active" : ""}">

        <div class="plugin-card-header">
          <strong>${escapeHTML(plugin.name)}</strong>

          <button
            type="button"
            data-remove-effect="${effect.id}"
            aria-label="Remove ${escapeHTML(plugin.name)}">
            ✕
          </button>
        </div>

        <label>
          ${escapeHTML(plugin.control)}
          <span class="plugin-value" id="value-${effect.id}">
            ${Math.round(effect.amount * 100)}%
          </span>
        </label>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value="${effect.amount}"
          data-effect-range="${effect.id}"
        >

        ${effect.plugin === "o_type" ? `
          <label>Overlay text</label>
          <input
            type="text"
            value="${escapeHTML(effect.text || "VYRO")}"
            data-effect-text="${effect.id}"
            maxlength="40"
          >
        ` : ""}

        <label class="plugin-toggle">
          <input
            type="checkbox"
            data-effect-toggle="${effect.id}"
            ${effect.enabled ? "checked" : ""}
          >
          Enabled
        </label>

      </div>
    `;
  }).join("");

  container.querySelectorAll("[data-remove-effect]").forEach(button => {
    button.addEventListener("click", () => {
      removePlugin(button.dataset.removeEffect);
    });
  });

  container.querySelectorAll("[data-effect-range]").forEach(input => {
    input.addEventListener("input", () => {
      const id = input.dataset.effectRange;

      updateEffect(id, "amount", Number(input.value));

      const value = document.getElementById(`value-${id}`);

      if (value) {
        value.textContent = `${Math.round(Number(input.value) * 100)}%`;
      }
    });
  });

  container.querySelectorAll("[data-effect-toggle]").forEach(input => {
    input.addEventListener("change", () => {
      updateEffect(
        input.dataset.effectToggle,
        "enabled",
        input.checked
      );

      renderEffectStack();
    });
  });

  container.querySelectorAll("[data-effect-text]").forEach(input => {
    input.addEventListener("input", () => {
      updateEffect(
        input.dataset.effectText,
        "text",
        input.value
      );
    });
  });
}

function updateMediaEffects() {
  const media = document.getElementById("media-element");
  const preview = document.getElementById("media-preview");

  if (!media || !preview || !currentProject) return;

  const effects = (currentProject.effects || [])
    .filter(effect => effect.enabled);

  const filters = [];
  let transform = "";
  let hasGlitch = false;
  let particleAmount = 0;

  effects.forEach(effect => {
    const amount = effect.amount || 0;

    switch (effect.plugin) {

      case "v_glow":
        filters.push(
          `brightness(${1 + amount * 0.25})`,
          `drop-shadow(0 0 ${amount * 22}px rgba(255,255,255,${amount}))`
        );
        break;

      case "O_glitch":
        filters.push(
          `contrast(${1 + amount * 0.5})`,
          `saturate(${1 + amount})`
        );
        if (amount > 0.05) hasGlitch = true;
        break;

      case "v_somotion":
        filters.push(`blur(${amount * 3}px)`);
        break;

      case "vyro chroma":
        filters.push(
          `saturate(${1 + amount * 1.5})`,
          `contrast(${1 + amount * 0.3})`,
          `hue-rotate(${amount * 25}deg)`
        );
        break;

      case "v_shift":
        transform +=
          `scale(${1 + amount * 0.15}) rotate(${amount * 4}deg) `;
        break;

      case "o_type":
        break;

      case "vyro particle":
        particleAmount = Math.max(particleAmount, amount);
        break;
    }
  });

  media.style.filter = filters.join(" ") || "none";
  media.style.transform = transform || "none";
  media.classList.toggle("vyro-glitch", hasGlitch);

  preview.querySelectorAll(
    ".vyro-type-overlay, .vyro-particle-overlay"
  ).forEach(element => element.remove());

  effects.forEach(effect => {
    if (effect.plugin === "o_type") {
      const text = document.createElement("div");

      text.className = "vyro-type-overlay";
      text.textContent = effect.text || "VYRO";
      text.style.opacity = effect.amount;

      preview.appendChild(text);
    }
  });

  if (particleAmount > 0) {
    const particles = document.createElement("div");

    particles.className = "vyro-particle-overlay";
    particles.style.opacity = particleAmount;

    preview.appendChild(particles);
  }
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

  if (!currentProject.effects) {
    currentProject.effects = [];
  }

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
              <input
                type="file"
                id="media-upload"
                accept="${project.type === "photo" ? "image/*" : "video/*"}"
                hidden
              >
            </label>

            <div class="plugin-section">

              <div class="panel-title">VYRO PLUGINS</div>

              <p class="muted">
                Select a plugin to apply it to your media.
              </p>

              <div class="plugin-browser">
                ${VYRO_PLUGINS.map(plugin => `
                  <button
                    type="button"
                    class="plugin-add"
                    data-plugin-add="${plugin.id}"
                  >
                    <strong>${escapeHTML(plugin.name)}</strong>
                    <small>${escapeHTML(plugin.category)}</small>
                  </button>
                `).join("")}
              </div>

              <div class="plugin-browser-title">
                EFFECTS APPLIED
              </div>

              <div id="effect-stack"></div>

            </div>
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

            <div class="panel-title" style="margin-top:25px">
              LAYER INFO
            </div>

            <p class="muted">
              Import media to create your first layer.
            </p>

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

  editor.querySelectorAll("[data-plugin-add]").forEach(button => {
    button.addEventListener("click", () => {
      addPlugin(button.dataset.pluginAdd);
    });
  });

  editor.querySelectorAll("[data-effect]").forEach(button => {
    button.addEventListener("click", () => {
      const media = document.getElementById("media-element");

      if (!media) {
        alert("Import media first!");
        return;
      }

      media.style.filter = button.dataset.effect;
    });
  });

  document.getElementById("media-upload").addEventListener(
    "change",
    async event => {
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
    }
  );

  renderEffectStack();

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
    const image = document.createElement("img");

    image.id = "media-element";
    image.src = currentMediaUrl;
    image.alt = "Photo preview";

    preview.innerHTML = "";
    preview.appendChild(image);

  } else {
    const video = document.createElement("video");

    video.id = "media-element";
    video.src = currentMediaUrl;
    video.controls = true;
    video.playsInline = true;

    preview.innerHTML = "";
    preview.appendChild(video);
  }

  updateMediaEffects();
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
