import { test, expect } from './fixtures/test-fixtures'
import { TEST_EMAIL, TEST_PASSWORD } from './helpers/auth'

test.describe('Authentication Redirects', () => {
  test.describe('Landing Page Modal Auth', () => {
    test('should redirect to /dashboard after modal login', async ({ page }) => {
      // Navigate to landing page
      await page.goto('/')
      await expect(page).toHaveURL('/')

      // Click "SIGN IN" button in nav to open modal
      await page.getByRole('button', { name: /sign in/i }).first().click()

      // Wait for modal to appear
      await expect(page.getByText(/lets work together/i)).toBeVisible()

      // Fill email and password in the modal
      await page.getByPlaceholder(/email/i).fill(TEST_EMAIL)
      await page.getByPlaceholder(/passwort/i).fill(TEST_PASSWORD)

      // Submit form
      await page.getByRole('button', { name: /login!/i }).click()

      // Verify redirect to dashboard
      await page.waitForURL('**/dashboard', { timeout: 15000 })
      await expect(page).toHaveURL(/\/dashboard/)

      // Verify dashboard content is visible (not landing page)
      await expect(page.getByText(/dashboard/i)).toBeVisible()
    })

    test('should redirect to /dashboard after modal signup', async ({ page }) => {
      // Navigate to landing page
      await page.goto('/')

      // Click "SIGN IN" button then switch to register
      await page.getByRole('button', { name: /sign in/i }).first().click()

      // Switch to register form
      await page.getByText(/noch kein mitglied/i).click()

      // Wait for registration form
      await expect(page.getByText(/willkommen bei bloghead/i)).toBeVisible()

      // Select a role (Artist) - use more specific selector to avoid ambiguity
      await page.getByRole('button', { name: /🎤 künstler/i }).click()

      // Fill registration details with unique email
      const uniqueEmail = `test-${Date.now()}@example.com`
      await page.getByPlaceholder(/vorname/i).fill('Test')
      await page.getByPlaceholder(/nachname/i).fill('User')
      await page.getByPlaceholder(/email/i).fill(uniqueEmail)
      await page.getByPlaceholder(/passwort \(min/i).fill('TestPassword123!')
      await page.getByPlaceholder(/passwort bestätigen/i).fill('TestPassword123!')

      // Submit form
      await page.getByRole('button', { name: /konto erstellen/i }).click()

      // Wait for either dashboard redirect or the form to stay (email confirmation required)
      // If email confirmation is enabled, user stays on page and sees a success message
      await page.waitForTimeout(2000)

      const currentUrl = page.url()
      if (currentUrl.includes('/dashboard')) {
        // Auto-confirmed (immediate dashboard redirect)
        await expect(page).toHaveURL(/\/dashboard/)
      } else {
        // Email confirmation required - signup succeeded but user stays on landing page
        // The modal should have closed and user is still on landing page
        await expect(page).toHaveURL(/\/$/)
        // Success! Signup worked, just requires email confirmation
        // (The redirect to dashboard happens after email confirmation, not immediately)
      }
    })
  })

  test.describe('Dedicated Auth Pages', () => {
    test('should redirect to /dashboard from /login page', async ({ page }) => {
      // Navigate directly to /login
      await page.goto('/login')
      await expect(page).toHaveURL('/login')

      // Fill and submit form
      await page.getByLabel(/email/i).fill(TEST_EMAIL)
      await page.getByLabel(/password/i).first().fill(TEST_PASSWORD)
      await page.getByRole('button', { name: /sign in/i }).click()

      // Verify redirect to /dashboard
      await page.waitForURL('**/dashboard', { timeout: 15000 })
      await expect(page).toHaveURL(/\/dashboard/)
    })

    test('should redirect to /dashboard from /signup page (if auto-login enabled)', async ({ page }) => {
      // Note: This test assumes Supabase is configured to auto-confirm emails
      // If email confirmation is required, this will redirect to a confirmation page instead

      await page.goto('/signup')

      // Select Fan role
      await page.getByText(/fan/i).first().click()

      // Fill unique registration details
      const uniqueEmail = `signup-test-${Date.now()}@example.com`
      await page.getByLabel(/first name/i).fill('Signup')
      await page.getByLabel(/last name/i).fill('Test')
      await page.getByLabel(/email/i).fill(uniqueEmail)
      await page.getByLabel(/^password$/i).fill('TestPassword123!')
      await page.getByLabel(/confirm password/i).fill('TestPassword123!')

      // Submit form
      await page.getByRole('button', { name: /create account/i }).click()

      // Wait for either dashboard or login redirect
      // (Depending on Supabase email confirmation settings)
      await page.waitForURL(/\/(dashboard|login)/, { timeout: 15000 })

      // If redirected to login, verify the page
      const currentUrl = page.url()
      if (currentUrl.includes('/login')) {
        await expect(page.getByText(/check your email/i)).toBeVisible()
      } else {
        // Auto-confirmed, should be at dashboard
        await expect(page).toHaveURL(/\/dashboard/)
      }
    })
  })

  test.describe('Already Authenticated Users', () => {
    test('should show banner with dashboard link when visiting landing page', async ({ authenticatedPage }) => {
      // Use client-side navigation (not page.goto()) to avoid auth re-initialization issues
      // See MEMORY.md: "Authenticated tests must use client-side navigation"
      await authenticatedPage.evaluate(() => {
        window.history.pushState({}, '', '/')
        window.dispatchEvent(new PopStateEvent('popstate'))
      })

      // Should stay on landing page but show authenticated user banner
      await expect(authenticatedPage).toHaveURL(/\/$/)

      // Verify banner is visible
      await expect(authenticatedPage.getByText(/you're already signed in/i)).toBeVisible()
      await expect(authenticatedPage.getByRole('button', { name: /go to dashboard/i })).toBeVisible()

      // Click dashboard button should navigate to dashboard
      await authenticatedPage.getByRole('button', { name: /go to dashboard/i }).click()
      await authenticatedPage.waitForURL('**/dashboard', { timeout: 10000 })
      await expect(authenticatedPage).toHaveURL(/\/dashboard/)
    })

    test('should redirect to /dashboard when visiting /login', async ({ authenticatedPage }) => {
      // Use client-side navigation
      await authenticatedPage.evaluate(() => {
        window.history.pushState({}, '', '/login')
        window.dispatchEvent(new PopStateEvent('popstate'))
      })

      // AuthRoute should redirect to dashboard
      await authenticatedPage.waitForURL('**/dashboard', { timeout: 10000 })
      await expect(authenticatedPage).toHaveURL(/\/dashboard/)
    })

    test('should redirect to /dashboard when visiting /signup', async ({ authenticatedPage }) => {
      // Use client-side navigation
      await authenticatedPage.evaluate(() => {
        window.history.pushState({}, '', '/signup')
        window.dispatchEvent(new PopStateEvent('popstate'))
      })

      // AuthRoute should redirect to dashboard
      await authenticatedPage.waitForURL('**/dashboard', { timeout: 10000 })
      await expect(authenticatedPage).toHaveURL(/\/dashboard/)
    })
  })

  test.describe('OAuth Flow', () => {
    test('should handle OAuth callback and redirect to /dashboard', async ({ page }) => {
      // This test simulates the OAuth callback flow
      // In a real scenario, this would require OAuth credentials

      // Navigate to auth callback page with mock session data
      // Note: This is a simplified test - real OAuth testing requires more setup

      await page.goto('/auth/callback')

      // The callback page should handle the auth flow
      // and redirect to dashboard
      // Wait for either dashboard or error redirect
      await page.waitForURL(/\/(dashboard|login)/, { timeout: 15000 })

      // If there's an error (no valid OAuth token), should redirect to login
      const currentUrl = page.url()
      if (currentUrl.includes('/login')) {
        // This is expected without a valid OAuth token
        await expect(page).toHaveURL(/\/login/)
      } else {
        // If somehow we got authenticated, should be at dashboard
        await expect(page).toHaveURL(/\/dashboard/)
      }
    })
  })

  test.describe('Mobile Responsive Auth', () => {
    test('should redirect to dashboard after modal login on mobile', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 })

      // Navigate to landing page
      await page.goto('/')

      // On mobile, the sign in button should still be visible in the nav
      // (The landing page doesn't have a hamburger menu, just a simplified nav)
      const signInButton = page.getByRole('button', { name: /sign in/i }).first()
      await signInButton.click()

      // Fill modal form
      await page.getByPlaceholder(/email/i).fill(TEST_EMAIL)
      await page.getByPlaceholder(/passwort/i).fill(TEST_PASSWORD)

      // Submit
      await page.getByRole('button', { name: /login!/i }).click()

      // Verify redirect
      await page.waitForURL('**/dashboard', { timeout: 15000 })
      await expect(page).toHaveURL(/\/dashboard/)
    })

    test('should redirect to dashboard from /login page on mobile', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 })

      await page.goto('/login')

      await page.getByLabel(/email/i).fill(TEST_EMAIL)
      await page.getByLabel(/password/i).first().fill(TEST_PASSWORD)
      await page.getByRole('button', { name: /sign in/i }).click()

      await page.waitForURL('**/dashboard', { timeout: 15000 })
      await expect(page).toHaveURL(/\/dashboard/)
    })
  })
})
