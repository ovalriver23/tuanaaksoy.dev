import { LAST_SCENE } from './config.js';
import { smoothstep } from './utils.js';

const PROJECTS_HASH = 'tum-projeler';

/** Hash routing between the home page, its sections and the "All projects" page. */
export function createRouter() {
  const home = document.getElementById('home');
  const projects = document.getElementById('all');
  const canvas = document.getElementById('gl');
  const projectsLink = document.getElementById('nav-all');
  const sections = [...home.querySelectorAll('section')];
  let isProjectsPage = false;

  function navigate() {
    const id = window.location.hash.slice(1);
    isProjectsPage = id === PROJECTS_HASH;
    home.hidden = isProjectsPage;
    projects.hidden = !isProjectsPage;
    canvas.classList.toggle('dim', isProjectsPage);
    if (isProjectsPage) projectsLink.setAttribute('aria-current', 'page');
    else projectsLink.removeAttribute('aria-current');

    const section = !isProjectsPage && sections.find((element) => element.id === id);
    window.scrollTo(0, section ? section.offsetTop : 0);
  }

  window.addEventListener('hashchange', navigate);
  // A link to the current hash fires no hashchange event, so scroll there ourselves.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === window.location.hash) {
      event.preventDefault();
      navigate();
    }
  });
  navigate();

  return {
    get isProjectsPage() {
      return isProjectsPage;
    },

    /** Scroll position measured in scenes. Shapes rest for a while before they morph. */
    getProgress() {
      if (isProjectsPage) return LAST_SCENE;
      const y = window.scrollY;
      let i = 0;
      while (i < sections.length - 2 && sections[i + 1].offsetTop <= y) i++;
      const start = sections[i].offsetTop;
      const end = sections[i + 1].offsetTop;
      return Math.min(LAST_SCENE, i + smoothstep(0.2, 0.92, (y - start) / (end - start)));
    },
  };
}
