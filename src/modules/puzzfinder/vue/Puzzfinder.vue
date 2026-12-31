<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";

import { LoadingVeil, Pair, Tabs, Window, useFolders } from "@/shared";
import type { API, UI } from "@/shared";

import { queryPuzzles, queryPuzzlesByIds } from "../api";
import { mapPuzzle, parseShareHash } from "../map";
import { INITIAL_SEARCH, TABS } from "../static";
import About from "./About.vue";
import Favorites from "./Favorites.vue";
import Folders from "./Folders.vue";
import GitHub from "./GitHub.vue";
import Pagination from "./Pagination.vue";
import Puzzles from "./Puzzles.vue";
import Search from "./Search.vue";

const emit = defineEmits<{
	close: [];
}>();

const PUZZFINDER_WINDOW: UI.Window = {
	title: "Puzzfinder",
	controls: { close: true },
};

const activeTab = ref<UI.Tab>(TABS[0]!);
const search = ref<API.Search>(structuredClone(INITIAL_SEARCH));

const { isPending, isFetching, isError, data: puzzles, refetch } = queryPuzzles(search);

const puzzlesList = ref<InstanceType<typeof Puzzles> | null>(null);
const searchForm = ref<InstanceType<typeof Search> | null>(null);
const searchToggle = ref<HTMLButtonElement | null>(null);
const isSearchOpen = ref(false);

const hasSidebar = computed(
	() => activeTab.value.id === "puzzles" || activeTab.value.id === "favorites"
);

const activeFilterCount = computed(() => {
	const { themes, rating, movesNumber } = search.value.filters;
	const ranges = [rating, movesNumber].filter((range) => Object.keys(range).length > 0).length;
	return themes.length + ranges;
});

const filterButtonLabel = computed(() =>
	activeFilterCount.value > 0
		? `Search & filters (${activeFilterCount.value})`
		: "Search & filters"
);

function scrollResultsToTop() {
	nextTick(() => {
		const element = puzzlesList.value?.$el;
		if (element instanceof HTMLElement) element.scrollTop = 0;
	});
}

function prevPage() {
	const { page } = search.value.pagination;
	if (isFetching.value || page <= 1) return;

	search.value.pagination.page = page - 1;
	scrollResultsToTop();
}

function nextPage() {
	const { page } = search.value.pagination;
	const totalPages = puzzles.value?.pagination.totalPages ?? page;
	if (isFetching.value || page >= totalPages) return;

	search.value.pagination.page = page + 1;
	scrollResultsToTop();
}

function isMobileViewport() {
	return window.matchMedia("(max-width: 767px)").matches;
}

function closeSearchPanel() {
	if (!isSearchOpen.value) return;
	isSearchOpen.value = false;
	nextTick(() => searchToggle.value?.focus());
}

function toggleSearchPanel() {
	if (isSearchOpen.value) closeSearchPanel();
	else isSearchOpen.value = true;
}

function onSearch() {
	if (isMobileViewport()) closeSearchPanel();
	scrollResultsToTop();
}

function onTabSelect(tab: UI.Tab) {
	activeTab.value = tab;
	closeSearchPanel();
}

function onKeydown(event: KeyboardEvent) {
	if (event.key === "Escape") closeSearchPanel();
}

onMounted(() => document.addEventListener("keydown", onKeydown));
onUnmounted(() => document.removeEventListener("keydown", onKeydown));

const uiPuzzles = computed<UI.Puzzle[]>(() => {
	return puzzles.value?.data.map(mapPuzzle) ?? [];
});

const { folders, selected, importShared } = useFolders();

const folderIds = computed(() => selected.value.puzzles);
const folderQuery = queryPuzzlesByIds(folderIds);
// The query keeps its previous data while disabled, so an emptied folder must not show it
const folderPuzzles = computed(() =>
	folderIds.value.length > 0 ? (folderQuery.data.value?.map(mapPuzzle) ?? []) : []
);

const shared = parseShareHash(location.hash);
if (shared.length > 0) {
	importShared(shared);
	activeTab.value = TABS.find((tab) => tab.id === "favorites") ?? activeTab.value;
	history.replaceState(null, "", location.pathname + location.search);
}
</script>

