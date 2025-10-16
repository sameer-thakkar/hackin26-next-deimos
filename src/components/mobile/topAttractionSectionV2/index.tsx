import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { shallow } from 'zustand/shallow';
import { COLLECTION_STORE_KEYS } from 'Zustand/slices/collectionListByCity';
import { useZStore } from 'Zustand/ZustandProvider';

import { PageSection } from '@headout/espeon/components/common/PageSection';
import {
	SliceTopAttractionsSection,
	SliceTopAttractionsSectionLoader,
} from '@headout/espeon/components/SliceTopAttractionsSection';

import RenderOneOf from 'Components/common/renderOneOf';

import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import {
	getCurrenciesMap,
	getCurrentCityCode,
	getCurrentCurrency,
	getCurrentLanguageCode,
	isBot as checkIfBot,
} from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { useAnalyticsTracking } from './hooks/useAnalyticsTracking';
import { useCollectionEventHandlers } from './hooks/useCollectionEventHandlers';
import { useCollectionProducts } from './hooks/useCollectionProducts';
import { useFetchCollectionProducts } from './hooks/useFetchCollectionProducts';
import { MIN_COLLECTIONS_TO_DISPLAY_TOP_ATTRACTIONS } from './constants';
import {
	pageSectionContentOverrideStyles,
	topAttractionsSectionContainerStyles,
} from './styles';
import type { TProps } from './types';
import { mapCollectionsToCardProps } from './utils';

const TopExperiencesSection = dynamic(() =>
	import(
		/* webpackChunkName: "TopExperiencesSection" */
		'Components/mobile/topExperiencesSection'
	).then(module => module.TopExperiencesSection),
);

const TopAttractionSectionV2 = ({ onScrollIntoView, sectionTitle }: TProps) => {
	const cityCode = useSelector(getCurrentCityCode);
	const lang = useSelector(getCurrentLanguageCode);
	const collectionIds = useZStore(state => {
		return state.collectionListByCity[
			COLLECTION_STORE_KEYS.CITY_TOP_COLLECTIONS
		]?.[cityCode];
	});

	const collectionsArray = useZStore(
		state =>
			collectionIds?.map(
				(collectionId: string) => state.collections[collectionId],
			) ?? [],
		shallow,
	);

	const sectionHeading = useMemo(
		() =>
			strings.formatString(
				sectionTitle,
				Math.min(collectionsArray.length, 10),
			),
		[sectionTitle, collectionsArray.length],
	);

	const filteredCollections = useMemo(
		() => collectionsArray?.slice(0, 10),
		[collectionsArray],
	);
	const styles = topAttractionsSectionContainerStyles();

	const isBot = useSelector(checkIfBot);

	const currencyCode = useSelector(getCurrentCurrency);
	const currencyParam = useSelector(state =>
		getApiCurrencyParameter(state, currencyCode),
	);

	const { isFetching: isFetchingProducts } = useFetchCollectionProducts(
		filteredCollections,
		lang,
		currencyParam,
	);

	const { trackingContext } = useAnalyticsTracking({
		cityCode,
		sectionHeading,
		lang,
	});

	const currenciesMap = useSelector(getCurrenciesMap);
	const allCollectionProducts = useCollectionProducts(filteredCollections);

	const collectionsKey = useMemo(
		() => filteredCollections.map(c => c.id).join('-'),
		[filteredCollections],
	);
	const productsKey = useMemo(
		() =>
			Object.values(allCollectionProducts)
				.map(products => products.map(product => product.id).join('-'))
				.sort()
				.join('-'),
		[allCollectionProducts],
	);

	const collectionCardPropsArray = useMemo(() => {
		return mapCollectionsToCardProps({
			filteredCollections,
			allCollectionProducts,
			cityCode,
			lang,
			currenciesMap,
		});
	}, [collectionsKey, productsKey, cityCode, lang, currenciesMap]);

	// Hide collection ratings if all collections have new label
	const hideCollectionRatings = useMemo(() => {
		return filteredCollections.every(
			collection => collection.ratings.count <= 10,
		);
	}, [filteredCollections]);

	const { handleProductClick, handleCollectionSeeAllClick } =
		useCollectionEventHandlers({
			lang,
			cityCode,
		});

	const pageSectionTrackingContext = useMemo(
		() => ({ onSectionViewed: onScrollIntoView }),
		[onScrollIntoView],
	);

	// If the number of collections is less than the minimum criteria to display top attractions, show the top experiences section as fallback for consistent UI
	if (
		filteredCollections.length < MIN_COLLECTIONS_TO_DISPLAY_TOP_ATTRACTIONS
	) {
		return <TopExperiencesSection />;
	}

	return (
		<div
			data-qa-marker='qaid-top-attraction-section-v2'
			className={styles.container}
		>
			<PageSection
				trackingContext={pageSectionTrackingContext}
				title={sectionHeading}
				data-qa-marker='qaid-top-attraction-section-v2'
				data-qa-marker-title-container='qaid-top-attraction-section-v2-title-container'
				data-qa-marker-title='qaid-heading-2'
				overrideStyles={{
					content: pageSectionContentOverrideStyles,
				}}
			>
				<RenderOneOf
					positionalConditions={[
						isFetchingProducts,
						!isFetchingProducts,
					]}
				>
					<SliceTopAttractionsSectionLoader
						collectionCardCount={4}
						experienceCardCount={4}
						showExperienceCardsForFirst={true}
					/>
					<SliceTopAttractionsSection
						collectionCardsProps={collectionCardPropsArray}
						hideCollectionRatings={hideCollectionRatings}
						labels={{
							seeMore: strings.TOFU.SEE_MORE,
						}}
						trackingContext={trackingContext}
						isBot={isBot}
						onProductClick={handleProductClick}
						onCollectionSeeAllClick={handleCollectionSeeAllClick}
					/>
				</RenderOneOf>
			</PageSection>
		</div>
	);
};

export default TopAttractionSectionV2;
