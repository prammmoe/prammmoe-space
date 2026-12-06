import { test, expect } from '@playwright/test'
import { readFile, access } from 'node:fs/promises'
import { resolve } from 'node:path'

const routes = ['/', '/services/', '/blog/', '/projects/', '/research/', '/media/', '/musics/', '/photography/', '/film/', '/books/', '/coffee/',
  '/blog/securing-api-requests-with-hmac-in-swift/',
  '/blog/getting-to-know-server-sent-events-on-ios/',
  '/blog/the-sun-spacetime-and-the-order-of-creation/',
  '/blog/perbedaan-sort-dan-sorted/',
  '/blog/leetcode-two-sum/', '/blog/litkod-fizzbuzz/',
  '/projects/curated-works-2025/', '/projects/old-portfolio/',
  '/projects/erha-buddy/', '/projects/slng/', '/projects/paintee/', '/projects/rooted-dbt/']

test('every portfolio subpage links directly back to home', async ({ page }) => {
  test.setTimeout(120_000)
  for (const route of routes.filter((route) => route !== '/')) {
    await page.goto(route)
    const home = page.locator('.site-header').getByRole('link', { name: 'Prammmoe', exact: true })
    await expect(home).toBeVisible()
    await expect(home).toHaveAttribute('href', '/')
    await expect(home.locator('img')).toHaveAttribute('src', '/favicon-32x32.png')
    await home.focus()
    await expect(home).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/')
  }
})

test('career comes first and engineering writing is curated', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pramuditha Muhammad Ikhwan')
  await expect(page.locator('main h2:not(#photography-heading)')).toHaveText(['Projects', 'Writing', 'Research & Publications', 'Experience', 'Tech stack', 'Education', 'Recommendations', 'Contact me'])
  await expect(page.locator('#writing li')).toHaveCount(3)
  await expect(page.locator('#writing')).not.toContainText('The Sun, Spacetime')
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link')).toHaveText(['Writing', 'Projects', 'Research', 'Services'])
  await expect(page.locator('#profile .profile-links').getByRole('link')).toHaveText(['LinkedIn', 'GitHub', 'Medium'])
  await expect(page.locator('#services')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Send email', exact: true })).toHaveAttribute('href', 'mailto:ikhwanpramuditha05@gmail.com?subject=Freelance%20project%20inquiry')
})

test('the photography gallery links to both Instagram profiles', async ({ page }) => {
  await page.goto('/')
  await page.locator('.more-navigation summary').click()
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Photography' }).click()
  await expect(page).toHaveURL('/photography/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Photography')
  const accounts = page.getByRole('navigation', { name: 'Photography on Instagram' })
  for (const name of ['ikhwanpramuditha', 'prammmoe']) {
    await expect(accounts.getByRole('link', { name: `@${name}` })).toHaveAttribute('href', `https://www.instagram.com/${name}/`)
  }
})

