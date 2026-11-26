import { Button, Heading, Text } from 'react-email'
import { EmailLayout, buttonStyle, mutedStyle, paragraphStyle } from './components/email-layout'

export function WelcomeEmail({ name, adminUrl }: { name: string; adminUrl: string }) {
  return (
    <EmailLayout preview="Tu cuenta de DetalleQR está lista">
      <Heading style={{ margin: 0, fontSize: 24, lineHeight: '30px', fontWeight: 800, color: '#1f2937' }}>
        Bienvenido, {name}.
      </Heading>
      <Text style={paragraphStyle}>
        Tu cuenta está lista. El siguiente paso es crear tu primera carta: elige las fotos, escribe lo que
        quieres decir y publícala cuando quede perfecta.
      </Text>
      <Text style={paragraphStyle}>
        Cuando la publiques tendrás un enlace y un código QR para regalarla. La carta sigue siendo tuya: puedes
        editarla cuando quieras y el QR nunca cambia.
      </Text>
      <Button href={adminUrl} style={buttonStyle}>
        Crear mi carta
      </Button>
      <Text style={mutedStyle}>Si tienes dudas, responde a este correo y te leemos.</Text>
    </EmailLayout>
  )
}
