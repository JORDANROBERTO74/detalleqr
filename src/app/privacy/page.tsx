import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacidad',
  description: 'Qué datos recoge DetalleQR, para qué los usa, con quién los comparte y cómo ejercer tus derechos.',
}

const CONTACT = 'privacidad@detalleqr.app'

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <Link href="/" className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        DetalleQR
      </Link>
      <h1 className="mt-4 font-serif text-4xl tracking-tight">Privacidad</h1>
      <p className="mt-2 text-sm text-muted-foreground">Última actualización: noviembre de 2026.</p>

      <div className="mt-8 flex flex-col gap-6 text-sm leading-7 text-muted-foreground">
        <section>
          <h2 className="text-base font-semibold text-foreground">Qué datos recogemos</h2>
          <p>
            Tu nombre y correo al crear la cuenta. El contenido que subes a una carta: textos, fotos y, si lo
            añades, un video. Los datos técnicos mínimos para que el servicio funcione (sesión, preferencia de
            tema y registros de error).
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Para qué los usamos</h2>
          <p>
            Para mostrar tu carta a quien tenga el enlace o escanee el QR, enviarte correos del servicio
            (bienvenida, recuperación de contraseña y confirmación de pago) y atender soporte. No usamos tus
            fotos ni tus textos para publicidad ni para entrenar modelos.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Con quién los compartimos</h2>
          <p>
            Con los proveedores necesarios para prestar el servicio: Supabase (base de datos, autenticación y
            almacenamiento de archivos), Stripe (pago; no vemos ni guardamos los datos de tu tarjeta), Resend
            (correos) y Vercel (alojamiento). No vendemos datos personales.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Cuánto tiempo los guardamos</h2>
          <p>
            Las cartas sin pagar se eliminan a los 14 días, junto con sus archivos. Una carta publicada se
            conserva mientras la cuenta exista o hasta que pidas borrarla. Los registros de pago se conservan
            por obligaciones contables.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Tus derechos</h2>
          <p>
            Puedes borrar tu cuenta desde <strong className="font-semibold text-foreground">Ajustes → Eliminar mi cuenta</strong>,
            que elimina también las cartas y sus archivos. Para cualquier otra solicitud escribe a{' '}
            <a href={`mailto:${CONTACT}`} className="font-semibold text-foreground underline underline-offset-4">
              {CONTACT}
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Cookies</h2>
          <p>
            Solo usamos cookies necesarias: la de sesión y la de tema. No hay cookies publicitarias ni de
            seguimiento de terceros.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Menores</h2>
          <p>El servicio es para personas mayores de 18 años. Si eres menor, necesitas la autorización de tu tutor.</p>
        </section>
      </div>
    </main>
  )
}
