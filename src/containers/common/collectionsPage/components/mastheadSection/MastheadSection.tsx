import React, { useCallback, useMemo, useState } from 'react';

import {
	Masthead,
	MastheadRankingLink,
} from '@headout/espeon/components/Masthead';
import { BrandPositionModal } from '@headout/espeon/components/modals/BrandPositionModal';
import { BrandPositionSwipesheet } from '@headout/espeon/components/swipesheets/BrandPositionSwipesheet';

import { mastheadOverrideStyles } from 'Containers/common/collectionsPage/components/mastheadSection/styles';
import { useMastheadData } from 'Containers/common/collectionsPage/hooks/useMastheadData';

import RenderOneOf from 'Components/common/renderOneOf';

import { trackEvent } from 'Utils/analytics';
import { getBrandPositionCards } from 'Utils/brandPositionUtils';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { DEFAULT_LANG } from 'Constants/constants';

import type { TMastheadSectionProps } from './types';
import { getBannerBadges } from './utils';

export const MastheadSection = ({
	collectionId,
	onReadMoreClick,
	secondaryCityCode,
}: TMastheadSectionProps) => {
	const intl = useIntlAdapter();
	const [isBrandPositionOpen, setIsBrandPositionOpen] = useState(false);
	const {
		collection,
		headingText,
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

	const showBrandPosition = !language || language === DEFAULT_LANG;

	const brandPositionCards = useMemo(
		() => (showBrandPosition ? getBrandPositionCards(intl) : []),
		[intl, showBrandPosition],
	);

	const bannerBadges = useMemo(
		() =>
			getBannerBadges({
				ratingsInfo,
				lang: language,
				intl,
				showBrandPositionPill: showBrandPosition,
				onBrandPositionClick: () => {
					scheduleIdleTask(() =>
						trackEvent({
							eventName:
								ANALYTICS_EVENTS.COLLECTION_PAGE
									.BRAND_POSITION_CLICKED,
							[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionId,
						}),
					);
					setIsBrandPositionOpen(true);
				},
			}),
		[ratingsInfo, language, intl, showBrandPosition, collectionId],
	);

	if (loading || !collection || error) {
		return null;
	}

	return (
		<>
			<Masthead
				headingText={headingText}
				descriptionText={intl.t('COLLECTIONS_PAGE.HEADER.DESCRIPTION')}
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
			<RenderOneOf
				positionalConditions={[
					showBrandPosition && isMobile,
					showBrandPosition && !isMobile,
				]}
				noDefault
			>
				<BrandPositionSwipesheet
					open={isBrandPositionOpen}
					onOpenChange={setIsBrandPositionOpen}
					cards={brandPositionCards}
					title={intl.t('BRAND_POSITION.HEADING')}
				/>
				<BrandPositionModal
					open={isBrandPositionOpen}
					onOpenChange={setIsBrandPositionOpen}
					cards={brandPositionCards}
					title={intl.t('BRAND_POSITION.HEADING')}
				/>
			</RenderOneOf>
		</>
	);
};