test('More groups the personal sections and supports keyboard navigation', async ({ page }) => {
  await page.goto('/')
  const more = page.locator('.more-navigation')
  const summary = more.locator('summary')
  await summary.focus()
  await page.keyboard.press('Enter')
  await expect(more.getByRole('link')).toHaveText(['Photography', 'Music', 'Film', 'Books', 'Coffee'])
  await page.keyboard.press('Tab')
  await expect(more.getByRole('link', { name: 'Photography' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(summary).toBeFocused()
  await expect(more).not.toHaveAttribute('open')

  for (const [title, path, heading = title] of [
    ['Music', '/musics/'], ['Film', '/film/'], ['Books', '/books/'], ['Coffee', '/coffee/', 'Coffee I’ve Tried'],
  ]) {
    await summary.click()
    await more.getByRole('link', { name: title }).click()
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    await expect(summary).toHaveClass(/current-section/)
  }

  await page.setViewportSize({ width: 320, height: 740 })
  await summary.click()
  const menu = await more.locator('ul').boundingBox()
  expect(menu?.x).toBeGreaterThanOrEqual(0)
  expect(menu!.x + menu!.width).toBeLessThanOrEqual(320)
  await page.getByRole('heading', { level: 1 }).click({ position: { x: 10, y: 10 } })
  await expect(more).not.toHaveAttribute('open')
})

test('the floating header stays inset and More supports hover and touch', async ({ page, browser }) => {
  await page.setViewportSize({ width: 1200, height: 800 })
  await page.goto('/')
  const header = page.locator('.site-header')
  const more = header.locator('.more-navigation')
  const summary = more.locator('summary')
  await expect(summary).toHaveText('More')
  await expect(summary.locator('*')).toHaveCount(0)
  const bounds = await header.boundingBox()
  expect(bounds!.x).toBeGreaterThan(0)
  expect(bounds!.y).toBeGreaterThan(0)
  await page.evaluate(() => window.scrollTo(0, 600))
  await expect.poll(async () => (await header.boundingBox())!.y).toBeCloseTo(bounds!.y)

  await summary.hover()
  await expect(more.getByRole('link', { name: 'Photography' })).toBeVisible()
  await expect(more.locator('a > svg[aria-hidden="true"]')).toHaveCount(5)
  await more.getByRole('link', { name: 'Coffee' }).hover()
  await expect(more).toHaveAttribute('open', '')
  await page.mouse.move(5, 5)
  await expect(more).not.toHaveAttribute('open')

  const mobile = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 800 } })
  try {
    await mobile.goto(page.url())
    const mobileMore = mobile.locator('.more-navigation')
    await mobileMore.locator('summary').tap()
    await expect(mobileMore.getByRole('link', { name: 'Photography' })).toBeVisible()
    await mobileMore.locator('summary').tap()
    await expect(mobileMore).not.toHaveAttribute('open')
  } finally {
    await mobile.close()
  }
})

test('Music links to the Spotify profile and switches the playlist player', async ({ page }) => {
  await page.route('https://open.spotify.com/embed/playlist/**', (route) => route.fulfill({ body: 'Spotify player' }))
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/musics/')
  await expect(page.getByRole('link', { name: 'View Spotify profile' }))
    .toHaveAttribute('href', 'https://open.spotify.com/user/3ceszlostsro35y259ynvr5tf')

  const player = page.locator('#spotify-player')
  await expect(player).toHaveAttribute('title', 'temen kerja on Spotify')
  const jogja = page.getByRole('link', { name: 'jogja', exact: true })
  await jogja.focus()
  await page.keyboard.press('Enter')
  await expect(player).toHaveAttribute('src', 'https://open.spotify.com/embed/playlist/2MdzZprNC0JOsEm25PEvgP')
  await expect(player).toHaveAttribute('title', 'jogja on Spotify')
  await expect(jogja).toHaveAttribute('aria-current', 'true')
  await expect(page.getByRole('link', { name: 'Open jogja on Spotify' }))
    .toHaveAttribute('href', 'https://open.spotify.com/playlist/2MdzZprNC0JOsEm25PEvgP')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})

test('coffee cards link to directions for individual outlets', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/coffee/')
  const couvee = page.locator('.coffee-card').filter({ has: page.getByRole('heading', { name: 'Couvee', exact: true }) })
  const summary = couvee.locator('summary')
  const ahmadDahlan = couvee.getByRole('link', { name: 'Directions to Couvee — Ahmad Dahlan, Yogyakarta' })
  await expect(ahmadDahlan).toBeHidden()
  await summary.focus()
  await page.keyboard.press('Enter')
  await expect(ahmadDahlan).toBeVisible()
  const directions = new URL((await ahmadDahlan.getAttribute('href'))!)
  expect(directions.origin + directions.pathname).toBe('https://www.google.com/maps/dir/')
  expect(directions.searchParams.get('destination')).toContain('KH. Ahmad Dahlan No. 98')
  await expect(couvee.getByRole('link', { name: 'Directions to Couvee — Sawunggaling, Bandung' })).toBeVisible()
  await expect(couvee.getByRole('link')).toHaveCount(2)
  await expect(page.getByRole('link', { name: 'Open in Google Maps — Cokro' })).toHaveAttribute('href', 'https://maps.app.goo.gl/x3Eht781jts4QgkC9')
  await expect(page.getByRole('link', { name: 'Directions — Janji Jiwa' })).toHaveAttribute('href', /ASHTA%20District%208%20Senopati%20Lobby/)
  await expect(page.locator('.coffee-photo a')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})

