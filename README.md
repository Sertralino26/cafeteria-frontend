# SmartFood UTP — Frontend

Aplicación web (React + Vite) para la gestión de pedidos de la cafetería UTP: consulta del menú, carrito, reserva de franjas horarias, seguimiento de pedidos, panel de cocina, atención al cliente y administración.

## Arquitectura modular

```text
src/
├── app/          # App shell y providers
├── core/         # config, http (client/endpoints/api), socket, auth
├── shared/       # utils y componentes reutilizables
└── modules/      # auth, menu, cart, orders, kitchen, attention, admin, chat
```

## Requisitos

- Node.js 18 o superior

## Ejecutar el backend

El frontend consume el backend `cafeteria-backend` (API REST + Socket.IO).

```bash
cd ../cafeteria-backend && npm install && npm run seed && npm start
```

La API y el socket quedan disponibles en `http://localhost:3000`.

## Ejecutar el frontend

```bash
npm install && npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Variables de entorno opcionales

- `VITE_API_BASE_URL` — URL base de la API (por defecto `http://localhost:3000/api`)
- `VITE_SOCKET_URL` — URL del servidor de sockets (por defecto `http://localhost:3000`)

## Usuarios demo

Contraseña para todos: `demo1234`

- `alumno1@utp.edu.pe`
- `cocina@utp.edu.pe`
- `atencion@utp.edu.pe`
- `admin@utp.edu.pe`

## Scripts

- `npm run dev` — servidor de desarrollo
- `npm run build` — build de producción
- `npm run lint` — análisis estático
- `npm run preview` — vista previa del build

## Nota

El frontend consume `cafeteria-backend`; el antiguo backend local en `backend/` fue eliminado por estar sin uso.
