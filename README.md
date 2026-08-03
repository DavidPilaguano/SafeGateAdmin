# SafeGate Admin

Panel web administrativo para SafeGate, una plataforma de control de accesos residenciales. Este repositorio contiene la consola usada por administradores para supervisar usuarios, residencias, visitantes, invitaciones, solicitudes, puntos de acceso, guardias y auditoria operacional en tiempo real.

[![SafeGate Admin CI](https://github.com/DavidPilaguano/SafeGateAdmin/actions/workflows/ci.yml/badge.svg)](https://github.com/DavidPilaguano/SafeGateAdmin/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=111)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-12-ffca28?logo=firebase&logoColor=111)
![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)

## Proposito

SafeGate Admin centraliza la operacion administrativa del ecosistema SafeGate. La aplicacion consume Firebase Authentication, Firestore, Cloud Functions y Storage para ofrecer un panel separado de la app movil, orientado a supervision, trazabilidad y gestion del sistema.

El acceso al panel esta restringido a usuarios autenticados que cumplan estas condiciones en Firestore:

```text
usuarios/{uid}.rol == "admin"
usuarios/{uid}.estado == "activo"
```

## Funciones principales

- Autenticacion con correo/contrasena y Google mediante Firebase Auth.
- Dashboard con metricas, actividad reciente y datos en tiempo real.
- Gestion de usuarios, roles, estados y perfiles operativos.
- Revision y aprobacion de solicitudes de registro.
- Administracion de residencias, visitantes e invitaciones.
- Historial de accesos con filtros y exportacion CSV.
- Gestion de puntos de acceso del conjunto residencial.
- Visualizacion de ubicacion de guardias.
- Centro de notificaciones para eventos relevantes.
- Registro de auditoria de solo lectura.
- Interfaz responsive para escritorio, tablet y movil.

## Stack tecnico

- React 19
- TypeScript
- Vite 7
- Firebase Web SDK
- React Router
- Recharts
- Leaflet y React Leaflet
- Lucide React
- Vitest, Testing Library y ESLint

## Estructura

```text
src/
  components/      Componentes reutilizables y shell principal
  contexts/        Contexto de autenticacion y sesion
  lib/             Firebase, acciones administrativas, tipos y utilidades
  pages/           Vistas principales del panel administrativo
  styles.css       Estilos globales de la interfaz
```

## Requisitos

- Node.js 20 o superior.
- npm 10 o superior.
- Proyecto Firebase configurado para web.
- Usuario administrador activo en la coleccion `usuarios`.

## Configuracion local

Instala dependencias:

```powershell
npm install
```

Copia la plantilla de variables:

```powershell
Copy-Item .env.example .env
```

Completa `.env` con la configuracion web de Firebase:

```text
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Inicia el servidor local:

```powershell
npm run dev
```

Luego abre `http://localhost:5173`.

## Scripts

```powershell
npm run dev       # Servidor de desarrollo
npm run lint      # Revision ESLint
npm run test      # Pruebas unitarias
npm run coverage  # Pruebas con cobertura
npm run build     # Build de produccion
npm run quality   # Lint + cobertura + build
npm run preview   # Vista previa del build local
```

## Calidad y CI

El repositorio incluye un workflow de GitHub Actions en `.github/workflows/ci.yml`. En cada push o pull request hacia `main`, el pipeline ejecuta:

- instalacion limpia con `npm ci`;
- lint con ESLint;
- pruebas y cobertura con Vitest;
- build de produccion con Vite.

Para validar lo mismo localmente:

```powershell
npm run quality
```

## Despliegue

El proyecto esta preparado para Vercel. La configuracion `vercel.json` habilita el fallback necesario para rutas SPA al recargar paginas internas.

Configuracion recomendada:

```text
Framework: Vite
Build command: npm run build
Output directory: dist
```

Agrega las variables de `.env.example` en `Project Settings > Environment Variables`. Luego agrega el dominio generado por Vercel en Firebase Console, dentro de `Authentication > Settings > Authorized domains`.

## Seguridad

No subas archivos `.env`, credenciales privadas, builds generados ni configuraciones locales. Este repo debe mantener solo plantillas y codigo fuente. Los permisos reales se protegen con Firebase Authentication, reglas de Firestore/Storage, Cloud Functions y validaciones de rol.

Archivos y carpetas excluidos por `.gitignore`:

- `node_modules/`
- `dist/`
- `coverage/`
- `.env` y `.env.*`
- `.vercel/`
- `*.tsbuildinfo`
- logs y salidas generadas

## Metadata sugerida para GitHub

Descripcion:

```text
Panel web administrativo de SafeGate para gestion de usuarios, residencias, visitantes, accesos y auditoria en tiempo real con React, TypeScript y Firebase.
```

Topics:

```text
react typescript vite firebase firestore firebase-auth admin-dashboard access-control residential-security vercel vitest
```
