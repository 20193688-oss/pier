# Pier

**Tus soles en dólares digitales, pagando con Yape, Plin o transferencia interbancaria.**

Pier es un mercado donde personas y cambistas intercambian moneda local por dólares digitales
(USDC) sobre la red Stellar. La persona escribe cuánto quiere cambiar y Pier elige al cambista; el
dinero queda protegido en un contrato hasta que ambos lados cumplen. Incluye una app de pagos para
personas, un panel para cambistas y negocios, y una API pública.

Empieza en el Perú con soles, y ya admite otras seis monedas de la región: boliviano, peso
argentino, real brasileño, peso mexicano, peso colombiano y peso chileno, cada una con sus medios
de pago locales.

Proyecto del equipo **Los Estellares** para la buildathon **Stellar Codember Perú 2026**.

## El problema

En el Perú pagamos todos los días con Yape, Plin y transferencias, pero cambiar soles por dólares
digitales todavía obliga a usar exchanges extranjeros, pensados para traders y llenos de pasos que
confunden a quien nunca usó cripto. En Stellar no existe una rampa regulada y operativa para soles.

Del otro lado, quienes hoy cambian dólares (cambistas formales e informales) no tienen una forma
segura de ofrecer dólares digitales sin arriesgarse a que no les paguen o a no cumplir ellos.

**Para quién es:**

- **Personas** que ya usan Yape, Plin o CCI y quieren ahorrar, enviar o cobrar en dólares
  digitales sin aprender cripto.
- **Cambistas** que quieren vender y comprar dólares digitales con su propia liquidez, sin
  entregársela a nadie.
- **Negocios** que cobran en soles y quieren recibir o pagar en USDC.

## La solución

**Para las personas:** escribes un monto en soles, Pier elige a un cambista con historial y, antes
de confirmar, te muestra el precio, la comisión del mercado (0,5 %) y lo que recibes. Pagas con
Yape, Plin o CCI y los USDC llegan a tu wallet en segundos. Entras con tu correo o Google: la
wallet de Stellar se crea sola, y no necesitas XLM ni pagas comisiones de red: esas las cubre
Pier.

**Para los cambistas:** depositan sus USDC en el contrato del mercado (siguen siendo suyos y pueden
retirarlos cuando quieran), publican sus precios y reciben órdenes. Ganan con la diferencia entre
el precio al que compran y al que venden. Pueden atender a mano desde el panel o conectar un bot
que acepta y libera solo.

**Cómo se protege el dinero:** en cada orden, los USDC quedan bloqueados en un contrato de Soroban
hasta que quien recibe la moneda local confirma que llegó. Si el plazo vence, vuelven solos a quien
los puso; si hay un desacuerdo, un árbitro solo puede repartirlos entre comprador y vendedor. Pier
nunca tiene una clave que pueda moverlos.

**Cómo se sostiene Pier:** Pier cobra una sola comisión: 0,5 % en cada compra de USDC, descontada
de lo que recibe el comprador. Se muestra antes de confirmar y en el detalle de cada movimiento.
Enviar, recibir y retirar no tienen comisión de Pier. Con esa comisión, Pier paga las comisiones de
red de Stellar y la activación de las cuentas de sus usuarios.

## Casos de uso

**Quiero comprar y vender dólares digitales.** Ana vive en Lima y quiere guardar parte de su sueldo
en dólares. Abre Pier, escribe 100 soles y ve cuántos USDC recibe, ya con la comisión. Paga con
Yape a la cuenta que le muestra la app y toca «Ya transferí»; en segundos tiene sus USDC. Cuando
necesita soles, retira: un cambista le deposita en su Yape o en su cuenta y ella libera los USDC al
ver el dinero.

**Quiero enviar dinero a otro país.** Luis trabaja en Lima y su hermana vive en Buenos Aires. Compra
USDC con Yape y se los envía a su @usuario: llegan en segundos y sin comisión. Ella los vende en
Pier a un cambista argentino y recibe pesos en su cuenta (CVU o alias). Funciona igual con Bolivia,
Brasil, México, Colombia y Chile.