test('research credits coauthors and provides the original finalist paper', async ({ page, request }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#research li')).toHaveCount(2)
  await page.getByRole('link', { name: 'All research', exact: true }).click()
  await expect(page).toHaveURL('/research/')
  await expect(page.locator('#ppe-detection .authors')).toHaveText('Pramuditha Muhammad Ikhwan · Fatchul Arifin')
  await expect(page.locator('#ppe-detection time')).toHaveAttribute('datetime', '2026-11-18')
  await expect(page.locator('#gemastik .eyebrow')).toHaveText('GEMASTIK 2024 finalist · Data Mining')
  await expect(page.getByRole('link', { name: 'Finalist announcement' })).toHaveCount(0)
  await expect(page.locator('#gemastik .authors')).toHaveText('Rubens Juristanto · Pramuditha Muhammad Ikhwan · Zaki Nugraha · Agus Qomaruddin Munir')
  const pdf = '/papers/gemastik-hashtag-vehicle-counting.pdf'
  await expect(page.locator('iframe')).toHaveAttribute('src', pdf)
  await expect(page.locator('iframe')).toHaveAttribute('title', /GEMASTIK research paper/)
  const response = await request.get(pdf)
  expect(response.headers()['content-type']).toContain('application/pdf')
  expect(await response.body()).toEqual(await readFile(resolve('public', pdf.slice(1))))
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download paper', exact: true }).click()
  expect((await downloadPromise).suggestedFilename()).toBe('gemastik-hashtag-vehicle-counting.pdf')
  await page.screenshot({ path: testInfo.outputPath('research-desktop.png'), fullPage: true })
  await page.setViewportSize({ width: 375, height: 900 })
  await page.screenshot({ path: testInfo.outputPath('research-mobile.png'), fullPage: true })
})

test('services has its own page with the complete offering and contact links', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Portfolio sections' }).getByRole('link', { name: 'Services', exact: true }).click()
  await expect(page).toHaveURL('/services/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Services')
  await expect(page.locator('.service-list dt')).toHaveText(['Native iOS apps & MVPs', 'Android development', 'Features & integrations', 'Bug fixes, maintenance & releases', 'Websites & web applications', 'Data annotation', 'Computer vision & YOLO training'])
  await expect(page.getByRole('link', { name: 'Send email', exact: true })).toHaveAttribute('href', 'mailto:ikhwanpramuditha05@gmail.com?subject=Freelance%20project%20inquiry')
  await page.locator('main').getByRole('link', { name: 'Contact me', exact: true }).click()
  await expect(page).toHaveURL('/#contact')
  await expect(page.locator('#contact')).toBeInViewport()
})

