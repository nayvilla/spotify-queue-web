# Guía de Despliegue a Producción

## Configuración de Entornos

### 📁 Archivos de Configuración

La aplicación usa dos archivos de configuración:

1. **`environment.development.ts`** - Para desarrollo local
2. **`environment.ts`** - Para producción

### 🔧 Configuración por Entorno

#### Desarrollo Local
**Archivo:** `src/environments/environment.development.ts`

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8787',  // Backend local
  pollingInterval: 4000
};
```

#### Producción
**Archivo:** `src/environments/environment.ts`

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://tu-backend.workers.dev',  // URL de tu backend en producción
  pollingInterval: 4000
};
```

## 📝 Pasos para Configurar Producción

### 1. Despliega tu Backend (Cloudflare Workers)

```bash
# En la carpeta de tu backend
wrangler deploy
```

Esto te dará una URL como:
- `https://spotify-queue-api.tu-usuario.workers.dev`

### 2. Actualiza la URL en environment.ts

Reemplaza `'https://tu-backend-en-produccion.com'` con la URL real:

```typescript
// src/environments/environment.ts
export const environment = {
  production: true,
  apiUrl: 'https://spotify-queue-api.tu-usuario.workers.dev',  // ✅ URL real
  pollingInterval: 4000
};
```

### 3. Actualiza las URLs de Spotify

En el **Spotify Developer Dashboard**, agrega las URLs de producción:

**Redirect URIs:**
- `http://localhost:8787/auth/spotify/callback` (desarrollo)
- `https://spotify-queue-api.tu-usuario.workers.dev/auth/spotify/callback` (producción)

### 4. Build para Producción

```bash
# En la carpeta del frontend
ng build --configuration production
```

Esto generará los archivos optimizados en `dist/spotify-queue-web/`

### 5. Despliega el Frontend

#### Opción A: Netlify
```bash
# Instala Netlify CLI
npm install -g netlify-cli

# Despliega
netlify deploy --prod --dir=dist/spotify-queue-web/browser
```

#### Opción B: Vercel
```bash
# Instala Vercel CLI
npm install -g vercel

# Despliega
vercel --prod
```

#### Opción C: Firebase Hosting
```bash
# Instala Firebase CLI
npm install -g firebase-tools

# Inicializa (primera vez)
firebase init hosting

# Despliega
firebase deploy --only hosting
```

#### Opción D: GitHub Pages
```bash
# Build con base href
ng build --configuration production --base-href /spotify-queue-web/

# Despliega usando gh-pages
npm install -g angular-cli-ghpages
npx angular-cli-ghpages --dir=dist/spotify-queue-web/browser
```

## 🔐 Variables de Entorno del Backend

Asegúrate de que tu backend en producción tenga configuradas estas variables:

```bash
# En Cloudflare Workers
wrangler secret put SPOTIFY_CLIENT_ID
wrangler secret put SPOTIFY_CLIENT_SECRET
```

O en `wrangler.toml`:
```toml
[vars]
SPOTIFY_REDIRECT_URI = "https://tu-backend.workers.dev/auth/spotify/callback"
```

## 🌐 CORS en Producción

Si tu backend está en un dominio diferente al frontend, asegúrate de configurar CORS:

```typescript
// En tu backend
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://tu-frontend.netlify.app',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-User-Id',
};
```

## 📦 Comandos Útiles

### Desarrollo
```bash
ng serve                          # Usa environment.development.ts
# o
npm start
```

### Build de Producción
```bash
ng build --configuration production  # Usa environment.ts
```

### Preview del Build
```bash
npx http-server dist/spotify-queue-web/browser -p 8080
```

## ✅ Checklist de Despliegue

- [ ] Backend desplegado y funcionando
- [ ] URL del backend actualizada en `environment.ts`
- [ ] Spotify Redirect URIs actualizadas con URLs de producción
- [ ] Variables de entorno configuradas en el backend
- [ ] CORS configurado correctamente
- [ ] Build de producción creado (`ng build --configuration production`)
- [ ] Frontend desplegado (Netlify/Vercel/Firebase/etc.)
- [ ] Prueba de login con Spotify en producción
- [ ] Prueba de crear/unirse a salas

## 🐛 Troubleshooting

### El frontend no se conecta al backend
- Verifica que la URL en `environment.ts` sea correcta
- Revisa la consola del navegador (F12) para ver errores de CORS
- Asegúrate de que el backend esté respondiendo (visita `/health`)

### Error de Spotify en producción
- Verifica que el Redirect URI en Spotify incluya la URL de producción
- Revisa que las variables `SPOTIFY_CLIENT_ID` y `SPOTIFY_CLIENT_SECRET` estén configuradas

### Error 404 al recargar página
- Configura redirects en tu hosting:
  - **Netlify**: Crea `_redirects` con `/*    /index.html   200`
  - **Vercel**: Crea `vercel.json` con reglas de rewrite
  - **Firebase**: Configura `rewrites` en `firebase.json`

## 📞 URLs Importantes

Después del despliegue, tendrás:
- **Frontend**: `https://tu-app.netlify.app` (o tu hosting)
- **Backend API**: `https://tu-backend.workers.dev`
- **Health Check**: `https://tu-backend.workers.dev/health`

## 🔄 Actualizaciones Futuras

Para actualizar la aplicación:

```bash
# 1. Backend
cd backend
wrangler deploy

# 2. Frontend
cd frontend
ng build --configuration production
netlify deploy --prod --dir=dist/spotify-queue-web/browser
```
