/* The public home page. */
const landing = {
  metaTitle: '{brand}: de soles a dólares digitales con Yape, Plin o CCI',
  metaDescription:
    'Compra y vende dólares digitales (USDC en Stellar) pagando con Yape, Plin o CCI. Cada pago lo completa un cambista local y el dinero queda en un contrato hasta que se confirma.',
  eyebrow: 'USDC en Stellar, sin comisión de red',
  hero: {
    title: 'De soles a dólares digitales, con Yape',
    why: 'En Perú todavía no hay una rampa de Stellar para soles: pasar de soles a dólares digitales depende de exchanges extranjeros.',
    body: 'Aquí pagas con Yape, Plin o CCI, un cambista con historial te envía USDC y el dinero queda en un contrato hasta que se confirma. También envías y pagas con QR en otros países.',
    open: 'Crear cuenta',
    merchant: 'Soy cambista',
    rails:
      'Yape, Plin y CCI en Perú, transferencia bancaria en Bolivia, CVU o alias en Argentina, PIX en Brasil, SPEI en México, y bancos de Colombia y Chile.',
  },
  slip: {
    caption: 'Así se ve una orden: el monto exacto, la cuenta y el tiempo que te queda.',
    locked: 'Bloqueado en el contrato hasta que el cambista confirma',
  },
  shots: {
    home: 'La pantalla de inicio de la app de {brand}',
    amount: 'La app de {brand}: escribes el monto y ves cuánto recibes',
    order: 'La app de {brand}: la orden con el monto exacto y la cuenta del cambista',
    done: 'La app de {brand}: la orden completada y los USDC en tu wallet',
    activity: 'La app de {brand}: tu actividad',
    offers: 'El panel de {brand} para cambistas: tus ofertas',
    charges: 'El panel de {brand} para empresas: tus cobros',
  },
  how: {
    title: 'Cómo funciona una compra',
    lede: 'Sin libro de anuncios ni regateo: escribes un monto y el mercado elige al cambista.',
    stepLabel: 'Paso {n}',
    steps: [
      {
        title: 'Escribe el monto',
        body: 'En tu moneda. El mercado elige un cambista con precio y historial, y te muestra cuánto recibes, con la comisión incluida.',
      },
      {
        title: 'Transfiere el monto exacto',
        body: 'Desde una cuenta a tu nombre, a la cuenta del cambista que te mostramos, antes de que termine el tiempo. Después tocas «Ya transferí».',
      },
      {
        title: 'Recibe los USDC',
        body: 'El cambista ve tu transferencia y libera la orden. El contrato envía los USDC a tu wallet de Stellar, sin comisión de red para ti.',
      },
    ],
    sell: 'Vender es lo mismo al revés: bloqueas tus USDC en la orden, el cambista te transfiere a tu cuenta y tú liberas los USDC cuando ves el dinero.',
  },
  app: {
    title: 'La app',
    body: 'Se instala en el teléfono desde el navegador. Tu saldo está en dólares digitales (USDC) y las comisiones de red las paga {brand}.',
    points: [
      {
        title: 'Envía y recibe',
        body: 'A un @usuario, a una dirección de Stellar o con un enlace. Llega en segundos.',
      },
      {
        title: 'Paga con QR',
        body: 'Escanea el QR de un comercio en Perú (Yape, Plin), en Argentina o un PIX en Brasil: un cambista del mercado lo paga por ti en soles, pesos o reales.',
      },
      {
        title: 'Carga y retira',
        body: 'Compra USDC con Yape, Plin o una transferencia desde tu banco, y véndelos cuando necesites soles.',
      },
      {
        title: 'Paga cobros',
        body: 'Paga el enlace de cobro de un negocio con tu saldo, sin transferencia.',
      },
    ],
    cta: 'Abrir la app',
    pick: { title: '¿Qué quieres hacer?' },
  },
  trust: {
    title: 'Cómo se protege cada pago',
    items: [
      {
        title: 'Bloqueados en un contrato',
        body: 'Cada orden bloquea los USDC en un contrato inteligente público. {brand} no tiene ninguna clave que pueda moverlos a otro lado.',
      },
      {
        title: 'Los plazos devuelven',
        body: 'Si el pago no llega a tiempo, la orden vence y los USDC vuelven a quien los vendió. Nada queda trabado.',
      },
      {
        title: 'Disputas con límite',
        body: 'Si algo sale mal, un revisor decide. Solo puede repartir la orden entre su comprador y su vendedor, nunca enviarla a un tercero.',
      },
      {
        title: 'Cambistas con historial',
        body: 'Cada precio muestra cuántas órdenes completó el cambista y qué tan rápido libera.',
      },
    ],
  },
  merchants: {
    title: 'Para cambistas',
    body: 'Pon tu liquidez a trabajar sin entregarla. Tus USDC quedan en el contrato del mercado a tu nombre y puedes retirarlos cuando quieras.',
    points: [
      'Autorizas al mercado a abrir órdenes sobre tu saldo, con un límite por orden que eliges tú.',
      'Publicas precios por moneda y medio de pago, a mano o con un bot por API.',
      'Tu bot reenvía los avisos de transferencia de tu banco y recibe la liberación lista para firmar.',
      'Webhooks firmados para cada cambio de estado de tus órdenes.',
    ],
    cta: 'Abrir el panel',
  },
  business: {
    title: 'Para empresas y desarrolladores',
    body: 'Cobra en moneda local y recibe USDC, paga a cientos de personas desde un archivo, o integra compra y venta en tu propia app.',
    points: [
      {
        title: 'Cobros',
        body: 'Un enlace y un código QR por cobro. Quien paga transfiere desde su banco; tú recibes USDC.',
      },
      {
        title: 'Pagos a terceros',
        body: 'Sube un CSV: cada fila se valida antes de enviarse y cada pago se sigue por separado.',
      },
      {
        title: 'API pública',
        body: 'Claves de prueba y de producción con permisos, y webhooks firmados con HMAC.',
      },
    ],
    codeLabel: 'Crear un cobro con la API',
    response: 'Respuesta',
    cta: 'Leer la documentación',
  },
  faq: {
    title: 'Preguntas frecuentes',
    items: [
      {
        q: '¿{brand} guarda mis fondos?',
        a: 'No. Los USDC están en tu wallet o bloqueados en el contrato de cada orden. {brand} no tiene ninguna clave que pueda moverlos a otro destino.',
      },
      {
        q: '¿Necesito crear una cuenta?',
        a: 'Sí. Te registras con tu email o tu cuenta de Google, sin contraseña. Si ya tienes una wallet de Stellar, puedes usarla en el panel.',
      },
      {
        q: '¿En qué red funciona?',
        a: 'En Stellar. Las comisiones de red las paga {brand}: no necesitas tener XLM.',
      },
      {
        q: '¿Funciona fuera del Perú?',
        a: 'Sí. Además del sol, {brand} admite el boliviano, el peso argentino, el real, el peso mexicano, el peso colombiano y el peso chileno, con los medios de pago de cada país. Puedes enviar USDC a un @usuario en otro país y esa persona los cambia a su moneda con un cambista local.',
      },
      {
        q: '¿Qué pasa si transfiero y el cambista no libera?',
        a: 'Reportas un problema desde la orden. Los USDC siguen bloqueados y un revisor decide con los comprobantes, entre tú y el cambista.',
      },
      {
        q: '¿Qué pasa si no llego a transferir a tiempo?',
        a: 'La orden vence y no se cobra nada. Si ya transferiste, no canceles: reporta un problema.',
      },
      {
        q: '¿Cuánto cuesta?',
        a: 'Una sola comisión de {brand}: 0,5 % cuando compras USDC, descontada de lo que recibes y mostrada antes de confirmar. Enviar, recibir y retirar no tienen comisión de {brand}, y las comisiones de red las paga {brand}. El precio de cada cambista también se ve antes de abrir la orden.',
      },
      {
        q: '¿Por qué tiene que ser una cuenta a mi nombre?',
        a: 'El cambista comprueba que la transferencia venga de la persona que abrió la orden. Así se evitan pagos con cuentas de terceros.',
      },
    ],
  },
  closing: {
    title: 'Crea tu cuenta',
    body: 'Con tu email o tu cuenta de Google. Ves el precio de cada pago antes de confirmarlo.',
  },
};

export default landing;
