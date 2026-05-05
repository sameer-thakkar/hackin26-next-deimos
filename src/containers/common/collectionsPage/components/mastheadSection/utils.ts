import type { TBannerBadgeConfig } from '@headout/espeon/components/Masthead';
import { EBannerBadgeType } from '@headout/espeon/components/Masthead';
import { getLanguage } from '@headout/espeon/constants/localisation';
import {
	getLocalizedBannerRatingsCount,
	getLocalizedCount,
} from '@headout/espeon/utils/number';

import { strings } from 'Constants/strings';

import {
	COMPACT_FORMAT_LANGS,
	MIN_AVERAGE_RATING_FOR_BADGE,
	MIN_RATINGS_COUNT_FOR_BADGE,
	TOP_RANKING_COUNT,
} from './constants';
import type { TGetBannerBadgesParams } from './types';

/**
 * Checks if ratings badge should be shown following Kirby's pattern
 */
const shouldShowRatingBadge = (ratingsInfo?: {
	averageRating: number;
	ratingsCount: number;
}) => {
	if (!ratingsInfo) return false;
	const { averageRating, ratingsCount } = ratingsInfo;
	return (
		averageRating >= MIN_AVERAGE_RATING_FOR_BADGE &&
		ratingsCount >= MIN_RATINGS_COUNT_FOR_BADGE
	);
};

export const getBannerBadges = ({
	ratingsInfo,
	lang,
}: TGetBannerBadgesParams): TBannerBadgeConfig[] => {
	const badges = [];
	const formattedRatingCount = ratingsInfo
		? COMPACT_FORMAT_LANGS.includes(lang)
			? getLocalizedBannerRatingsCount(
					ratingsInfo.ratingsCount,
					getLanguage(lang),
			  )
			: getLocalizedCount(ratingsInfo.ratingsCount, getLanguage(lang))
		: '';
	const ratingsText = strings.formatString(
		strings.COLLECTIONS_PAGE.HEADER.RATINGS_LABEL,
		formattedRatingCount,
	);
	const showRatingsBadge = shouldShowRatingBadge(ratingsInfo);

	if (showRatingsBadge) {
		badges.push({
			badgeText: ratingsText,
			badgeSubtitle: `${ratingsInfo!.averageRating}/5`,
			type: EBannerBadgeType.Reviews,
		});
	}

	return badges;
};

export const getCollectionRanking = (
	cityRankings: string[] | undefined,
	collectionId: string,
) => {
	if (!cityRankings) return undefined;
	const rankIndex = cityRankings.findIndex(
		id => Number(id) === Number(collectionId),
	);
	if (rankIndex === -1) return undefined;
	return {
		rank: rankIndex + 1,
		totalCount: cityRankings.length,
	};
};

export const hasTopRanking = (
	collectionRanking: { rank: number; totalCount: number } | undefined,
) =>
	Boolean(
		collectionRanking?.totalCount &&
			collectionRanking?.rank &&
			collectionRanking.totalCount > TOP_RANKING_COUNT &&
			collectionRanking.rank <= TOP_RANKING_COUNT,
	);

export const getHeadingText = (
	collection: { displayName: string } | undefined,
	isCurated: boolean,
) => {
	if (!collection) return '';
	return isCurated
		? strings.formatString(
				strings.COLLECTIONS_PAGE.HEADER.EXPERIENCE_ONLY_THE_BEST,
				collection.displayName,
		  )
		: collection.displayName;
};

export const getDescriptionText = (
	collection: { content?: { subtext?: string } } | undefined,
	isCurated: boolean,
	poiCount: number,
) => {
	if (!collection) return '';
	return isCurated
		? strings.formatString(
				strings.COLLECTIONS_PAGE.HEADER.DESCRIPTION,
				poiCount,
		  )
		: collection.content?.subtext || '';
};

export const getRankingText = (
	cityDisplayName: string | undefined,
	hasRanking: boolean,
	collectionRanking: { rank: number; totalCount: number } | undefined,
) => {
	if (!cityDisplayName) return '';
	return hasRanking && collectionRanking
		? strings.formatString(
				strings.COLLECTIONS_PAGE.HEADER.OUT_OF,
				collectionRanking.rank,
				collectionRanking.totalCount,
				cityDisplayName,
		  )
		: strings.formatString(
				strings.COLLECTIONS_PAGE.HEADER.TOP_RANKING,
				cityDisplayName,
		  );
};
