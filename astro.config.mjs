// @ts-check
import { defineConfig } from 'astro/config';
import { siteConfig } from './src/config.ts';

export default defineConfig({
	site: siteConfig.url,
	output: 'static',
	markdown: {
		shikiConfig: {
			themes: {
				light: 'github-light',
				dark: 'github-dark',
			},
		},
	},
});