**Quiero ser cambista y ganar un dinero extra.** Pedro ya cambia dólares en su barrio. Crea su
organización en el panel, registra su billetera, deposita USDC en el contrato y publica sus precios
y sus medios de cobro (Yape, Plin, CCI). Pier le asigna órdenes; él confirma cuando le llega la
plata y gana con la diferencia de precio. Su dinero sigue siendo suyo: lo retira cuando quiera, y
si quiere atender sin estar pendiente, conecta un bot.

**Tengo una bodega y quiero cobrar en dólares digitales.** Rosa crea un cobro en el panel y recibe
un enlace y un QR. Su cliente paga en soles con Yape o transferencia, como siempre; un cambista del
mercado recibe esos soles y Rosa recibe USDC.

**Viajo y quiero pagar con QR en otro país.** Carlos está de visita en Buenos Aires o en São Paulo.
Escanea el QR del comercio (el QR interoperable argentino o PIX en Brasil) con Pier: un cambista
local le paga al comercio en su moneda y Carlos paga con sus USDC.

**Quiero pagar a muchas personas a la vez.** Un estudio de diseño paga a sus freelancers. Sube un
archivo con los montos y las cuentas; cada pago se valida antes de enviarse, se sigue por separado
y llega a cada persona en su moneda local.

**Quiero recibir pagos de amigos o clientes.** Desde «Recibir», Ana comparte su QR o su enlace de
pago; quien tenga Pier le paga en segundos. Otras wallets de Stellar (Lobstr, Freighter) pueden
pagarle con el QR estándar SEP-7.

**Quiero integrar Pier en mi propia app.** Una fintech usa la API pública para ofrecer compra y venta
de USDC a sus usuarios, con claves de prueba y de producción, webhooks firmados y, si quiere, su
propia comisión de integrador.

### Por qué Stellar

- Comisiones de red mínimas y confirmación en segundos, aptas para pagos pequeños.
- USDC de Circle nativo en la red.
- Contratos de Soroban para el escrow de cada orden.
- Estándares del ecosistema: SEP-10 (autenticación de wallets) y SEP-7 (solicitudes de pago).

## Demo

- **Video (máx. 3 min):** https://www.loom.com/share/908d9f8d35eb460182574fb2d933bc0e
- **App en Stellar testnet:** https://pier-app-production.up.railway.app. El mercado funcionando de verdad: entras con tu email o tu cuenta de Google (Pollar crea tu wallet de Stellar), compras USDC de testnet en soles y un cambista automático libera la orden en segundos; envías a un @usuario y cada movimiento se ve en [stellar.expert](https://stellar.expert/explorer/testnet/contract/CDBJ5Q7PY5AK4PZIESJH2WTSQNXH4KTV73F2USCMFEASJEMUCSNLVUB5). Es testnet: el dinero es de prueba y las transferencias bancarias se simulan.
- **Demo con datos de ejemplo (respaldo):** https://pierweb-production.up.railway.app. La misma web sin backend: entra con cualquier email y cualquier código de 6 dígitos; no se mueve dinero ni se firma nada en Stellar.
- **Modo demo local** (sin backend, datos de ejemplo en soles): `npm run dev:mock -w @pier/web`

## Stellar testnet

