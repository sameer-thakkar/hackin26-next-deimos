import { useMemo } from 'react';
import type { TCollection } from 'Zustand/entityTypes/collection';
import { shallow } from 'zustand/shallow';
import { useZStore } from 'Zustand/ZustandProvider';

import { useFetchQuery } from 'Hooks/useFetchQuery';

import { SORT_MODE_KEY } from 'Constants/constants';

export const useFetchCollectionProducts = (
	filteredCollections: TCollection[],
	lang: string,
	currencyParam: string,
) => {
	const isDataAvailable = useZStore(state => {
		return filteredCollections.every(
			collection =>
				(state.productList[
					`${collection.id}-${SORT_MODE_KEY.POPULARITY}`
				]?.length ?? 0) > 0,
		);
	}, shallow);

	const collectionIds = useMemo(
		() => filteredCollections.map(c => c.id).join(','),
		[filteredCollections],
	);

	const loadProductsByCollectionId = useZStore(
		state => state.loadProductsByCollectionId,
	);

	const { loading: isFetching } = useFetchQuery(
		[
			collectionIds,
			loadProductsByCollectionId,
			lang,
			currencyParam,
			isDataAvailable,
		],
		() => {
			return Promise.all(
				filteredCollections.map(collection =>
					loadProductsByCollectionId({
						collectionId: `${collection.id}`,
						limit: 4,
						lang,
						currencyParam,
					}),
				),
			);
		},
		{ enabled: !isDataAvailable },
	);

	return { isFetching };
};
