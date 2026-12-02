/** Ruta de un archivo de /public respetando el `base` de Vite (sirve igual en la raíz o en un subdirectorio, como GitHub Pages). */
export const asset = (ruta: string) => import.meta.env.BASE_URL + ruta.replace(/^\//, '');
