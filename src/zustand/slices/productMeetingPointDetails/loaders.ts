import { fetchProductMeetingPointDetailsById } from 'Services/products/fetchProductMeetingPointDetailsById';
import type { TStateCreator } from 'Zustand/type';

import { DEFAULT_LANG } from 'Constants/constants';

import type { TProductMeetingPointDetailsSliceLoaders } from './type';

export const productMeetingPointDetailsStoreLoaders: TStateCreator<
	TProductMeetingPointDetailsSliceLoaders
> = (_, get) => ({
	loadProductMeetingPointDetails: async (
		productId: string,
		language = DEFAULT_LANG,
	) => {
		const { ssrApiBaseUrl, addProductMeetingPointDetails } = get();
		const { result } = await fetchProductMeetingPointDetailsById(
			productId,
			{ language },
			ssrApiBaseUrl || undefined,
		);
		addProductMeetingPointDetails(productId, result);
	},
});
