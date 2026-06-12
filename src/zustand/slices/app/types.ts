export type TAppSliceState = {
	searchPrefillQuery: string | null;
};

export type TAppSliceActions = {
	setSearchPrefillQuery: (query: string | null) => void;
};

export type TAppSlice = TAppSliceState & TAppSliceActions;
