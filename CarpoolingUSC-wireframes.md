# Carpooling USC — Wireframes actualizados

**Versión 3 · Entrega actual de la etapa 2**

Documento de estructura y navegación de bajo detalle, actualizado para reflejar las pantallas existentes. Sustituye los esquemas de la etapa 0 como referencia de la entrega actual. No incorpora pantallas nuevas ni modifica la aplicación.

## 1. Identidad y alcance

- Comunidad de la Universidad Santiago de Cali; interfaz en español y estilo universitario sobrio.
- Logo USC en encabezado, acceso e íconos de instalación y pestaña.
- Tres cuentas de demostración: Daniel Rojas (Conductor), Camila Torres (Pasajero) y Mariana Vargas (Administrador).
- Datos compartidos entre las cuentas dentro del mismo navegador. Cambiar de cuenta conserva viajes, solicitudes, reportes y respuestas.
- Sin servicios remotos, correos reales ni sincronización entre dispositivos. Los permisos son una simulación académica, no seguridad de producción.
- Instalación mediante manifiesto: nombre «Carpooling USC», logo USC, azul institucional y modo independiente (`standalone`). La opción de añadir a inicio depende del navegador; no hay modo sin conexión ni botón de instalación propio.
- Fechas dd/mm/aaaa, horas de 24 h y montos en pesos colombianos.

## 2. Marco general

### Escritorio

```text
┌──────────────────────────────────────────────────────────────────┐
│ Logo USC + Carpooling USC | Secciones del rol | Rol | Campana | Yo │
├──────────────────────────────────────────────────────────────────┤
│ Título y subtítulo                         Acción, cuando aplica  │
│ Filtros / formulario / resultados                                 │
│ Contenido de la pantalla                                          │
├──────────────────────────────────────────────────────────────────┤
│ Carpooling USC · Comunidad que comparte el camino                 │
└──────────────────────────────────────────────────────────────────┘
```

### Celular, referencia de 360 px

```text
┌────────────────────────────────────┐
│ Logo USC + nombre    Campana | Yo  │
├────────────────────────────────────┤
│ Título y subtítulo                 │
│ Acción principal, cuando aplica    │
│ Campos y filtros apilados          │
│ Resultado / formulario             │
│ Botones amplios                    │
│ Más resultados                     │
├────────────────────────────────────┤
│ Inicio | Sección 2 | Sección 3 | Más│
└────────────────────────────────────┘
```

El contenido deja espacio para la barra inferior. Los diálogos extensos permiten desplazamiento interno. En escritorio, las listas y el inicio aprovechan columnas; en celular se apilan.

| Rol | Navegación principal / inferior |
| --- | --- |
| Conductor | Inicio · Mis viajes · Solicitudes · Más |
| Pasajero | Inicio · Buscar viajes · Mis reservas · Más |
| Administrador | Inicio · Incidentes · Auditoría · Más |

**Nota de nombres actuales:** el enlace administrativo sigue diciendo «Incidentes», pero la pantalla que abre se titula «Reportes».

### Menú «Más» / perfil

```text
┌────────────────────────────────────┐
│ Mi cuenta                          │
│ Iniciales, nombre y correo         │
│ Mi perfil                          │
│ Historial                          │
│ Notificaciones                     │
│ Mis reportes                       │
│ Cuentas de demostración            │
│ [Entrar como Conductor]            │
│ [Entrar como Pasajero]             │
│ [Entrar como Administrador]        │
│ Perfil activo, si tiene varios     │
│ [Cerrar sesión]                    │
└────────────────────────────────────┘
```

Cambiar de cuenta de demostración no equivale a otorgar un rol nuevo al usuario. El selector de perfil activo solo muestra sus perfiles habilitados.

## 3. Mapa de navegación actual

