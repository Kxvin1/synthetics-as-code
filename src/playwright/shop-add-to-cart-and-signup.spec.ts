import { test, expect } from '@playwright/test'

// Your first check: browse products, add one to the cart, and reach the signup page from checkout.

test('add a product to the cart and reach signup from checkout', async ({ page }) => {
  // The demo shop serves full-page ads that can cover the page and swallow clicks.
  // Blocking the hosts that serve the ads keeps the check about the shop, not about the ads.
  // (Google's ad script itself still loads, because it is also what shows the consent banner.)
  await page.route(/doubleclick\.net|googleadservices\.com|tpc\.googlesyndication\.com|adservice\.google\./, (route) => route.abort())

  // The cookie consent banner only shows in some regions (it is a GDPR banner) and can appear late.
  // A locator handler clicks it whenever it shows up, instead of checking once and moving on.
  await page.addLocatorHandler(page.getByRole('button', { name: 'Consent' }), async (button) => {
    console.log('Consent banner shown: clicking Consent')
    await button.click()
  })

  await page.goto('https://www.automationexercise.com/')

  await page.getByRole('link', { name: 'Products' }).click()
  await expect(page.getByPlaceholder('Search Product')).toBeVisible()

  await page.locator('div.productinfo a[data-product-id="1"]').click()
  await expect(page.getByRole('heading', { name: 'Added!' })).toBeVisible()

  await page.getByRole('button', { name: 'Continue Shopping' }).click()
  await page.getByRole('link', { name: 'Cart' }).click()
  await page.getByText('Proceed To Checkout').click()
  await page.getByRole('link', { name: 'Register / Login' }).click()

  await expect(page.getByRole('heading', { name: 'New User Signup!' })).toBeVisible()
})
