import Link from "next/link";
import { BrandMark } from "@quilla/ui";
import { AuthForm } from "../../components/auth-form";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ journey?: string }>;
}) {
  const { journey } = await searchParams;
  return (
    <main className="auth-page">
      <section className="auth-aside">
        <a href="/">
          <BrandMark name="B2B Events" />
        </a>
        <div className="auth-aside-card">
          <strong>Área de clientes</strong>
          <h2>
            La fiesta de tu boda
            <br />
            empieza aquí.
          </h2>
          <p>
            Crea tu cuenta para enviar tu solicitud, revisar el presupuesto y
            coordinar cada detalle con el equipo de B2B Events.
          </p>
        </div>
        <small>B2B Events · DJ, sonido, iluminación y música en directo</small>
      </section>
      <section className="auth-sheet">
        <p className="eyebrow">Tu área de cliente</p>
        <h1>Organiza la fiesta de tu boda.</h1>
        <AuthForm register journey={journey} />
        <p className="muted">
          Al crear tu cuenta aceptas las{" "}
          <Link href="/condiciones">condiciones del servicio</Link> y conoces la{" "}
          <Link href="/privacidad">política de privacidad</Link>.
        </p>
      </section>
    </main>
  );
}
