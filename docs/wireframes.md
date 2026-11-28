# Carpooling USC — Etapa 0: wireframes

**Entrega:** estructura de pantallas, rutas y navegación de bajo detalle. Sin código de aplicación, sin mockups de alta fidelidad y sin funcionalidades implementadas.

**Usuarios:** Estudiante Conductor, Estudiante Pasajero y Administrador de Movilidad. Un estudiante puede alternar sus perfiles habilitados; no puede convertirse en administrador desde el selector.

## 1. Estructura general

### Escritorio

```text
┌────────────────────────────────────────────────────────────────┐
│ Carpooling USC | Secciones del rol | Campana (3) | Perfil / Rol │
├────────────────────────────────────────────────────────────────┤
│ Título de la pantalla                         Acción principal │
│ Avisos de cuenta / confirmaciones / errores                    │
│                                                                │
│ Contenido de la pantalla                                       │
│ Filtros → resultados → acciones                                │
└────────────────────────────────────────────────────────────────┘
```

### Móvil, desde 360 px

```text
┌──────────────────────────────┐
│ Carpooling USC   Campana / Yo │
├──────────────────────────────┤
│ Título                       │
│ Avisos                       │
│ Campos y filtros apilados     │
│ Resultado                    │
│ Acción principal             │
│ Resultados adicionales       │
├──────────────────────────────┤
│ Inicio | Viajes | Reservas    │
│            Más               │
└──────────────────────────────┘
```

La barra inferior cambia según el rol. «Más» ofrece perfil, historial y salida; en administración, Inicio / Incidentes / Auditoría / Más. En conductor, Inicio / Mis viajes / Solicitudes / Más. En pasajero, Inicio / Buscar / Reservas / Más. Dejar espacio debajo del contenido para que la barra no cubra acciones.

### Convenciones comunes

- Cada campo conserva una etiqueta visible y muestra su error junto al campo.
- Listas: carga con bloques skeleton, error con «Reintentar», vacío con una acción pertinente.
- Las confirmaciones de cancelación y rechazo solicitan motivo cuando corresponde.
- Acciones no permitidas no ejecutan cambios; muestran la razón en español.
- Cuenta suspendida: aviso con motivo y fecha de fin; publicar y reservar quedan bloqueados.
- Fecha dd/mm/aaaa, hora de 24 h, montos COP como `$12.300`.
- Notificaciones: panel desde la campana y pantalla propia; contador de no leídas.

## 2. Mapa de navegación

```text
Inicio de sesión
 ├─ Registro → Verificar correo → Validar identidad → Inicio de sesión
 ├─ Recuperar contraseña → Restablecer contraseña → Inicio de sesión
 ├─ Demostración conductor → Inicio conductor
 │   └─ Publicar → Mis viajes → Detalle → Solicitudes
 │                                  └─ Iniciar → Finalizar → Compensación → Comprobante
 ├─ Demostración pasajero → Inicio pasajero
 │   └─ Buscar → Detalle → Solicitar / Cola → Mis reservas
 │                                         └─ Viaje completado → Calificar
 └─ Demostración administrador → Inicio administrador
     └─ Incidentes → Detalle → Revisión / Resolución / Sanción
                   └─ Auditoría

Todos los roles → Perfil / Historial / Notificaciones
Participantes de un viaje → Reportar incidente
Estudiante con ambos perfiles → Alternar conductor / pasajero
```

## 3. Cuenta y acceso

| Pantalla                | Ruta propuesta                    | Bloques en orden                                                                                                             | Salida / acción                                                                                                                                     |
| ----------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inicio de sesión        | `/acceso`                         | Nombre de la app; correo; contraseña; motivo de bloqueo si existe; Iniciar sesión; recuperación; registro; zona demostración | Tres botones exactos: «Entrar como Conductor», «Entrar como Pasajero», «Entrar como Administrador»; «Restablecer datos de ejemplo» con confirmación |
| Registro                | `/registro`                       | Nombre y apellido; correo institucional; contraseña y confirmación; consentimiento obligatorio de tratamiento de datos       | Validar; crear PENDIENTE; «Revisa tu correo para verificar la cuenta»                                                                               |
| Verificación            | `/verificar-correo?token=…`       | Resultado de verificación; estado de cuenta; acción siguiente                                                                | Token válido → VERIFICADA → Validar identidad; inválido → mensaje de error                                                                          |
| Validación de identidad | `/validar-identidad`              | Carné; rol institucional (Estudiante, Docente, Administrativo); resultado                                                    | Identidad válida → ACTIVA → acceso                                                                                                                  |
| Recuperación            | `/recuperar-contrasena`           | Correo; error de formato; confirmación del envío simulado                                                                    | Continuar al enlace de restablecimiento de demostración                                                                                             |
| Nueva contraseña        | `/restablecer-contrasena?token=…` | Estado del token; contraseña; confirmación                                                                                   | Guardar → volver a acceso                                                                                                                           |
| Perfil                  | `/perfil`                         | Datos personales; estado e identidad; reputación; perfiles habilitados; vehículos del conductor                              | Editar datos y vehículo; alternar perfil habilitado                                                                                                 |
| Historial               | `/historial`                      | Selector Viajes / Reservas; filtro de estado; fecha; listado                                                                 | Abrir detalle correspondiente                                                                                                                       |
| Inicio por rol          | `/`                               | Saludo y rol; indicadores; próximos viajes; reservas pendientes; últimas notificaciones                                      | Accesos del rol; sin sesión muestra acceso o redirige a `/acceso`                                                                                   |

