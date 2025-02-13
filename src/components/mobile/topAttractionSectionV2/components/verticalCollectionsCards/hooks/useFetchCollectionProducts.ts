import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import type { TCollectionsArray } from 'Components/mobile/topAttractionSectionV2/types';

import { fetchProductCardsByCollectionId } from 'Thunks/productList';

export const useFetchCollectionProducts = (
	filteredCollections: TCollectionsArray,
	cityCode: string,
) => {
	const dispatch = useDispatch();

	const isFetching = useSelector((state: any) => {
		return filteredCollections.some(
			collection =>
				state.productList?.[collection.id]?.['pf-POPULARITY-ALL']
					?.isFetching,
		);
	});

	useEffect(() => {
		const fetchProductCards = async () => {
			const promises = filteredCollections.map(collection =>
				dispatch(
					fetchProductCardsByCollectionId({
						collectionId: `${collection.id}`,
						limit: 4,
						offset: 4,
						cityCode,
					}),
				),
			);

			await Promise.allSettled(promises);
		};

		fetchProductCards();
	}, [cityCode, dispatch]);

	return { isFetching };
};
