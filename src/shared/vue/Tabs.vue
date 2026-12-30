<script setup lang="ts">
import type { UI } from "../types";

const { tabs } = defineProps<{
	tabs: UI.Tab[];
	activeTab?: UI.Tab;
}>();

const emit = defineEmits<{
	"tab-select": [tab: UI.Tab];
}>();

function onTabKeydown(event: KeyboardEvent, index: number) {
	let nextIndex = -1;

	if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
	else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
	else if (event.key === "Home") nextIndex = 0;
	else if (event.key === "End") nextIndex = tabs.length - 1;
	else return;

	event.preventDefault();
	const nextTab = tabs[nextIndex];
	if (!nextTab) return;

	emit("tab-select", nextTab);
	const tabList = (event.currentTarget as HTMLElement).parentElement;
	tabList?.querySelectorAll<HTMLElement>("[role='tab']")[nextIndex]?.focus();
}
</script>

<template>
	<div class="tabs">
		<menu role="tablist">
			<li
				v-for="(tab, index) in tabs"
				role="tab"
				:key="index"
				:aria-selected="tab.id === activeTab?.id"
				:tabindex="tab.id === activeTab?.id ? 0 : -1"
				@click="emit('tab-select', tab)"
				@keydown="onTabKeydown($event, index)"
			>
				<a>{{ tab.label }}</a>
			</li>
		</menu>
		<div
			class="window"
			role="tabpanel"
		>
			<div class="window-body">
				<slot />
			</div>
		</div>
	</div>
</template>

<style lang="css" scoped>
.tabs,
.window,
.window-body {
	flex-grow: var(--flex-grow, 0);

	min-width: 0;
	min-height: 0;
	display: flex;
	flex-direction: column;
}

li[role="tab"]:focus {
	outline: var(--border-width) dotted #222;
	outline-offset: calc(-4 * var(--px));
}
</style>
