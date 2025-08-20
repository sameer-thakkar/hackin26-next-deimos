import { useEffect, useMemo } from 'react';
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
	defaultNewExperienceCard,
	getExperienceCardsData,
	isExpCardsSubtextLayout,
	NEW_EXPERIENCES_CARD_COUNT,
	TOFU_EXPERIENCES_COLLECTIONS,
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
	const isSubTextLayout = isExpCardsSubtextLayout(collectionId, cityCode);
	const newExperienceCardsData = getExperienceCardsData(collectionId);
	const paramKey = getProductFeedSortKey({
		sortType,
		ids: [filterType],
	});
	const allProductCardIds = useSelector(state =>
		collectionId
			? getProductIdListByCollectionId(state, collectionId, paramKey) ||
			  []
			: getProductIdListByCityCode(state, cityCode, paramKey) || [],
	);

	// Filter out products that don't have newProductCardData when using subtext layout
	const productCardIds = useMemo(
		() =>
			isSubTextLayout && newExperienceCardsData
				? allProductCardIds.filter((productId: number) =>
						newExperienceCardsData.has(+productId),
				  )
				: allProductCardIds,
		[isSubTextLayout, newExperienceCardsData, allProductCardIds],
	);

	const transformProductCard = (productCardData: Record<string, any>) => {
		if (isSubTextLayout && newExperienceCardsData) {
			const productId = productCardData.id;
			const newProductCardData = newExperienceCardsData.get(+productId);

			const { title, subText, productImages } =
				newProductCardData ?? defaultNewExperienceCard;

			return {
				...productCardData,
				media: { productImages },
				subText,
				name: title,
			};
		}

		return productCardData;
	};

	const dispatch = useDispatch();
	useEffect(() => {
		if (!cityCode) return;
		dispatch(
			collectionId
				? fetchProductCardsByCollectionId({
						collectionId,
						limit: TOFU_EXPERIENCES_COLLECTIONS.has(collectionId)
							? NEW_EXPERIENCES_CARD_COUNT
							: TOP_EXPERIENCES_COUNT,
						offset: CITY_PAGE_APIS_INITIAL_OFFSET,
						sortType,
						productFeedKeyIdentifier: filterType,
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
				transformProductCard={transformProductCard}
				showProductCardBooster={!isSubTextLayout}
				showProductCardDescriptors={!isSubTextLayout}
			/>
		</div>
	);
};

export default ExperiencesSection;
