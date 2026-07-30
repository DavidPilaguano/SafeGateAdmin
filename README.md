# SafeGate Admin

Panel web independiente para administrar SafeGate. Usa Firebase Authentication,
Firestore, Cloud Functions y Storage del mismo ecosistema del aplicativo movil.

El acceso al panel requiere que el usuario autenticado cumpla estas condiciones
en Firestore:

- `usuarios/{uid}.rol == "admin"`
- `usuarios/{uid}.estado == "activo"`

## Funciones

- Inicio de sesion con correo/contrasena o Google.
- Dashboard con metricas y actividad en tiempo real.
- Gestion del estado de usuarios.
- Aprobacion y rechazo de solicitudes de registro.
- Historial de accesos con filtros y exportacion CSV.
- Gestion de puntos de acceso.
- Registro de auditoria de solo lectura.
- Diseno responsive para escritorio, tablet y movil.

## Requisitos

- Node.js 20 o superior.
- npm 10 o superior.
- Proyecto Firebase configurado para web.

## Configuracion local

1. Instala dependencias:

```powershell
npm install
```

2. Copia la plantilla de variables de entorno:

```powershell
Copy-Item .env.example .env
```

3. Completa `.env` con la configuracion web de Firebase:

```text
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

4. Inicia el servidor local:

```powershell
npm run dev
```

Abre `http://localhost:5173`.

## Scripts

```powershell
npm run dev       # Servidor de desarrollo
npm run lint      # Revision ESLint
npm run test      # Pruebas unitarias
npm run coverage  # Pruebas con cobertura
npm run build     # Build de produccion
npm run quality   # Lint + coverage + build
```

## Despliegue en Vercel

1. Sube esta carpeta a un repositorio Git independiente.
2. En Vercel selecciona `Add New > Project` e importa el repositorio.
3. Configura:
   - Framework: `Vite`
   - Build command: `npm run build`
   - Output directory: `dist`
4. Agrega las variables de `.env.example` en `Project Settings > Environment Variables`.
5. Despliega el proyecto.
6. Copia el dominio generado, por ejemplo `safegate-admin.vercel.app`.
7. En Firebase Console abre `Authentication > Settings > Authorized domains` y agrega ese dominio.

El archivo `vercel.json` configura el fallback necesario para que las rutas del
panel funcionen al recargar.

## Seguridad

No subas archivos `.env` ni claves privadas. La configuracion web de Firebase se
entrega mediante variables `VITE_*`; los permisos reales deben protegerse con
Firebase Authentication, reglas de Firestore/Storage y validaciones de rol en el
backend.
