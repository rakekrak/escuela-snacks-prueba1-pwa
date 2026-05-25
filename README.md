# Negocio Escolar

App web para controlar inventario, ventas, caja, socios, trabajadores, grupos y codigos de barras.

## Requisitos

- Node.js 18 o superior
- npm incluido con Node.js

## Ejecutar

1. Descomprime el archivo `.zip`.
2. Abre una terminal dentro de la carpeta.
3. Ejecuta:

```bash
npm install
npm run dev
```

4. Abre la URL que aparezca en la terminal, normalmente:

```text
http://localhost:5173
```

## Acceso rapido en Windows

Tambien puedes hacer doble clic en `iniciar-app.bat`. Ese archivo instala dependencias si faltan y levanta Vite.

## Datos

La app guarda la informacion en `localStorage` del navegador. Si cambias de navegador o borras datos del sitio, se reinicia la informacion.

## Codigos de barras

- Puedes usar un lector USB: selecciona el campo de codigo y escanea.
- Tambien hay lector con camara cuando el navegador soporta `BarcodeDetector`.
- Si tu navegador no soporta camara para codigos, usa lector USB o escribe el codigo manualmente.
