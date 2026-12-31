<script setup lang="ts">
import { Puzzle } from "@/shared";
import type { UI } from "@/shared";

defineProps<{
	puzzles: UI.Puzzle[];
	folderId?: UI.Folder["id"];
}>();
</script>

<template>
	<section class="puzzles">
		<Puzzle
			v-for="puzzle of puzzles"
			:key="puzzle.id"
			:puzzle
			:folder-id
		/>
	</section>
</template>

<style lang="css" scoped>
.puzzles {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: 12px;
	min-width: 0;
}

@media (min-width: 560px) and (max-width: 767px) {
	.puzzles {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}
}

@media (min-width: 768px) {
	.puzzles {
		grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
		gap: 10px;
	}
}

@media (min-width: 1024px) {
	.puzzles {
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: 15px;
	}
}
</style>
