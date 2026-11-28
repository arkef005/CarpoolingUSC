# Carpooling USC — Etapa 1

## Entrega

- Tema universitario sobrio y navegación en escritorio y móvil.
- Acceso de demostración como conductor, pasajero o administrador.
- Cambio entre perfiles habilitados sin cambiar de cuenta.
- Datos precargados: 3 conductores, 4 pasajeros activos, 1 administrador, 1 cuenta suspendida, 2 vehículos, 8 viajes, reservas en todos los estados, compensaciones, calificación y 2 incidentes.
- Persistencia local de datos y sesión, con restablecimiento mediante confirmación.
- Inicio personalizado por rol; listas de consulta, perfil, historial y notificaciones.
- Parámetros provisionales y modelos separados de las pantallas.
- Instrucciones para ejecución local y publicación del código en GitHub en el README.

## Verificación

16 pruebas automatizadas aprobadas: datos de ejemplo, sesión, cambio de rol, acceso no autorizado, cuenta suspendida, consultas de datos propios, restablecimiento, formato monetario y hora colombiana, y ruta de inicio.

Se verificó en la aplicación el acceso de los tres roles, las páginas de navegación, el detalle de viaje, la persistencia tras recargar, el cambio de perfil, el bloqueo de administración para estudiantes y el restablecimiento. Vista móvil a 360 px sin desborde horizontal y vista de escritorio revisadas.

## Límites de esta etapa

Las pantallas de viajes, solicitudes, reservas e incidentes son de consulta. No se implementan todavía registro con contraseña, publicación de viajes, aceptación de solicitudes, reservas nuevas, cálculo de compensación ni resolución de incidentes. La campana abre notificaciones de ejemplo; marcar como leídas corresponde a la etapa transversal posterior.

No hay correos reales ni backend. Los permisos locales son una simulación académica y no protegen datos en producción. No se ha publicado la aplicación ni creado un repositorio externo.
