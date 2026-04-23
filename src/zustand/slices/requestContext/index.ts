import type { TStateCreator } from 'Zustand/type';

import type { TRequestContextSlice } from './type';

export const requestContextSlice: TStateCreator<
	TRequestContextSlice
> = set => ({
	ssrApiBaseUrl: '',
	setSsrApiBaseUrl: (url: string) => {
		set(state => {
			state.ssrApiBaseUrl = url;
		});
	},
});

export type { TRequestContextSlice };
