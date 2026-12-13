const STORAGE_KEY = "gymrate-data-v1";

const seedPosts = [
  {
    id: "seed-1",
    author: "Marta Fitness",
    handle: "@marta.fit",
    initials: "MF",
    title: "Pierna completa",
    text: "Sentadilla 4x8, peso muerto rumano 3x10 y zancadas 3x12 por pierna. ¡Una sesión exigente pero increíble!",
    likes: 38,
    liked: false,
    comments: ["¡Gran sesión!", "Voy a probarla esta semana 💪"],
    image: ""
  },
  {
    id: "seed-2",
    author: "David Runner",
    handle: "@davidrun",
    initials: "DR",
    title: "Carrera fácil de 8 km",
    text: "Hoy he trabajado ritmo cómodo y respiración. Primera semana de entreno sin dolor.",
    likes: 21,
    liked: false,
    comments: ["Consistencia, esa es la clave"],
    image: ""
  }
];

const exercises = [
  { name: "Sentadilla", icon: "🏋️", type: "Piernas", level: "Intermedio", detail: "Flexión profunda manteniendo el tronco estable y rodillas alineadas." },
  { name: "Press banca", icon: "💪", type: "Pecho", level: "Intermedio", detail: "Controla la bajada y empuja la barra o mancuerna por una trayectoria estable." },
  { name: "Peso muerto", icon: "🏋️", type: "Espalda", level: "Avanzado", detail: "Mantén la espalda neutra y mueve el peso empujando con las piernas." },
  { name: "Dominadas", icon: "🧗", type: "Espalda", level: "Avanzado", detail: "Activa dorsales y evita balanceos para ganar fuerza desde el control." },
  { name: "Plancha", icon: "🧘", type: "Core", level: "Principiante", detail: "Mantén una línea recta desde la cabeza hasta los talones." },
  { name: "Burpees", icon: "🔥", type: "Cardio", level: "Intermedio", detail: "Combina plancha, salto y flexión a una intensidad controlada." }
];

const suggestedUsers = [
  { name: "Ana Strong", handle: "@anastrong", initials: "AS" },
  { name: "Leo Cross", handle: "@leocross", initials: "LC" },
  { name: "Sofía Yoga", handle: "@sofiyoga", initials: "SY" }
];

function defaultData() {
  return {
    profile: { name: "Atleta GymRate", handle: "@atleta", bio: "Construyendo hábitos fuertes, un día a la vez." },
    posts: seedPosts,
    workouts: [],
    challengeDays: 0,
    following: [],
    premium: false
  };
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...defaultData(), ...saved } : defaultData();
  } catch {
    return defaultData();
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    alert("No hay espacio suficiente para guardar más imágenes. Prueba una imagen más pequeña.");
  }
}

let data = loadData();
let activeView = "inicio";
let aiMode = "entrenador";

const mainContent = document.getElementById("mainContent");
const aiDialog = document.getElementById("aiDialog");

