import React, { useCallback, useMemo } from 'react';

import {
	Masthead,
	MastheadRankingLink,
} from '@headout/espeon/components/Masthead';

import { mastheadOverrideStyles } from 'Containers/common/collectionsPage/components/mastheadSection/styles';
import { useMastheadData } from 'Containers/common/collectionsPage/hooks/useMastheadData';

import { trackEvent } from 'Utils/analytics';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import type { TMastheadSectionProps } from './types';
import { getBannerBadges } from './utils';

export const MastheadSection = ({
	collectionId,
	onReadMoreClick,
	secondaryCityCode,
}: TMastheadSectionProps) => {
	const intl = useIntlAdapter();
	const {
		collection,
		headingText,
		descriptionText,
		imageUrl,
		videoUrl,
		ratingsInfo,
		collectionRanking,
		cityDisplayName,
		cityHref,
		isMobile,
		hasRanking,
		rankingText,
		language,
		loading,
		error,
	} = useMastheadData({ collectionId, secondaryCityCode, intl });

	const rankingClickTracker = useCallback(() => {
		scheduleIdleTask(() =>
			trackEvent({
				eventName:
					ANALYTICS_EVENTS.COLLECTION_PAGE.RANKED_IN_CITY_CLICKED,
				[ANALYTICS_PROPERTIES.RANKED_IN_CITY]: collectionRanking?.rank,
				[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionId,
				[ANALYTICS_PROPERTIES.COLLECTION_NAME]: collection?.displayName,
				[ANALYTICS_PROPERTIES.CITY]: cityDisplayName,
			}),
		);
	}, [
		collectionId,
		collection?.displayName,
		cityDisplayName,
		collectionRanking,
	]);

	const bannerBadges = useMemo(
		() =>
			getBannerBadges({
				ratingsInfo,
				lang: language,
				intl,
			}),
		[ratingsInfo, language, intl],
	);

	if (loading || !collection || error) {
		return null;
	}

	return (
		<Masthead
			headingText={headingText}
			descriptionText={descriptionText}
			dataQAPrefix='qaid-collection-header'
			badges={bannerBadges}
			bannerImageAlt={collection.displayName ?? ''}
			isMobile={isMobile}
			rankingElement={
				<MastheadRankingLink
					isMobile={isMobile}
					text={rankingText}
					cityHref={cityHref}
					onClick={hasRanking ? rankingClickTracker : undefined}
				/>
			}
			descriptionMaxLength={146}
			onReadMoreClick={onReadMoreClick}
			readMoreText={intl.t('READ_MORE')}
			overrideStyles={mastheadOverrideStyles}
			{...(!isMobile && {
				bannerImageURL: imageUrl ?? '',
				bannerVideoUrl: videoUrl,
			})}
		/>
	);
};
