<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	
	import Daybreak from "$lib/assets/background/Daybreak.mp4";
	import Day from "$lib/assets/background/Day.mp4";
	import Evening from "$lib/assets/background/Evening.mp4";
	import Night from "$lib/assets/background/Night.mp4";
	import { onMount } from 'svelte';
	import { getTimePhase, TimePhase } from '../logic/time';

	let { children } = $props();

	let h = $state(new Date().getHours());

	onMount(() => {
		const interval = setInterval(() => {
			h = new Date().getHours();
		}, 60 * 1000); 
		return () => clearInterval(interval);
	});

	// 2. Fix: Use $derived so this updates automatically when 'h' changes
	let curPhase = $derived(getTimePhase(h));

	// 3. Fix: Use $derived.by so this recalculates whenever 'curPhase' changes
	let curBg = $derived.by(() => {
		switch (curPhase) {
			case TimePhase.Daybreak: return Daybreak;
			case TimePhase.Day:      return Day;
			case TimePhase.Evening:  return Evening;
			case TimePhase.Night:    return Night;
			default:                 return Day;
		}
	});
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<div class="app-shell">
	<div class="video-bg">
		{#key curBg}
			<video autoplay muted loop playsinline>
				<source src={curBg} type="video/mp4" />
			</video>
		{/key}
	</div>

	<main class="ui-layer">
		{@render children()}
	</main>
</div>

<style>
	.app-shell {
		position: relative;
		width: 100vw;
		height: 100vh;
		overflow: hidden;
	}

	.video-bg {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: -1;
	}

	video {
		width: 100%;
		height: 100%;
		object-fit: cover; /* Changed to cover so it doesn't stretch weirdly */
	}

	.ui-layer {
		position: relative;
		z-index: 1;
		height: 100%;
		overflow-y: auto;
	}
</style>