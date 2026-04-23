export type TRequestContextSliceState = {
	/**
	 * Server-only. Resolved internal cluster URL for this SSR request.
	 * Set in _app.tsx so Zustand actions can use the correct base URL without
	 * importing the Redux store.
	 * MUST be excluded from client-side serialization (see zStoreState filter in _app.tsx).
	 * Never read this on the client — it will always be empty string post-hydration.
	 */
	ssrApiBaseUrl: string;
};

export type TRequestContextSliceActions = {
	setSsrApiBaseUrl: (url: string) => void;
};

export type TRequestContextSlice = TRequestContextSliceState &
	TRequestContextSliceActions;