function escapeHTML(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function initialsFromName(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "TU";
}

function updateProfileMini() {
  document.getElementById("miniName").textContent = data.profile.name;
  document.getElementById("miniHandle").textContent = data.profile.handle;
  document.getElementById("miniAvatar").textContent = initialsFromName(data.profile.name);
  document.getElementById("sidebarPosts").textContent = data.posts.filter((post) => post.author === data.profile.name).length;
  document.getElementById("adSlot").style.display = data.premium ? "none" : "flex";
}

function renderInicio() {
  mainContent.innerHTML = `
    <section class="create-post" aria-labelledby="create-post-title">
      <h2 id="create-post-title">Crear publicación</h2>
      <form id="postForm">
        <input type="text" id="postTitle" name="title" maxlength="100" placeholder="Título de la rutina" required>
        <textarea id="postText" name="text" maxlength="1000" placeholder="Comparte tu entreno, progreso o consejo..." required></textarea>
        <div class="create-actions">
          <label class="file-label">📷 Foto <input type="file" id="postImage" accept="image/*"></label>
          <button class="primary-button" type="submit">Publicar</button>
        </div>
      </form>
    </section>
    <div id="feed">${data.posts.map(postTemplate).join("")}</div>
  `;

  document.getElementById("postForm").addEventListener("submit", publishPost);
  bindPostActions();
}

function postTemplate(post) {
  const own = post.author === data.profile.name;
  return `
    <article class="card post" data-post-id="${escapeHTML(post.id)}">
      <div class="post-header">
        <div class="avatar">${escapeHTML(post.initials || initialsFromName(post.author))}</div>
        <div><strong>${escapeHTML(post.author)}</strong><small>${escapeHTML(post.handle || "@atleta")}</small></div>
      </div>
      <h3>${escapeHTML(post.title)}</h3>
      <p>${escapeHTML(post.text)}</p>
      ${post.image ? `<img src="${post.image}" alt="Imagen de ${escapeHTML(post.title)}">` : ""}
      <div class="post-actions">
        <button type="button" class="action-button like-button ${post.liked ? "liked" : ""}" data-action="like">
          ${post.liked ? "❤️" : "🤍"} <span>${post.likes}</span>
        </button>
        <button type="button" class="action-button" data-action="comment">💬 <span>${post.comments.length}</span></button>
        ${own ? '<button type="button" class="action-button" data-action="delete">Eliminar</button>' : ""}
      </div>
      <div class="comments">
        ${post.comments.map((comment) => `<div class="comment">${escapeHTML(comment)}</div>`).join("")}
        <form class="comment-form">
          <input type="text" maxlength="300" placeholder="Escribe un comentario..." aria-label="Comentario">
          <button type="submit" class="primary-button">Enviar</button>
        </form>
      </div>
    </article>
  `;
}

function publishPost(event) {
  event.preventDefault();
  const title = document.getElementById("postTitle").value.trim();
  const text = document.getElementById("postText").value.trim();
  const file = document.getElementById("postImage").files[0];
  if (!title || !text) return;

  const addPost = (image = "") => {
    data.posts.unshift({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      author: data.profile.name,
      handle: data.profile.handle,
      initials: initialsFromName(data.profile.name),
      title,
      text,
      likes: 0,
      liked: false,
      comments: [],
      image
    });
    saveData();
    renderInicio();
    updateProfileMini();
  };

  if (!file) {
    addPost();
    return;
  }
  if (file.size > 1_500_000) {
    alert("La imagen supera 1.5 MB. Elige una más pequeña.");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => addPost(reader.result);
  reader.readAsDataURL(file);
}

function bindPostActions() {
  document.querySelectorAll(".post").forEach((postElement) => {
    const id = postElement.dataset.postId;
    const post = data.posts.find((item) => item.id === id);
    if (!post) return;

    postElement.querySelector('[data-action="like"]')?.addEventListener("click", () => {
      post.liked = !post.liked;
      post.likes += post.liked ? 1 : -1;
      saveData();
      renderInicio();
    });

    postElement.querySelector('[data-action="delete"]')?.addEventListener("click", () => {
      if (!confirm("¿Eliminar esta publicación?")) return;
      data.posts = data.posts.filter((item) => item.id !== id);
      saveData();
      renderInicio();
      updateProfileMini();
    });

    postElement.querySelector(".comment-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const input = event.currentTarget.querySelector("input");
      const comment = input.value.trim();
      if (!comment) return;
      post.comments.push(`${data.profile.name}: ${comment}`);
      saveData();
      renderInicio();
    });
  });
}

function renderRutinas() {
  mainContent.innerHTML = `
    <div class="section-heading"><h2>Rutinas</h2><span>Crea y guarda tu plan</span></div>
    <section class="card">
      <h3>Rutina recomendada: Fuerza total</h3>
      <p>Lunes: Piernas · Miércoles: Pecho y espalda · Viernes: Core y cardio</p>
      <button class="primary-button" id="saveRoutine">Guardar en mi progreso</button>
    </section>
    <section class="card">
      <h3>Rutina creada por Marta</h3>
      <p>Sentadilla · Press banca · Remo · Plancha · 45 minutos</p>
      <button class="secondary-button copy-routine">Copiar rutina</button>
    </section>
  `;
  document.getElementById("saveRoutine").addEventListener("click", addWorkout);
  document.querySelector(".copy-routine").addEventListener("click", () => {
    document.querySelector(".copy-routine").textContent = "Rutina añadida ✓";
    addWorkout();
  });
}

function addWorkout() {
  data.workouts.push({ date: new Date().toISOString(), name: "Entrenamiento completado" });
  data.challengeDays = Math.min(4, data.challengeDays + 1);
  saveData();
  alert("Entrenamiento registrado.");
}

function renderEjercicios() {
  mainContent.innerHTML = `
    <div class="section-heading"><h2>Ejercicios</h2><span>${exercises.length} ejercicios</span></div>
    <input class="exercise-search" id="exerciseSearch" type="search" placeholder="Buscar ejercicio o grupo muscular...">
    <div class="exercise-grid" id="exerciseGrid">${exerciseCards(exercises)}</div>
  `;
  document.getElementById("exerciseSearch").addEventListener("input", (event) => {
    const query = event.target.value.toLowerCase();
    const filtered = exercises.filter((exercise) =>
      `${exercise.name} ${exercise.type} ${exercise.level}`.toLowerCase().includes(query)
    );
    document.getElementById("exerciseGrid").innerHTML = exerciseCards(filtered);
  });
}

function exerciseCards(items) {
  if (!items.length) return '<p class="card">No se encontraron ejercicios.</p>';
  return items.map((exercise) => `
    <article class="exercise-card">
      <div class="exercise-icon">${exercise.icon}</div>
      <h3>${exercise.name}</h3>
      <p>${exercise.detail}</p>
      <div class="exercise-meta"><span>${exercise.level}</span><strong>${exercise.type}</strong></div>
    </article>
  `).join("");
}

function renderRetos() {
  const challenges = [
    { title: "Reto semanal", detail: "Entrena 4 veces", current: data.challengeDays, max: 4, icon: "🏆" },
    { title: "Racha activa", detail: "Mantén tu constancia", current: Math.min(7, data.workouts.length), max: 7, icon: "🔥" },
    { title: "Agua diaria", detail: "Completa 8 vasos", current: 5, max: 8, icon: "💧" }
  ];
  mainContent.innerHTML = `
    <div class="section-heading"><h2>Retos</h2><span>Pequeños pasos, grandes cambios</span></div>
    <div class="challenge-grid">
      ${challenges.map((challenge) => `
        <article class="challenge-card">
          <h3>${challenge.icon} ${challenge.title}</h3>
          <p>${challenge.detail}</p>
          <progress max="${challenge.max}" value="${challenge.current}">${challenge.current} de ${challenge.max}</progress>
          <strong>${challenge.current}/${challenge.max}</strong>
        </article>
      `).join("")}
    </div>
  `;
}

function renderProgreso() {
  const values = [24, 44, 32, 58, 48, 72, Math.min(100, 38 + data.workouts.length * 12)];
  mainContent.innerHTML = `
    <div class="section-heading"><h2>Mi progreso</h2><span>${data.workouts.length} entrenamientos registrados</span></div>
    <section class="progress-summary">
      <div class="stat-box"><strong>${data.workouts.length}</strong><span>Entrenos</span></div>
      <div class="stat-box"><strong>${data.challengeDays}</strong><span>Días del reto</span></div>
      <div class="stat-box"><strong>${data.posts.filter((post) => post.author === data.profile.name).length}</strong><span>Posts</span></div>
    </section>
    <section class="progress-card">
      <h3>Actividad semanal</h3>
      <div class="progress-log">${values.map((value) => `<div class="bar" style="height:${value}%;" title="${value}%"></div>`).join("")}</div>
      <button class="primary-button" id="registerWorkout">Registrar entrenamiento</button>
    </section>
  `;
  document.getElementById("registerWorkout").addEventListener("click", () => {
    addWorkout();
    renderProgreso();
  });
}

function renderPerfil() {
  mainContent.innerHTML = `
    <section class="profile-card">
      <div class="profile-banner"></div>
      <div class="profile-info">
        <div class="avatar">${initialsFromName(data.profile.name)}</div>
        <h2>${escapeHTML(data.profile.name)}</h2>
        <span class="handle">${escapeHTML(data.profile.handle)}</span>
        <p>${escapeHTML(data.profile.bio)}</p>
        <form class="profile-form" id="profileForm">
          <input id="profileName" value="${escapeHTML(data.profile.name)}" maxlength="50" placeholder="Nombre" required>
          <input id="profileHandle" value="${escapeHTML(data.profile.handle)}" maxlength="30" placeholder="@usuario" required>
          <textarea id="profileBio" maxlength="240" placeholder="Biografía">${escapeHTML(data.profile.bio)}</textarea>
          <button class="primary-button" type="submit">Guardar perfil</button>
        </form>
      </div>
    </section>
  `;
  document.getElementById("profileForm").addEventListener("submit", (event) => {
    event.preventDefault();
    data.profile.name = document.getElementById("profileName").value.trim();
    data.profile.handle = document.getElementById("profileHandle").value.trim();
    data.profile.bio = document.getElementById("profileBio").value.trim();
    if (!data.profile.handle.startsWith("@")) data.profile.handle = `@${data.profile.handle}`;
    saveData();
    updateProfileMini();
    renderPerfil();
  });
}

function renderSuggestedUsers() {
  document.getElementById("suggestedUsers").innerHTML = suggestedUsers.map((user) => `
    <div class="suggested-user">
      <div class="avatar">${user.initials}</div>
      <div><strong>${user.name}</strong><small>${user.handle}</small></div>
      <button class="follow-button ${data.following.includes(user.handle) ? "following" : ""}" type="button" data-follow="${user.handle}">
        ${data.following.includes(user.handle) ? "Siguiendo" : "Seguir"}
      </button>
    </div>
  `).join("");
  document.querySelectorAll("[data-follow]").forEach((button) => {
    button.addEventListener("click", () => {
      const handle = button.dataset.follow;
      data.following = data.following.includes(handle)
        ? data.following.filter((item) => item !== handle)
        : [...data.following, handle];
      saveData();
      renderSuggestedUsers();
      document.getElementById("sidebarFollowers").textContent = 248 + data.following.length;
    });
  });
}

function setView(view) {
  activeView = view;
  document.querySelectorAll("[data-view]").forEach((button) => {
    if (button.classList.contains("nav-btn") || button.classList.contains("mobile-nav-btn")) {
      button.classList.toggle("active", button.dataset.view === view);
    }
  });

  const renderers = {
    inicio: renderInicio,
    rutinas: renderRutinas,
    ejercicios: renderEjercicios,
    retos: renderRetos,
    progreso: renderProgreso,
    perfil: renderPerfil
  };
  (renderers[view] || renderInicio)();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function aiResponse(message) {
  const text = message.toLowerCase();
  if (aiMode === "nutricion") {
    if (text.includes("desayuno")) return "Prueba proteína (huevos o yogur), fruta y avena o pan integral. Ajusta la cantidad a tu hambre y objetivo.";
    if (text.includes("proteína") || text.includes("proteina")) return "Una pauta general es repartir proteína en 3-5 comidas. Las necesidades varían según peso y objetivo.";
    if (text.includes("dieta") || text.includes("peso")) return "Prioriza agua, fibra, proteína y déficit moderado. Evita cambios extremos y revisa tu progreso cada semana.";
    return "Para mejorar tu alimentación, empieza con una comida completa: proteína, verduras o fruta, carbohidrato y grasa saludable.";
  }
  if (text.includes("pierna")) return "Para pierna: sentadilla 4x8, peso muerto rumano 3x10 y zancadas 3x12 por pierna. Descansa 90-120 segundos.";
  if (text.includes("pecho")) return "Para pecho: press banca 4x6-8, press inclinado 3x10 y aperturas 3x12. Mantén 2 repeticiones en reserva.";
  if (text.includes("plan") || text.includes("rutina")) return "Una base sólida: lunes pierna, miércoles tren superior, viernes cuerpo completo y 2-3 sesiones de cardio suave.";
  if (text.includes("dolor")) return "Ante dolor agudo o persistente, deja de entrenarlo y consulta a un profesional. El dolor no se supera con más carga.";
  if (text.includes("inicio") || text.includes("principiante")) return "Empieza con 3 sesiones por semana, ejercicios básicos, 2-3 series y una técnica controlada. Sube carga poco a poco.";
  return "Describe tu nivel, objetivo, días disponibles y lesiones. Así puedo proponerte una rutina más útil.";
}

function openAgent(mode) {
  aiMode = mode;
  const isNutrition = mode === "nutricion";
  document.getElementById("aiTitle").textContent = isNutrition ? "Nutricionista IA" : "Entrenador IA";
  document.getElementById("aiMessages").innerHTML = `
    <div class="ai-message">${isNutrition
      ? "Hola. Puedo ayudarte con hábitos y alimentación básica. ¿Qué objetivo tienes?"
      : "Hola. Dime tu objetivo, nivel y días disponibles para recomendarte un plan."}</div>
  `;
  aiDialog.showModal();
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

document.querySelectorAll("[data-agent]").forEach((button) => {
  button.addEventListener("click", () => openAgent(button.dataset.agent));
});

document.getElementById("aiForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.getElementById("aiInput");
  const message = input.value.trim();
  if (!message) return;
  const messages = document.getElementById("aiMessages");
  messages.insertAdjacentHTML("beforeend", `<div class="ai-message user">${escapeHTML(message)}</div>`);
  input.value = "";
  window.setTimeout(() => {
    messages.insertAdjacentHTML("beforeend", `<div class="ai-message">${escapeHTML(aiResponse(message))}</div>`);
    messages.scrollTop = messages.scrollHeight;
  }, 250);
});

const premiumDialog = document.getElementById("premiumDialog");
document.getElementById("premiumButton").addEventListener("click", () => premiumDialog.showModal());
document.getElementById("activatePremium").addEventListener("click", () => {
  data.premium = true;
  saveData();
  updateProfileMini();
  premiumDialog.close();
  alert("Demo Pro activada en este navegador.");
});

renderSuggestedUsers();
updateProfileMini();
setView("inicio");
