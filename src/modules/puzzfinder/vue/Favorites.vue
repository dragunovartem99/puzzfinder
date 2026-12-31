<script setup lang="ts">
import { LoadingVeil } from "@/shared";
import type { UI } from "@/shared";

import Puzzles from "./Puzzles.vue";

defineProps<{
	folder: UI.Folder;
	puzzles: UI.Puzzle[];
	isPending: boolean;
	isFetching?: boolean;
	isError: boolean;
}>();
</script>

<template>
	<div class="favorites-pane">
		<b
			v-if="folder.puzzles.length === 0"
			class="state-text"
		>
			Press the heart button on a puzzle to save it to "{{ folder.name }}"
		</b>
		<b
			v-else-if="isError"
			class="state-text"
		>
			Failed to load the folder, please try again
		</b>
		<Puzzles
			v-else-if="puzzles.length > 0"
			class="puzzles-scroll"
			:puzzles
			:folder-id="folder.id"
			:aria-busy="isPending || isFetching"
		/>
		<LoadingVeil v-if="folder.puzzles.length > 0 && !isError && (isPending || isFetching)" />
	</div>
</template>

<style lang="css" scoped>
.favorites-pane {
	position: relative;
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
	min-height: 0;
}

.state-text {
	margin: auto;
	padding: 12px;
	text-align: center;
}
</style>
