/**
 * El gatito Lottie de /about solo se ve desde el breakpoint `md` de Tailwind
 * (768 px). En pantallas más estrechas no se descarga ni `lottie-web` ni su JSON.
 */
export const CAT_LOTTIE_MIN_WIDTH_PX = 768;

export const CAT_LOTTIE_MEDIA_QUERY = `(min-width: ${CAT_LOTTIE_MIN_WIDTH_PX}px)`;
