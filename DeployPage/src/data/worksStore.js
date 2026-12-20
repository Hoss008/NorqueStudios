import data from './works.json';

// Thumbnails are files in public/images/works; the JSON holds their relative paths
const works = data.map((project) =>
  project.image?.startsWith('images/') ? { ...project, image: `${import.meta.env.BASE_URL}${project.image}` } : project
);

/**
 * Project list for the Works page and the home Selected Works grid.
 * Read-only: edit src/data/works.json to change projects.
 */
export function useWorksData() {
  return { works };
}
