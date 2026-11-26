import { Button, Heading, Link, Text } from 'react-email'
import { EmailLayout, buttonStyle, headingStyle, linkStyle, mutedStyle, paragraphStyle } from './components/email-layout'

export function PaymentConfirmedEmail({
  cardUrl,
  amount,
}: {
  cardUrl: string
  amount: string
}) {
  return (
    <EmailLayout preview="Tu carta está publicada">
      <Heading style={headingStyle}>Tu carta está publicada.</Heading>
      <Text style={paragraphStyle}>
        Recibimos tu pago de {amount}. Este es el enlace que abrirá cualquiera que escanee el QR:
      </Text>
      <Text style={{ ...paragraphStyle, wordBreak: 'break-all' }}>
        <Link href={cardUrl} style={linkStyle}>
          {cardUrl}
        </Link>
      </Text>
      <Button href={cardUrl} style={buttonStyle}>
        Ver mi carta
      </Button>
      <Text style={mutedStyle}>
        Adjuntamos el código QR en PNG para que lo imprimas o lo compartas. El enlace no cambia nunca: si
        editas la carta, quien escanee el mismo QR verá los cambios.
      </Text>
    </EmailLayout>
  )
}
