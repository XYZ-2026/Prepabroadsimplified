// Regression: the blog asked Wix for at most 100 posts, so any post past the 100th never
// appeared on /blog, in the sitemap or in "related posts".
import { test, expect } from '@playwright/test';
import { fetchAllWixBlogs } from '../src/lib/wixCms';

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== 'desktop-1440x900', 'pure unit test: run once');
});

test('asks Wix for up to 1,000 posts and returns every post that has a slug', async () => {
  const realFetch = globalThis.fetch;
  const realKey = process.env.WIX_API_KEY;
  let requestedLimit = 0;
  process.env.WIX_API_KEY = 'test-key';
  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    requestedLimit = JSON.parse(String(init?.body)).query.paging.limit;
    const dataItems = Array.from({ length: 150 }, (_, i) => ({ data: { slug: `post-${i}`, title: `Post ${i}` } }));
    dataItems.push({ data: { slug: '', title: 'No slug' } });
    return new Response(JSON.stringify({ dataItems }), { status: 200 });
  }) as typeof fetch;
  try {
    const posts = await fetchAllWixBlogs();
    expect(requestedLimit).toBe(1000);
    expect(posts).toHaveLength(150);
  } finally {
    globalThis.fetch = realFetch;
    process.env.WIX_API_KEY = realKey;
  }
});