test('work highlights and sourced recommendation cards are readable', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#projects .project-contribution')).toHaveCount(0)
  await expect(page.locator('#experience .timeline > li')).toHaveCount(4)
  const jobs = page.locator('#experience .timeline > li')
  for (const [index, count] of [5, 3, 3, 3].entries()) {
    await expect(jobs.nth(index).locator('.experience-highlights > li')).toHaveCount(count)
  }
  await expect(page.locator('#experience')).toContainText('~80%')
  await expect(page.locator('#experience')).toContainText('223 eligible internal app API endpoints')
  await expect(page.locator('#experience')).toContainText('99.82% crash-free users')
  await expect(page.locator('#experience')).toContainText('Widya Robotics (PT Widya Inovasi Indonesia)')
  await expect(page.locator('#experience')).toContainText('saving 5% of computation time')
  await expect(page.locator('#experience')).toContainText('2x more accurate recognition')
  await expect(page.locator('#experience')).toContainText('1,000 images')
  await expect(page.locator('#experience')).toContainText('model accuracy by 2%')
  const recommendations = page.getByRole('region', { name: 'Recommendations', exact: true })
  const cards = recommendations.locator('.recommendations-slide:not(.recommendations-copy) .recommendation')
  await expect(cards).toHaveCount(4)
  await expect(cards.locator('figcaption strong')).toHaveText(['Zihan Farikha Hidayah', 'Sadam Ahmad Nirwansyah', 'Guntur Wahyu Ramadhan', 'Hajran Azbytama'])
  await expect(cards.locator('time')).toHaveText(['Nov 30, 2026', 'Nov 30, 2026', 'Jun 27, 2023', 'Jun 27, 2023'])
  await expect(recommendations).not.toContainText('Excerpts from colleagues')
  expect(await page.locator('#education').evaluate((education) => education.nextElementSibling?.id)).toBe('recommendations')
  await expect(recommendations).not.toContainText('third-year undergraduate')
  for (const quote of await cards.locator('blockquote').all()) {
    await expect(quote).toHaveAttribute('cite', 'https://linkedin.com/in/ikhwanpram')
  }
  await expect(recommendations.getByRole('link', { name: 'View on LinkedIn' })).toHaveAttribute('href', 'https://linkedin.com/in/ikhwanpram')
  const desktopCards = await cards.evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().width))
  expect(desktopCards[0]).toBeGreaterThan(desktopCards[2])
  await expect(cards.first().locator('blockquote p')).toHaveCount(3)
  await expect(recommendations.locator('summary, button')).toHaveCount(0)
  await recommendations.screenshot({ path: testInfo.outputPath('recommendations-desktop.png') })
  await page.setViewportSize({ width: 375, height: 900 })
  const mobileCards = await cards.evaluateAll((cards) => cards.map((card) => ({ top: card.getBoundingClientRect().top, bottom: card.getBoundingClientRect().bottom })))
  expect(mobileCards[1].top).toBeGreaterThan(mobileCards[0].bottom)
  await recommendations.screenshot({ path: testInfo.outputPath('recommendations-mobile.png') })
  await page.goto('/projects/')
  await expect(page.locator('.project-contribution')).toHaveCount(0)
})

test('recommendations fill the viewport and advance without manual scrolling', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const viewport = page.locator('.recommendations-list')
  const track = viewport.locator('.recommendations-track')
  const slides = track.locator('.recommendations-slide:not(.recommendations-copy)')
  await viewport.scrollIntoViewIfNeeded()
  await expect(viewport).toHaveCSS('overflow-x', 'clip')
  await expect(viewport).not.toHaveAttribute('tabindex', /./)
  const playState = () => track.evaluate((row) => row.getAnimations()[0]?.playState)
  await expect.poll(playState).toBe('running')
  const viewportWidth = (await viewport.boundingBox())!.width
  expect((await slides.nth(0).locator('.recommendation').boundingBox())!.width).toBeCloseTo(viewportWidth)
  expect((await slides.nth(1).locator('.recommendation').boundingBox())!.width).toBeCloseTo(viewportWidth)
  const shortCards = await slides.nth(2).locator('.recommendation').evaluateAll((cards) => cards.map((card) => {
    const { left, right } = card.getBoundingClientRect()
    return { left, right }
  }))
  expect(shortCards[1].right - shortCards[0].left).toBeCloseTo(viewportWidth)
  expect(await viewport.evaluate((element) => {
    element.scrollLeft = 100
    return element.scrollLeft
  })).toBe(0)
  await expect(track.locator('.recommendations-copy')).toHaveAttribute('aria-hidden', 'true')
  await expect(track.locator('[data-scroll-reveal]')).toHaveCount(0)
  await viewport.screenshot({ path: testInfo.outputPath('recommendations-first-slide.png') })
  const timing = await track.evaluate((row) => {
    const animation = row.getAnimations()[0]
    const keyframes = (animation.effect as KeyframeEffect).getKeyframes()
    const duration = animation.effect!.getComputedTiming().duration as number
    animation.currentTime = keyframes[4].computedOffset * duration + 100
    return {
      hold: keyframes[1].computedOffset * duration,
      transition: (keyframes[2].computedOffset - keyframes[1].computedOffset) * duration,
    }
  })
  expect(timing.hold).toBeCloseTo(5000)
  expect(timing.transition).toBeCloseTo(450)
  await expect.poll(async () => Math.abs((await slides.nth(2).boundingBox())!.x - (await viewport.boundingBox())!.x)).toBeLessThan(1)
  await viewport.screenshot({ path: testInfo.outputPath('recommendations-short-slide.png') })
  await viewport.hover({ position: { x: 20, y: 20 } })
  await expect.poll(playState).toBe('paused')
  await page.mouse.move(0, 0)
  await expect.poll(playState).toBe('running')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(playState).toBeUndefined()
  await expect(track.locator('.recommendations-copy')).toBeHidden()
})

