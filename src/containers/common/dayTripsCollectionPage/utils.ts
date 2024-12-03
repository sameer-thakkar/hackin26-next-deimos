import { getProductListDetails } from 'Utils/categoryUtils';

import { ANALYTICS_PROPERTIES, COLLECTION_PAGE } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { MAX_FULL_WIDTH_PRODUCT_CARDS } from './const';
import type { TExperiencesSectionProps } from './types';

export const getJumpLinkItems = (
	hasReviews: boolean,
	isDesktop: boolean,
	totalServed: string | number,
) => {
	return [
		{
			title: strings.formatString(
				strings.DAY_TRIPS.JUMP_LINK_ITEMS.TESTIMONIALS.TITLE,
				totalServed,
			),
			subtitle: hasReviews
				? strings.DAY_TRIPS.JUMP_LINK_ITEMS.TESTIMONIALS
						.SUBTITLE_WITH_REVIEWS
				: strings.DAY_TRIPS.JUMP_LINK_ITEMS.TESTIMONIALS
						.SUBTITLE_WITHOUT_REVIEWS,
			images: [
				{
					url: 'https://cdn-imgix.headout.com/assets/svg/daytrips/review_image.png',
					alt: 'reviews-section',
				},
			],
			scrollToId: 'reviews-section',
			scrollTopOffset: isDesktop ? 8 : 62,
			isClickable: hasReviews,
			eventData: {
				[ANALYTICS_PROPERTIES.LINK_TYPE]: COLLECTION_PAGE.REVIEWS,
			},
		},
		{
			title: strings.DAY_TRIPS.JUMP_LINK_ITEMS.HEADOUT_VERIFIED.TITLE,
			subtitle:
				strings.DAY_TRIPS.JUMP_LINK_ITEMS.HEADOUT_VERIFIED.SUBTITLE,
			images: [
				{
					url: 'https://cdn-imgix.headout.com/assets/svg/daytrips/headout_verified.png',
					alt: 'why-day-trips-with-ho',
				},
			],
			scrollToId: 'why-day-trips-with-ho',
			scrollTopOffset: isDesktop ? 86 : 62,
			eventData: {
				[ANALYTICS_PROPERTIES.LINK_TYPE]:
					COLLECTION_PAGE.WHY_DAY_TRIPS_WITH_HO,
			},
		},
	];
};

export const getFilteredProductIdsByTTD = ({
	productListInfo,
	paginationParams,
	hasValidHighlightedTGID,
	highlightTGID,
}: TExperiencesSectionProps) => {
	const { productIds = [], totalItems } = getProductListDetails(
		productListInfo,
		paginationParams,
	);

	if (hasValidHighlightedTGID && highlightTGID) {
		const idIndex = productIds.indexOf(highlightTGID);

		if (idIndex > -1) {
			const highlightedTGID = productIds.splice(idIndex, 1)[0];
			productIds.unshift(highlightedTGID);
		}
	}

	return { productIds, totalItems };
};

export const canShowFullWidthCards = (
	hasValidHighlightedTGID: boolean,
	totalItems: number,
) => {
	return (
		hasValidHighlightedTGID || totalItems <= MAX_FULL_WIDTH_PRODUCT_CARDS
	);
};
