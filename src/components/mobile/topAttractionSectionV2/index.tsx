import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { shallow } from 'zustand/shallow';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { COLLECTION_STORE_KEYS } from 'Zustand/slices/collectionList';
import { useZStore } from 'Zustand/ZustandProvider';

import { PageSection } from '@headout/espeon/components/common/PageSection';
import {
	SliceTopAttractionsSection,
	SliceTopAttractionsSectionLoader,
} from '@headout/espeon/components/SliceTopAttractionsSection';

import RenderOneOf from 'Components/common/renderOneOf';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import {
	getCurrenciesMap,
	getCurrentCurrency,
	getCurrentLanguageCode,
	isBot as checkIfBot,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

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
	const intl = useIntlAdapter();
	const cityCode = useZStore(getCurrentCityCode) || '';
	const lang = useAppSelector(getCurrentLanguageCode);
	const collectionIds = useZStore(state => {
		return state.collectionList[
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
			sectionTitle
				? intl.formatString(
						sectionTitle,
						Math.min(collectionsArray.length, 10),
				  )
				: '',
		[intl, sectionTitle, collectionsArray.length],
	);

	const filteredCollections = useMemo(
		() => collectionsArray?.slice(0, 10),
		[collectionsArray],
	);
	const styles = topAttractionsSectionContainerStyles();
	const labels = useMemo(
		() => ({
			seeMore: intl.t('TOFU.SEE_MORE'),
		}),
		[intl],
	);

	const collectionCardLabels = useMemo(
		() => ({
			experiencesCardTitle: intl.t(
				'TOFU_VERTICAL_COLLECTION_LAYOUT.EXPERIENCES_CARD_TITLE',
			),
			seeAll: intl.t('CMN_SEE_ALL'),
			bookings: intl.t('TOFU.BOOKED_THIS'),
			from: intl.t('FROM'),
			new: intl.t('CMN_NEW'),
			offPercentage: intl.t('OFF_PERCENT'),
			cashbackText: intl.t('PRODUCT_CARD.CASHBACK'),
		}),
		[intl],
	);

	const isBot = useAppSelector(checkIfBot);

	const currencyCode = useAppSelector(getCurrentCurrency);
	const currencyParam = useAppSelector(state =>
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

	const currenciesMap = useAppSelector(getCurrenciesMap);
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
			collectionCardLabels,
		});
		// Keyed off stable derived IDs; full objects churn during store updates.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		collectionsKey,
		productsKey,
		cityCode,
		lang,
		currenciesMap,
		collectionCardLabels,
	]);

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
						experienceCardCount={6}
						showExperienceCardsForFirst={true}
					/>
					<SliceTopAttractionsSection
						collectionCardsProps={collectionCardPropsArray}
						hideCollectionRatings={hideCollectionRatings}
						labels={labels}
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
