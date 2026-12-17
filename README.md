# Overlay de RESET para TikTok Gift Hotkeys en Render

Este servicio aloja el overlay en una URL de Render y recibe el estado desde TikTok Gift Hotkeys mediante un puente local de Windows.

## Despliegue

1. En Render, crea un Blueprint y conecta este repositorio. Selecciona TikTokResetOverlayRender/render.yaml como archivo Blueprint.
2. Durante la creación, Render pedirá un valor para OVERLAY_API_KEY. Genera una clave larga y guárdala para el sincronizador.
3. Render desplegará el servicio Node. Copia la URL base que asigne, por ejemplo https://tu-servicio.onrender.com. El overlay será https://tu-servicio.onrender.com/overlay.

## Sincronizar el marcador

1. Deja abierto TikTok Gift Hotkeys.
2. Ejecuta relay.ps1 con Windows PowerShell.
3. Pega la misma clave OVERLAY_API_KEY que configuraste en Render. El sincronizador la solicita en un campo privado.
4. Pega la URL base de Render, sin /overlay.
5. Añade https://tu-servicio.onrender.com/overlay como URL de navegador en TikTok LIVE Studio.

El puente lee http://127.0.0.1:17381/state en tu PC y lo envía a Render cada segundo. Mantén abierta la ventana de PowerShell y la aplicación durante el directo. Si cierras la app o el puente, el marcador remoto dejará de recibir actualizaciones.

## Plan gratuito

Los servicios gratuitos de Render pueden suspenderse tras 15 minutos sin tráfico. Mientras relay.ps1 siga funcionando, envía actualizaciones continuamente. Si el servicio acaba de arrancar o estaba suspendido, la primera carga puede tardar un poco.

## Archivos

- server.js: servidor HTTP, API protegida y página alojada.
- public/overlay.html, overlay.css y overlay.js: interfaz del overlay.
- public/assets/: imágenes de Dona y Capibara.
- relay.ps1: sincronizador local hacia Render.
- render.yaml: configuración del despliegue.