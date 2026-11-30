import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Cookies",
  robots: {
    index: false,
    follow: true,
  },
};

export default function CookiesPage() {
  return (
    <article className="w-full bg-black/60 px-4 py-12 backdrop-blur-md md:py-16">
      <div className="mx-auto w-full max-w-3xl pb-16">
        <h1 className="text-3xl font-extrabold text-white">Cookies</h1>
        <div className="mt-8 flex flex-col gap-10 text-zinc-300">
          <section aria-labelledby="que-son">
            <h2 id="que-son" className="text-xl font-bold text-white">
              Qué son las cookies
            </h2>
            <p className="mt-3 leading-relaxed font-normal">
              Las cookies son pequeños archivos que se guardan en tu navegador
              para que el sitio web recuerde información básica de tu visita.
            </p>
          </section>
          <section aria-labelledby="tipos">
            <h2 id="tipos" className="text-xl font-bold text-white">
              Tipos utilizados
            </h2>
            <p className="mt-3 leading-relaxed font-normal">
              Este sitio web usa una única cookie propia, llamada token, que es
              técnica y necesaria para mantener tu sesión iniciada con Google.
              La instala la propia web cuando vuelves de iniciar sesión con
              Google y dura 7 días desde ese momento o hasta que cierres sesión,
              lo que ocurra antes. No se usa para analítica ni publicidad.
            </p>
            <p className="mt-3 leading-relaxed font-normal">
              Además, la web puede guardar en el almacenamiento de la pestaña de
              tu navegador dos marcas técnicas, michi.auth.pendingLogin y
              michi.auth.loggedOut, que no son cookies. Solo sirven para
              mostrarte el aviso de que has iniciado o cerrado sesión, y solo
              guardan la hora en que se crearon, sin datos personales ni el
              token de sesión.
            </p>
            <p className="mt-3 leading-relaxed font-normal">
              Estas marcas se borran en cuanto la web las lee en la siguiente
              carga de la página, o al cerrar la pestaña. Una marca con 10
              minutos o más de antigüedad se ignora y se borra igualmente en esa
              siguiente carga o al cerrar la pestaña.
            </p>
            <p className="mt-3 leading-relaxed font-normal">
              Las páginas de inicio y de ubicación muestran un mapa de Google
              Maps; al cargarlo, Google puede instalar o leer sus propias cookies
              en tu navegador, que se rigen por la política de cookies de Google.
            </p>
            <p className="mt-3 leading-relaxed font-normal">
              Este sitio web no usa cookies de analítica ni de publicidad.
            </p>
          </section>
          <section aria-labelledby="gestion">
            <h2 id="gestion" className="text-xl font-bold text-white">
              Cómo gestionar o desactivar las cookies en el navegador
            </h2>
            <p className="mt-3 leading-relaxed font-normal">
              Puedes gestionar o desactivar las cookies desde la configuración
              de tu navegador, donde encontrarás la opción para borrarlas o
              bloquearlas.
            </p>
            <p className="mt-3 leading-relaxed font-normal">
              Si bloqueas la cookie token, no podrás iniciar sesión.
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
