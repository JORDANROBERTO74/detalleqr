import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Términos',
  description: 'Condiciones de uso de DetalleQR: cuenta, contenido, pago, disponibilidad y responsabilidad.',
}

const CONTACT = 'hola@detalleqr.app'

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <Link href="/" className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        DetalleQR
      </Link>
      <h1 className="mt-4 font-serif text-4xl tracking-tight">Términos</h1>
      <p className="mt-2 text-sm text-muted-foreground">Última actualización: noviembre de 2026.</p>

      <div className="mt-8 flex flex-col gap-6 text-sm leading-7 text-muted-foreground">
        <section>
          <h2 className="text-base font-semibold text-foreground">Qué es DetalleQR</h2>
          <p>
            Una herramienta para crear una página personal con fotos, textos y video, y compartirla mediante un
            enlace y un código QR. No es una red social ni un servicio de almacenamiento genérico.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Tu cuenta</h2>
          <p>
            Necesitas una cuenta con correo y contraseña. Debes usar datos veraces y mantener la contraseña a
            salvo. Eres responsable de lo que ocurra desde tu cuenta.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Tu contenido</h2>
          <p>
            Las fotos, textos y videos son tuyos. Nos das permiso solo para alojarlos y mostrarlos a quien abra
            tu enlace. Puedes editar o despublicar la carta cuando quieras.
          </p>
          <p>
            No está permitido subir contenido ilegal, de terceros sin permiso, sexual explícito, violento o que
            vulnere derechos de imagen. Podemos retirar una carta y cerrar la cuenta si se incumple esta regla.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Pago</h2>
          <p>
            El pago es único y se realiza con Stripe antes de publicar. El precio se muestra antes de pagar y
            los cupones se aplican en la pantalla de pago. No hay suscripciones ni cargos recurrentes.
          </p>
          <p>No ofrecemos reembolsos. Si algo no funciona, escríbenos y lo resolvemos.</p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Disponibilidad</h2>
          <p>
            Trabajamos para que el servicio esté siempre disponible, pero no garantizamos ausencia total de
            interrupciones. Si el servicio dejara de operar, avisaremos con antelación razonable para que puedas
            descargar tu contenido.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Responsabilidad</h2>
          <p>
            Respondemos por el servicio que prestamos, no por el uso que hagas de él ni por el contenido que
            subas. Nada en estos términos limita los derechos que la ley te reconoce.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Contacto</h2>
          <p>
            Para cualquier duda:{' '}
            <a href={`mailto:${CONTACT}`} className="font-semibold text-foreground underline underline-offset-4">
              {CONTACT}
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  )
}
