# 📤 Scripts para Subir Datos a Firestore

Scripts para cargar datos de ejemplo en Firestore de forma masiva.

## 🚀 Opciones Disponibles

### 0. Script COMPLETO (seed-all-collections.js) ⭐ RECOMENDADO
Sube datos a TODAS las colecciones con relaciones completas.

```bash
npm run seed:all
# o
node scripts/seed-all-collections.js
```

**Incluye:**
- ✅ users
- ✅ tweets
- ✅ comments
- ✅ likes
- ✅ retweets
- ✅ follows
- ✅ notifications
- ✅ conversations + messages
- ✅ bookmarks
- ✅ communities
- ✅ lists

**Ventajas:**
- Carga TODAS las colecciones
- Crea relaciones entre datos (tweets con comentarios, likes, etc.)
- Datos realistas y conectados
- Ideal para tener una base de datos completa de prueba

---

### 1. Script Simple (seed-firestore.js)
Sube datos uno por uno. Más lento pero más seguro.

```bash
npm run seed
# o
node scripts/seed-firestore.js
```

**Ventajas:**
- Más simple
- Muestra progreso detallado
- Si falla uno, los demás se crean igual

**Desventajas:**
- Más lento (sube uno por uno)

---

### 2. Script con Batch (seed-firestore-batch.js) ⚡ RECOMENDADO
Sube datos en lotes. Mucho más rápido.

```bash
npm run seed:batch
# o
node scripts/seed-firestore-batch.js
```

**Ventajas:**
- Mucho más rápido (sube en lotes de hasta 500)
- Transaccional (todo o nada)
- Ideal para grandes cantidades de datos

**Desventajas:**
- Si falla, falla todo el batch

---

## 📋 Datos que se Crean

### Script COMPLETO (seed:all)
- **5 usuarios** con datos completos
- **5 tweets** con contenido variado
- **3 comentarios** en tweets
- **11 likes** en diferentes tweets
- **6 retweets**
- **10 relaciones de seguimiento** (follows)
- **5 notificaciones** (likes, retweets, comments, follows)
- **2 conversaciones** con mensajes
- **5 bookmarks**
- **3 comunidades** con miembros
- **3 listas** de usuarios

### Script Simple (seed)
- 3 usuarios
- 5 tweets
- 2 comunidades
- 1 lista

### Script Batch (seed:batch)
- 10 usuarios
- 50 tweets
- 2 comunidades

---

## ⚙️ Personalizar los Scripts

Puedes editar los scripts para:

1. **Cambiar la cantidad de datos:**
   ```javascript
   const users = createUsers(20) // Crear 20 usuarios
   const tweets = createTweets(100, users) // Crear 100 tweets
   ```

2. **Agregar más datos:**
   - Edita los arrays `sampleUsers`, `sampleTweets`, etc.
   - Agrega más contenido personalizado

3. **Cambiar los datos:**
   - Modifica los valores en las funciones `createUsers()` y `createTweets()`

---

## 🔧 Requisitos

- Node.js instalado
- Firebase configurado (ya está en el proyecto)
- Permisos de escritura en Firestore

---

## ⚠️ Notas Importantes

1. **No sobrescribe datos existentes:**
   - Los usuarios usan `setDoc` con ID específico
   - Los tweets usan `addDoc` (IDs auto-generados)
   - Si un usuario ya existe, se actualiza

2. **Límites de Firestore:**
   - Batch: máximo 500 documentos por operación
   - El script maneja esto automáticamente

3. **Reglas de Firestore:**
   - Asegúrate de tener permisos de escritura
   - Verifica las reglas en Firebase Console

---

## 🐛 Solución de Problemas

### Error: "Permission denied"
- Verifica las reglas de Firestore
- Asegúrate de estar autenticado (si es necesario)

### Error: "Batch too large"
- El script ya maneja esto dividiendo en chunks
- Si persiste, reduce la cantidad de datos

### Error: "Module not found"
- Asegúrate de tener todas las dependencias instaladas:
  ```bash
  npm install
  ```

---

## 📝 Ejemplo de Uso

```bash
# 1. Instalar dependencias (si no lo has hecho)
npm install

# 2. Ejecutar script simple
npm run seed

# 3. O ejecutar script con batch (más rápido)
npm run seed:batch
```

---

¡Listo! Ahora puedes cargar datos de ejemplo en Firestore de forma masiva. 🚀