test('single theme button defaults to light and persists explicit choices', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#fafafa')
  await expect(page.locator('.page-shell')).toHaveCSS('width', '960px')
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveCSS('column-gap', '32px')
  await expect(page.locator('#projects-heading')).toHaveCSS('color', 'rgb(66, 42, 213)')
  await expect(page.locator('.theme-control')).toHaveCount(1)
  const toggle = page.getByRole('button', { name: 'Switch to dark theme' })
  await expect(toggle).toHaveCSS('width', '44px')
  await expect(toggle).toHaveCSS('height', '44px')
  await expect(toggle.locator('.theme-sun')).toBeHidden()
  await expect(toggle.locator('.theme-moon')).toBeVisible()
  await toggle.focus()
  await page.keyboard.press('Space')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#0d1722')
  await expect(page.locator('#projects-heading')).toHaveCSS('color', 'rgb(0, 211, 187)')
  await expect(page.locator('#recommendations-heading')).toHaveCSS('color', 'rgb(0, 211, 187)')
  await expect(page.locator('.theme-sun')).toBeVisible()
  await expect(page.locator('.theme-moon')).toBeHidden()
  await page.goto('/blog/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('.theme-moon')).toBeVisible()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('freelance gradient runs automatically and respects visibility and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const card = page.locator('.freelance-card')
  await expect(card).toHaveAttribute('data-motion', 'paused')
  await card.scrollIntoViewIfNeeded()
  await expect(card).toHaveAttribute('data-motion', 'running')
  const initialTransform = await card.evaluate((element) => getComputedStyle(element, '::before').transform)
  await expect.poll(() => card.evaluate((element) => getComputedStyle(element, '::before').transform)).not.toBe(initialTransform)
  const initialX = await card.evaluate((element) => new DOMMatrix(getComputedStyle(element, '::before').transform).m41)
  await expect.poll(() => card.evaluate((element) => new DOMMatrix(getComputedStyle(element, '::before').transform).m41)).toBeGreaterThan(initialX)
  expect(await card.evaluate((element) => getComputedStyle(element, '::before').animationName)).toBe('card-shimmer')
  await expect(card.getByRole('button')).toHaveCount(0)
  await expect(card.getByRole('link', { name: 'View my Upwork profile' })).toHaveCount(0)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(card).toHaveAttribute('data-motion', 'paused')
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(card).toHaveAttribute('data-motion', 'running')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(card).toHaveAttribute('data-motion', 'paused')
  await card.scrollIntoViewIfNeeded()
  await expect(card).toHaveAttribute('data-motion', 'running')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(card).toHaveAttribute('data-motion', 'paused')
  expect(await card.evaluate((element) => getComputedStyle(element, '::before').animationName)).toBe('none')
})

