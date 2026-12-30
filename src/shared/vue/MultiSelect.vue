<script setup lang="ts">
import { computed, ref, useId } from "vue";

import type { UI } from "../types";

const { groups } = defineProps<{
	groups: UI.OptionGroup[];
}>();

const model = defineModel<string[]>({ required: true });

const id = useId();
const query = ref("");

const filteredGroups = computed(() => {
	const needle = query.value.trim().toLowerCase();
	if (!needle) return groups;

	return groups
		.map((group) => ({
			label: group.label,
			options: group.options.filter(
				(option) =>
					option.label.toLowerCase().includes(needle) ||
					group.label.toLowerCase().includes(needle)
			),
		}))
		.filter((group) => group.options.length > 0);
});

function onChange(event: Event) {
	if (!(event.target instanceof HTMLSelectElement)) return;

	model.value = Array.from(event.target.selectedOptions).map((o) => o.value);
}

function toggleOption(key: string) {
	model.value = model.value.includes(key)
		? model.value.filter((value) => value !== key)
		: [...model.value, key];
}
</script>

<template>
	<div class="multi-select">
		<div class="selection-bar">
			<span aria-live="polite">Selected: {{ model.length }}</span>
			<button
				type="button"
				class="clear-button"
				:disabled="model.length === 0"
				@click="model = []"
			>
				Clear
			</button>
		</div>

		<select
			class="theme-listbox"
			multiple
			aria-label="Puzzle themes"
			@change="onChange"
		>
			<optgroup
				v-for="group in groups"
				:key="group.label"
				:label="group.label"
			>
				<option
					v-for="option in group.options"
					:key="option.key"
					:value="option.key"
					:selected="model.includes(option.key)"
				>
					{{ option.label }}
				</option>
			</optgroup>
		</select>

		<div class="theme-picker">
			<input
				v-model="query"
				type="search"
				class="theme-search"
				placeholder="Find a theme..."
				aria-label="Find a theme"
			/>
			<div
				class="theme-groups"
				role="group"
				aria-label="Puzzle themes"
			>
				<template
					v-for="group in filteredGroups"
					:key="group.label"
				>
					<b class="theme-group-label">{{ group.label }}</b>
					<div
						v-for="option in group.options"
						:key="option.key"
						class="field-row theme-option"
					>
						<input
							:id="`${id}-${option.key}`"
							type="checkbox"
							:checked="model.includes(option.key)"
							@change="toggleOption(option.key)"
						/>
						<label :for="`${id}-${option.key}`">{{ option.label }}</label>
					</div>
				</template>
				<p
					v-if="filteredGroups.length === 0"
					class="empty-themes"
				>
					No themes match
				</p>
			</div>
		</div>
	</div>
</template>

<style lang="css" scoped>
.multi-select {
	display: flex;
	flex-direction: column;
	gap: var(--grouped-element-spacing);
}

.selection-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
}

.selection-bar span {
	font-size: calc(10 * var(--px));
}

.clear-button {
	min-width: 0;
	min-height: calc(19 * var(--px));
	padding: 0 calc(7 * var(--px));
	font-size: calc(10 * var(--px));
}

.theme-listbox {
	height: auto;
	min-height: 100px;
	flex: 1;
	padding-right: 0;
	background-image: none;
}

.theme-listbox:focus {
	color: #000;
	background-color: #fff;
	background-image: none;
}

.theme-picker {
	display: none;
}

@media (max-width: 767px) {
	.theme-listbox {
		display: none;
	}

	.theme-picker {
		display: flex;
		flex-direction: column;
		gap: var(--grouped-element-spacing);
		flex: 1;
		min-height: 100px;
	}
}

.theme-search {
	width: 100%;
}

.theme-groups {
	flex: 1;
	min-height: 0;
	overflow-y: auto;
	overscroll-behavior: contain;
	padding: calc(5 * var(--px));
	background: var(--button-highlight);
	box-shadow: var(--border-field);
}

.theme-group-label {
	display: block;
	margin: calc(5 * var(--px)) 0 calc(3 * var(--px));
}

.theme-group-label:first-child {
	margin-top: 0;
}

.theme-option {
	min-height: calc(22 * var(--px));
}

.theme-option label {
	cursor: pointer;
}

.empty-themes {
	margin: 0;
}
</style>
