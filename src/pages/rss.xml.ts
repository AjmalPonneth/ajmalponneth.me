import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { hastToHtml, markdownToHast } from 'satteri';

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

const escapeCdata = (value: string) => value.replaceAll(']]>', ']]]]><![CDATA[>');

const renderFeedContent = (markdown: string, postURL: URL) => {
	const html = markdownToHast(markdown);

	const makeUrlsAbsolute = (node: typeof html) => {
		if (node.type === 'element') {
			for (const attribute of ['href', 'src'] as const) {
				const value = node.properties[attribute];
				if (typeof value === 'string' && !/^[a-z][a-z\d+.-]*:/i.test(value) && !value.startsWith('#')) {
					node.properties[attribute] = new URL(value, postURL).href;
				}
			}
		}
		if ('children' in node) {
			for (const child of node.children) makeUrlsAbsolute(child);
		}
	};

	makeUrlsAbsolute(html);
	return hastToHtml(html);
};

export const GET: APIRoute = async ({ site }) => {
	const baseURL = site ?? new URL(siteConfig.url);
	const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
		(a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
	);
	const feedURL = new URL('/rss.xml', baseURL).href;

	const items = posts
		.map((post) => {
			const postURL = new URL(`/blog/${post.id}/`, baseURL);
			const url = postURL.href;
			const content = renderFeedContent(post.body ?? '', postURL);
			return `
		<item>
			<title>${escapeXml(post.data.title)}</title>
			<link>${escapeXml(url)}</link>
			<guid isPermaLink="true">${escapeXml(url)}</guid>
			<description>${escapeXml(content)}</description>
			<content:encoded><![CDATA[${escapeCdata(content)}]]></content:encoded>
			<pubDate>${post.data.publishedAt.toUTCString()}</pubDate>
		</item>`;
		})
		.join('');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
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