test('footer exposes crawlable portfolio sections and the requested copyright', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const sections = [
    ['Projects', '/projects/', 'Projects'],
    ['Writing', '/blog/', 'Writing'],
    ['Research & Publications', '/research/', 'Research & Publications'],
    ['Experience', '/#experience', 'Experience'],
    ['Tech stack', '/#tech-stack', 'Tech stack'],
    ['Education', '/#education', 'Education'],
    ['Recommendations', '/#recommendations', 'Recommendations'],
    ['Services', '/services/', 'Services'],
    ['Contact me', '/#contact', 'Contact me'],
  ]
  for (const [label, href, heading] of sections) {
    await page.goto('/projects/')
    await expect(page.locator('.footer-primary')).toHaveText('© 2026 Prammmoe')
    const navigation = page.getByRole('navigation', { name: 'Portfolio sections', exact: true })
    await expect(navigation.getByRole('link')).toHaveCount(sections.length)
    const link = navigation.getByRole('link', { name: label, exact: true })
    await expect(link).toHaveAttribute('href', href)
    await link.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(href)
    await expect(page.getByRole('heading', { name: heading, exact: true, level: href.includes('#') ? 2 : 1 })).toBeInViewport()
  }
})

test('footer connects to real profiles with labelled icon links', async ({ page, request }) => {
  await page.goto('/')
  const links = page.getByRole('navigation', { name: 'Let’s connect' }).getByRole('link')
  await expect(links).toHaveCount(7)
  const profiles = [
    ['LinkedIn', 'https://linkedin.com/in/ikhwanpram', '/social/linkedin.svg'],
    ['GitHub', 'https://github.com/prammmoe', '/tech/github.svg'],
    ['Instagram', 'https://instagram.com/ikhwanpramuditha', '/social/instagram.svg'],
    ['Medium', 'https://medium.com/@prammmoe', '/social/medium.svg'],
    ['DEV Community', 'https://dev.to/prammmoe', '/social/devto.svg'],
    ['LeetCode', 'https://leetcode.com/prammmoe', '/social/leetcode.svg'],
    ['Upwork', 'https://www.upwork.com/freelancers/prammmoe', '/social/upwork.svg'],
  ]
  for (const [name, href, icon] of profiles) {
    const link = page.getByRole('navigation', { name: 'Let’s connect' }).getByRole('link', { name, exact: true })
    await expect(link).toHaveAttribute('href', href)
    await expect(link).toHaveAttribute('title', name)
    expect(await link.evaluate((element) => ({ width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height }))).toEqual({ width: 52, height: 52 })
    expect((await request.get(icon)).status()).toBe(200)
  }
  await page.goto('/blog/')
  await expect(page.getByRole('navigation', { name: 'Let’s connect' }).getByRole('link')).toHaveCount(7)
  await expect(page.locator('.freelance-card')).toHaveCount(0)
})

for (const width of [320, 375, 768, 1024, 1440]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`${width}px ${theme}: public pages fit and images load`, async ({ page }) => {
      test.setTimeout(120_000)
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ colorScheme: theme })
      await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      for (const route of routes) {
        const response = await page.goto(route)
        expect(response?.status()).toBe(200)
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true)
        if (route !== '/') {
          const home = await page.locator('.site-home-link').boundingBox()
          const theme = await page.locator('.theme-control').boundingBox()
          expect(home).not.toBeNull()
          expect(theme).not.toBeNull()
          expect(home!.height).toBeGreaterThanOrEqual(44)
          expect(home!.x + home!.width).toBeLessThanOrEqual(theme!.x)
        }
        expect(await page.locator('img').evaluateAll((images) => images.every((image) => image.hasAttribute('width') && image.hasAttribute('height')))).toBe(true)
        expect(await page.locator('img:not([loading="lazy"])').evaluateAll((images) => images.every((image) => (image as HTMLImageElement).naturalWidth > 0)), route).toBe(true)
      }
      expect(errors).toEqual([])
    })
  }
}

