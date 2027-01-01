/** Address of a page of the site, which may not be at the root of the domain. */
export const url = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '');

export const REPOSITORY = 'https://github.com/atjulia/azio-ui';
