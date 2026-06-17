import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { shallow } from 'zustand/shallow';
import { getCityByCode, getCurrentCity } from 'Zustand/slices/cities/utils';
import { getCollectionBasicInfoById } from 'Zustand/slices/collectionBasicInfo';
import { getProductById } from 'Zustand/slices/product';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TLanguageCode } from '@headout/aqua';
import { Box } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import {
	BelowFoldSections,
	getMobileSections,
} from 'Containers/common/collectionsPage/components/belowFoldSections';
import {
	DateFilters,
	type TAvailabilityFilter,
} from 'Containers/common/collectionsPage/components/dateFilters';
import { MastheadSection } from 'Containers/common/collectionsPage/components/mastheadSection';
import { ProductCardsSection } from 'Containers/common/collectionsPage/components/productCardsSection';
import type { TProductInfoClickParams } from 'Containers/common/collectionsPage/components/productCardsSection/types';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import LazyComponent from 'Components/common/lazyComponent';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFloatingActionButton } from 'Hooks/useFloatingActionButton';
import { usePopupTracking } from 'Hooks/usePopupTracking';
import { storeLastVisitedCollection, trackEvent } from 'Utils/analytics';
import {
	getBreadcrumbsForCollectionPage,
	isValidUTM,
} from 'Utils/collectionsUtils';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { isBlogSupportedLang } from 'Utils/gen';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import { getHost, isBot as isBotSelector } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ECollectionType } from 'ReduxTypes/collection';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PLATFORM_NAME,
} from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';

import { collectionsPageRecipe, whitelabelBreadCrumbStyle } from './styles';
import type {
	TCollectionsPageProps,
	TIdleWindow,
	TProductSwipeSheetState,
} from './types';
import { ECollectionCardFilter } from './types';

const ProductDetailsSwipeSheet = dynamic(
	() =>
		import(
			/* webpackChunkName: "productDetailsSwipeSheet" */ 'Containers/mobile/collectionsPage/components/ProductDetailsSwipeSheet'
		).then(mod => mod.ProductDetailsSwipeSheet),
	{
		ssr: false,
	},
);

const FloatingActionButton = dynamic(
	() =>
		import(
			/* webpackChunkName: "floatingActionButton" */ 'Containers/common/collectionsPage/components/floatingActionButton'
		).then(mod => mod.FloatingActionButton),
	{
		ssr: false,
	},
);

const DownloadSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "downloadAppSection" */ 'Components/common/downloadAppSection'
		),
);

const WhyHeadoutStrip = dynamic(
	() =>
		import(
			/* webpackChunkName: "collectionsPageWhyHeadoutStrip" */ 'Components/mobile/whyHeadoutStrip'
		),
);

const CollectionDescriptionSwipesheet = dynamic(
	() =>
		import(
			/* webpackChunkName: "collectionDescriptionSwipesheet" */ 'Components/mobile/collectionDescriptionSwipesheet'
		),
	{ ssr: false },
);

const Blocks = dynamic(() =>
	import(
		/* webpackChunkName: "longformBlocks" */ 'Components/common/longformBlocks'
	).then(mod => mod.default),
);

const HowHOWorksCarouselSlice = dynamic(() =>
	import(
		/* webpackChunkName: "howHOWorksCarouselSlice" */ 'Components/common/howHOWorksCarouselSlice'
	).then(mod => mod.default),
);