test('keyboard skip link and navigation work', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.getByRole('link', { name: 'All writing', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/blog/')
  await page.goBack()
  await page.getByRole('link', { name: 'All projects', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/projects/')
  await page.getByRole('link', { name: 'ERHA Buddy: Evolving and Securing a Production iOS App at Scale' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ERHA Buddy: Evolving and Securing a Production iOS App at Scale')
  await page.getByRole('link', { name: 'Back to projects' }).click()
  await expect(page).toHaveURL('/projects/')
})

test('all content images and internal link targets exist in the build', async ({ page, request }) => {
  const targets = new Set<string>()
  for (const route of routes) {
    await page.goto(route)
    const images = await page.locator('img').evaluateAll((elements) => elements.map((element) => (element as HTMLImageElement).src))
    const links = await page.locator('a[href]').evaluateAll((elements) => elements.map((element) => (element as HTMLAnchorElement).href))
    for (const url of [...images, ...links]) if (url.startsWith('http://127.0.0.1:4321/')) targets.add(url.split('#')[0])
  }
  for (const url of targets) {
    const response = await request.get(url)
    expect(response.status(), url).toBe(200)
    if (url.includes('/_astro/') && /\.(webp|jpg|png|jpeg)$/.test(url)) expect(response.headers()['content-type'], url).toMatch(/^image\//)
  }
})

test('capture desktop and mobile previews in both themes', async ({ page }, testInfo) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 1000 })
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
      await page.goto('/')
      if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('.theme-control').click()
      await page.evaluate(() => (document.activeElement as HTMLElement)?.blur())
      await page.locator('#tech-stack').screenshot({ path: testInfo.outputPath(`tech-stack-${width}-${theme}.png`) })
      await page.locator('.site-header').screenshot({ path: testInfo.outputPath(`header-${width}-${theme}.png`) })
      await page.locator('.freelance-card').screenshot({ path: testInfo.outputPath(`freelance-${width}-${theme}.png`), animations: 'disabled' })
      await page.locator('.site-footer').screenshot({ path: testInfo.outputPath(`footer-${width}-${theme}.png`) })
      await page.screenshot({ path: testInfo.outputPath(`home-${width}-${theme}.png`), fullPage: true })
    }
  }
})

test('blocked storage and disabled JavaScript keep the website usable', async ({ browser }) => {
  const blocked = await browser.newContext({ colorScheme: 'dark' })
  await blocked.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage blocked') } })
  })
  const page = await blocked.newPage()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('http://127.0.0.1:4321/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Switch to dark theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(errors).toEqual([])
  await blocked.close()
  const noScript = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'dark' })
  const staticPage = await noScript.newPage()
  await staticPage.goto('http://127.0.0.1:4321/')
  await expect(staticPage.locator('.theme-control')).toBeHidden()
  await expect(staticPage.locator('.motion-control')).toBeHidden()
  await expect(staticPage.locator('body')).toHaveCSS('background-color', 'rgb(250, 250, 250)')
  await staticPage.getByRole('link', { name: 'All writing', exact: true }).click()
  await expect(staticPage.getByRole('heading', { level: 1 })).toHaveText('Writing')
  await noScript.close()
})

test('public pages pass axe in both themes', async ({ page }, testInfo) => {
  test.setTimeout(180_000)
  const source = await readFile(resolve('node_modules/axe-core/axe.min.js'), 'utf8')
  for (const theme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: theme })
      await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
    for (const route of routes) {
      await page.goto(route)
      await page.addScriptTag({ content: source })
      const results = await page.evaluate(async () => {
        const axe = (window as unknown as { axe: { run: (options: object) => Promise<{ violations: { id: string; impact: string; nodes: unknown[] }[] }> } }).axe
        return axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })
      })
      await testInfo.attach(`axe-${theme}-${route.replaceAll('/', '_')}`, { body: JSON.stringify(results), contentType: 'application/json' })
      expect(results.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact)).map((violation) => ({ route, theme, id: violation.id, nodes: violation.nodes.length }))).toEqual([])
    }
  }
})

