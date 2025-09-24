import type { MouseEvent } from 'react';
import { useCallback } from 'react';
import { useRouter } from 'next/router';

import type { TProductInfo } from '@headout/espeon/components/MiniProductCard';
import type { TCollectionInfo } from '@headout/espeon/components/VerticalCollectionCard';

import { getCollectionUrlAsPath } from 'Utils/collectionsUtils';
import { getProductCardClickUrlV2 } from 'Utils/productUtils';
import { getApiString } from 'Utils/urlUtils';

import type { TUseCollectionEventHandlersParams } from './types';

export const useCollectionEventHandlers = ({
	cityCode,
	lang,
}: TUseCollectionEventHandlersParams) => {
	const router = useRouter();

	const handleProductClick = useCallback(
		(product: TProductInfo) => {
			const productUrl = getProductCardClickUrlV2({
				urlSlug: product.urlSlug,
				paramCity: cityCode,
			});
			router.push(productUrl);
		},
		[router, cityCode],
	);

	const handleCollectionSeeAllClick = useCallback(
		(
			collectionInfo: TCollectionInfo,
			event: MouseEvent<HTMLButtonElement>,
		) => {
			event.preventDefault();
			event.stopPropagation();
			router.push(
				getCollectionUrlAsPath({
					urlSlugs: { [getApiString(lang)]: collectionInfo.urlSlug },
					lang,
				}),
			);
		},
		[router],
	);

	return {
		handleProductClick,
		handleCollectionSeeAllClick,
	};
};
