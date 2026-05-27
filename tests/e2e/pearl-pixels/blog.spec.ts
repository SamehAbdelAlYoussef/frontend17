import { test, expect } from '@playwright/test';
import { waitForPageReady } from '../helpers/page-helpers';

test.describe('Pearl Pixels — Blog', () => {
  test('blog listing page loads and redirects cleanly', async ({ page }) => {
    // Odoo redirects /blog → /blog/<first-blog-slug>
    const response = await page.goto('/blog');
    expect(response?.status()).toBeLessThan(400);
    await waitForPageReady(page);

    // URL should contain /blog/
    expect(page.url()).toContain('/blog');
  });

  test('blog hero section is visible', async ({ page }) => {
    await page.goto('/blog');
    await waitForPageReady(page);

    // Pearl Pixels blog hero
    const hero = page.locator('#hero_blogs');
    await expect(hero).toBeVisible();
  });

  test('blog content section is rendered', async ({ page }) => {
    await page.goto('/blog');
    await waitForPageReady(page);

    // Odoo standard blog index content wrapper
    const content = page.locator('#o_wblog_index_content');
    await expect(content).toBeVisible();
  });

  test('blog posts loop container is present', async ({ page }) => {
    await page.goto('/blog');
    await waitForPageReady(page);

    // Posts container — may be empty if no posts published yet
    const postsContainer = page.locator('#o_wblog_posts_loop_container');
    await expect(postsContainer).toBeVisible();

    const posts = page.locator('#o_wblog_posts_loop_container .o_blog_post');
    const count = await posts.count();
    if (count > 0) {
      // If posts exist, first one should be visible
      await expect(posts.first()).toBeVisible();
    }
    // count === 0 is acceptable — new staging site may have no posts
  });

  test('blog title heading is visible', async ({ page }) => {
    await page.goto('/blog');
    await waitForPageReady(page);

    const title = page.locator('.title_blogs');
    await expect(title).toBeVisible();
  });

  test('clicking a blog post opens the post detail', async ({ page }) => {
    await page.goto('/blog');
    await waitForPageReady(page);

    const postLink = page.locator('#o_wblog_posts_loop_container a[href*="/blog/"]').first();
    const count = await postLink.count();

    if (count > 0) {
      await postLink.click();
      await waitForPageReady(page);

      const title = page.locator('h1').first();
      await expect(title).toBeVisible();
      expect(page.url()).toContain('/blog/');
    } else {
      // No posts published yet — skip gracefully
      test.skip();
    }
  });
});