```text
Acceso (/acceso)
 ├─ Entrar como Conductor → Inicio (/)
 │   ├─ Mis viajes → Publicar viaje → Mis viajes
 │   │   └─ Ver viaje → Diálogo de detalle → Mis reportes
 │   └─ Solicitudes → Aceptar / Rechazar con motivo
 ├─ Entrar como Pasajero → Inicio (/)
 │   ├─ Buscar viajes → Ver viaje / Solicitar cupo
 │   └─ Mis reservas → Consultar estado
 └─ Entrar como Administrador → Inicio (/)
     ├─ Incidentes → Reportes → Revisar reporte
     │   └─ Cambiar estado + respuesta → Guardar
     └─ Auditoría

Todos los roles
 ├─ Campana → Panel → Notificaciones
 └─ Más → Perfil / Historial / Mis reportes / Cambiar cuenta / Salir
          └─ Mis reportes → Crear reporte / Ver historial
```

## 4. Pantallas y rutas implementadas

| Pantalla | Ruta | Bloques y acciones |
| --- | --- | --- |
| Acceso | `/acceso` | Logo; foto universitaria; nombre de la app; tres cuentas; restablecimiento con confirmación. |
| Inicio por rol | `/` | Saludo y fecha; foto; acceso del rol; tres indicadores; viajes o incidentes; ruta ilustrativa del campus; últimas novedades. Sin sesión muestra acceso. |
| Mis viajes | `/conductor/viajes` | Publicar viaje; filtro de estado; viajes propios; Ver viaje. |
| Publicar viaje | `/conductor/publicar` | Origen, destino, fecha, hora, cupos y aporte; errores; Volver / Publicar viaje. |
| Solicitudes pendientes | `/conductor/solicitudes` | Pasajero, ruta, fecha, hora, asientos y estado; Aceptar solicitud / Rechazar. |
| Viajes disponibles | `/pasajero/buscar` | Origen, destino y estado; resultados futuros; Ver viaje / Solicitar cupo. |
| Mis reservas | `/pasajero/reservas` | Ruta, fecha, hora, asientos y estado de cada reserva. |
| Reportes administrativos | `/admin/incidentes` | Crear reporte; filtro de estado y orden; todos los reportes; Revisar reporte. |
| Auditoría | `/admin/auditoria` | Tabla con usuario, acción, fecha y hora. Solo consulta. |
| Mi perfil | `/perfil` | Nombre, rol institucional, reputación, correo, carné, estado de cuenta, identidad y vehículo si corresponde. Solo consulta. |
| Historial | `/historial` | Viajes relacionados con la cuenta; filtro de estado; Historial de reportes con respuestas. |
| Notificaciones | `/notificaciones` | Mensaje, fecha y hora; Marcar como leída. |
| Mis reportes | `/reportes` | Crear reporte; filtro de estado y orden; reportes relacionados con la cuenta; Ver historial. |

El detalle de viaje y los formularios de reportes se abren en diálogos, no en rutas adicionales.

## 5. Acceso e inicio

### Acceso

```text
[Logo USC] Carpooling USC
┌────────────────────────────────────┐
│ Foto universitaria                 │
│ Carpooling USC                     │
│ Texto sobre compartir el camino    │
└────────────────────────────────────┘
Bienvenido a tu comunidad
Acceso de demostración
[Conductor · Daniel Rojas]
[Entrar como Conductor]
[Pasajero · Camila Torres]
[Entrar como Pasajero]
[Administrador · Mariana Vargas]
[Entrar como Administrador]
[Restablecer datos de ejemplo]
```

Restablecer abre una confirmación: se borran los cambios locales y vuelven los datos de ejemplo. Acciones: «Volver» / «Restablecer». No hay campos de correo y contraseña, registro ni recuperación en la entrega actual.

### Inicio

```text
Hola, [nombre]                    Fecha
[Foto universitaria + texto + enlace del rol]
[Indicador 1] [Indicador 2] [Indicador 3]
[Próximos viajes / viajes disponibles / incidentes]
[Ver todos]
[Elementos de la lista]
[Ruta ilustrativa al campus Pampalinda]
[Últimas novedades]
[Mensajes de comunidad]
```