**Esquema de acceso**

```text
[Carpooling USC]
[Correo institucional                 ]
[Contraseña                           ]
[Iniciar sesión]
[¿Olvidaste tu contraseña?]  [Registro]
───────────────────────────────────────
[Entrar como Conductor]
[Entrar como Pasajero]
[Entrar como Administrador]
[Restablecer datos de ejemplo]
```

Verificación, recuperación e identidad son simulaciones locales; no se envía correo real. No mostrar una confirmación de envío real como si hubiera ocurrido.

## 4. Conductor

| Pantalla               | Ruta propuesta                            | Bloques en orden                                                                                                              | Acciones / restricciones                                                                      |
| ---------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Publicar viaje         | `/conductor/publicar`                     | Origen; destino; fecha y hora; vehículo; asientos; paradas ordenadas; resumen de distancia, duración y peajes; costo sugerido | Agregar, subir/bajar y quitar parada; calcular; guardar PROGRAMADO; «Ruta y peajes simulados» |
| Mis viajes             | `/conductor/viajes`                       | Filtros por estado y fecha; viajes con ruta, salida, estado, cupos y reservas                                                 | Publicar; abrir detalle; acciones válidas según estado                                        |
| Editar viaje           | `/conductor/viajes/$idViaje/editar`       | Formulario del viaje; aviso a pasajeros; resumen recalculado                                                                  | Solo PROGRAMADO; guardar y notificar confirmados                                              |
| Solicitudes pendientes | `/conductor/solicitudes`                  | Filtro por viaje; pasajero; asientos; fecha de solicitud                                                                      | Aceptar / Rechazar; rechazo con motivo; actualización de cupos                                |
| Compensación           | `/conductor/viajes/$idViaje/compensacion` | Viaje completado; costo total; tramos; conductor como parte; montos redondeados por pasajero; total a cobrar                  | Registrar compensación o estado BLOQUEADO y motivo de no lucro                                |
| Comprobante            | `/comprobantes/$idPago`                   | Identificador; viaje; pasajero; monto; fecha de registro                                                                      | Imprimir; volver a compensación; acceso limitado al interesado y conductor                    |

**Esquema de publicación**

```text
Publicar viaje
[Origen]                  [Destino]
[Fecha]                   [Hora]
[Vehículo]                [Asientos]
Paradas
  1. [Dirección] [Subir] [Bajar] [Quitar]
  [+ Agregar parada]
Ruta y peajes simulados
[Distancia] [Duración] [Peajes]
[Costo total] [Costo sugerido]
[Calcular ruta] [Publicar viaje]
```

**Acciones de detalle por estado:** PROGRAMADO permite editar, cancelar e iniciar; LLENO permite cancelar e iniciar; EN_CURSO permite finalizar, no cancelar; COMPLETADO permite compensar y calificar; CANCELADO es de solo lectura. La liberación de un asiento devuelve LLENO a PROGRAMADO.

## 5. Pasajero y detalle compartido

| Pantalla               | Ruta propuesta               | Bloques en orden                                                                                                 | Acciones / restricciones                                                        |
| ---------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Buscar viajes          | `/pasajero/buscar`           | Origen; destino; fecha; hora; asientos; «Cerca de mí»; resultados                                                | Buscar; solicitar cupo; en LLENO, «Unirme a la cola de espera»                  |
| Detalle del viaje      | `/viajes/$idViaje`           | Ruta y paradas; salida; estado; conductor y reputación; vehículo; cupos; estimado por persona                    | Acciones según rol, participación y estado; enlace para reportar incidente      |
| Mis reservas           | `/pasajero/reservas`         | Filtros PENDIENTE / CONFIRMADA / RECHAZADA / CANCELADA; información de viaje; motivo si aplica; posición en cola | Cancelar PENDIENTE o CONFIRMADA; advertir penalización antes de confirmar       |
| Calificar participante | `/viajes/$idViaje/calificar` | Participante elegible; estrellas; reseña; validación                                                             | Solo COMPLETADO y con participación; pasajero → conductor, conductor → pasajero |
| Reportar incidente     | `/incidentes/nuevo`          | Viaje elegible; descripción; confirmación                                                                        | Enviar reporte; regresar al detalle                                             |

**Resultado de búsqueda**

```text
[Filtros de búsqueda]
[Cerca de mí: activado / desactivado] [Buscar]
─────────────────────────────────────────────
Origen → Campus USC
Conductor · reputación en estrellas
Fecha · hora · asientos disponibles
Costo estimado por persona
[Ver detalle] [Solicitar cupo]
─────────────────────────────────────────────
Otro viaje · LLENO
[Ver detalle] [Unirme a la cola de espera]
```

