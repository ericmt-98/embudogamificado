import { Composition } from 'remotion'
import { ProductDemoVideo, productDemoSchema } from './compositions/ProductDemo'
import { WhatsAppChatVideo, whatsappChatSchema } from './compositions/WhatsAppChat'

export const RemotionRoot = () => (
  <>
    <Composition
      id="ProductDemo"
      component={ProductDemoVideo}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      schema={productDemoSchema}
      defaultProps={{
        productName: 'Factura Invisible',
        headline: 'Elimina el caos CFDI en tu despacho',
        bulletPoints: [
          'Ruteo automático por RFC',
          'Zero errores de clasificación',
          'Reportes listos en segundos',
        ],
        accentColor: '#10b981',
        logoUrl: '',
      }}
    />
    <Composition
      id="WhatsAppChat"
      component={WhatsAppChatVideo}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
      schema={whatsappChatSchema}
      defaultProps={{
        messages: [
          { from: 'agent', text: 'Hola! ¿Cuántas facturas procesas al mes?' },
          { from: 'user', text: 'Unas 800 mensuales...' },
          { from: 'agent', text: 'Perfecto. Factura Invisible las maneja en automático.' },
        ],
        productName: 'Factura Invisible',
      }}
    />
  </>
)
