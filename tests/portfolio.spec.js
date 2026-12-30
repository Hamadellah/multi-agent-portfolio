import { expect, test } from '@playwright/test';

const build = (page) => page.locator('[data-build-state]');
const film = (page) => page.locator('[data-film]');
const slider = (page) => page.getByRole('slider', { name: 'Draft to live split' });
const contact = (page) => page.locator('#contact');

test.beforeEach(async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => {
    if (response.url().startsWith('http://127.0.0.1:4187') && response.status() >= 400) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });
  test.info().errorsFromPage = errors;
});

test.afterEach(() => expect(test.info().errorsFromPage).toEqual([]));

test('all six hash routes, hero actions, active navigation and footer link', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Othmane Hamadellah');
  await expect(page.locator('.portrait img')).toHaveJSProperty('naturalWidth', 480);
  await page.getByRole('link', { name: 'Explore My Work' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await page.getByRole('navigation').getByRole('link', { name: 'Home' }).click();
  await expect(page.locator('#home')).toBeInViewport();
  await page.getByRole('link', { name: 'Contact Me', exact: true }).click();
  await expect(page).toHaveURL(/#contact$/);
  for (const name of ['about', 'skills', 'projects', 'journey', 'contact', 'home']) {
    const link = page.getByRole('navigation').locator(`[href="#${name}"]`);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`#${name}$`));
    await expect(page.locator(`#${name}`)).toBeInViewport();
    await expect(link).toHaveAttribute('aria-current', 'location');
  }
  await page.getByRole('link', { name: 'Scroll to explore' }).click();
  await expect(page).toHaveURL(/#about$/);
  await page.getByRole('link', { name: 'Back to top' }).click();
  await expect(page).toHaveURL(/#home$/);
});

test('project filters, search, links and each accessible details dialog', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#projects');
  const cards = page.locator('.project:visible');
  await expect(cards).toHaveCount(6);
  for (const [name, count] of [['Operations', 1], ['Platforms', 2], ['Commerce', 2], ['Data', 1], ['All', 6]]) {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(cards).toHaveCount(count);
  }
  const search = page.getByRole('searchbox');
  await search.fill('Laravel');
  await expect(cards).toHaveCount(4);
  await search.fill('electroayoub');
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('heading', { name: 'ElectroAyoub' })).toBeVisible();
  await expect(cards.getByText('Live site screenshot')).toBeVisible();
  await expect(cards.getByRole('img', { name: 'ElectroAyoub public landing page' })).toHaveAttribute('src', '/electroayoub.webp');
  await search.fill('LinkUp');
  await expect(page.getByText('No projects match your search.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  for (const project of ['PharmaFEFO', 'BDE Events', 'InService', 'ElectroAyoub', 'Industria', 'EduSync']) {
    const open = page.getByRole('button', { name: `${project} details` });
    await open.click();
    const modal = page.getByRole('dialog', { name: project });
    await expect(modal).toBeVisible();
    const source = modal.getByRole('link', { name: `${project} on GitHub` });
    const demo = modal.getByRole('link', { name: `${project} live demo` });
    if (project === 'ElectroAyoub') {
      await expect(source).toHaveCount(0);
      await expect(demo).toHaveAttribute('href', 'https://electroayoub.vercel.app/');
    } else {
      await expect(source).toHaveAttribute('href', /^https:\/\/github\.com\/Hamadellah\//);
      if (project === 'InService' || project === 'Industria') await expect(demo).toHaveAttribute('href', /^https:\/\//);
    }
    if (project === 'PharmaFEFO') await page.keyboard.press('Escape');
    else await modal.getByRole('button', { name: 'Close details' }).click();
    await expect(modal).not.toBeVisible();
    await expect(open).toBeFocused();
  }
  for (const image of await page.locator('.project-media img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty('naturalWidth', 960);
  }
});

test('comparison supports dragging and keyboard, journey expands, form encodes an unsent draft', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#about');
  const range = slider(page);
  await range.scrollIntoViewIfNeeded();
  await expect(range).toHaveValue('50');
  await range.press('End');
  await expect(range).toHaveAttribute('aria-valuetext', '100% draft, 0% live');
  const rect = await range.boundingBox();
  await page.mouse.move(rect.x + rect.width - 3, rect.y + rect.height / 2);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width / 3, rect.y + rect.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect.poll(async () => +await range.inputValue()).toBeLessThan(40);
  for (const item of await page.locator('#journey details').all()) {
    await item.locator('summary').click();
    await expect(item).toHaveAttribute('open', '');
    await item.locator('summary').press('Enter');
    await expect(item).not.toHaveAttribute('open', '');
  }
  await contact(page).getByRole('button', { name: 'Send Message' }).click();
  await expect(contact(page).getByLabel('Full name')).toBeFocused();
  await contact(page).getByLabel('Full name').fill('Visitor Name');
  await contact(page).getByLabel('Email', { exact: true }).fill('visitor@example.com');
  await contact(page).getByLabel('Subject').fill('Build & review?');
  await contact(page).getByLabel('Message').fill('First line\nSecond line');
  await contact(page).getByRole('button', { name: 'Send Message' }).click();
  await expect(contact(page).getByRole('status')).toContainText('Review and send it in your email app');
  const draft = await contact(page).getByRole('link', { name: 'Open draft again' }).getAttribute('href');
  expect(draft).toContain('mailto:hamadellahotman13@gmail.com?subject=Build%20%26%20review%3F');
  expect(new URL(draft).searchParams.get('body')).toContain('Reply to: visitor@example.com');
  await expect(contact(page).getByRole('link', { name: '+212 688082991' })).toHaveAttribute('href', 'tel:+212688082991');
  await expect(contact(page).getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', /^https:\/\/www\.linkedin\.com\//);
});

test('twenty agents finish as one, then replay resets layers and scroll', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.agent')).toHaveCount(20);
  await expect(page.locator('.measure').first()).toBeAttached();
  await expect(page.locator('.measure').first()).toContainText(/\d+ × \d+/);
  await expect(build(page)).toHaveText('BUILDING');
  for (const fragment of ['#about', '#skills', '#projects', '#journey', '#contact']) {
    await page.locator(`.navigation [href="${fragment}"]`).click();
    await expect(page.locator(fragment)).toBeInViewport();
  }
  await expect.poll(() => page.locator('#contact').evaluate((section) => Math.round(section.getBoundingClientRect().top))).toBeLessThan(85);
  await page.mouse.move(700, 425);
  await page.mouse.wheel(0, 9999);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY)).toBeLessThan(6);
  await expect(build(page)).toHaveText('LIVE', { timeout: 9500 });
  await expect(page.locator('[data-agent-count]')).toHaveText('1');
  await expect(page.locator('.agent.merged')).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveJSProperty('value', 100);
  await page.getByRole('button', { name: 'Replay the Build' }).click();
  await expect(page).toHaveURL(/#home$/);
  await expect(build(page)).toHaveText('BUILDING');
  await expect(page.locator('[data-agent-count]')).toHaveText('20');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('direct film mode runs through the footer and exits; inputs do not consume F', async ({ page }) => {
  test.setTimeout(65_000);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?film');
  await expect(film(page)).toHaveAttribute('aria-pressed', 'true', { timeout: 8500 });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(180);
  await page.keyboard.press('Escape');
  await expect(film(page)).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('searchbox').fill('f');
  await page.getByRole('searchbox').press('f');
  await expect(film(page)).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('searchbox').fill('');
  await page.getByRole('navigation').getByRole('link', { name: 'Home' }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(10);
  await page.keyboard.press('f');
  await expect(film(page)).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.wheel(0, 160);
  await expect(film(page)).toHaveAttribute('aria-pressed', 'false');
  await film(page).click();
  await expect(film(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(build(page)).toHaveText('LIVE', { timeout: 47_000 });
  await expect(film(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.footer-end')).toBeInViewport();
});

test('mobile menu and direct hash work without motion or horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?film#journey');
  const menu = page.getByRole('button', { name: 'Open menu' });
  await expect(page.locator('#journey')).toBeInViewport();
  await expect(build(page)).toHaveText('LIVE');
  await expect(film(page)).toBeDisabled();
  await expect(page.locator('.agent')).toHaveCount(0);
  await expect(page.locator('[data-await]')).toHaveCount(0);
  await menu.click();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page.getByRole('navigation').getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#projects')).toBeInViewport();
  const widths = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  expect(widths[0]).toBe(widths[1]);
  await page.getByRole('button', { name: 'Replay', exact: true }).click();
  await expect(page.locator('#home')).toBeInViewport();
  await expect(build(page)).toHaveText('LIVE');
});
