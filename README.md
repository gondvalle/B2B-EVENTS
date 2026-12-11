# DJ para bodas, fiestas y eventos

Adaptación personal de Quilla para presentar servicios de DJ, recibir solicitudes de eventos, preparar presupuestos y conversar con clientes. La web no ofrece pagos con tarjeta. Los precios que aparecen ahora son ejemplos orientativos; comprueba y cambia los importes antes de compartir el sitio.

DJ para bodas, fiestas privadas y eventos de empresa. Consulta disponibilidad y solicita un presupuesto sin realizar pagos en línea.

## Arranque local

Necesitas Node 22.23.3 o posterior de la línea 22 y pnpm 11.3.

```sh
pnpm install --frozen-lockfile
pnpm db:setup
pnpm dev
```

Abre <http://localhost:3210>. Para entrar al panel de gestión:

- Correo: `delvalle@quilla.test`
- Contraseña: `gonzalo2026`

El panel empieza vacío para que las solicitudes nuevas sean las tuyas. La portada permite elegir tipo y fecha del evento y continuar al formulario de solicitud. La tarifa base se puede ajustar desde **Adáptalo a tu negocio**. El precio definitivo debe confirmarse con el cliente, porque depende de horas, desplazamiento y equipo.

`pnpm db:setup` solo prepara el negocio DJ en una instalación nueva. Si ya habías iniciado la aplicación con los datos marítimos originales, `pnpm db:reset` la prepara de nuevo, pero **borra las bases de datos locales y el historial de esa instalación**.

## El formulario pregunta

Tipo y fecha del evento, lugar, ciudad, invitados aproximados, horas de sesión, estilo musical, equipo necesario, datos de contacto y detalles adicionales. Enviar la solicitud no confirma disponibilidad ni reserva la fecha. La confirmación y las condiciones se acuerdan directamente con el DJ.

Los precios incluidos son únicamente valores de muestra: boda 650 €, fiesta privada 350 €, evento de empresa 500 € y otro evento 400 €. No son tarifas recomendadas ni reflejan tus precios reales. Actualízalos en el editor de producto antes de usar la web con clientes.

## Personalización pendiente

La plantilla permite editar el nombre y la marca del negocio, las preguntas, los precios orientativos y las condiciones. Antes de publicar, añade tu nombre artístico, descripción, zona de desplazamiento, enlaces a redes, fotos o vídeos propios y contacto real. Revisa también las páginas de privacidad y condiciones con tus datos y con asesoramiento adecuado; la instalación original contiene textos de ejemplo que no sirven como documento legal final.

Esta copia conserva el código, arquitectura y licencia MIT del proyecto original. La documentación técnica y las demás plantillas de Quilla siguen en `docs/`.
