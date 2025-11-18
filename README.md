<<<<<<< HEAD
# Twitter Clone

Un clon de Twitter creado con React, Vite, Tailwind CSS y Firebase. Este es un proyecto personal para demostrar habilidades y agregar a tu portfolio.

## 🚀 Tecnologías

- **React 18** - Biblioteca de UI
- **Vite** - Build tool y dev server
- **Tailwind CSS** - Framework CSS utility-first
- **Firebase** - Backend (Authentication y Firestore)
- **Cloudinary** - Almacenamiento de imágenes (gratis)
- **React Router** - Navegación
- **Heroicons** - Iconos
- **date-fns** - Manejo de fechas

## 📋 Características

- ✅ Autenticación (Login/Registro con Email y Google)
- ✅ Crear tweets con imágenes
- ✅ Feed de tweets en tiempo real
- ✅ Perfil de usuario
- ✅ Interfaz responsive
- ✅ Diseño moderno estilo Twitter
- ✅ Almacenamiento de imágenes (Cloudinary)

## 🛠️ Instalación

1. Clona o descarga este repositorio
2. Instala las dependencias:
```bash
npm install
```

3. Configura Firebase:
   - Ya está configurado en `src/firebase/config.js` ✅
   - Asegúrate de tener habilitado Authentication (Email/Password y Google)
   - Crea una base de datos Firestore en modo prueba

4. Configura Cloudinary (para imágenes):
   - Crea una cuenta gratuita en [Cloudinary](https://cloudinary.com)
   - Obtén tu Cloud Name y crea un Upload Preset
   - Edita `src/config/cloudinary.js` con tus credenciales
   - 📝 Ver instrucciones detalladas en `CLOUDINARY_SETUP.md`

5. Inicia el servidor de desarrollo:
```bash
npm run dev
```

6. Abre tu navegador en `http://localhost:5173`

## 🏗️ Arquitectura

Este proyecto usa **Firebase + Cloudinary**:

- **Firebase**: Autenticación y base de datos (Firestore)
- **Cloudinary**: Almacenamiento de imágenes

📖 Ver detalles en `ARCHITECTURE.md`

## 📁 Estructura del Proyecto

```
twitter-clon/
├── src/
│   ├── components/      # Componentes reutilizables
│   │   ├── Layout.jsx
│   │   ├── Sidebar.jsx
│   │   ├── RightSidebar.jsx
│   │   ├── Tweet.jsx
│   │   └── CreateTweet.jsx
│   ├── pages/          # Páginas/rutas
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   └── Profile.jsx
│   ├── contexts/        # Contextos de React
│   │   └── AuthContext.jsx
│   ├── firebase/       # Configuración de Firebase
│   │   └── config.js
│   ├── App.jsx         # Componente principal
│   ├── main.jsx        # Punto de entrada
│   └── index.css       # Estilos globales
├── public/             # Archivos estáticos
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 🔥 Configuración de Firestore

Asegúrate de configurar las reglas de seguridad en Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tweets/{tweetId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
  }
}
```

## 📝 Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción

## 🎨 Personalización

Puedes personalizar los colores y estilos editando `tailwind.config.js` y los componentes.

## 📄 Licencia

Este proyecto es para uso personal y educativo. No está destinado para uso comercial.

## 👨‍💻 Autor

Proyecto creado para demostrar habilidades de desarrollo web.

---

¡Buena suerte con tu proyecto! 🚀

=======
# TwitterClon
>>>>>>> f0473328b12cf01ab5cb33b57b848d210f5af36c
