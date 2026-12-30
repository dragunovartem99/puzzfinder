<script setup lang="ts">
import type { UI } from "@/shared";

import Shortcut from "./Shortcut.vue";

const emit = defineEmits<{
	"shortcut-click": [windowID: UI.AppWindow["id"]];
}>();

const shortcuts: UI.Shortcut[] = [
	{
		icon: "logo.png",
		label: "Puzzfinder",
		url: "#",
		onclick: () => emit("shortcut-click", "puzzfinder"),
	},
	{
		icon: "shortcut/chessdocs.png",
		label: "ChessDocs",
		url: "https://chessdocs.org/",
	},
	{
		icon: "shortcut/lichess-accuracy.png",
		label: "Lichess Accuracy",
		url: "https://dragunovartem99.github.io/lichess-accuracy",
	},
	{
		icon: "shortcut/chess-animals.png",
		label: "Chess Animals",
		url: "https://chess-animals.com",
	},
	{
		icon: "shortcut/bookworm.png",
		label: "Bookworm",
		url: "https://dragunovartem99.github.io/bookworm",
	},
	{
		icon: "shortcut/dragunovartem99.png",
		label: "Artem Dragunov",
		url: "https://dragunov.dev",
	},
];
</script>

<template>
	<div class="desktop">
		<ul>
			<li
				v-for="(shortcut, index) of shortcuts"
				:key="index"
			>
				<Shortcut
					:shortcut
					@click="shortcut.onclick"
				/>
			</li>
		</ul>
	</div>
</template>

<style lang="css" scoped>
.desktop {
	background-color: teal;
	height: 100dvh;
}

ul {
	margin: 0;
	padding: 20px 10px;
	list-style: none;
	display: flex;
	flex-direction: column;
	align-items: start;
	gap: 30px;
}
</style>