La ruta del campus es ilustrativa: no representa seguimiento GPS ni un mapa interactivo.

## 6. Flujo del conductor

### Publicar viaje

```text
Publicar viaje
[Origen                             ]
[Destino                            ]
[Fecha de salida] [Hora de salida   ]
[Cupos          ] [Aporte (COP)     ]
[Errores, si corresponde]
[Volver]             [Publicar viaje]
```

En celular los pares de campos se adaptan al ancho disponible. Origen y destino son obligatorios; salida futura; cupos entre uno y la capacidad del vehículo del conductor; aporte no negativo. Al guardar se crea un viaje programado y se vuelve a «Mis viajes».

### Mis viajes y detalle

```text
Mis viajes                  [Publicar viaje →]
[Estado del viaje]
┌────────────────────────────────────┐
│ Fecha                       Estado │
│ Origen → Destino                   │
│ Hora · cupos disponibles · km      │
│ Conductor · reputación [Ver viaje] │
│ Aporte por pasajero, si existe     │
└────────────────────────────────────┘
```

«Ver viaje» abre: estado, ruta, fecha/hora, conductor, vehículo, placa, cupos disponibles/totales, costo total, distancia, duración, paradas y aviso de ruta/peajes simulados. Incluye «Reportar viaje o usuario» y «Cerrar». El enlace de reporte abre la lista de reportes; el viaje se elige en el formulario.

### Solicitudes

```text
Solicitudes pendientes
┌────────────────────────────────────┐
│ Pasajero                 Pendiente │
│ Origen → Destino                   │
│ Fecha · hora · asientos            │
│ [Aceptar solicitud] [Rechazar]     │
└────────────────────────────────────┘
Rechazar → diálogo
[Motivo del rechazo                 ]
[Volver]          [Confirmar rechazo]
```

Aceptar descuenta los asientos y confirma la reserva; rechazar exige motivo. El pasajero recibe una notificación del cambio. La lista muestra solicitudes pendientes que no están en cola.

## 7. Flujo del pasajero

### Buscar y solicitar

```text
Viajes disponibles
[Origen] [Destino]
[Estado del viaje]
┌────────────────────────────────────┐
│ Fecha                       Estado │
│ Origen → Destino                   │
│ Hora · cupos · distancia           │
│ Conductor · reputación [Ver viaje] │
│ Aporte por pasajero                │
│ [Solicitar cupo]                   │
└────────────────────────────────────┘
[Solicitud enviada / error]
```

Los filtros se aplican al cambiar los campos; no hay botón «Buscar». La búsqueda usa coincidencias de texto de origen/destino y solo muestra salidas futuras. Se solicita un cupo por acción. Solicitar no descuenta el asiento: queda pendiente hasta que el conductor acepte. Una solicitud pendiente o confirmada aparece como estado en la tarjeta, en lugar del botón. El botón se deshabilita si el viaje no está programado, no tiene cupos o ya salió.

### Mis reservas

```text
Mis reservas
┌────────────────────────────────────┐
│ Origen           Estado de reserva │
│ Origen → Destino                   │
│ Fecha · hora · asientos            │
│ En cola de espera, si el dato existe│
└────────────────────────────────────┘
```

Se muestran estados guardados como pendiente, confirmada, rechazada o cancelada. Esta pantalla no incluye filtro, botón de cancelación ni formulario para entrar en cola en la entrega actual.

## 8. Reportes y respuestas

### Lista de reportes

```text
Mis reportes / Reportes
[Crear reporte]
[Estado: Todos / Pendiente / En revisión / Resuelto]
[Orden: Más recientes / Más antiguos / Por estado]
┌────────────────────────────────────┐
│ Fecha y hora                Estado │
│ Descripción                        │
│ Viaje / usuario relacionado        │
│ Última respuesta, si existe        │
│ [Ver historial / Revisar reporte]  │
└────────────────────────────────────┘
```

Los usuarios ven los reportes relacionados con su cuenta; el administrador consulta todos desde «Incidentes».

### Crear reporte — todos los roles

