import guideProfilesData from 'public/guideProfilesHardcodedData.json';

import type { TReview } from '@headout/espeon/types';

import { getHostName, getNakedDomain } from 'Utils/urlUtils';

import type { TGuideProfileReview } from './types';

const extractDomain = () => {
	if (typeof window === 'undefined') return;
	const hostname = getHostName(window.location.href);
	return getNakedDomain(hostname || '');
};

export const getGuideProfilesData = (productId: string) => {
	const currentMbData =
		guideProfilesData.MBs[
			extractDomain() as keyof typeof guideProfilesData.MBs
		];
	const currentTgidData =
		currentMbData?.tgids[productId as keyof typeof currentMbData.tgids];

	return currentTgidData;
};

export const getGuidesCarouselData = (guideIds: string[]) => {
	return guideIds.map(
		id =>
			guideProfilesData.guides[
				id as keyof typeof guideProfilesData.guides
			],
	);
};

export const getGuidesReviewsData = (reviewIds: string[]) => {
	return reviewIds.map(
		id =>
			guideProfilesData.reviews[
				id as keyof typeof guideProfilesData.reviews
			],
	);
};

export const formatGuideProfileReview = (
	review: TGuideProfileReview,
): TReview | null => {
	const rating = review.rating ? parseFloat(review.rating) : null;
	if (rating === null || isNaN(rating)) return null;
	return {
		id: review.id,
		nonCustomerName: review.nonCustomerName,
		reviewerImgUrl: review.reviewerImageUrl,
		rating,
		content: review.content,
		reviewTime: review.reviewTime,
		useTranslatedContent: false,
	};
};