test('SEO, sitemap, draft exclusion, math CSS, and PDF downloads', async ({ page, request }) => {
  for (const route of routes) {
    await page.goto(route)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S.{20,}/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://prammmoe.com${route}`)
    await expect(page.locator('.footer-primary')).toHaveText('© 2026 Prammmoe')
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://prammmoe.com/social-card.png')
  }
  await page.goto('/blog/perbedaan-sort-dan-sorted/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
  const structuredData = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText())
  expect(structuredData['@graph'].find((entry: { '@type': string }) => entry['@type'] === 'BlogPosting').inLanguage).toBe('id')
  expect(await page.locator('link[rel="stylesheet"]').evaluateAll((links) => links.some((link) => (link as HTMLLinkElement).href.includes('katex')))).toBe(false)
  await page.goto('/blog/the-sun-spacetime-and-the-order-of-creation/')
  expect(await page.locator('link[rel="stylesheet"]').evaluateAll((links) => links.some((link) => (link as HTMLLinkElement).href.includes('katex')))).toBe(true)
  const sitemap = await readFile('dist/sitemap-0.xml', 'utf8')
  for (const slug of ['happy-birthday-nana', 'wishes-for-nana', 'matcha-round-the-globe', 'decode-the-puzzle', 'e-voucher', 'media/media', 'musics/example-music']) expect(sitemap).not.toContain(slug)
  await expect(access('dist/media/media/index.html')).rejects.toThrow()
  await expect(access('dist/musics/example-music/index.html')).rejects.toThrow()
  for (const file of ['resume.pdf', 'portfolio.pdf']) {
    const response = await request.get(`/${file}`)
    expect(response.status()).toBe(200)
    expect((await response.body()).subarray(0, 4).toString()).toBe('%PDF')
  }
  await page.goto('/')
  const resumeDownload = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download resume', exact: true }).click()
  expect((await resumeDownload).suggestedFilename()).toBe('resume.pdf')
  const portfolioDownload = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download portfolio', exact: true }).click()
  expect((await portfolioDownload).suggestedFilename()).toBe('portfolio.pdf')
})

test('personal identity, article authorship and sitemap agree on the canonical domain', async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?utm_source=seo-check')
  await expect(page).toHaveTitle('Pramuditha Muhammad Ikhwan (Prammmoe) | iOS Developer')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://prammmoe.com/')
  await expect(page.locator('#profile-heading')).toHaveText('Pramuditha Muhammad Ikhwan')
  await expect(page.locator('#profile-heading + .intro-copy')).toContainText('lifelong learner.')
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const portrait = (await page.locator('#profile .portrait').boundingBox())!
    const heading = page.locator('#profile-heading')
    const name = (await heading.boundingBox())!
    const lineHeight = await heading.evaluate((element) => parseFloat(getComputedStyle(element).lineHeight))
    expect(portrait.x + portrait.width).toBeLessThan(name.x)
    expect(portrait.y).toBeCloseTo(name.y)
    expect(portrait.height).toBeCloseTo(lineHeight)
  }
  const { '@graph': graph } = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText())
  const person = graph.find((node: { '@type': string }) => node['@type'] === 'Person')
  expect(person.alternateName).toEqual(expect.arrayContaining(['Prammmoe', 'prammmoe', 'Ikhwan Pramuditha', 'Pram']))
  expect(person.jobTitle).toEqual(['Software Engineer', 'iOS Developer'])
  expect(graph.find((node: { '@type': string }) => node['@type'] === 'ProfilePage').mainEntity['@id']).toBe(person['@id'])
  expect(graph.find((node: { '@type': string }) => node['@type'] === 'WebSite').name).toBe('Prammmoe')
  expect((await request.get(new URL(person.image).pathname)).status()).toBe(200)
  await page.goto('/blog/securing-api-requests-with-hmac-in-swift/')
  const { '@graph': articleGraph } = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText())
  expect(articleGraph.find((node: { '@type': string }) => node['@type'] === 'BlogPosting').author['@id']).toBe(person['@id'])
  await expect(page.locator('.article-header .meta')).toHaveText('Oct 11, 2026')
  const sitemap = await readFile('dist/sitemap-0.xml', 'utf8')
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
  expect(urls.length).toBeGreaterThan(15)
  for (const url of urls) expect(new URL(url).origin).toBe('https://prammmoe.com')
  expect(sitemap).not.toContain('/404/')
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://prammmoe.com/sitemap-index.xml')
  const notFound = await readFile('dist/404.html', 'utf8')
  expect(notFound).toContain('noindex, follow')
})
