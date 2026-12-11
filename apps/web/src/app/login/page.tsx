import { BrandMark } from "@quilla/ui";
import { installationId } from "@quilla/database";
import { repository } from "../../server/container";
import { AuthForm } from "../../components/auth-form";

/** The door shows the business behind it; before setup there is none to show. */
function business() {
  try {
    return repository.brand(installationId);
  } catch {
    return undefined;
  }
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string; journey?: string }>;
}) {
  const { demo, journey } = await searchParams;
  const brand = business();
  return (
    <main className="auth-page">
      <section className="auth-aside">
        <a href="/">
          <BrandMark name="B2B Events" />
        </a>
        <div className="auth-aside-card">
          <strong>B2B Events · Bodas &amp; Fiestas</strong>
          <h2>Tu boda, producida sin límites.</h2>
          <p>
            {brand?.tagline ??
              "Presupuestos, escaletas musicales y mensajes con tu equipo en un mismo lugar."}
          </p>
        </div>
        <small>
          B2B Events · tarifas orientativas · sin cobros en línea
        </small>
      </section>
      <section className="auth-sheet">
        <p className="eyebrow">Bienvenido a B2B Events</p>
        <h1>Entra en tu cuenta</h1>
        <AuthForm demo={demo} journey={journey} />
      </section>
    </main>
  );
}
