import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';

import { CollectionCardExpandable } from '@headout/espeon/components/CollectionCardExpandable';
import { ExpandableCardCarousel } from '@headout/espeon/components/common/ExpandableCardCarousel';

import { trackEvent } from 'Utils/analytics';
import {
	getCitiesMap,
	getCollectionCardsListByCityCodeAndSubCategoryId,
	getDayTripsCollectionCardById,
} from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { nearByDestinationsSectionStyles } from './styles';
import type { TNearByDestinationsSectionProps } from './types';

const CAROUSEL_GAP_DESK = 24;

const NearByDestinationsSection: React.FC<TNearByDestinationsSectionProps> = ({
	id: currentCollectionId,
	cityCode,
	subCategoryId,
	isDesktop,
}) => {
	const collectionCardsInfo = useSelector((state: any) => {
		const collectionCardIds =
			getCollectionCardsListByCityCodeAndSubCategoryId(
				state,
				cityCode!,
				subCategoryId,
			) || [];

		const filteredCollectionCardIds = collectionCardIds.filter(
			(cardId: number) => String(cardId) !== currentCollectionId,
		);

		return filteredCollectionCardIds.map((collectionId: number) =>
			getDayTripsCollectionCardById(state, collectionId),
		);
	});

	const citiesMap = useSelector(state => getCitiesMap(state));

	useEffect(() => {
		if (collectionCardsInfo.length > 0) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				[ANALYTICS_PROPERTIES.SECTION]:
					COLLECTION_PAGE.OTHER_DESTINATIONS,
			});
		}
	}, [collectionCardsInfo.length]);

	const trackCardClick = (id: number, name: string, ranking: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.OTHER_DESTINATIONS,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
			[ANALYTICS_PROPERTIES.RANKING]: ranking,
		});
	};

	if (collectionCardsInfo.length === 0) {
		return null;
	}

	const styles = nearByDestinationsSectionStyles({ isDesktop });

	return (
		<section
			data-qa-marker='qaid-near-by-destinations-section'
			className={styles}
		>
			<ExpandableCardCarousel
				heading={strings.formatString(
					strings.DAY_TRIPS.NEAR_BY_DESTINATIONS_TITLE,
					citiesMap[cityCode!]?.displayName,
				)}
				carouselGap={CAROUSEL_GAP_DESK}
				isDesktop={isDesktop}
			>
				{collectionCardsInfo.map(
					(collectionItem: any, index: number) => {
						const {
							id,
							displayName,
							alternateDisplayName = '',
						} = collectionItem;

						return (
							<CollectionCardExpandable
								key={id}
								index={index}
								collectionItem={collectionItem}
								isDesktop={isDesktop}
								strings={{
									DURATION:
										strings.ITINERARY.DESCRIPTORS.DURATION,
									formatString: strings.formatString,
								}}
								onClick={() =>
									trackCardClick(
										id,
										alternateDisplayName || displayName,
										index + 1,
									)
								}
							/>
						);
					},
				)}
			</ExpandableCardCarousel>
		</section>
	);
};

export default NearByDestinationsSection;