**Cancelación de reserva:** resumen del viaje → advertencia de ventana de penalización cuando aplique → «Volver» / «Confirmar cancelación». La sanción se crea solo al confirmar, no al abrir el aviso.

Si se libera un asiento, el primer usuario de la cola recibe una notificación; esa notificación no equivale a una reserva confirmada automáticamente.

## 6. Administración

| Pantalla             | Ruta propuesta                   | Bloques en orden                                                                        | Acciones                                                           |
| -------------------- | -------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Incidentes           | `/admin/incidentes`              | Indicadores; filtros por estado; tabla con viaje, reportante, fecha, estado             | Abrir incidente; en móvil, filas convertidas en elementos apilados |
| Detalle de incidente | `/admin/incidentes/$idIncidente` | Reporte; viaje; participantes; estado; resolución; sanción opcional con motivo y fechas | Pasar a revisión; resolver; descartar; registrar auditoría         |
| Auditoría            | `/admin/auditoria`               | Filtros usuario / acción / fecha; lista cronológica                                     | Consultar acciones relevantes sin editarlas                        |

```text
Incidentes
[Estado] [Fecha] [Buscar]
Viaje | Reportante | Fecha | Estado | [Abrir]
───────────────────────────────────────────
Detalle
[Descripción del reporte]
[Estado actual]
[Resolución                               ]
[Aplicar sanción: sí / no]
[Tipo] [Motivo] [Inicio] [Fin]
[Pasar a revisión] [Resolver] [Descartar]
```

## 7. Notificaciones y permisos

| Vista                | Ruta / acceso           | Contenido                                                                         |
| -------------------- | ----------------------- | --------------------------------------------------------------------------------- |
| Panel de campana     | Desde la barra superior | No leídas primero; fecha; enlace al viaje, reserva o incidente; marcar como leída |
| Notificaciones       | `/notificaciones`       | Filtro Todas / No leídas; lista; marcar como leídas                               |
| Acceso denegado      | En la ruta solicitada   | «No tienes acceso a esta sección»; volver al inicio del rol                       |
| Registro inexistente | En la ruta solicitada   | Mensaje en español; volver al listado; sin datos de otros usuarios                |

Eventos previstos: solicitud recibida, aceptación, rechazo, edición, cancelación, inicio, compensación registrada y cupo disponible en cola. Los enlaces directos comprueban tanto el rol como la pertenencia de los datos.

## 8. Estados y verificaciones previstas para las etapas posteriores

- Registro: correo institucional válido e inválido, consentimiento, contraseña y confirmación, cuenta PENDIENTE.
- Acceso: PENDIENTE, VERIFICADA, ACTIVA y SUSPENDIDA; token válido e inválido; identidad.
- Publicación: asientos entre 1 y capacidad del vehículo; campos completos; paradas ordenadas.
- Viajes y reservas: cada transición válida y cada transición inválida.
- Costos: fórmula, reparto por tramo con conductor, redondeo a $100 y bloqueo por lucro.
- Cancelación: dentro y fuera de la ventana; motivos; reservas y notificaciones relacionadas.
- Búsqueda: tolerancia horaria, proximidad y desvío con parámetros provisionales.
- Privacidad: cada usuario consulta sus datos; roles no autorizados sin acceso.
- Flujo integral: publicar → solicitar → aceptar → iniciar → finalizar → compensar.
- Revisión móvil a 360 px y escritorio, teclado, etiquetas, contraste, estados de carga, error y vacío.

Estas son verificaciones planificadas, no pruebas ejecutadas en la etapa 0.

## 9. Decisiones y límites de esta entrega

- Se mantiene React y TypeScript con el enrutador ya instalado; las pantallas se implementarán como rutas independientes en `src/routes`.
- `$idViaje`, `$idPago` e `$idIncidente` representan identificadores variables, no texto literal en la URL visible.
- Se utilizarán controles accesibles y un tema universitario consistente, con servicios separados de las pantallas y reglas puras en dominio.
- El alcance solicitado es una demostración sin backend, con memoria y persistencia local; no se habilitan servicios remotos ni correos reales. Los permisos locales son una simulación académica, no seguridad de producción.
- Parámetros provisionales centralizados: DOMINIO_CORREO, TOLERANCIA_HORARIO_MIN, DESVIO_MAXIMO_KM, RADIO_PROXIMIDAD_KM, VENTANA_PENALIZACION_MIN y PRECIO_GALON. No se fijan cifras nuevas en esta etapa.
- El archivo recibido enumera RF-001 a RF-032 pero no incluye su definición individual. La trazabilidad exacta por RF requiere ese catálogo; no se inventará la correspondencia.
- No se crean ni cambian ramas desde este entorno; la entrega se guarda en la rama conectada. El esquema main/develop/feature deberá organizarse fuera de esta sesión si la rúbrica lo exige.
- No hay despliegue público ni cobertura medida todavía. La documentación final y el guion de 10–12 minutos pertenecen a las etapas posteriores.
