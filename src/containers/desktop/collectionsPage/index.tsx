import { useCallback, useEffect, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import type { TCollectionMedia } from 'Zustand/entityTypes/collection';
import { shallow } from 'zustand/shallow';
import { getCityByCode, getCurrentCity } from 'Zustand/slices/cities/utils';
import { getCollectionBasicInfoById } from 'Zustand/slices/collectionBasicInfo';
import { getProductById } from 'Zustand/slices/product';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import { Box } from '@headout/eevee';

import {
	BelowFoldSections,
	getDesktopSections,
} from 'Containers/common/collectionsPage/components/belowFoldSections';
import { MastheadSection } from 'Containers/common/collectionsPage/components/mastheadSection';

import BreadCrumb from 'Components/common/breadCrumb';
import Conditional from 'Components/common/conditional';
import LazyComponent from 'Components/common/lazyComponent';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFloatingActionButton } from 'Hooks/useFloatingActionButton';
import { usePopupTracking } from 'Hooks/usePopupTracking';
import {
	sendVariableToDataLayer,
	storeLastVisitedCollection,
} from 'Utils/analytics';
import {
	getBreadcrumbsForCollectionPage,
	isValidUTM,
} from 'Utils/collectionsUtils';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { isBlogSupportedLang } from 'Utils/gen';
import { isBot as isBotSelector } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ECollectionType } from 'ReduxTypes/collection';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PLATFORM_NAME,
} from 'Constants/analytics';
import { DEFAULT_LANG, PAGE_TYPE } from 'Constants/constants';

import { collectionsPageRecipe } from './styles';
import type { TCollectionsPageProps } from './types';

const Blocks = dynamic(
	() =>
		import(
			/* webpackChunkName: 'Blocks' */ 'Components/common/longformBlocks'
		),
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
const ProductCardsSection = dynamic(() =>
	import(
		/* webpackChunkName: "productCardsSection" */ 'Containers/common/collectionsPage/components/productCardsSection'
	).then(mod => mod.ProductCardsSection),
);

const HowHOWorksCarouselSlice = dynamic(() =>
	import(
		/* webpackChunkName: "howHOWorksCarouselSlice" */ 'Components/common/howHOWorksCarouselSlice'
	).then(mod => mod.default),
);

const DownloadAppSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "downloadAppSection" */ 'Components/common/downloadAppSection'
		),
);

const CollectionsPage = ({
	id,
	collectionType,
	lang,
	payloadLongFormContent,
	query,
	hideHeadoutCarousel = false,
	hideDownloadSection = false,
}: TCollectionsPageProps) => {
	const intl = useIntlAdapter();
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
		medias,
		showProductCardsRatingsLabel,
	} = collectionsInfo;

	const cityCode = validSecondaryCityCode || primaryCity?.code;
	const ratingsInfo = {
		count: ratings?.count || 0,
		value: ratings?.value || 0,
		showLabel: showProductCardsRatingsLabel ?? true,
	};
	const hasVideos = useMemo(
		() =>
			medias?.some((m: TCollectionMedia) => m.type === 'VIDEO') ?? false,
		[medias],
	);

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
	const { payloadData } = payloadLongFormContent || {};
	const payloadBlocks = payloadData?.data?.content?.blocks;

	useEffect(() => {
		if (trackedCollectionIdRef.current === id) return;
		trackedCollectionIdRef.current = id;

		return scheduleIdleTask(() => {
			storeLastVisitedCollection(collectionsInfo);
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.IS_VIDEO_PRESENT,
				value: Boolean(hasVideos),
			});
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps -- collectionsInfo is stable when id matches
	}, [id, hasVideos]);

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

	const { showFloatingActionButton, trackViewAllExperiencesCTA } =
		useFloatingActionButton(experiencesSectionRef, {
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]: collectionDisplayName,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
			[ANALYTICS_PROPERTIES.PLATFORM_NAME]: PLATFORM_NAME.DESKTOP,
		});

	const { setShowDescription } = usePopupTracking({
		collectionId: id,
		collectionName: collectionDisplayName,
		isMobile: false,
	});

	const shouldShowBlogSection = isBlogSupportedLang(lang);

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
			getDesktopSections({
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

	const styles = collectionsPageRecipe({ isDayTripCollection });

	return (
		<>
			<Box className={styles.root}>
				<FloatingActionButton
					targetSectionRef={experiencesSectionRef}
					onTrackCTA={trackViewAllExperiencesCTA}
					isVisible={showFloatingActionButton}
					buttonText={intl.t('CPEX_VIEW_ALL')}
					size='medium'
				/>

				<MastheadSection
					collectionId={String(id)}
					onReadMoreClick={() => setShowDescription(true)}
					secondaryCityCode={validSecondaryCityCode}
				/>

				<Box ref={experiencesSectionRef as any}>
					<ProductCardsSection
						collectionId={String(id)}
						isMobile={false}
						highlightedProductId={
							hasValidHighlightedTGID ? highlightTGID : undefined
						}
						disableRatingsLabel={!ratingsInfo.showLabel}
						isBot={isBot}
					/>
				</Box>

				<BelowFoldSections
					sections={belowFoldSections}
					collectionId={String(id)}
					isMobile={false}
					fetchRef={collectionPoisFetchRef}
					lang={lang}
					className={styles.belowFoldWrapper}
				/>

				<Conditional if={payloadBlocks?.length}>
					<LazyComponent placeHolderHeight='24rem'>
						<Blocks blocks={payloadBlocks} />
					</LazyComponent>
				</Conditional>

				<Conditional if={lang === DEFAULT_LANG && !hideHeadoutCarousel}>
					<LazyComponent placeHolderHeight='417px'>
						<HowHOWorksCarouselSlice
							sectionViewedEvent={
								ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED
							}
						/>
					</LazyComponent>
				</Conditional>

				<LazyComponent>
					<Box className={styles.breadCrumbWrapper}>
						<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
					</Box>
				</LazyComponent>
			</Box>
			<Conditional if={!hideDownloadSection}>
				<LazyComponent>
					<DownloadAppSection />
				</LazyComponent>
			</Conditional>
		</>
	);
};

export default CollectionsPage;