| Qué                            | Dirección                                                  | Explorador                                                                                                                  |
| ------------------------------ | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Contrato `P2PMarket`           | `CDBJ5Q7PY5AK4PZIESJH2WTSQNXH4KTV73F2USCMFEASJEMUCSNLVUB5` | [stellar.expert](https://stellar.expert/explorer/testnet/contract/CDBJ5Q7PY5AK4PZIESJH2WTSQNXH4KTV73F2USCMFEASJEMUCSNLVUB5) |
| Owner (administra el contrato) | `GBQFZXLPDB2MZGSD6LCW2BCW6THJ2EISCUMJZLSUAGJXWCK4QSCSDXUW` | [stellar.expert](https://stellar.expert/explorer/testnet/account/GBQFZXLPDB2MZGSD6LCW2BCW6THJ2EISCUMJZLSUAGJXWCK4QSCSDXUW)  |
| Sponsor (paga comisiones)      | `GDDQ264ZUALJXD2UPKXO3U3ULJXI34HZ7CTNIQT2AIIMYQHWJGG7DCJV` | [stellar.expert](https://stellar.expert/explorer/testnet/account/GDDQ264ZUALJXD2UPKXO3U3ULJXI34HZ7CTNIQT2AIIMYQHWJGG7DCJV)  |
| Cambista Pampa Cambio          | `GBQBCONSXAMUAP2Q5RU6PCZUQURK2TAORKHXFJXPNUHGYS4JMMAAG6I4` | [stellar.expert](https://stellar.expert/explorer/testnet/account/GBQBCONSXAMUAP2Q5RU6PCZUQURK2TAORKHXFJXPNUHGYS4JMMAAG6I4)  |
| Cambista Andes Cambio (bot)    | `GAMCZU7OXTXKTFELUHBCHPZZ2IMDE7AORYTOHONHJWYRDJ54KTIXHUFK` | [stellar.expert](https://stellar.expert/explorer/testnet/account/GAMCZU7OXTXKTFELUHBCHPZZ2IMDE7AORYTOHONHJWYRDJ54KTIXHUFK)  |
| Cambista Pampa Pagos (bot)     | `GBV2ITHGNTFTNJJBV4DKOBMYLMH4JQCTEBIIWK3WVQU7NXECWD2IO6CG` | [stellar.expert](https://stellar.expert/explorer/testnet/account/GBV2ITHGNTFTNJJBV4DKOBMYLMH4JQCTEBIIWK3WVQU7NXECWD2IO6CG)  |
| Cambista Río Express (bot)     | `GAYHEQ7XCBOOKX3JRXLBYUI2L2BKZSNUXZPYSEJLOUN4ZXFGUQ2Y27T7` | [stellar.expert](https://stellar.expert/explorer/testnet/account/GAYHEQ7XCBOOKX3JRXLBYUI2L2BKZSNUXZPYSEJLOUN4ZXFGUQ2Y27T7)  |

Activos del mercado en testnet: USDC de Circle (emisor
`GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`) y XLM. Mercado desplegado el
2-dic-2026 con `npm run dev:stack -- --testnet`: cuentas y contrato nuevos del equipo; los tres
cambistas con «(bot)» aceptan y liberan órdenes solos. Publicado en Railway (API, Postgres, web y
cambistas automáticos); los pasos están en `docs/HANDOFF.md`, sección 4.

## Arquitectura

```mermaid
flowchart TB
  persona[Persona] --> web
  cambista[Cambista] --> web
  empresa[Empresa] --> sdk
  web["Web (React + Vite)<br/>app PWA, panel, docs"] --> api
  web --> pollar["Pollar<br/>login y wallets"]
  sdk["SDK y bots<br/>API keys, webhooks"] --> api
  api["API pública (NestJS + Prisma)<br/>ofertas, órdenes, cobros, pagos, jobs"] --> db[("PostgreSQL")]
  api --> contrato
  subgraph stellar [Stellar testnet]
    contrato["Contrato P2PMarket<br/>(Soroban, Rust)"]
    activos["USDC y XLM"]
  end
```

| Componente            | Qué hace                                                                                                                                                                                                       | Tecnología                                                                      |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `apps/web`            | App de pagos instalable (`/app`), panel para comercios (`/dashboard`), página de cobro (`/pay/:id`), documentación (`/docs`) y portada. Español e inglés.                                                      | React 19, Vite 8, Tailwind 4, React Router, `@stellar/stellar-sdk`, Pollar, PWA |
| `apps/api`            | API pública: cuentas, ofertas, cotizaciones, órdenes, cobros, pagos masivos, webhooks y rutas de la app. Procesos automáticos: matcher, indexer de la red, vencimientos y envío de transacciones patrocinadas. | NestJS 12, Prisma 7, PostgreSQL, Soroban RPC                                    |
| `packages/contracts`  | Contrato `P2PMarket`: liquidez de cambistas, bloqueo por orden, liberación, cancelación, disputas y comisiones. No es actualizable: el dueño nunca puede mover fondos.                                         | Rust, `soroban-sdk`                                                             |
| `packages/sdk`        | Cliente TypeScript de la API, verificación de webhooks y un bot de cambista de referencia.                                                                                                                     | TypeScript                                                                      |
| `packages/payment-qr` | Lee lo que la app escanea o pega: direcciones Stellar, SEP-7, enlaces de pago y QR de comercios (Perú, Argentina, PIX).                                                                                        | TypeScript                                                                      |

### Cómo funciona una compra

1. La persona escribe cuánto quiere pagar en soles y elige Yape, Plin o CCI.
2. La API cotiza y elige un cambista por precio, límites e historial.
3. El contrato bloquea los USDC del cambista para esa orden, con un plazo de pago.
4. La persona paga el monto exacto desde una cuenta a su nombre y toca «Ya transferí».
5. El cambista revisa que el pago llegó y libera: el contrato envía los USDC a la wallet de la
   persona.

La venta (retiro a Yape, Plin o CCI) es el camino inverso: los USDC de la persona quedan bloqueados
hasta que confirma que recibió los soles. Cada orden tiene un chat con el cambista para
comprobantes.

## Pier frente a otras opciones

|                                         | Pier                                                                                                                                                     | Binance P2P                                                                    | Casas de cambio digitales                 | Anchor regulado en Stellar                      |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------- | ----------------------------------------------- |
| Quién guarda el dinero durante la orden | Un contrato en Soroban; nadie puede moverlo fuera de sus reglas                                                                                          | Binance                                                                        | La casa de cambio                         | La empresa del anchor                           |
| Cómo se elige la contraparte            | El mercado asigna el mejor precio y, a igual precio, la mejor reputación                                                                                 | La persona elige un anuncio de una lista                                       | La empresa es la contraparte              | La empresa es la contraparte                    |
| Medios de pago en soles                 | Yape, Plin y CCI                                                                                                                                         | Yape, Plin y bancos                                                            | Transferencia bancaria                    | Transferencia bancaria                          |
| Qué entrega                             | USDC en una wallet de Stellar                                                                                                                            | Cripto dentro de Binance                                                       | Dólares en una cuenta bancaria            | USDC en Stellar, a través de wallets integradas |
| Costo para la persona                   | Comisión de Pier de 0,5 % (configurable; 0 % durante la campaña de lanzamiento en red principal) más el precio del cambista, mostrado antes de confirmar | Sin comisión visible al tomar un anuncio; el costo va en el precio del anuncio | Diferencia entre precio de compra y venta | Según cada anchor                               |
| Para empresas                           | API, cobros con link o QR, pagos masivos y webhooks                                                                                                      | —                                                                              | —                                         | API para wallets y fintechs                     |

Las referencias de mercado son públicas y cambian con frecuencia; se toman como aproximadas.

## Lanzamiento y crecimiento

Pier es un mercado de dos lados: necesita personas que quieran cambiar y cambistas con liquidez.

- **Campaña de lanzamiento sin comisión.** Al lanzar en la red principal, los primeros usuarios y
  cambistas no pagan la comisión de Pier (hoy, 0,5 % en testnet). El contrato permite fijarla en 0 %
  sin cambiar código, y la comisión se activa después, cuando haya volumen.
- **Qué gana el cambista.** El diferencial entre su precio de compra y de venta, sin pagar por
  publicar ofertas, con órdenes asignadas automáticamente y un historial público que mejora su
  posición en el mercado.
- **Demanda desde empresas.** Los cobros, pagos masivos e integraciones por API traen órdenes a los
  cambistas desde el primer día, y son la vía de ingresos a mediano plazo (comisión de integrador).

## Limitaciones y hoja de ruta

Pier funciona hoy en Stellar testnet, sin dinero real. Antes de operar en la red principal:

- **Identidad de los cambistas.** Hoy Pier verifica que la wallet sea del cambista (SEP-10), no su
  identidad. Se sumará verificación de identidad con el estándar SEP-12 de Stellar.
- **Cumplimiento regulatorio.** El intercambio entre activos virtuales y soles está sujeto a las
  normas de prevención de lavado de activos para proveedores de servicios de activos virtuales (PSAV)
  ante la UIF-Perú (Resolución SBS N.° 02648-2024).
- **Aliados regulados.** Evaluar una alianza con un anchor o PSAV registrado en el Perú, como cambista
  dentro de Pier o como rampa alternativa.
- **Disputas.** El contrato ya permite que un árbitro resuelva disputas; falta la pantalla para
  gestionarlas.
- **Confirmación de pagos.** La confirmación de los pagos por Yape, Plin o CCI es manual: la hace
  quien recibe los soles, con comprobante en el chat de la orden.
- **Despliegue público del mercado completo.** Hoy el mercado en testnet (API, base de datos, bots y
  web con inicio de sesión real por Pollar) corre con `npm run dev:stack -- --testnet`; la web
  publicada es la demo con datos de ejemplo.

## Cómo ejecutarlo

Requisitos: Node.js 24.9 o superior y npm.

```sh
npm install
npm run dev:mock -w @pier/web     # la web completa sin backend, con datos de ejemplo
```

El mercado completo en Stellar testnet (base de datos, contrato, API, bots de cambista y web):

```sh
npm run dev:stack -- --testnet    # levanta todo; imprime URLs y claves de prueba
npm run dev:stack -- --stop       # lo detiene
```

Las claves de prueba se guardan en `.dev-stack/`, que no se sube al repositorio. Para el inicio de
sesión real hace falta una clave pública de Pollar (`VITE_POLLAR_PUBLISHABLE_KEY`); sin ella la web
usa el modo demo. El detalle está en [`docs/HANDOFF.md`](docs/HANDOFF.md) y en el README de cada
paquete.

## Pruebas

```sh
npm run typecheck
npm run lint
npm test                          # incluye cargo test del contrato
npm run test:e2e -w @pier/web     # flujos completos en navegador (Playwright, modo demo)
```

## Integrantes

| Integrante                    | GitHub                                           | Rol                                                                            |
| ----------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------ |
| Eduardo Emanuel Guzman        | [@Emanuel250YT](https://github.com/Emanuel250YT) | Desarrollo: arquitectura, backend y front, contrato, API y web                 |
| Yoshio Cantaro Calderon       | [@gyolavoz](https://github.com/gyolavoz)         | Producto, diseño, front, QA y documentación                                    |
| Alonzo Gusmaro Zapata Salazar | [@20193688-oss](https://github.com/20193688-oss) | Investigación de mercado (competencia, comisiones, rampas), QA y documentación |

## Uso de IA y código de terceros

- **IA:** el equipo usó **Claude** (Anthropic) como asistente para escribir código, pruebas y
  documentación. Los commits hechos con su ayuda lo indican con `Co-Authored-By: Claude`.
- **Código de terceros:** librerías de código abierto declaradas en cada `package.json` y
  `Cargo.toml` (entre otras: `soroban-sdk`, `@stellar/stellar-sdk`, NestJS, Prisma, React, Vite,
  Tailwind CSS, Pollar).
- **Código propio previo:** antes de la buildathon (14-nov-2026), Emanuel Guzmán había empezado un
  prototipo del mercado P2P en otro repositorio, que no se usó tal cual. Este repositorio se creó el
  19-nov y todo su historial corresponde al periodo de la buildathon.
- **Inspiración de diseño:** referencias de Dribbble usadas solo como inspiración visual:
  [Stablecoin Wallet App — OneDosh Redesign Concept](https://dribbble.com/shots/27822709-Stablecoin-Wallet-App-OneDosh-Redesign-Concept)
  y [Crypto Stablecoin Ramp in Mercury](https://dribbble.com/shots/26635558-Crypto-Stablecoin-Ramp-in-Mercury).

## Licencia

[MIT](LICENSE).
