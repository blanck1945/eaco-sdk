# @virtualsnake9/eaco-sdk — guía para agentes

Cliente HTTP para el **API Éaco**. Usar en **backends de producción**, no en Cursor.

## Cuándo usar Éaco vs Janus

| Pregunta | Servicio | Paquete |
|----------|----------|---------|
| ¿Tiene rol/permiso según política? | Janus | `@virtualsnake9/janus-sdk` |
| ¿Hay solicitud aprobada para este recurso? | Éaco | `@virtualsnake9/eaco-sdk` |

## Conexión

```env
EACO_API_URL=http://localhost:3004
EACO_API_TOKEN=<jwt>
```

Swagger local: `http://localhost:3004/docs`  
Seed: `admin@eaco.local` / `admin12345`

## Flujo recomendado

1. `janus.assertCanAccessResource` — rol mínimo para *pedir* acceso
2. `eaco.createRequest` — estado `pending`
3. Supervisor — `eaco.approveRequest` (API materializa Janus si `janusMaterialization` venía en la solicitud)
4. Próximo request — `janus.assertCanAccessResource` y/o `eaco.assertApproved`

## Errores

- `EacoApiError` — HTTP del API
- `EacoNotApprovedError` — `assertApproved` sin grant vigente (403)
