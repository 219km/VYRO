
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

  if (currentMediaUrl) {
    URL.revokeObjectURL(currentMediaUrl);
    currentMediaUrl = null;
  }

  const editor = document.createElement("div");
  editor.className = "editor-overlay";
  editor.id = "vyro-editor";

  editor.innerHTML = `
    <div class="editor-topbar">
      <button class="editor-back" onclick="closeEditor()">← Back</button>
      <strong>VYRO <span>STUDIO</span></strong>
      <span class="editor-project-name">${escapeHTML(project.name)}</span>
    </div>

    <div class="editor-content">
      <div class="editor-heading">
        <p>WORKSPACE</p>
        <h2>${escapeHTML(project.name)}</h2>
      </div>

      <div class="media-preview" id="media-preview">
        <div class="preview-placeholder">
          <span>◇</span>
          <p>Import media to begin editing</p>
        </div>
      </div>

      <label class="import-button">
        + Import ${project.type === "photo" ? "Photo" : "Video"}
        <input
          type="file"
          id="media-upload"
          accept="${project.type === "photo" ? "image/*" : "video/*"}"
          hidden
        >
      </label>

      <div class="editor-tools">
        <h3>TOOLS</h3>
        <div class="tool-grid">
          <button onclick="applyEffect('none')">Original</button>
          <button onclick="applyEffect('grayscale(1)')">B&W</button>
          <button onclick="applyEffect('contrast(1.3)')">Contrast</button>
          <button onclick="applyEffect('brightness(1.2)')">Bright</button>
          <button onclick="applyEffect('sepia(0.7)')">Vintage</button>
          <button onclick="applyEffect('blur(2px)')">Blur</button>
        </div>
      </div>

      <div class="editor-timeline">
        <h3>${project.type === "video" ? "VIDEO TIMELINE" : "LAYER PANEL"}</h3>
        <div class="timeline-track">
          <span>${project.type === "video" ? "VIDEO 01" : "LAYER 01"}</span>
          <div class="timeline-bar"></div>
        </div>
        <p>More editing controls coming soon.</p>
      </div>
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

    if (project.type === "photo") {
      preview.innerHTML = `<img id="media-element" src="${currentMediaUrl}" alt="Photo preview">`;
    } else {
      preview.innerHTML = `
        <video id="media-element" src="${currentMediaUrl}" controls playsinline></video>
      `;
    }
  });
}

function applyEffect(effect) {
  const media = document.getElementById("media-element");
  if (!media) {
    alert("Import media first!");
    return;
  }

  media.style.filter = effect;
}

function closeEditor() {
  const editor = document.getElementById("vyro-editor");
  if (editor) editor.remove();

  if (currentMediaUrl) {
    URL.revokeObjectURL(currentMediaUrl);
    currentMediaUrl = null;
  }
}

renderProjects();

