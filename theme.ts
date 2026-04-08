import { writable } from 'svelte/store';
import { browser } from '$app/environment';

const stored = browser ? localStorage.getItem('theme') : null;
const prefersDark =
	browser && !stored ? window.matchMedia('(prefers-color-scheme: dark)').matches : false;

export const darkMode = writable<boolean>(stored === 'dark' || (!stored && prefersDark));

darkMode.subscribe((dark) => {
	if (!browser) return;
	localStorage.setItem('theme', dark ? 'dark' : 'light');
	if (dark) {
		document.documentElement.classList.add('dark');
	} else {
		document.documentElement.classList.remove('dark');
	}
});