const CollectionsPage = ({
	id,
	collectionType,
	lang,
	payloadLongFormContent,
	query,
	hideHeadoutCarousel = false,
}: TCollectionsPageProps) => {
	const intl = useIntlAdapter();
	const [productFilter, setProductFilter] = useState<ECollectionCardFilter>(
		ECollectionCardFilter.ALL,
	);
	const [productSwipeSheetState, setProductSwipeSheetState] =
		useState<TProductSwipeSheetState>({
			productId: null,
			tracking: undefined,
			isOpen: false,
		});
	const experiencesSectionRef = useRef<HTMLDivElement>(null);
	const collectionPoisFetchRef = useRef(false);
	const trackedCollectionIdRef = useRef<TCollectionsPageProps['id'] | null>(
		null,
	);

	// Compute highlightTGID from query params first (needed for selector)
	const {
		product_id,
		utm_source,
		utm_medium,
		city: secondaryCityCode,
	} = query ?? {};
	const highlightTGID = useMemo(() => {
		if (isValidUTM(product_id ?? '', utm_source ?? '', utm_medium ?? '')) {
			return Number(product_id);
		}
		return undefined;
	}, [product_id, utm_source, utm_medium]);

	// Combined Zustand selector for better performance (single subscription)
	const zustandSelector = useCallback(
		(state: TStoreState) => {
			const collectionsInfo = state.collections[String(id)] || {};

			let hasValidHighlightedTGID = false;
			if (highlightTGID) {
				const product = getProductById(state, highlightTGID);
				hasValidHighlightedTGID =
					Number(id) === product?.primaryCollection?.id;
			}

			const collectionBasicInfo = getCollectionBasicInfoById(state, id);
			const validSecondaryCityCode =
				secondaryCityCode &&
				collectionBasicInfo?.secondaryCities?.includes(
					secondaryCityCode,
				)
					? secondaryCityCode
					: undefined;

			return {
				collectionsInfo,
				hasValidHighlightedTGID,
				validSecondaryCityCode,
			};
		},
		[id, highlightTGID, secondaryCityCode],
	);

	const { collectionsInfo, hasValidHighlightedTGID, validSecondaryCityCode } =
		useZStore(zustandSelector, shallow);

	const {
		displayName: collectionDisplayName,
		primaryCity,
		ratings,
		content,
		showProductCardsRatingsLabel,
	} = collectionsInfo;

	const cityCode = validSecondaryCityCode || primaryCity?.code;
	const subtext = content?.subtext;
	const ratingsInfo = {
		count: ratings?.count || 0,
		value: ratings?.value || 0,
		showLabel: showProductCardsRatingsLabel ?? true,
	};

	const { showDescription, setShowDescription } = usePopupTracking({
		collectionId: id,
		collectionName: collectionDisplayName,
		isMobile: true,
	});

	const isDayTripCollection = collectionType === ECollectionType.DAY_TRIP;

	const { cityDisplayName, cityUrlSlugs } = useZStore(state => {
		const city = validSecondaryCityCode
			? getCityByCode(state, validSecondaryCityCode)
			: getCurrentCity(state);
		return {
			cityDisplayName: city?.displayName ?? '',
			cityUrlSlugs: city?.urlSlugs,
		};
	}, shallow);
	const isBot = useAppSelector(isBotSelector);
	const host = useAppSelector(getHost);
	const isExternalWhitelabelHost = isExternalWhitelabel({ host });
	const { payloadData } = payloadLongFormContent || {};
	const payloadBlocks = payloadData?.data?.content?.blocks;

	useEffect(() => {
		if (trackedCollectionIdRef.current === id) return;
		trackedCollectionIdRef.current = id;

		const idleWindow: TIdleWindow = window;
		const idleCallback = idleWindow.requestIdleCallback;
		const cancelIdleCallback = idleWindow.cancelIdleCallback;
		const runAnalytics = () => {
			storeLastVisitedCollection(collectionsInfo);
		};

		if (idleCallback) {
			const handle = idleCallback(runAnalytics, { timeout: 1000 });
			return () => cancelIdleCallback?.(handle);
		}

		const timeoutHandle = window.setTimeout(runAnalytics, 0);
		return () => window.clearTimeout(timeoutHandle);
		// eslint-disable-next-line react-hooks/exhaustive-deps -- collectionsInfo is stable when id matches
	}, [id]);

	const { linkTexts, linkUrls } = useMemo(
		() =>
			getBreadcrumbsForCollectionPage({
				collection: collectionsInfo,
				city: {
					displayName: cityDisplayName,
					urlSlugs: cityUrlSlugs,
				},
				lang,
				intl,
			}),
		[collectionsInfo, cityDisplayName, cityUrlSlugs, intl, lang],
	);
	const shouldShowBlogSection = isBlogSupportedLang(lang);

	// State to track available filters from ProductCardsSection
	const [availableFilters, setAvailableFilters] = useState<
		TAvailabilityFilter[]
	>(['all']);
	const [fetchingData, setFetchingData] = useState(true);

	const handleProductCardInfoClick = useCallback(
		({
			productId,
			position,
			hasBooster,
			boosterVolume,
		}: TProductInfoClickParams) => {
			setProductSwipeSheetState({
				productId,
				tracking: { position, hasBooster, boosterVolume },
				isOpen: true,
			});
		},
		[],
	);

	const handleAvailableFiltersChange = useCallback(
		(filters: TAvailabilityFilter[]) => {
			setAvailableFilters(filters);
			setFetchingData(false);

			const nonAllFilters = filters.filter(
				dateFilter => dateFilter !== 'all',
			);

			if (nonAllFilters.length) {
				trackEvent({
					eventName: ANALYTICS_EVENTS.DATE_FILTER_PILL_SHOWN,
					[ANALYTICS_PROPERTIES.FILTER_TYPE]: nonAllFilters
						.map(dateFilter => dateFilter.toLocaleUpperCase())
						.join(', '),
				});
			}
		},
		[],
	);

	const handleFilterChange = useCallback((filter: TAvailabilityFilter) => {
		setProductFilter(filter as ECollectionCardFilter);
		scheduleIdleTask(() =>
			trackEvent({
				eventName: ANALYTICS_EVENTS.DATE_FILTER_APPLIED,
				[ANALYTICS_PROPERTIES.DATE_SELECTED]: filter,
			}),
		);
	}, []);

	const handleScrollToExperiencesSection = useCallback(() => {
		if (experiencesSectionRef.current) {
			const offset = 24;
			const elementPosition =
				experiencesSectionRef.current.getBoundingClientRect().top;
			const offsetPosition =
				elementPosition + window.pageYOffset - offset;

			setTimeout(() => {
				window.scrollTo({
					top: offsetPosition - offset,
					behavior: 'smooth',
				});
			}, 150);
		}
	}, []);

	const { showFloatingActionButton, trackViewAllExperiencesCTA } =
		useFloatingActionButton(experiencesSectionRef, {
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: cityDisplayName,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
			[ANALYTICS_PROPERTIES.PLATFORM_NAME]: PLATFORM_NAME.MOBILE,
		});

	const similarCollectionsHeading = useMemo(
		() =>
			String(
				intl.formatMessage(
					'TOP_ATTRACTION.SIMILAR_COLLECTION',
					cityDisplayName,
				),
			),
		[cityDisplayName, intl],
	);

	const belowFoldSections = useMemo(
		() =>
			getMobileSections({
				similarCollectionsHeading,
				cityCode,
				isDayTripCollection,
				shouldShowBlogSection,
				secondaryCityCode: validSecondaryCityCode,
				intl,
			}),
		[
			similarCollectionsHeading,
			cityCode,
			isDayTripCollection,
			shouldShowBlogSection,
			validSecondaryCityCode,
			intl,
		],
	);

	const styles = collectionsPageRecipe();

	return (
		<Box className={styles.root}>
			<FloatingActionButton
				isVisible={showFloatingActionButton}
				buttonText={intl.t('CPEX_VIEW_ALL')}
				targetSectionRef={experiencesSectionRef}
				onTrackCTA={trackViewAllExperiencesCTA}
				size='small'
				scrollTopOffset={24}
				scrollDelay={150}
			/>

			<MastheadSection
				collectionId={String(id)}
				onReadMoreClick={() => setShowDescription(true)}
				secondaryCityCode={validSecondaryCityCode}
			/>

			<Conditional if={showDescription}>
				<CollectionDescriptionSwipesheet
					label={collectionDisplayName}
					description={subtext ?? ''}
					onClose={() => setShowDescription(false)}
					onCtaClick={handleScrollToExperiencesSection}
				/>
			</Conditional>

			<Box
				className={styles.revampedCardSection}
				ref={experiencesSectionRef as any}
			>
				<DateFilters
					selectedFilter={productFilter}
					availableFilters={availableFilters}
					isLoading={fetchingData}
					onFilterChange={handleFilterChange}
				/>

				<ProductCardsSection
					collectionId={String(id)}
					isMobile
					{...(hasValidHighlightedTGID && {
						highlightedProductId: highlightTGID,
					})}
					disableRatingsLabel={!ratingsInfo.showLabel}
					availabilityFilter={productFilter}
					onInfoClick={handleProductCardInfoClick}
					onAvailableFiltersChange={handleAvailableFiltersChange}
					isBot={isBot}
				/>
				<ProductDetailsSwipeSheet
					productId={productSwipeSheetState.productId}
					lang={lang as TLanguageCode}
					open={productSwipeSheetState.isOpen}
					setOpen={isOpen =>
						setProductSwipeSheetState(prev => ({
							...prev,
							isOpen,
						}))
					}
					trackingContext={productSwipeSheetState.tracking}
				/>
			</Box>

			<BelowFoldSections
				sections={belowFoldSections}
				collectionId={String(id)}
				isMobile={true}
				fetchRef={collectionPoisFetchRef}
				lang={lang}
				className={styles.belowFoldWrapper}
			/>

			<Conditional if={payloadBlocks?.length}>
				<LazyComponent placeHolderHeight='24rem'>
					<Blocks blocks={payloadBlocks} />
				</LazyComponent>
			</Conditional>

			<Conditional if={lang === 'en' && !hideHeadoutCarousel}>
				<LazyComponent placeHolderHeight='417px'>
					<HowHOWorksCarouselSlice
						isMobile
						sectionViewedEvent={
							ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED
						}
					/>
				</LazyComponent>
			</Conditional>

			<LazyComponent
				className={cx(
					styles.breadCrumbWrapper,
					isExternalWhitelabelHost && whitelabelBreadCrumbStyle,
				)}
			>
				<BreadCrumb
					linkTexts={linkTexts}
					linkUrls={linkUrls}
					isMobile
				/>
			</LazyComponent>

			<LazyComponent>
				<DownloadSection />
			</LazyComponent>
			<LazyComponent>
				<WhyHeadoutStrip variant='collectionsPage' />
			</LazyComponent>
		</Box>
	);
};

export default CollectionsPage;
