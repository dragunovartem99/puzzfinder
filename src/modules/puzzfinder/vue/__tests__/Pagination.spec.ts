import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import Pagination from "../Pagination.vue";

const pagination = { page: 1, totalPages: 5, total: 50, limit: 10 };

describe("Pagination", () => {
	it("disables Prev on the first page and emits navigation", async () => {
		const wrapper = mount(Pagination, { props: { pagination } });

		const prev = wrapper.find('[aria-label="Previous page"]');
		const next = wrapper.find('[aria-label="Next page"]');
		expect(prev.attributes("disabled")).toBeDefined();
		expect(next.attributes("disabled")).toBeUndefined();

		await next.trigger("click");
		expect(wrapper.emitted("next")).toHaveLength(1);

		await prev.trigger("click");
		expect(wrapper.emitted("prev")).toBeUndefined();
	});

	it("disables navigation while a page is loading", () => {
		const wrapper = mount(Pagination, { props: { pagination, disabled: true } });
		expect(
			wrapper.findAll("button").every((button) => button.attributes("disabled") !== undefined)
		).toBe(true);
	});
});
