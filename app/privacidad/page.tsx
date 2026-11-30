import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  robots: {
    index: false,
    follow: true,
  },
};

export default function PrivacidadPage() {
  return (
    <article className="w-full bg-black/60 px-4 py-12 backdrop-blur-md md:py-16">
      <div className="mx-auto w-full max-w-3xl pb-16">
        <h1 className="text-3xl font-extrabold text-white">
          Política de privacidad
        </h1>
        <div className="mt-8 flex flex-col gap-10 text-zinc-300">
          <section aria-labelledby="responsable">
            <h2 id="responsable" className="text-xl font-bold text-white">
              Responsable del tratamiento
            </h2>
            <p className="mt-3 leading-relaxed font-normal">
              El responsable del tratamiento es Michi Sushi Bar, con NIF
              J23882848, domicilio en C. Gutierre Tibón, Santiago Lozano, 8,
              Local 2, 18011 Granada y correo electrónico
              michisushigranada@gmail.com.
            </p>
          </section>
          <section aria-labelledby="datos">
            <h2 id="datos" className="text-xl font-bold text-white">
              Datos que se tratan
            </h2>
            <p className="mt-3 leading-relaxed font-normal">
              Al iniciar sesión con Google tratamos únicamente tu nombre, tu
              correo electrónico y tu imagen de avatar.
            </p>
          </section>
          <section aria-labelledby="finalidades">
            <h2 id="finalidades" className="text-xl font-bold text-white">
              Finalidades
            </h2>
            <p className="mt-3 leading-relaxed font-normal">
              Usamos estos datos solo para mantener tu sesión, mostrar tu perfil
              y gestionar tus reservas. No usamos estos datos para ninguna otra
              finalidad.
            </p>
          </section>
          <section aria-labelledby="base-juridica">
            <h2 id="base-juridica" className="text-xl font-bold text-white">
              Base jurídica
            </h2>
            <p className="mt-3 leading-relaxed font-normal">
              La base jurídica del tratamiento es la ejecución del servicio que
              solicitas al usar la cuenta y tu consentimiento al iniciar sesión
              con Google.
            </p>
          </section>
          <section aria-labelledby="conservacion">
            <h2 id="conservacion" className="text-xl font-bold text-white">
              Conservación
            </h2>
            <p className="mt-3 leading-relaxed font-normal">
              Conservamos los datos solo durante el tiempo necesario para
              cumplir las finalidades descritas en esta página.
            </p>
            <p className="mt-3 leading-relaxed font-normal">
              Para mantener tu sesión iniciada usamos la cookie técnica token,
              que se conserva en tu navegador durante 7 días como máximo desde
              que inicias sesión con Google, o hasta que cierres sesión si lo
              haces antes.
            </p>
          </section>
          <section aria-labelledby="derechos">
            <h2 id="derechos" className="text-xl font-bold text-white">
              Derechos
            </h2>
            <p className="mt-3 leading-relaxed font-normal">
              Tienes derecho de acceso, rectificación, supresión, oposición,
              limitación y portabilidad sobre tus datos.
            </p>
            <p className="mt-3 leading-relaxed font-normal">
              Puedes ejercer tus derechos escribiendo a
              michisushigranada@gmail.com.
            </p>
            <p className="mt-3 leading-relaxed font-normal">
              Si consideras que no hemos tratado correctamente tus datos, puedes
              presentar una reclamación ante la Agencia Española de Protección
              de Datos (www.aepd.es).
            </p>
          </section>
          <section aria-labelledby="cesiones">
            <h2 id="cesiones" className="text-xl font-bold text-white">
              Cesiones y encargados
            </h2>
            <p className="mt-3 leading-relaxed font-normal">
              Google actúa como proveedor del servicio de autenticación cuando
              inicias sesión con tu cuenta de Google.
            </p>
            <p className="mt-3 leading-relaxed font-normal">
              Las páginas de inicio y de ubicación muestran un mapa de Google
              Maps; al cargarlo, tu navegador se conecta con los servidores de
              Google, que recibe tu dirección IP y se rige por su propia política
              de privacidad.
            </p>
            <p className="mt-3 leading-relaxed font-normal">
              Con Uber Eats solo compartimos datos de la carta y del catálogo
              (productos y precios) para mantener actualizada su aplicación. No
              cedemos datos personales de los usuarios a Uber Eats, salvo que
              realices pedidos directamente en la plataforma de Uber Eats, que
              se rige por su propia política de privacidad.
            </p>
          </section>
          <section aria-labelledby="seguridad">
            <h2 id="seguridad" className="text-xl font-bold text-white">
              Seguridad
            </h2>
            <p className="mt-3 leading-relaxed font-normal">
              Aplicamos medidas básicas de protección para evitar la pérdida, el
              uso indebido o el acceso no autorizado a tus datos.
            </p>
            <p className="mt-3 leading-relaxed font-normal">
              La cookie de sesión token solo viaja por conexiones cifradas, tanto
              entre tu navegador y esta web como entre esta web y el servicio
              que gestiona las cuentas y las reservas, y el código de la página
              no puede leerla. Las marcas técnicas que la web guarda en la
              pestaña del navegador para mostrar los avisos de inicio y cierre
              de sesión solo contienen una hora y no incluyen datos personales.
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
