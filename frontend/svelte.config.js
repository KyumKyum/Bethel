import adpater from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adpater({
			pages: 'build',
			assets: 'build',
			fallback: '404.html',
			precompress: false,
		}),
		prerender: { entries: [] }
	}
};

export default config;