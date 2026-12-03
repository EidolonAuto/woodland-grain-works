export const projects = [
  {
    slug: "identity-system",
    title: "The Woodland Mark",
    category: "Identity development",
    description:
      "The ring, the purple, and the brass color are what make the original Woodland Grain seal recognizable.",
    detail:
      "The full seal still has a home on the About page. The header uses a smaller ring mark instead, so it has fewer details to lose on a phone. You’ll see the same purple and gold in both.",
    signals: ["Maker’s seal", "Small-screen mark", "Purple and gold"],
    image: "assets/branding/legacy/maker-seal.png",
    alt: "Existing circular Woodland Grain maker seal in purple, gold, and dark wood tones",
  },
  {
    slug: "mountain-line-study",
    title: "Mountain Line Study",
    category: "Artwork study",
    description:
      "I wanted to use the mountain somewhere else without taking the whole background along.",
    detail:
      "Separating the mountain gives me a piece I can place over the forest or move on its own. The important part is the outline: if it gets muddy along the edges, the mountain stops reading as part of the same scene.",
    signals: [
      "Mountain silhouette",
      "Transparent background",
      "Separate layer",
    ],
    image: "assets/generated/hd/mountain.png",
    alt: "Isolated purple and gold mountain illustration on a transparent background",
  },
  {
    slug: "layered-landscape",
    title: "Layered Landscape",
    category: "Web art direction",
    description:
      "The woods, mountain, and moon can move separately instead of sliding around like one flat picture.",
    detail:
      "A nearby branch should appear to move faster than a distant peak. That’s the idea behind the scroll effect. If you prefer reduced motion, the scene still works as a still image.",
    signals: [
      "Foreground and distance",
      "Scroll motion",
      "Still-image fallback",
    ],
    image: "assets/backgrounds/woodland-night-road-source.jpg",
    alt: "Purple and gold woodland night landscape used as the website art-direction foundation",
  },
];

function projectCard(project, index) {
  const article = document.createElement("article");
  article.className = "project-card reveal";
  article.innerHTML = `
    <a class="project-card__link" href="portfolio.html#${project.slug}" aria-label="Explore ${project.title}">
      <div class="project-card__visual"><img src="${project.image}" alt="${project.alt}" loading="lazy" decoding="async"></div>
      <span class="project-card__study">Concept study ${String(index + 1).padStart(2, "0")}</span>
      <div class="project-card__body">
        <span class="project-card__type">${project.category}</span>
        <h3>${project.title}</h3>
        <p>${project.description}</p>
        <span class="project-card__action">View study <span aria-hidden="true">↗</span></span>
      </div>
    </a>`;
  return article;
}

function projectStudy(project, index) {
  const article = document.createElement("article");
  const material = ["engraved-plate", "drawing-sheet", "acrylic-sample"][
    index % 3
  ];
  article.className = `project-study project-object project-object--${material} reveal`;
  article.id = project.slug;
  article.dataset.objectReactive = "";
  article.innerHTML = `
    <div class="project-study__visual">
      <img src="${project.image}" alt="${project.alt}" loading="lazy" decoding="async">
      <span>Study / ${String(index + 1).padStart(2, "0")}</span>
    </div>
    <div class="project-study__copy">
      <p class="eyebrow"><span></span>${project.category}</p>
      <h2>${project.title}</h2>
      <p class="project-study__lede">${project.description}</p>
      <p>${project.detail}</p>
      <ul>${project.signals.map((signal) => `<li>${signal}</li>`).join("")}</ul>
    </div>`;
  return article;
}

export function renderProjects() {
  const grids = document.querySelectorAll("[data-project-grid]");
  const studies = document.querySelector("[data-project-studies]");

  grids.forEach((grid) => {
    const fragment = document.createDocumentFragment();
    const limit = Number(grid.dataset.projectLimit) || projects.length;
    projects
      .slice(0, limit)
      .forEach((project, index) =>
        fragment.append(projectCard(project, index)),
      );
    grid.append(fragment);
  });

  if (studies) {
    const fragment = document.createDocumentFragment();
    projects.forEach((project, index) =>
      fragment.append(projectStudy(project, index)),
    );
    studies.append(fragment);
  }
}
