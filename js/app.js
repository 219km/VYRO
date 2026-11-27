
const projectList = document.getElementById("project-list");

let projects = JSON.parse(localStorage.getItem("vyro-projects") || "[]");
let currentMediaUrl = null;

function saveProjects() {
  localStorage.setItem("vyro-projects", JSON.stringify(projects));
}

function renderProjects() {
  if (!projects.length) {
    projectList.className = "empty-state";
    projectList.innerHTML = `
      <div class="empty-icon">◇</div>
      <h3>No projects yet</h3>
      <p>Your creative projects will appear here.</p>
    `;
    return;
  }

  projectList.className = "project-list";

  projectList.innerHTML = projects.map(project => `
    <button class="recent-project" onclick="openProject('${project.id}')">
      <span class="recent-type">${project.type.toUpperCase()}</span>
      <strong>${escapeHTML(project.name)}</strong>
      <small>${escapeHTML(project.fileName || "No media uploaded")}</small>
    </button>
  `).join("");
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

function createProject(type) {
  const name = prompt("Name your new " + type + " project:");

  if (!name || !name.trim()) return;

  const project = {
    id: Date.now().toString(),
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


function openProject(id) {
  const project = projects.find(item => item.id === id);
  if (!project) return;

  closeEditor();

  const editor = document.createElement("div");
  editor.className = "editor-overlay";
  editor.id = "vyro-editor";

  editor.innerHTML = `
    <div class="editor-topbar">
      <button class="editor-back" onclick="closeEditor()">←</button>
      <strong>VYRO <span>STUDIO</span></strong>
      <span class="editor-project-name">${escapeHTML(project.name)}</span>
      <button onclick="alert('Project saved!')">SAVE</button>
    </div>

    <div class="studio-workspace">

      <aside class="studio-sidebar">
        <h3>PROJECT</h3>
        <button>▧ Media</button>
        <button>✧ Effects</button>
        <button>▤ Layers</button>
        <button>◈ Text</button>
        <button>◉ Audio</button>
      </aside>

      <main class="studio-main">

        <div class="studio-preview">
          <div class="preview-heading">
            <span>COMPOSITION VIEW</span>
            <span>100%</span>
          </div>

          <div class="media-preview" id="media-preview">
            <div class="preview-placeholder">
              <span>◇</span>
              <p>Import media to begin editing</p>
            </div>
          </div>
        </div>

        <div class="studio-controls">
          <label class="import-button">
            + IMPORT MEDIA
            <input
              type="file"
              id="media-upload"
              accept="image/*,video/*"
              hidden
            >
          </label>

          <button onclick="applyEffect('none')">Original</button>
          <button onclick="applyEffect('grayscale(1)')">B&W</button>
          <button onclick="applyEffect('contrast(1.3)')">Contrast</button>
          <button onclick="applyEffect('brightness(1.2)')">Bright</button>
          <button onclick="applyEffect('sepia(0.7)')">Vintage</button>
        </div>

        <section class="studio-timeline">
          <div class="timeline-header">
            <h3>TIMELINE</h3>
            <span>00:00:00:00</span>
          </div>

          <div class="timeline-ruler">
            <span>00:00</span>
            <span>00:05</span>
            <span>00:10</span>
            <span>00:15</span>
            <span>00:20</span>
          </div>

          <div class="timeline-track">
            <span>VIDEO 01</span>
            <div class="timeline-bar"></div>
          </div>

          <div class="timeline-track">
            <span>OVERLAY 01</span>
            <div class="timeline-bar overlay-bar"></div>
          </div>

          <div class="timeline-track">
            <span>AUDIO 01</span>
            <div class="timeline-bar audio-bar"></div>
          </div>
        </section>

      </main>

      <aside class="studio-properties">
        <h3>PROPERTIES</h3>
        <p>Transform</p>
        <label>Position X</label>
        <input type="number" value="0">
        <label>Position Y</label>
        <input type="number" value="0">
        <label>Scale</label>
        <input type="number" value="100">
        <label>Rotation</label>
        <input type="number" value="0">
        <hr>
        <p>Effects</p>
        <small>Select a layer to edit its properties.</small>
      </aside>

    </div>
  `;

  document.body.appendChild(editor);

  document.getElementById("media-upload").addEventListener("change", event => {
    const file = event.target.files[0];
    if (!file) return;

    if (currentMediaUrl) URL.revokeObjectURL(currentMediaUrl);

    currentMediaUrl = URL.createObjectURL(file);

    project.fileName = file.name;
    saveProjects();
    renderProjects();

    const preview = document.getElementById("media-preview");

    if (file.type.startsWith("image/")) {
      preview.innerHTML = `
        <img id="media-element" src="${currentMediaUrl}" alt="Photo preview">
      `;
    } else if (file.type.startsWith("video/")) {
      preview.innerHTML = `
        <video id="media-element" src="${currentMediaUrl}" controls playsinline></video>
      `;
    }
  });
}
