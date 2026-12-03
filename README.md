<div align="center">

# Michi Sushi Granada 🍣

Plataforma web para gestionar las reservas y la carta de un sushi bar de Granada.

🌐 **[michisushigranada.es](https://michisushigranada.es)**

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white)
![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

</div>

---

## Descripción

Michi Sushi Granada es una plataforma para digitalizar la gestión interna de un bar de sushi en Granada. Este repositorio contiene el front-end, que se comunica con un back-end REST.

- Los **clientes** pueden explorar la carta, guardar sus platos favoritos y reservar mesa en el bar.
- Los **administradores** gestionan todas las reservas y los productos desde su panel de administrador.
- Los **usuarios** pueden ingresar en su cuenta de Google, teniendo acceso a nuevas funcionalidades.
- La página de ubicación muestra el bar en Google Maps y una sección de reseñas de Google obtenida con Places API (New).

## Funcionalidades


- Reserva de mesa en dos pasos con un calendario, número de comensales (primer paso) y comprobación de disponibilidad en el bar (segundo paso).
- Carta con filtros por búsqueda, categoría y alérgenos. Incluye paginación y productos favoritos.
- Inicio de sesión con Google (OAuth 2.0) y perfiles con distintos roles.
- Perfil de usuario con sus reservas y productos agregados como favoritos.
- Panel de administración para gestión de reservas y productos (crear, editar, activar/desactivar y eliminar).
- Ubicación del bar con Google Maps interactivo y reseñas de Google obtenidas con Places API (New).

## Objetivos

- Digitalizar el sistema de reservas.
- Digitalizar la carta del bar.
- Digitalizar la gestión interna de los productos de la carta.
- Permitir el registro y la gestión de distintos perfiles de usuario con roles.
- Mostrar la ubicación del bar.

## Tecnologías

| Capa | Tecnologías |
|------|-------------|
| **Frontend** | TypeScript, Next.js, shadcn/ui, Tailwind CSS |
| **Backend** | Java, Spring Boot |
| **Base de datos** | MongoDB (no relacional) |
| **Autenticación** | Google OAuth 2.0 |

## Estado del proyecto

✅ **Proyecto terminado.**

## Instalación y ejecución

### Requisitos previos

- [Node.js](https://nodejs.org/) 18.18 o superior
- npm
- El back-end en funcionamiento. Requiere Java 21 y conexión con la base de datos MongoDB.

### Pasos

1. Clona el repositorio:

   ```bash
   git clone https://github.com/jose-va/michi-app
   cd michi-app
   ```

2. Instala las dependencias:

   ```bash
   npm install
   ```

3. Crea un archivo `.env.local` en la raíz del proyecto con las variables de entorno.

4. Arranca el servidor de desarrollo:

   ```bash
   npm run dev
   ```

5. Abre [http://localhost:3000](http://localhost:3000) en el navegador.

### Variables de entorno

Ejemplo de `.env.local`:

```env
# URL del back-end REST
NEXT_PUBLIC_API_URL=http://localhost:8080

# Google OAuth 2.0
NEXT_PUBLIC_GOOGLE_CLIENT_ID=tu_client_id

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=tu_api_key

# Reseñas de Google (solo servidor, sin prefijo NEXT_PUBLIC_)
GOOGLE_PLACES_SERVER_KEY=tu_clave_de_servidor
GOOGLE_PLACE_ID=tu_place_id
```

### Reseñas de Google

- La página `/location` se pinta al momento; después, el navegador pide las reseñas a la ruta propia `/api/reviews`, que consulta Place Details de Places API (New) en español con la máscara `rating,userRatingCount,reviews,googleMapsUri`.
- Sin caché: cada visita hace una única petición a Google y la respuesta lleva `Cache-Control: no-store`.
- La clave (`GOOGLE_PLACES_SERVER_KEY`) y el identificador del local (`GOOGLE_PLACE_ID`) solo se leen en el servidor y nunca llegan al cliente. Si falta alguno, la sección no se muestra.
- Si Google no responde en 10 s, falla o el local no tiene valoraciones, la sección no aparece y el resto de la página no cambia.
- Las peticiones de robots identificados (buscadores, previsualizaciones de enlaces y monitores) se filtran por su agente de usuario y no llegan a Google.
- La sección muestra la valoración, hasta cinco reseñas en el orden de Google y la atribución con el logotipo de Google Maps, con enlaces a la ficha del local.

## Vista previa

### Página principal
Portada con carrusel de imágenes, secciones informativas y botones de acceso directo a la carta y a las reservas.

<table>
   <tr>
      <td>https://github.com/user-attachments/assets/f1aacc87-8a09-4ad8-a092-2bb5b4c2260d</td>
   </tr>
</table>

---

### Carta de productos
Carta en cuadrícula con filtros por categoría y alérgenos, paginación y la opción de guardar platos favoritos.

<table>
   <tr>
      <td>https://github.com/user-attachments/assets/5a7afdc0-d6f8-4e2b-aec8-3e6a18818d59</td>
   </tr>
</table>

---

### Reserva 
Elección de fecha en el calendario y número de comensales, con validación del formulario.
Consulta de la disponibilidad, datos de contacto y confirmación de la reserva con aviso en pantalla.

<table>
   <tr>
      <td>https://github.com/user-attachments/assets/b8b5e1f0-2627-4908-9cfd-da435354a768</td>
      <td>https://github.com/user-attachments/assets/435871a8-1625-40bc-a2fd-7e9ca7be803d</td>
   </tr>
</table>

---

### Ubicación
Mapa interactivo con la localización del bar y sección de reseñas.

<table>
   <tr>
      <td>https://github.com/user-attachments/assets/be82bd28-695a-46fb-8f5b-cb7dd884b516</td>
   </tr>
</table>

---

### Perfil de usuario
Panel lateral con las reservas organizadas por día y los productos favoritos.

<table>
   <tr>
      <td>https://github.com/user-attachments/assets/c6c15817-cc22-4695-92d6-075f89dcbaae</td>
   </tr>
</table>

---

### Panel de administrador
Panel lateral con el resumen de las reservas del día y accesos rápidos a la gestión.

<table>
   <tr>
      <td>https://github.com/user-attachments/assets/fb2c297d-4c77-43f5-97b5-023374465123</td>
   </tr>
</table>

---

### Gestión de reservas
Listado de reservas por turnos de comida y cena, ordenado por hora y con opción de cancelar.

<table>
   <tr>
      <td>https://github.com/user-attachments/assets/8503acf2-4331-4202-a1a7-5fd27968d971</td>
   </tr>
</table>

---

### Gestión de productos
Carta con acciones de administrador: activar o desactivar, editar y eliminar productos.

<table>
   <tr>
      <td>https://github.com/user-attachments/assets/3b072223-856b-4c1f-84fb-b5af0ff5a02f</td>
   </tr>
</table>
  
---

### Creación de productos
Formulario para añadir un producto nuevo con foto, categoría y alérgenos, con validación de los datos.

<table>
   <tr>
      <td>https://github.com/user-attachments/assets/bbee9f56-0a91-4944-8c4c-df7abd454c9a</td>
   </tr>
</table>

---

### Footer y About
Pie de página con secciones, contacto y enlaces legales, y página "Sobre nosotros" con animaciones.

<table>
   <tr>
      <td>https://github.com/user-attachments/assets/655de3e8-ec7d-4af1-8d67-7b081c74eede</td>
   </tr>
</table>

---

## Autor

**Jose Manuel Vilchez Arenas - VILARE**

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/jose-va)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/jose-manuel-vilchez-arenas-937b87435)
