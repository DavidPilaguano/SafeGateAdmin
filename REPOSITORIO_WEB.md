# Guia para subir SafeGate Admin a un repositorio

Esta carpeta ya esta preparada para funcionar como repositorio independiente de
la version web administrativa.

## Archivos que si se suben

- `src/`
- `index.html`
- `package.json`
- `package-lock.json`
- `vite.config.ts`
- `eslint.config.js`
- `tsconfig*.json`
- `.env.example`
- `.gitignore`
- `vercel.json`
- `.github/workflows/ci.yml`
- `README.md`

## Archivos que no se suben

La configuracion de `.gitignore` excluye:

- `node_modules/`
- `dist/`
- `coverage/`
- `.env` y `.env.*`
- `.vercel/`
- `*.tsbuildinfo`
- logs y salidas generadas

## Comandos de preparacion

Desde esta carpeta:

```powershell
npm install
npm run quality
```

## Crear el repositorio remoto

1. Crea un repositorio vacio en GitHub, por ejemplo `safegate-admin`.
2. No agregues README, licencia ni `.gitignore` desde GitHub, porque esta carpeta
   ya los tiene.
3. Agrega el remoto y sube:

```powershell
git remote add origin https://github.com/TU_USUARIO/safegate-admin.git
git branch -M main
git push -u origin main
```

## Variables para GitHub Actions y Vercel

Agrega estas variables en GitHub como `Settings > Secrets and variables > Actions`
si quieres validar builds con configuracion real:

```text
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

Para Vercel, agrega las mismas variables en `Project Settings > Environment
Variables`.

## Revision antes de publicar

Ejecuta:

```powershell
git status --short
git ls-files
```

Verifica que no aparezcan `node_modules`, `dist`, `coverage`, `.env` ni archivos
`*.tsbuildinfo`.
