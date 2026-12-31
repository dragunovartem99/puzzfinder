<script setup lang="ts">
import { computed, ref } from "vue";

import { MultiSelect, Tabs } from "@/shared";
import type { API, UI } from "@/shared";

import { SORT_OPTIONS, THEMES } from "../static";
import Filters from "./Filters.vue";

const model = defineModel<API.Search>({ required: true });

const emit = defineEmits<{
	search: [];
}>();

const initialSort = SORT_OPTIONS[0]!;
const sort = ref(initialSort.key);
const themes = ref<string[]>([]);
const rating = ref<API.Range>({});
const movesNumber = ref<API.Range>({});

const SEARCH_TABS: UI.Tab[] = [
	{ id: "themes", label: "Themes" },
	{ id: "filters", label: "Filters" },
];

const activeTab = ref<UI.Tab>(SEARCH_TABS[0]!);

const canReset = computed(
	() =>
		themes.value.length > 0 ||
		Object.keys(rating.value).length > 0 ||
		Object.keys(movesNumber.value).length > 0 ||
		sort.value !== initialSort.key ||
		model.value.filters.themes.length > 0 ||
		Object.keys(model.value.filters.rating).length > 0 ||
		Object.keys(model.value.filters.movesNumber).length > 0
);

const isDirty = computed(() => {
	const appliedThemes = model.value.filters.themes;
	const sameThemes =
		appliedThemes.length === themes.value.length &&
		appliedThemes.every((theme) => themes.value.includes(theme));
	const [field, order] = sort.value.split("-");

	return (
		field !== model.value.sort.field ||
		order !== model.value.sort.order ||
		!sameThemes ||
		JSON.stringify(rating.value) !== JSON.stringify(model.value.filters.rating) ||
		JSON.stringify(movesNumber.value) !== JSON.stringify(model.value.filters.movesNumber)
	);
});

function submitForm() {
	const [field = "", order = ""] = sort.value.split("-");

	model.value.sort = { field, order };
	model.value.filters.themes = [...themes.value];
	model.value.filters.rating = { ...rating.value };
	model.value.filters.movesNumber = { ...movesNumber.value };
	model.value.pagination.page = 1;

	emit("search");
}

function reset() {
	sort.value = initialSort.key;
	themes.value = [];
	rating.value = {};
	movesNumber.value = {};

	submitForm();
}

defineExpose({ reset });
</script>

<template>
	<form @submit.prevent="submitForm">
		<Tabs
			class="search-tabs"
			:tabs="SEARCH_TABS"
			:active-tab
			@tab-select="(tab) => (activeTab = tab)"
		>
			<MultiSelect
				v-show="activeTab.id === 'themes'"
				class="themes-field"
				v-model="themes"
				:groups="THEMES"
			/>
			<Filters
				v-show="activeTab.id === 'filters'"
				v-model:rating="rating"
				v-model:moves-number="movesNumber"
			/>
		</Tabs>
		<div class="field-row sort-row">
			<label for="sort-options">Sort by</label>
			<select
				id="sort-options"
				v-model="sort"
			>
				<option
					v-for="option in SORT_OPTIONS"
					:key="option.key"
					:value="option.key"
				>
					{{ option.label }}
				</option>
			</select>
		</div>
		<div class="form-actions">
			<button
				type="button"
				:disabled="!canReset"
				title="Reset all filters and sorting"
				@click="reset"
			>
				Reset
			</button>
			<slot name="actions" />
			<button
				:class="{ default: isDirty }"
				title="Apply filters and sorting"
			>
				Search
			</button>
		</div>
	</form>
</template>

<style lang="css" scoped>
form {
	display: flex;
	flex-direction: column;
	gap: 10px;
	flex: 1;
	min-height: 0;
}

.search-tabs {
	--flex-grow: 1;
}

.themes-field {
	width: 100%;
	flex: 1;
	min-height: 110px;
}

.sort-row {
	margin: 0;
	flex-direction: column;
	align-items: stretch;
}

.sort-row label {
	font-weight: bold;
}

.form-actions {
	display: flex;
	gap: 10px;
}

.form-actions button {
	flex: 1;
	min-width: 0;
}
</style>
