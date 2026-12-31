import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import { INITIAL_SEARCH } from "../../static";
import Search from "../Search.vue";

describe("Search", () => {
	it("resets pagination to the first page and notifies on submit", async () => {
		const model = structuredClone(INITIAL_SEARCH);
		model.pagination.page = 7;
		const wrapper = mount(Search, { props: { modelValue: model } });

		await wrapper.find("form").trigger("submit");

		expect(model.pagination.page).toBe(1);
		expect(wrapper.emitted("search")).toHaveLength(1);
	});

	it("resets filters and sorting immediately", async () => {
		const model = structuredClone(INITIAL_SEARCH);
		model.filters.themes = ["fork"];
		model.sort = { field: "rating", order: "asc" };
		const wrapper = mount(Search, { props: { modelValue: model } });

		await wrapper
			.findComponent({ name: "MultiSelect" })
			.vm.$emit("update:modelValue", ["fork"]);
		await wrapper.find("select#sort-options").setValue("rating-asc");

		const resetButton = wrapper.findAll("button").find((button) => button.text() === "Reset")!;
		await resetButton.trigger("click");

		expect(model.filters.themes).toEqual([]);
		expect(model.sort).toEqual(INITIAL_SEARCH.sort);
		expect(wrapper.emitted("search")).toHaveLength(1);
	});

	it("renders extra actions between Reset and Search", () => {
		const wrapper = mount(Search, {
			props: { modelValue: structuredClone(INITIAL_SEARCH) },
			slots: { actions: '<button type="button" class="custom-action">Close</button>' },
		});

		const labels = wrapper.findAll(".form-actions button").map((button) => button.text());
		expect(labels).toEqual(["Reset", "Close", "Search"]);
	});
});
