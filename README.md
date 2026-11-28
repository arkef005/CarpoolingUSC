# Carpooling USC

Aplicación académica de transporte compartido para la comunidad de la Universidad Santiago de Cali.

https://carpoolingusc.lovable.app/

## Qué se puede hacer

- **Conductor:** publicar viajes (origen, destino, fecha, hora, cupos y aporte) y aceptar o rechazar solicitudes con motivo.
- **Pasajero:** buscar viajes por origen y destino, solicitar cupo, ver el estado de su reserva y recibir notificaciones cuando cambie.
- **Reportes:** cualquier usuario reporta un viaje o un usuario. El administrador los filtra y ordena por estado y fecha, cambia su estado (pendiente, en revisión, resuelto) y responde; la respuesta llega como notificación a los involucrados y queda en su historial.
- **Celular:** diseño pensado primero para pantallas pequeñas, con menú inferior por rol. Se puede añadir a la pantalla de inicio (Compartir → «Añadir a pantalla de inicio» en iPhone, o menú → «Instalar aplicación» en Android). Requiere conexión a internet.

No hay servidor: todo se guarda en el navegador y lo comparten las tres cuentas de demostración, así se puede cambiar de rol y probar el flujo completo. Los datos no se sincronizan entre dispositivos y los permisos son una simulación académica.

## Ejecutar localmente

Requisitos: Node.js 22 o superior y npm.

```sh
npm install
npm run dev
```

Abrir la dirección que indique el servidor. Para verificar las pruebas:

```sh
npm test
```

## Cuentas de demostración

Desde la primera pantalla, elegir una cuenta sin contraseña:

| Perfil        | Cuenta         | Correo                    |
| ------------- | -------------- | ------------------------- |
| Conductor     | Daniel Rojas   | daniel.rojas@usc.edu.co   |
| Pasajero      | Camila Torres  | camila.torres@usc.edu.co  |
| Administrador | Mariana Vargas | mariana.vargas@usc.edu.co |

Daniel también tiene perfil de pasajero. El menú de cuenta permite alternar únicamente perfiles habilitados. «Restablecer datos de ejemplo» restaura los datos y cierra la sesión actual, previa confirmación.

## Estructura (explicación sencilla)

Piensa en la aplicación como tres capas:

1. **Pantallas** (`src/routes` y `src/components/carpooling`): lo que ve la persona. No contienen reglas; solo muestran datos y llaman a los servicios.
2. **Servicios** (`src/services`): las reglas. Por ejemplo, `movilidadService.ts` decide si un viaje tiene cupo, descuenta el asiento al aceptar y envía las notificaciones.
3. **Datos** (`src/data/seed.ts` y `src/services/store.ts`): los datos de ejemplo y el lugar donde se guardan en el navegador.

Si en el futuro se agrega un servidor real, solo cambian los servicios y el almacén; las pantallas siguen igual.

Detalle de carpetas:

- `src/routes`: pantallas independientes y metadatos.
- `src/components/carpooling`: interfaz, navegación y controles.
- `src/services`: almacenamiento, sesión y consultas del usuario.
- `src/domain`: modelos y formato de datos.
- `src/data/seed.ts`: cuentas, vehículos, viajes, reservas y registros precargados.
- `src/config.ts`: parámetros provisionales centralizados.
- `src/tests`: pruebas de la etapa.
- `docs`: esquemas y entregables académicos.

## Parámetros provisionales

| Parámetro                | Valor       |
| ------------------------ | ----------- |
| DOMINIO_CORREO           | @usc.edu.co |
| TOLERANCIA_HORARIO_MIN   | 30 minutos  |
| DESVIO_MAXIMO_KM         | 3 km        |
| RADIO_PROXIMIDAD_KM      | 2 km        |
| VENTANA_PENALIZACION_MIN | 60 minutos  |
| PRECIO_GALON             | $16.000 COP |

Son valores de trabajo, no políticas aprobadas. Los cálculos y validaciones correspondientes se implementarán en sus etapas.

## Llevar el código a GitHub

El código puede descargarse y subirse a un repositorio propio. La descarga preparada para esta etapa excluye dependencias, archivos generados y metadatos del repositorio.

1. Crear un repositorio vacío en GitHub, sin README adicional.
2. Descomprimir el código y abrir una terminal en la carpeta.
3. Ejecutar los siguientes comandos, reemplazando `TU_USUARIO` y `TU_REPOSITORIO` por los propios:

```sh
git init
git add .
git commit -m "feat: estructura y modo demostracion de Carpooling USC"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin main
```
