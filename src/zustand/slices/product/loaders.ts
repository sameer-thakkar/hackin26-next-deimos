import { fetchProductCardById } from 'Services/products/fetchProductCardById';
import type { TStateCreator } from 'Zustand/type';

import type { TProductSliceLoaders } from './type';

export const productStoreLoaders: TStateCreator<TProductSliceLoaders> = (
	_,
	get,
) => ({
	loadProductById: async ({ tourGroupId, language, currency }) => {
		const { result } = await fetchProductCardById({
			tourGroupId,
			language,
			currency,
		});

		if (result) {
			const { addProduct } = get();
			addProduct(result);
		}
	},
});
