import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

import { siteConfig } from '../config';

const escapeXml = (value: string) =>
	value.replace(/[<>&'\"]/g, (character) => {
		const entities: Record<string, string> = {
			'<': '&lt;',
			'>': '&gt;',
			'&': '&amp;',
			"'": '&apos;',
			'"': '&quot;',
		};
		return entities[character];
	});

export const GET: APIRoute = async ({ site }) => {
	const baseURL = site ?? new URL(siteConfig.url);
	const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
		(a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
	);
	const feedURL = new URL('/rss.xml', baseURL).href;

	const items = posts
		.map((post) => {
			const url = new URL(`/blog/${post.id}/`, baseURL).href;
			return `
		<item>
			<title>${escapeXml(post.data.title)}</title>
			<link>${escapeXml(url)}</link>
			<guid isPermaLink="true">${escapeXml(url)}</guid>
			<description>${escapeXml(post.data.description)}</description>
			<pubDate>${post.data.publishedAt.toUTCString()}</pubDate>
		</item>`;
		})
		.join('');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>${escapeXml(siteConfig.name)}</title>
		<link>${escapeXml(baseURL.href)}</link>
		<description>${escapeXml(siteConfig.description)}</description>
		<language>en</language>
		<atom:link href="${escapeXml(feedURL)}" rel="self" type="application/rss+xml" />${items}
	</channel>
</rss>`;

	return new Response(xml, {
		headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
	});
};
