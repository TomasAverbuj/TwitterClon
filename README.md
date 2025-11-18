# Twitter Clone

Un clon de Twitter creado con React, Vite, Tailwind CSS y Firebase. Este es un proyecto personal para demostrar habilidades y agregar a tu portfolio.

## 🚀 Tecnologías

- **React 18** - Biblioteca de UI
- **Vite** - Build tool y dev server
- **Tailwind CSS** - Framework CSS utility-first
- **Firebase** - Backend (Authentication y Firestore)
- **Cloudinary** - Almacenamiento de imágenes y videos
- **React Router** - Navegación
- **Heroicons** - Iconos
- **date-fns** - Manejo de fechas
- **Giphy API** - Integración de GIFs

## 📋 Características

- ✅ Autenticación (Login/Registro con Email y Google)
- ✅ Crear tweets con imágenes, videos y GIFs
- ✅ Encuestas (polls) en tweets
- ✅ Tweets programados
- ✅ Selector de emojis
- ✅ Feed de tweets en tiempo real
- ✅ Sistema de tendencias basado en hashtags
- ✅ Vista detallada de tweets con respuestas
- ✅ Lightbox para imágenes
- ✅ Perfil de usuario editable
- ✅ Interfaz responsive (mobile y desktop)
- ✅ Diseño moderno estilo Twitter
- ✅ Almacenamiento de imágenes y videos (Cloudinary)

## 🛠️ Instalación

1. Clona o descarga este repositorio
2. Instala las dependencias:
```bash
npm install
```

3. Configura Firebase:
   - Ya está configurado en `src/firebase/config.js` ✅
   - Asegúrate de tener habilitado Authentication (Email/Password, Google y Anonymous)
   - Crea una base de datos Firestore en modo prueba

4. Configura Cloudinary (para imágenes y videos):
   - Crea una cuenta gratuita en [Cloudinary](https://cloudinary.com)
   - Obtén tu Cloud Name y crea un Upload Preset
   - Edita `src/config/cloudinary.js` con tus credenciales

5. Configura Giphy API (opcional, para GIFs):
   - Obtén una API key en [Giphy](https://developers.giphy.com/)
   - Agrega `VITE_GIPHY_API_KEY=tu_api_key` en un archivo `.env`

6. Inicia el servidor de desarrollo:
```bash
npm run dev
```

7. Abre tu navegador en `http://localhost:5173`

## 🏗️ Arquitectura

Este proyecto usa **Firebase + Cloudinary**:

- **Firebase**: Autenticación y base de datos (Firestore)
- **Cloudinary**: Almacenamiento de imágenes y videos

## 📁 Estructura del Proyecto

```
twitter-clon/
├── src/
│   ├── components/      # Componentes reutilizables
│   │   ├── Layout.jsx
│   │   ├── Sidebar.jsx
│   │   ├── MobileSidebar.jsx
│   │   ├── MobileNavBar.jsx
│   │   ├── RightSidebar.jsx
│   │   ├── Tweet.jsx
│   │   ├── CreateTweet.jsx
│   │   ├── CreateTweetModal.jsx
│   │   ├── ImageLightbox.jsx
│   │   ├── Trends.jsx
│   │   └── ...
│   ├── pages/          # Páginas/rutas
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Profile.jsx
│   │   ├── Explore.jsx
│   │   ├── TweetDetail.jsx
│   │   └── ...
│   ├── contexts/        # Contextos de React
│   │   └── AuthContext.jsx
│   ├── firebase/       # Configuración de Firebase
│   │   └── config.js
│   ├── config/         # Configuración de servicios externos
│   │   └── cloudinary.js
│   ├── App.jsx         # Componente principal
│   ├── main.jsx        # Punto de entrada
│   └── index.css       # Estilos globales
├── scripts/            # Scripts de seeding para Firestore
├── public/             # Archivos estáticos
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 📝 Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción
- `npm run seed` - Carga datos de ejemplo en Firestore (simple)
- `npm run seed:batch` - Carga datos de ejemplo en Firestore (batch)
- `npm run seed:all` - Carga todas las colecciones con relaciones

## 🚀 Deploy en Vercel

Este proyecto está listo para deploy en Vercel:

1. Conecta tu repositorio de GitHub a Vercel
2. Vercel detectará automáticamente que es un proyecto Vite
3. Agrega las variables de entorno necesarias:
   - Variables de Firebase (si las tienes en `.env`)
   - `VITE_GIPHY_API_KEY` (si usas GIFs)
4. Deploy automático en cada push a `main`

## 📄 Licencia

Este proyecto es para uso personal y educativo. No está destinado para uso comercial.

## 👨‍💻 Autor

Proyecto creado para demostrar habilidades de desarrollo web.

---

¡Buena suerte con tu proyecto! 🚀

