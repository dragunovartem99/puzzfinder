<script setup lang="ts">
import { Pair } from "@/shared";
import type { API } from "@/shared";

const { pagination, disabled = false } = defineProps<{
	pagination: API.Pagination;
	disabled?: boolean;
}>();

const emit = defineEmits<{
	prev: [];
	next: [];
}>();

function format(num: number) {
	return num.toLocaleString();
}
</script>

<template>
	<Pair
		label="Results:"
		class="status-bar-field results-field"
		title="Total results"
	>
		{{ format(pagination.total) }}
	</Pair>
	<Pair
		label="Page:"
		class="status-bar-field page-field"
		title="Current page"
	>
		{{ pagination.totalPages === 0 ? 0 : Math.min(pagination.page, pagination.totalPages) }}
		of
		{{ format(pagination.totalPages) }}
	</Pair>
	<Pair
		label="Navigate:"
		class="status-bar-field navigate-field"
	>
		<button
			type="button"
			class="page-button"
			:disabled="disabled || pagination.page <= 1"
			aria-label="Previous page"
			@click="emit('prev')"
		>
			Prev
		</button>
		<button
			type="button"
			class="page-button"
			:disabled="disabled || pagination.page >= pagination.totalPages"
			aria-label="Next page"
			@click="emit('next')"
		>
			Next
		</button>
	</Pair>
</template>

<style lang="css" scoped>
.status-bar-field {
	flex-wrap: nowrap;
	min-width: 0;
	white-space: nowrap;
	justify-content: center;
}

.results-field {
	flex: 1.4;
}

.page-field {
	flex: 1.2;
}

.navigate-field {
	flex: 1.2;
}

.page-button {
	min-width: 0;
	min-height: 0;
	flex-shrink: 0;
	padding: 0;
	border: 0;
	background: none;
	box-shadow: none;
	color: var(--link-blue);
	text-shadow: none;
	text-decoration: underline;
	cursor: pointer;
}

.page-button:disabled {
	background: none;
	box-shadow: none;
	color: var(--dialog-gray);
	text-shadow: none;
	cursor: default;
}

.page-button:focus {
	outline: var(--border-width) dotted var(--link-blue);
	outline-offset: 1px;
}

.page-button + .page-button {
	margin-left: 5px;
}

@media (max-width: 480px) {
	.navigate-field,
	.results-field,
	.page-field {
		flex: 1;
	}

	.navigate-field {
		flex: 0 0 auto;
	}

	.status-bar-field :deep(b) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
}
</style>
