import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getProductFeedSortKey } from 'Utils/productUtils';
import { getProductIdListByCityCode } from 'Utils/stateUtils';

import { fetchProductCardsByCityCode } from 'Thunks/productList';

import {
	CITY_PAGE_APIS_INITIAL_OFFSET,
	TOP_EXPERIENCES_COUNT,
} from 'Constants/constants';

import TopExperiencesSection from '../topExperiencesSection';

type TProps = {
	cityCode: string;
	sortType?: string;
	filterType?: string;
	sectionHeading: string;
};
const ExperiencesSection = ({
	cityCode,
	sortType = '',
	filterType = '',
	sectionHeading,
}: TProps) => {
	const paramKey = getProductFeedSortKey(sortType, [filterType]);
	const productCardIds = useSelector(
		state => getProductIdListByCityCode(state, cityCode, paramKey) || [],
	);

	const dispatch = useDispatch();
	useEffect(() => {
		if (!cityCode) return;
		dispatch(
			fetchProductCardsByCityCode({
				limit: TOP_EXPERIENCES_COUNT,
				offset: CITY_PAGE_APIS_INITIAL_OFFSET,
				cityCode: cityCode,
				sortType: sortType,
				filterType: filterType,
			}),
		);
	}, [cityCode, dispatch, filterType, sortType]);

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
