/* The public site in a real browser (mock mode): the landing in both languages, with the app's own
   screens in the reader's language and Stellar credited as its brand policy asks. Buying and selling
   now live in the payments app (e2e/app.spec.ts). */
import { expect, test } from '@playwright/test';
import { expectNoHorizontalScroll, trackErrors } from '@e2e/helpers';

test('the landing reads in Spanish by default and in English after switching', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'De soles a dólares digitales, con Yape',
  );
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expectNoHorizontalScroll(page);
  await page.getByRole('button', { name: 'Ver en English' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'From soles to digital dollars, with Yape',
  );
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'How a purchase works' })).toBeVisible();
  expect(errors).toEqual([]);
});

test("the landing shows the app's own screens in the reader's language, with Stellar credited", async ({
  page,
}) => {
  const errors = trackErrors(page);
  await page.goto('/?lang=es');
  // The three steps of a purchase, each on its app screen, all loaded.
  const steps = page.getByRole('list').filter({ hasText: 'Escribe el monto' });
  const shots = steps.getByRole('img');
  await expect(shots).toHaveCount(3);
  for (const img of await shots.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveAttribute('src', /^\/landing\/es\//);
    await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  // The dashboard's screens for merchants and businesses.
  await expect(page.getByRole('img', { name: 'El panel de Pier para cambistas: tus ofertas' })).toBeAttached();
  await expect(page.getByRole('img', { name: 'El panel de Pier para empresas: tus cobros' })).toBeAttached();
  // Stellar's logo beside Pier's, and the notice its brand policy asks for.
  await expect(page.getByRole('banner').getByRole('img', { name: 'Stellar' })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toContainText(
    'Pier es software independiente, no afiliado, patrocinado ni respaldado por la Stellar Development Foundation.',
  );
  // The way in is where it was.
  await expect(page.getByRole('link', { name: 'Crear cuenta' }).first()).toHaveAttribute('href', '/app');
  await expect(page.getByRole('link', { name: 'Soy cambista' })).toHaveAttribute('href', '/dashboard');
  await page.getByRole('button', { name: 'Ver en English' }).click();
  await expect(page.getByRole('img', { name: 'The Pier app: the order with the exact amount and the merchant’s account' }).first()).toHaveAttribute('src', '/landing/en/order.webp');
  await expectNoHorizontalScroll(page);
  expect(errors).toEqual([]);
});
