import { LegalPage, businessName } from "../../components/legal";

export const metadata = { title: "Condiciones del servicio" };
export const dynamic = "force-dynamic";
export default function Page() {
  const name = businessName();
  return (
    <LegalPage
      title="Condiciones del servicio"
      other={{ href: "/privacidad", label: "Política de privacidad" }}
      intro={`Estas condiciones son un borrador para la web de servicios de DJ ${name}. Aquí puedes enviar solicitudes para bodas, fiestas y otros eventos y conversar sobre un presupuesto. Deben completarse y revisarse antes de ofrecer el servicio al público.`}
      sections={[
        {
          title: "Quiénes somos",
          body: [
            `El titular del servicio es [nombre legal o nombre artístico], con domicilio en [dirección], NIF [NIF] y correo de contacto [correo]. Completa estos datos antes de publicar la web.`,
            "La web permite solicitar disponibilidad y recibir una propuesta. Enviar una solicitud no confirma que la fecha esté libre ni constituye una reserva.",
          ],
        },
        {
          title: "Tu cuenta",
          body: [
            "Para solicitar el servicio, proporciona datos correctos y actualizados. Protege tu contraseña y avisa al titular si crees que alguien más puede acceder a tu cuenta.",
          ],
        },
        {
          title: "Presupuestos y contratación",
          body: [
            "Los precios publicados en esta adaptación son orientativos y pueden no incluir desplazamiento, horas adicionales o equipo especial. La propuesta final debe indicar claramente el alcance, el importe y su vigencia.",
            "No se cobra ni se confirma una reserva desde esta web. La fecha solo se considera reservada cuando el DJ confirma la disponibilidad y ambas partes aceptan por escrito las condiciones acordadas.",
          ],
        },
        {
          title: "Precio y pagos",
          body: [
            "Esta web no procesa pagos en línea. El presupuesto debe especificar el precio, impuestos aplicables, forma y calendario de pago, cancelaciones y cualquier señal que se acuerde directamente con el DJ.",
          ],
        },
        {
          title: "Cambios y cancelaciones",
          body: [
            "Completa las condiciones de cancelación, cambios de fecha, sustitución del DJ y devolución de cualquier señal antes de ofrecer el servicio.",
          ],
        },
        {
          title: "El día del evento",
          body: [
            "Acordad previamente horarios de montaje y desmontaje, acceso al lugar, requisitos técnicos, pausas, horas extra y un contacto para el día del evento.",
          ],
        },
        {
          title: "Uso adecuado",
          body: [
            "No uses el servicio para dar datos falsos, intentar un fraude, acceder a cuentas ajenas ni afectar su funcionamiento. Podemos suspender una cuenta si ocurre.",
          ],
        },
        {
          title: "Responsabilidad",
          body: [
            "Hacemos lo posible por que el servicio funcione de forma continua, pero puede haber interrupciones por mantenimiento o causas ajenas. No respondemos de daños que no deriven de nuestra actuación, salvo lo que la ley no permita limitar.",
          ],
        },
        {
          title: "Reclamaciones",
          body: [
            "Para consultas o reclamaciones escribe a [correo de atención al cliente]. Completa cualquier información adicional obligatoria para tu actividad.",
          ],
        },
        {
          title: "Ley aplicable",
          body: [
            "Estas condiciones se rigen por la ley española. Para cualquier conflicto, y si eres consumidor, podrás acudir a los juzgados de tu domicilio. Fecha de la última revisión: [fecha].",
          ],
        },
      ]}
    />
  );
}
