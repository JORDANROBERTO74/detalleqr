import { Body, Container, Head, Html, Preview, Section, Text } from 'react-email'
import type { ReactNode } from 'react'

const BRAND = '#B45309'
const INK = '#1f2937'
const TEXT = '#374151'
const MUTED = '#6b7280'
const BACKGROUND = '#faf7f2'
const BORDER = '#e7e0d8'

/** Shared shell for every email (inline styles: email clients ignore stylesheets). */
export function EmailLayout({ preview, children }: { preview: string; children: ReactNode }) {
  return (
    <Html lang="es">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: BACKGROUND,
          fontFamily: "'Inter', Arial, Helvetica, sans-serif",
          margin: 0,
          padding: '32px 16px',
        }}
      >
        <Container style={{ margin: '0 auto', maxWidth: 520 }}>
          <Section style={{ padding: '0 4px 20px' }}>
            <Text style={{ margin: 0, fontSize: 19, fontWeight: 800, letterSpacing: '0.02em', color: INK }}>
              DETALLE<Text style={{ display: 'inline', color: BRAND }}>QR</Text>
            </Text>
          </Section>
          <Section
            style={{
              backgroundColor: '#ffffff',
              border: `1px solid ${BORDER}`,
              borderRadius: 16,
              padding: 32,
            }}
          >
            {children}
          </Section>
          <Text style={{ margin: '20px 4px 0', fontSize: 12, lineHeight: '18px', color: MUTED }}>
            DetalleQR · Cartas con recuerdos. Si no esperabas este correo, puedes ignorarlo.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const headingStyle = {
  margin: 0,
  fontSize: 24,
  lineHeight: '30px',
  fontWeight: 800,
  letterSpacing: '-0.01em',
  color: INK,
}

export const paragraphStyle = {
  margin: '16px 0 0',
  fontSize: 15,
  lineHeight: '24px',
  color: TEXT,
}

export const mutedStyle = {
  margin: '20px 0 0',
  fontSize: 13,
  lineHeight: '20px',
  color: MUTED,
}

export const buttonStyle = {
  backgroundColor: BRAND,
  borderRadius: 10,
  color: '#ffffff',
  display: 'inline-block',
  fontSize: 15,
  fontWeight: 700,
  marginTop: 24,
  padding: '12px 24px',
  textDecoration: 'none',
}

export const linkStyle = {
  color: BRAND,
  fontWeight: 700,
  textDecoration: 'none',
}
