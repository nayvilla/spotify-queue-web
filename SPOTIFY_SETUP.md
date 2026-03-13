# Configuración de Spotify OAuth

## Error: "INVALID_CLIENT: Invalid client"

Este error significa que el backend **no tiene configuradas las credenciales de Spotify** correctamente.

## Solución

### 1. Crear una Aplicación en Spotify Dashboard

1. Ve a [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Inicia sesión con tu cuenta de Spotify
3. Haz clic en **"Create app"**
4. Llena los siguientes campos:
   - **App name**: Spotify Queue Web (o el nombre que prefieras)
   - **App description**: Collaborative queue application
   - **Redirect URI**: `http://localhost:8787/auth/spotify/callback`
   - **Website**: (opcional) 
   - **Which API/SDKs are you planning to use**: Web API
5. Acepta los términos y haz clic en **"Save"**

### 2. Obtener las Credenciales

1. En la página de tu aplicación, haz clic en **"Settings"**
2. Copia el **Client ID**
3. Haz clic en **"View client secret"** y copia el **Client Secret**

### 3. Configurar el Backend

Según la tecnología de tu backend, configura las variables de entorno:

#### Opción A: Variables de entorno (.env)

Crea un archivo `.env` en la raíz de tu backend:

```env
SPOTIFY_CLIENT_ID=tu_client_id_aqui
SPOTIFY_CLIENT_SECRET=tu_client_secret_aqui
SPOTIFY_REDIRECT_URI=http://localhost:8787/auth/spotify/callback
```

#### Opción B: Cloudflare Workers (wrangler.toml o secrets)

```bash
wrangler secret put SPOTIFY_CLIENT_ID
# Pega tu client_id cuando te lo pida

wrangler secret put SPOTIFY_CLIENT_SECRET
# Pega tu client_secret cuando te lo pida
```

O en `wrangler.toml`:
```toml
[vars]
SPOTIFY_REDIRECT_URI = "http://localhost:8787/auth/spotify/callback"
```

### 4. Reiniciar el Backend

Después de configurar las variables, **reinicia tu servidor backend** para que tome las nuevas credenciales.

### 5. Verificar Scopes de Spotify

Asegúrate de que tu backend esté solicitando los siguientes scopes de Spotify:

```
user-read-playback-state
user-modify-playback-state
user-read-currently-playing
streaming
playlist-read-private
playlist-read-collaborative
```

## Verificación

1. Intenta conectar Spotify nuevamente desde la app
2. Deberías ver la pantalla de autorización de Spotify (no el error de cliente inválido)
3. Autoriza la aplicación
4. La ventana se cerrará automáticamente y verás "Spotify conectado exitosamente"

## Troubleshooting

### El popup se bloquea
- Permite popups en tu navegador para `localhost:4200` o el puerto donde corra tu frontend

### La ventana se cierra pero no conecta
- Revisa la consola del navegador (F12) para ver errores
- Verifica que el backend esté corriendo en `http://localhost:8787`
- Revisa los logs del backend para ver si hay errores en el callback

### Token expira rápidamente
- Los tokens de Spotify expiran después de 1 hora
- El backend debe tener lógica para refrescar el token automáticamente usando el refresh_token

## URLs Importantes

- **Spotify Dashboard**: https://developer.spotify.com/dashboard
- **Spotify API Docs**: https://developer.spotify.com/documentation/web-api
- **OAuth Guide**: https://developer.spotify.com/documentation/web-api/tutorials/code-flow

## Contacto

Si sigues teniendo problemas después de seguir estos pasos, verifica:
1. ✅ Client ID es correcto
2. ✅ Client Secret es correcto
3. ✅ Redirect URI es exactamente `http://localhost:8787/auth/spotify/callback`
4. ✅ El backend está corriendo
5. ✅ Las variables de entorno están cargadas correctamente
