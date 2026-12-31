import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('payops_token', 'test-token')
    localStorage.setItem('payops_user', JSON.stringify({ sub: 'admin@payops.local', name: 'Andrew Awadike', role: 'ADMIN' }))
  })
})

test('operator can open overview and transaction workspace', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Good morning, Andrew.' })).toBeVisible()
  await page.getByRole('link', { name: 'Transactions' }).click()
  await expect(page.getByRole('heading', { name: 'Transactions' })).toBeVisible()
})

test('operator can open fraud and reconciliation workspaces', async ({ page }) => {
  await page.goto('/fraud')
  await expect(page.getByRole('heading', { name: 'Fraud investigation' })).toBeVisible()
  await page.getByRole('link', { name: 'Reconciliation' }).click()
  await expect(page.getByRole('heading', { name: 'Transaction reconciliation' })).toBeVisible()
})
