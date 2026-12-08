import works from './works.json';

/**
 * Project list for the Works page and the home Selected Works grid.
 * Read-only: edit src/data/works.json to change projects.
 */
export function useWorksData() {
  return { works };
}
