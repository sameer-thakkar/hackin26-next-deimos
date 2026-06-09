import { useMemo } from 'react';
import type { TCollection } from 'Zustand/entityTypes/collection';
import { shallow } from 'zustand/shallow';
import { getCitiesMap } from 'Zustand/slices/cities/utils';
import { COLLECTION_STORE_KEYS } from 'Zustand/slices/collectionList';
import { generateNearbyDestinationsStoreKey } from 'Zustand/slices/collectionList/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { Box } from '@headout/eevee';
import type { TCollectionCardExpandableProps } from '@headout/espeon/components/CollectionCardExpandable';
import { CollectionCardExpandable } from '@headout/espeon/components/CollectionCardExpandable';
import { ExpandableCardCarousel } from '@headout/espeon/components/common/ExpandableCardCarousel';
import { HighlightsSectionSkeleton } from '@headout/espeon/components/PoiComponents/HighlightsSection';

import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { scheduleIdleTask } from 'Utils/deferUtils';
import {
	getCurrentCurrency,
	getCurrentLanguageCode,
	isBot,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';

import { nearByDestinationsSectionStyles } from './styles';
import type { TNearByDestinationsSectionProps } from './types';

export const NearByDestinationsSection = ({
	cityCode,
	subCategoryId,
	currentCollectionId,
	isDesktop = true,
}: TNearByDestinationsSectionProps) => {
	const intl = useIntlAdapter();
	const lang = useAppSelector(getCurrentLanguageCode);
	const currencyCode = useAppSelector(getCurrentCurrency);
	const isBotRequest = useAppSelector(isBot);

	const citiesMap = useZStore(getCitiesMap);
	const cityDisplayName = citiesMap?.[cityCode]?.displayName;

	// Generate heading from city display name
	const heading = useMemo(() => {
		return cityDisplayName
			? intl.formatMessage(
					'DAY_TRIPS.NEAR_BY_DESTINATIONS_TITLE',
					cityDisplayName,
			  )
			: '';
	}, [cityDisplayName, intl]);

	// Generate store key using utility
	const storeKey = generateNearbyDestinationsStoreKey(
		cityCode,
		subCategoryId,
	);

	// Fetch normalized collections
	const collectionsArray = useZStore(state => {
		const ids =
			state.collectionList[COLLECTION_STORE_KEYS.NEARBY_DESTINATIONS]?.[
				storeKey
			];
		return (
			ids?.map((id: string) => state.collections[id]).filter(Boolean) ??
			[]
		);
	}, shallow);

	// Get dataLoaded flag from store
	const dataLoaded = useZStore(
		state =>
			state.collectionListDataLoaded[
				`${COLLECTION_STORE_KEYS.NEARBY_DESTINATIONS}:${storeKey}`
			] ?? false,
	);

	const loadNearbyDestinations = useZStore(
		state => state.loadNearbyDestinationsByCityAndSubcategory,
	);

	const { loading, error } = useFetchQuery(
		[cityCode, subCategoryId, currentCollectionId, lang, currencyCode],
		() =>
			loadNearbyDestinations({
				cityCode,
				subCategoryId,
				currentCollectionId,
				language: lang,
				currency: currencyCode,
				limit: 10,
			}),
		{ enabled: !isBotRequest && !dataLoaded },
	);

	const trackSectionView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.OTHER_DESTINATIONS,
			),
		[],
	);

	// Track card click
	const trackCardClick = (id: number, name: string, ranking: number) => {
		scheduleIdleTask(() =>
			trackEvent({
				eventName: ANALYTICS_EVENTS.COLLECTION_CARD_CLICKED,
				[ANALYTICS_PROPERTIES.SECTION]:
					COLLECTION_PAGE.OTHER_DESTINATIONS,
				[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
				[ANALYTICS_PROPERTIES.COLLECTION_NAME]: name,
				[ANALYTICS_PROPERTIES.RANKING]: ranking,
			}),
		);
	};

	if (loading || !dataLoaded) {
		return (
			<HighlightsSectionSkeleton isMobile={!isDesktop} cardCount={3} />
		);
	}

	if (!collectionsArray.length || error) {
		return null;
	}

	return (
		<TrackScrollIntoView callback={trackSectionView}>
			<Box
				as='section'
				data-qa-marker='qaid-near-by-destinations-section'
				className={nearByDestinationsSectionStyles}
			>
				<ExpandableCardCarousel heading={heading} isDesktop={isDesktop}>
					{collectionsArray.map(
						(collectionItem: TCollection, index: number) => {
							const {
								id,
								displayName,
								alternateDisplayName = '',
							} = collectionItem;

							return (
								<CollectionCardExpandable
									key={id}
									index={index}
									collectionItem={
										// Deimos marks durationInMinutes/subcategory/category optional (not all
										// store states hydrate them); espeon requires them. Safe: the component
										// guards durationInMinutes with !!check and never reads subcategory/category.
										collectionItem as TCollectionCardExpandableProps['collectionItem']
									}
									isDesktop={isDesktop}
									strings={{
										DURATION: intl.t('DURATION'),
										formatString: intl.formatString,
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
			</Box>
		</TrackScrollIntoView>
	);
};
