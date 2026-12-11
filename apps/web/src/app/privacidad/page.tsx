import { LegalPage, businessName } from "../../components/legal";

export const metadata = { title: "Política de privacidad" };
export const dynamic = "force-dynamic";
export default function Page() {
  const name = businessName();
  return (
    <LegalPage
      title="Política de privacidad"
      other={{ href: "/condiciones", label: "Condiciones del servicio" }}
      intro={`Aquí explicamos qué datos personales trata ${name}, para qué los usa y qué derechos tienes. Está escrita con el Reglamento general de protección de datos (RGPD) y la Ley Orgánica 3/2018 en mente.`}
      sections={[
        {
          title: "Quién es el responsable",
          body: [
            `El responsable del tratamiento será la persona o negocio que gestione ${name}: [nombre legal], NIF [NIF], domicilio [dirección] y correo de privacidad [correo]. Completa estos datos antes de publicar la web.`,
            "Si hemos nombrado un delegado de protección de datos, su contacto es [contacto del delegado, o «no aplica»].",
          ],
        },
        {
          title: "Qué datos tratamos",
          body: [
            [
              "Datos de la cuenta: nombre, correo electrónico y contraseña (guardada de forma cifrada).",
              "Datos de la solicitud de evento: fecha, lugar, ciudad, horario, tipo de celebración, estilo musical y equipo solicitado.",
              "Datos de contacto: nombre, correo electrónico y teléfono.",
              "Mensajes y archivos que decidas compartir para organizar el evento.",
              "Datos técnicos mínimos para que la sesión funcione y para la seguridad del servicio.",
            ],
            "No incluyas datos sensibles de invitados u otras personas en la solicitud.",
          ],
        },
        {
          title: "Para qué y con qué base legal",
          body: [
            [
              "Responder a tu solicitud de disponibilidad y preparar una propuesta para tu evento.",
              "Mantener tu cuenta y las conversaciones relacionadas con la organización del evento.",
              "Cumplir las obligaciones legales aplicables al negocio.",
              "Mantener la seguridad y mejorar el servicio con datos agregados: interés legítimo (artículo 6.1.f).",
            ],
            "No usamos tus datos para decisiones automatizadas con efectos jurídicos ni para publicidad de terceros.",
          ],
        },
        {
          title: "Cuánto tiempo los conservamos",
          body: [
            "Mientras mantengas tu cuenta y durante los plazos en los que podamos tener responsabilidades legales. Después, los bloqueamos y los borramos. Plazo orientativo: [plazo, por ejemplo cinco años desde el fin del contrato].",
          ],
        },
        {
          title: "Con quién los compartimos",
          body: [
            "Solo con quien hace falta para prestarte el servicio:",
            [
              "Proveedores técnicos necesarios para alojar la web y gestionar mensajes: [completar con proveedores reales].",
              "Administraciones, jueces y autoridades cuando una ley nos obliga.",
            ],
            "Si algún proveedor trata datos fuera del Espacio Económico Europeo, lo hacemos con garantías adecuadas, como las cláusulas contractuales tipo de la Comisión Europea.",
          ],
        },
        {
          title: "Tus derechos",
          body: [
            "Puedes pedirnos acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad de tus datos, y retirar un consentimiento cuando lo hayas dado. Escríbenos a [correo de contacto de privacidad] indicando qué quieres; te responderemos en un mes como máximo.",
            "Si crees que no hemos tratado bien tus datos, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).",
          ],
        },
        {
          title: "Cookies y almacenamiento",
          body: [
            "Usamos solo lo imprescindible: una cookie para mantener tu sesión iniciada y una preferencia para recordar si prefieres el tema claro u oscuro. No usamos cookies de publicidad ni de seguimiento de terceros.",
          ],
        },
        {
          title: "Seguridad",
          body: [
            "El acceso a solicitudes y conversaciones se limita según el tipo de cuenta. Completa esta sección con las medidas reales que adoptes para proteger los datos.",
          ],
        },
        {
          title: "Cambios en esta política",
          body: [
            "Si la cambiamos de forma relevante, te lo avisaremos en el servicio o por correo. Fecha de la última revisión: [fecha].",
          ],
        },
      ]}
    />
  );
}
