import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getProductFeedSortKey } from 'Utils/productUtils';
import {
	getProductIdListByCityCode,
	getProductIdListByCollectionId,
} from 'Utils/stateUtils';

import {
	fetchProductCardsByCityCode,
	fetchProductCardsByCollectionId,
} from 'Thunks/productList';

import {
	CITY_PAGE_APIS_INITIAL_OFFSET,
	TOFU_EXPERIENCES_COLLECTIONS,
	TOP_12_EXPERIENCES,
	TOP_EXPERIENCES_COUNT,
} from 'Constants/constants';

import TopExperiencesSection from '../topExperiencesSection';

type TProps = {
	cityCode: string;
	sortType?: string;
	filterType?: string;
	sectionHeading: string;
	collectionId?: string;
};
const ExperiencesSection = ({
	cityCode,
	sortType = '',
	filterType = '',
	sectionHeading,
	collectionId = '',
}: TProps) => {
	const paramKey = getProductFeedSortKey(sortType, [filterType]);
	const productCardIds = useSelector(state =>
		collectionId
			? getProductIdListByCollectionId(state, collectionId, paramKey) ||
			  []
			: getProductIdListByCityCode(state, cityCode, paramKey) || [],
	);

	const dispatch = useDispatch();
	useEffect(() => {
		if (!cityCode) return;
		dispatch(
			collectionId
				? fetchProductCardsByCollectionId({
						collectionId: collectionId,
						limit: TOFU_EXPERIENCES_COLLECTIONS.has(collectionId)
							? TOP_12_EXPERIENCES
							: TOP_EXPERIENCES_COUNT,
						offset: CITY_PAGE_APIS_INITIAL_OFFSET,
						cityCode: cityCode,
						sortType: sortType,
						filterType: filterType,
				  })
				: fetchProductCardsByCityCode({
						limit: TOP_EXPERIENCES_COUNT,
						offset: CITY_PAGE_APIS_INITIAL_OFFSET,
						cityCode: cityCode,
						sortType: sortType,
						filterType: filterType,
				  }),
		);
	}, [cityCode, dispatch, filterType, sortType, collectionId]);

	return (
		<div>
			<TopExperiencesSection
				sectionHeading={sectionHeading}
				availableRecommendedProductIds={productCardIds}
				showRevampedCityPage={true}
			/>
		</div>
	);
};

export default ExperiencesSection;
