/* The UX adjustments in a real browser (mock mode): the "how it works" boxes under the forms, the
   merchant's record and the rounded fee in a quote, the short Stellar address in the profile and
   on Receive, the app's own email error, a toast for an address the app does not have, and the
   dashboard's first-steps card for a new organization. Spanish. */
import { expect, test, type Page } from '@playwright/test';
import { appSignIn, dashboardSignIn, trackErrors } from '@e2e/helpers';

/** A dashboard section from its menu: behind the menu button on a phone, in the bar on a desktop. */
async function openSection(page: Page, name: string) {
  // The menu button shows below the lg breakpoint (1024 px).
  if ((page.viewportSize()?.width ?? 1366) < 1024) {
    await page.getByRole('button', { name: 'Abrir el menú' }).click();
    const list = page.locator('#dash-menu');
    await expect(list).toBeVisible();
    await list.getByRole('link', { name, exact: true }).click();
  } else {
    await page.getByRole('link', { name, exact: true }).first().click();
  }
}

test('how it works: folded under the form of add money, withdraw, send and send to a bank (Spanish)', async ({
  page,
}) => {
  const errors = trackErrors(page);
  await appSignIn(page, 'es', 'user');
  for (const [path, step] of [
    ['/app/add', 'Paga el monto exacto desde una cuenta a tu nombre y avisa que pagaste.'],
    ['/app/withdraw', 'Tus dólares quedan apartados en la orden mientras el cambista te paga.'],
    [
      '/app/send',
      'A una cuenta bancaria: un cambista hace la transferencia y te deja el comprobante en el chat.',
    ],
    ['/app/send/bank', 'Entrega los dólares cuando la persona te confirme que le llegó.'],
  ] as const) {
    await page.goto(path);
    const how = page.getByText('Cómo funciona', { exact: true });
    await expect(how).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(step, { exact: false })).toBeHidden();
    await how.click();
    await expect(page.getByText(step, { exact: false })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('a quote: the merchant record, the release time only on a purchase, the rounded fee (Spanish)', async ({
  page,
}) => {
  const errors = trackErrors(page);
  await appSignIn(page, 'es', 'user');
  await page.goto('/app/add');
  await page.locator('#trade-amount').fill('100');
  await expect(page.getByText(/de órdenes cumplidas/)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/^Suele liberar en ~/)).toBeVisible();
  await expect(page.getByText(/^Comisión del mercado \(/)).toBeVisible();
  await expect(page.getByText(/^\d+,\d{2}\sUSDC$/).first()).toBeVisible();
  await expect(page.getByText('Comisión de red', { exact: true })).toBeVisible();
  await page.goto('/app/withdraw');
  await page.locator('#trade-amount').fill('50');
  await expect(page.getByText(/de órdenes cumplidas/)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/^Suele liberar en ~/)).toBeHidden();
  expect(errors).toEqual([]);
});

test('the Stellar address is short in the profile and on Receive; the copy is whole (Spanish)', async ({
  page,
}) => {
  const errors = trackErrors(page);
  await appSignIn(page, 'es', 'user');
  await page.goto('/app/me');
  await expect(page.getByText('Conectada con', { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Panel para cambistas y empresas')).toBeVisible();
  await expect(page.getByText(/^G[A-Z2-7]{55}$/)).toHaveCount(0);
  await page.goto('/app/receive');
  await expect(page.getByText('Tu dirección de Stellar')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/^G[A-Z2-7]{55}$/)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the app's own email error under the field, and a toast for an unknown address (Spanish)", async ({
  page,
}) => {
  const errors = trackErrors(page);
  await page.goto('/app?lang=es');
  await page.getByRole('button', { name: 'Crear cuenta', exact: true }).click();
  await page.getByLabel('Email').fill('juan.perez');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Revisa el email.')).toBeVisible();
  await page.getByLabel('Email').fill('juan.perez@demo.test');
  await expect(page.getByText('Revisa el email.')).toBeHidden();

  await appSignIn(page, 'es', 'user');
  await page.goto('/app/pagos-viejos');
  await expect(
    page.getByText('Esa página no existe en la app. Te llevamos al inicio.'),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/app$/);
  expect(errors).toEqual([]);
});

test('a new organization gets the first-steps card, with both tabs, and can hide it (Spanish)', async ({
  page,
}) => {
  const errors = trackErrors(page);
  await dashboardSignIn(page, 'es', 'fresh');
  await page.getByLabel('Nombre', { exact: true }).fill('Cambios del Centro');
  await page.getByRole('button', { name: /Crear/ }).first().click();
  const card = page.getByTestId('first-steps');
  await expect(card).toBeVisible({ timeout: 15_000 });
  await expect(
    card.getByRole('heading', { name: 'Primeros pasos para atender órdenes' }),
  ).toBeVisible();
  await expect(card.getByText('0 de 4 listos')).toBeVisible();
  await card.getByRole('button', { name: 'Para cobrar' }).click();
  await expect(card.getByRole('heading', { name: 'Primeros pasos para cobrar' })).toBeVisible();
  await expect(card.getByText('0 de 2 listos')).toBeVisible();
  await expect(card.getByText('Registra la billetera que cobra')).toBeVisible();
  await card.getByRole('link', { name: 'Empezar' }).click();
  await expect(page).toHaveURL(/\/dashboard\/liquidity/);
  await openSection(page, 'Resumen');
  // The tab chosen last comes back.
  await expect(card.getByRole('heading', { name: 'Primeros pasos para cobrar' })).toBeVisible({
    timeout: 15_000,
  });
  await card.getByRole('button', { name: 'Ocultar' }).click();
  await expect(card).toBeHidden();
  await openSection(page, 'Liquidez');
  await expect(page).toHaveURL(/\/dashboard\/liquidity/);
  await openSection(page, 'Resumen');
  await expect(page.getByText('Ofertas que reciben órdenes')).toBeVisible({ timeout: 15_000 });
  await expect(card).toBeHidden();
  expect(errors).toEqual([]);
});

test('an organization already set up does not get the card (Spanish)', async ({ page }) => {
  const errors = trackErrors(page);
  await dashboardSignIn(page, 'es', 'merchant');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Resumen', {
    timeout: 15_000,
  });
  await expect(page.getByText('Ofertas que reciben órdenes')).toBeVisible();
  await expect(page.getByTestId('first-steps')).toBeHidden();
  expect(errors).toEqual([]);
});