```text
┌────────────────────────────────────┐
│ Crear reporte                      │
│ [Viaje (opcional)]                │
│ [Usuario (opcional)]              │
│ [Descripción                     ]│
│ [Error, si corresponde]           │
│ [Volver]          [Enviar reporte]│
└────────────────────────────────────┘
```

Se selecciona al menos un viaje o usuario y se escribe una descripción. Al enviarlo se guarda como pendiente.

### Revisar / historial del reporte

```text
┌────────────────────────────────────┐
│ Revisar reporte / Historial        │
│ Descripción y estado actual        │
│ Historial: estado, respuesta, fecha│
│ Solo administrador:                │
│ [Nuevo estado]                     │
│ [Respuesta a los involucrados    ] │
│ [Cerrar]       [Guardar respuesta] │
└────────────────────────────────────┘
```

El administrador elige pendiente, en revisión o resuelto y guarda una respuesta. El cambio queda en el historial y genera notificaciones para los involucrados. El usuario consulta las respuestas, sin controles para modificarlas. No hay formulario de sanción en este diálogo.

## 9. Notificaciones, perfil e historial

```text
Campana → panel
[Notificaciones] [Cerrar]
[Mensajes de la cuenta]
[Ver todas las notificaciones →]

Notificaciones
[Mensaje]
[Fecha · hora] [Marcar como leída, si corresponde]
```

La campana muestra un punto cuando hay mensajes no leídos, no un contador numérico. Las notificaciones son internas a la aplicación; no son avisos del sistema del celular.

**Mi perfil:** datos de identidad y reputación, estado de cuenta y vehículo del conductor. Sin edición de datos en esta entrega.

**Historial:** lista de viajes relacionados con la cuenta y filtro de estado; debajo, historial de reportes con filtro, orden y acceso a respuestas.

**Auditoría:** usuario, acción, fecha y hora; sin botones de edición ni filtros propios.

## 10. Estados comunes

- Carga inicial: bloques de espera mientras se recuperan los datos del navegador.
- Sin sesión: «Inicia sesión para continuar» y «Ir al acceso»; en inicio se muestra el acceso.
- Rol o cuenta no permitidos: «No tienes acceso a esta sección» y regreso al inicio.
- Sin resultados: mensajes específicos para viajes, solicitudes, reservas, reportes y notificaciones.
- Formularios: errores junto al campo o mensaje del servicio; no se guarda una acción inválida.
- Error al recuperar datos: aviso y acción para restablecer los datos de ejemplo.

## 11. Recorrido de demostración

1. Entrar como Conductor y publicar un viaje con salida futura.
2. Abrir «Más» y entrar como Pasajero sin restablecer los datos.
3. Buscar el viaje por origen/destino y solicitar cupo.
4. Consultar el estado pendiente en «Mis reservas».
5. Cambiar a Conductor y aceptar desde «Solicitudes».
6. Volver a Pasajero: comprobar reserva confirmada y notificación.
7. Crear un reporte sobre el viaje o usuario desde «Mis reportes».
8. Cambiar a Administrador, abrir «Incidentes», filtrar y revisar el reporte.
9. Cambiar estado, escribir respuesta y guardar.
10. Volver a la cuenta involucrada y consultar la notificación y el historial del reporte.

## 12. Diferencias frente al esquema inicial

La etapa 0 incluía propuestas que **no están implementadas** en esta entrega: registro y verificación de correo, validación de identidad, recuperación de contraseña, edición de perfil/vehículo, edición/cancelación/inicio/finalización de viajes, formulario de paradas, cálculo interactivo de ruta, búsqueda por proximidad o tolerancia horaria, ingreso a cola, cancelación de reservas con sanciones, compensación, comprobantes y calificaciones.

Los estados, paradas o datos de costos de ejemplo que se muestran no implican que existan controles para ejecutar esos procesos. El detalle del viaje y la revisión del reporte ahora son diálogos. Esta revisión documenta lo existente, no autoriza ni inicia otra etapa.
