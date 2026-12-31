<template>
	<div
		class="loading-veil"
		role="status"
		aria-label="Loading puzzles"
	></div>
</template>

<style lang="css" scoped>
.loading-veil {
	position: absolute;
	inset: 0;
	z-index: 20;
	background: rgb(192 192 192 / 60%);
	cursor: wait;
}
</style>
