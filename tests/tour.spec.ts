import {expect, Page, test} from '@playwright/test';

/**
 * Visual "tour" of the site: captures screenshots of the desktop and each
 * piece of content into ./screenshots/<project>/ for manual review.
 * Run with: npm run screenshots
 */

const shot = (page: Page, name: string) =>
    page.screenshot({path: `screenshots/${test.info().project.name}/${name}.png`});

const openIcon = async (page: Page, label: string) => {
    const icon = page.locator('.icon-wrapper', {hasText: label}).first();
    if (test.info().project.name === 'mobile') {
        // Icons currently only open on a press-and-hold (>200ms); a quick tap is cancelled.
        const box = (await icon.boundingBox())!;
        const cdp = await page.context().newCDPSession(page);
        const touchPoints = [{x: box.x + box.width / 2, y: box.y + box.height / 2}];
        await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints});
        await page.waitForTimeout(400);
        await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    } else {
        await icon.dblclick();
    }
    await page.waitForTimeout(800);
};

const resetDesktop = async (page: Page) => {
    // Open windows are kept in ?open=..., so navigate to a clean URL.
    await page.goto('/');
    await page.waitForTimeout(500);
};

test.beforeEach(async ({page}) => {
    if (test.info().title === 'first visit shows welcome') return;
    await page.addInitScript(() => localStorage.setItem('welcomeShown', 'true'));
});

test('first visit shows welcome', async ({page}) => {
    await page.goto('/');
    await page.waitForTimeout(1500);
    await shot(page, '00-first-visit');
});

test('desktop and content', async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));

    await page.goto('/');
    await page.waitForTimeout(500);
    await shot(page, '01-desktop');

    const items = ['Portfolio', 'Blog', 'Contact', 'README', 'Mortsweeper', 'Projects', 'Jellyfin'];
    for (const [i, label] of items.entries()) {
        await resetDesktop(page);
        await openIcon(page, label);
        await shot(page, `${String(i + 2).padStart(2, '0')}-${label.toLowerCase()}`);
    }

    await resetDesktop(page);
    await openIcon(page, 'Blog');
    await openIcon(page, 'Hello, world');
    await shot(page, '09-blog-post');

    await resetDesktop(page);
    await openIcon(page, 'Projects');
    await openIcon(page, 'Archive');
    await shot(page, '10-projects-archive');

    await resetDesktop(page);
    await page.locator('.start-button').first().click();
    await page.waitForTimeout(300);
    await shot(page, '20-start-menu');

    expect(errors, errors.join('\n')).toEqual([]);
});
