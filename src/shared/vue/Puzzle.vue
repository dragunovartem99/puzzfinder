<script setup lang="ts">
import { computed, ref } from "vue";

import { useFolders } from "../composables/useFolders";
import type { UI } from "../types";
import FolderMenu from "./FolderMenu.vue";
import Window from "./Window.vue";

// Inside a folder the heart removes from that folder; elsewhere it saves
const { puzzle, folderId } = defineProps<{ puzzle: UI.Puzzle; folderId?: UI.Folder["id"] }>();

const PUZZLE_WINDOW: UI.Window = {
	title: puzzle.length,
	controls: {},
};

const last = Math.max(puzzle.positions.length - 1, 0);
const totalMoves = Math.max(Math.ceil(puzzle.positions.length / 2), 1);
const step = ref(0);
const { folders, selected, has, isSaved, toggle } = useFolders();
const menuId = `folder-menu-${puzzle.id}`;

// With a single folder there is nothing to choose, so the heart toggles directly
const target = computed(() => {
	if (folderId) return folderId;
	return folders.value.length === 1 ? selected.value.id : null;
});
const isFavorite = computed(() =>
	target.value ? has({ folderId: target.value, puzzleId: puzzle.id }) : isSaved(puzzle.id)
);

// Players think in full moves: plies 0–1 belong to move 1, plies 2–3 to move 2, etc.
const moveNumber = computed(() => Math.floor(step.value / 2) + 1);
const moveLabel = computed(() => `Move ${moveNumber.value} of ${totalMoves}`);

function onHeart() {
	if (target.value) toggle({ folderId: target.value, puzzleId: puzzle.id });
}

function onStepInput(event: Event) {
	if (event.target instanceof HTMLInputElement) step.value = Number(event.target.value);
}

const fen = computed(() => puzzle.positions[step.value] ?? puzzle.fen);
</script>

<template>
	<Window :window="PUZZLE_WINDOW">
		<a
			:href="puzzle.url"
			target="_blank"
			rel="noopener noreferrer"
			title="Open on Lichess"
		>
			<html-diagram
				:fen
				:flipped="puzzle.flipped ? 'flipped' : null"
			/>
		</a>
		<div
			class="stepper"
			role="group"
			aria-label="Solution stepper"
		>
			<button
				type="button"
				class="step-button"
				aria-label="Previous move"
				:disabled="step === 0"
				@click="step--"
			>
				<svg
					viewBox="0 0 24 24"
					aria-hidden="true"
				>
					<path d="M14 5l-7 7 7 7" />
				</svg>
			</button>
			<input
				type="range"
				class="step-slider"
				aria-label="Solution position"
				:aria-valuetext="moveLabel"
				:title="moveLabel"
				:min="0"
				:max="last"
				:step="1"
				:value="step"
				:disabled="last === 0"
				@input="onStepInput"
			/>
			<button
				type="button"
				class="step-button"
				aria-label="Next move"
				:disabled="step === last"
				@click="step++"
			>
				<svg
					viewBox="0 0 24 24"
					aria-hidden="true"
				>
					<path d="M10 5l7 7-7 7" />
				</svg>
			</button>
		</div>
		<template #controls>
			<button
				class="favorite"
				:aria-label="isFavorite ? 'Remove from folder' : 'Save to folder'"
				:aria-pressed="isFavorite"
				:popovertarget="target ? undefined : menuId"
				@click="onHeart"
			></button>
			<FolderMenu
				v-if="!target"
				:id="menuId"
				:puzzle-id="puzzle.id"
			/>
		</template>
		<template #status-bar>
			<p class="status-bar-field">Rating: {{ puzzle.rating }}</p>
		</template>
	</Window>
</template>

<style lang="css" scoped>
.window {
	display: flex;
	flex-direction: column;
	min-width: 0;
}

:deep(.title-bar-text) {
	white-space: nowrap;
}

:deep(.window-body) {
	margin: calc(4 * var(--px)) 0 calc(2 * var(--px));
}

:deep(.window-body p) {
	margin: 10px var(--element-spacing) 0;
}

a {
	display: block;
	line-height: 0;
	text-decoration: none;
}

.stepper {
	display: flex;
	align-items: center;
	gap: calc(6 * var(--px));
	margin: calc(6 * var(--px)) calc(3 * var(--px)) calc(4 * var(--px));
}

.step-button {
	display: flex;
	align-items: center;
	justify-content: center;
	flex: 0 0 auto;
	min-width: calc(30 * var(--px));
	min-height: calc(25 * var(--px));
	padding: 0;
}

.step-button svg {
	width: calc(12 * var(--px));
	height: calc(12 * var(--px));
	fill: none;
	stroke: var(--text-color);
	stroke-width: 2.5;
	stroke-linecap: square;
}

.step-button:disabled svg {
	stroke: var(--button-shadow);
}

.step-slider {
	flex: 1;
	min-width: 0;
}

.status-bar-field {
	white-space: nowrap;
}

.favorite {
	background-image: url("/icon/heart.svg");
	background-repeat: no-repeat;
	background-position: center;
	background-size: auto 60%;
}

.favorite[aria-pressed="true"] {
	background-image: url("/icon/heart-filled.svg");
}

@media (max-width: 767px) {
	.step-button {
		min-width: calc(34 * var(--px));
		min-height: calc(28 * var(--px));
	}
}
</style>