<template>
	<Window
		class="puzzfinder"
		:class="{ 'no-sidebar': !hasSidebar }"
		@close="emit('close')"
		:window="PUZZFINDER_WINDOW"
	>
		<Tabs
			class="main-tabs"
			:tabs="TABS"
			:active-tab
			@tab-select="onTabSelect"
		>
			<div
				v-if="activeTab.id === 'puzzles'"
				class="tab-pane"
			>
				<template v-if="uiPuzzles.length > 0">
					<Puzzles
						ref="puzzlesList"
						class="puzzles-scroll"
						:puzzles="uiPuzzles"
						:aria-busy="isFetching"
					/>
				</template>
				<div
					v-else-if="!isFetching && isError"
					class="state-pane"
				>
					<b>Failed to load puzzles, please try again</b>
					<button
						type="button"
						@click="refetch()"
					>
						Retry
					</button>
				</div>
				<div
					v-else-if="!isFetching"
					class="state-pane"
				>
					<b>No puzzles found</b>
					<button
						v-if="activeFilterCount > 0"
						type="button"
						@click="searchForm?.reset()"
					>
						Reset filters
					</button>
				</div>
				<LoadingVeil v-if="isFetching" />
			</div>
			<div
				v-if="activeTab.id === 'favorites'"
				class="tab-pane"
			>
				<Favorites
					:folder="selected"
					:puzzles="folderPuzzles"
					:is-pending="folderQuery.isPending.value"
					:is-fetching="folderQuery.isFetching.value"
					:is-error="folderQuery.isError.value"
				/>
			</div>
			<div
				v-if="activeTab.id === 'about'"
				class="tab-pane"
			>
				<About />
			</div>
			<div
				v-if="activeTab.id === 'github'"
				class="tab-pane"
			>
				<GitHub />
			</div>
		</Tabs>

		<Folders
			v-if="activeTab.id === 'favorites'"
			:puzzles="folderPuzzles"
		/>
		<div
			v-show="activeTab.id === 'puzzles'"
			class="search-panel"
			:class="{ 'is-open': isSearchOpen }"
		>
			<div class="search-panel-bar">
				<button
					ref="searchToggle"
					type="button"
					class="search-toggle"
					aria-controls="search-panel-body"
					:aria-expanded="isSearchOpen"
					@click="toggleSearchPanel"
				>
					{{ isSearchOpen ? "Close search & filters" : filterButtonLabel }}
				</button>
			</div>
			<div
				id="search-panel-body"
				class="search-panel-body"
			>
				<Search
					ref="searchForm"
					v-model="search"
					@search="onSearch"
				>
					<template #actions>
						<button
							type="button"
							class="search-close-button"
							@click="closeSearchPanel"
						>
							Close
						</button>
					</template>
				</Search>
			</div>
		</div>
		<div
			v-if="isSearchOpen"
			class="search-backdrop"
			aria-hidden="true"
			@click="closeSearchPanel"
		></div>

		<template #status-bar>
			<template v-if="activeTab.id === 'favorites'">
				<Pair
					label="Puzzles:"
					class="status-bar-field"
				>
					{{ selected.puzzles.length }}
				</Pair>
				<Pair
					label="Folders:"
					class="status-bar-field"
				>
					{{ folders.length }}
				</Pair>
			</template>
			<p
				v-else-if="isPending"
				class="status-bar-field status-text"
			>
				&nbsp;
			</p>
			<p
				v-else-if="isError && uiPuzzles.length === 0"
				class="status-bar-field status-text"
			>
				Failed to load results
			</p>
			<Pagination
				v-else-if="puzzles?.pagination"
				:pagination="puzzles.pagination"
				:disabled="isFetching"
				@prev="prevPage"
				@next="nextPage"
			/>
		</template>
	</Window>
</template>

<style lang="css" scoped>
.puzzfinder > :deep(.window-body) {
	position: relative;
	justify-content: space-between;
	overflow: hidden;
	flex: 1;
	min-height: 0;
	min-width: 0;
	gap: 10px;
	padding-block: 5px;
}

.status-bar-field,
.status-text {
	text-align: center;
	justify-content: center;
	white-space: nowrap;
}

.tab-pane {
	position: relative;
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
	min-height: 0;
}

.search-close-button {
	display: none;
}

.state-pane {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 15px;
	flex: 1;
	padding: 16px;
	text-align: center;
}

:deep(.puzzles-scroll) {
	flex: 1 1 0;
	min-height: 0;
	min-width: 0;
	align-content: start;
	overflow-y: auto;
	overscroll-behavior: contain;
	scrollbar-width: none;
}

:deep(.puzzles-scroll::-webkit-scrollbar) {
	width: 0;
	height: 0;
}

.tab-pane > :deep(.info-panel) {
	flex: 1;
}

.main-tabs {
	--flex-grow: 1;
}

.search-panel {
	display: flex;
	flex-direction: column;
	min-height: 0;
	min-width: 0;
}

.search-panel-bar {
	display: none;
}

.search-panel-body {
	display: flex;
	flex-direction: column;
	flex: 1;
	min-height: 0;
}

.search-backdrop {
	display: none;
}

@media (max-width: 767px) {
	.search-panel {
		flex: 0 0 auto;
	}

	.search-panel-bar {
		display: block;
	}

	.search-toggle {
		width: 100%;
	}

	.search-panel:not(.is-open) .search-panel-body {
		display: none;
	}

	.search-panel.is-open .search-panel-bar {
		display: none;
	}

	.search-panel.is-open .search-close-button {
		display: block;
		flex: 1;
		min-width: 0;
	}

	.search-backdrop {
		display: block;
		position: absolute;
		inset: 0;
		z-index: 30;
		background: rgb(0 0 0 / 25%);
	}

	.search-panel.is-open {
		position: absolute;
		inset: 0;
		z-index: 31;
		gap: 8px;
		padding: calc(6 * var(--px));
		background: var(--surface);
		box-shadow: var(--border-window-outer), var(--border-window-inner);
	}
}

@media (min-width: 768px) {
	.puzzfinder > :deep(.window-body) {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 260px;
		grid-template-rows: minmax(0, 1fr);
		gap: 15px;
	}

	.puzzfinder.no-sidebar > :deep(.window-body) {
		grid-template-columns: minmax(0, 1fr);
	}
}
</style>
