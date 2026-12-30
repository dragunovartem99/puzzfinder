import { keepPreviousData, useQuery } from "@tanstack/vue-query";
import type { Ref } from "vue";

import { httpRequest } from "@/shared";
import type { API } from "@/shared";

type Response = {
	data: API.Puzzle[];
	pagination: API.Pagination;
};

export function queryPuzzles(search: Ref<API.Search>) {
	const queryKey = ["puzzles", search];

	return useQuery({
		queryKey,
		placeholderData: keepPreviousData,
		queryFn: () => {
			return httpRequest<Response>({
				method: "POST",
				endpoint: "/puzzles/search",
				payload: search.value,
			});
		},
	});
}
