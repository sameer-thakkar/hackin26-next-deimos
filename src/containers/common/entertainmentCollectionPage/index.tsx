import { useEffect, useMemo, useRef } from 'react';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { getSectionMetadataByName } from 'Zustand/slices/collectionSectionsMetadata/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { Box } from '@headout/eevee';

import { MastheadSection } from 'Containers/common/collectionsPage/components/mastheadSection';
import { getBreadcrumbsForCollection } from 'Containers/common/collectionsPage/utils';
import { ChildCollectionSectionSkeleton } from 'Containers/common/entertainmentCollectionPage/components/childCollectionSection/ChildCollectionSectionSkeleton';
import { SectionsTabCarousel } from 'Containers/common/entertainmentCollectionPage/components/sectionsTabCarousel';

import Conditional from 'Components/common/conditional';
import LazyComponent from 'Components/common/lazyComponent';

import { usePopupTracking } from 'Hooks/usePopupTracking';
import { trackPageView } from 'Utils/analytics';
import { getSectionContainerId } from 'Utils/cityUtils';
import { scheduleIdleTask } from 'Utils/deferUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentCity } from 'Utils/stateUtils';

import { setLazyOverride } from 'Thunks/app';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	COLLECTION_TYPE,
	LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
	PAGE_TYPE,
} from 'Constants/constants';

import {
	ENTERTAINMENT_BELOW_FOLD_CONTENT_WRAPPER_ID,
	ENTERTAINMENT_COLLECTION_PAGE_FIRST_FOLD_SECTIONS_COUNT,
	ENTERTAINMENT_COLLECTION_TOP_SHOWS_SECTION_NAME,
	SCROLL_OFFSET,
} from './constants';
import { entertainmentCollectionPageRecipe } from './styles';
import type { TEntertainmentCollectionPageProps } from './types';

const TopShows = dynamic(() =>
	import(
		/* webpackChunkName: "collection-top-shows" */ 'Containers/common/entertainmentCollectionPage/components/topShows'
	).then(mod => mod.TopShows),
);
const ChildCollectionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "collection-child-collection-section" */ 'Containers/common/entertainmentCollectionPage/components/childCollectionSection'
		).then(mod => mod.ChildCollectionSection),
	{
		loading: () => <ChildCollectionSectionSkeleton />,
	},
);
const CollectionDescriptionSwipesheet = dynamic(
	() =>
		import(
			/* webpackChunkName: "collection-description-swipesheet" */ 'Components/mobile/collectionDescriptionSwipesheet'
		),
);

const BelowFoldContent = dynamic(() =>
	import(
		/* webpackChunkName: "below-fold-content" */ 'Containers/common/entertainmentCollectionPage/components/belowFoldContent'
	).then(mod => mod.BelowFoldContent),
);

const CollectionReviewsSection = dynamic(() =>
	import(
		/* webpackChunkName: "collection-reviews-section" */ 'Containers/common/collectionsPage/components/reviewsSection/CollectionReviewsSection'
	).then(mod => mod.CollectionReviewsSection),
);

const EntertainmentCollectionPage = (
	props: TEntertainmentCollectionPageProps,
) => {
	const dispatch = useDispatch<any>();
	const isDesktop = PlatformUtils.isDesktop();
	const collectionWrapperRef = useRef<HTMLDivElement>(null);
	const collectionsInfo = useZStore(
		state => state.collections[String(props.id)],
	);

	const {
		helmetFunctions,
		lang,
		id: collectionId,
		payloadLongFormContent,
	} = props;

	const onOverrideLazyload = useMemo(
		() => () => dispatch(setLazyOverride()),
		[dispatch],
	);

	const {
		displayName: collectionDisplayName,
		content: { subtext } = {},
		primaryCity,
	} = collectionsInfo ?? {};

	// Get only required city fields for breadcrumbs
	const city = useSelector((state: any) => {
		const c = getCurrentCity(state);
		return { displayName: c?.displayName, urlSlugs: c?.urlSlugs };
	}, shallowEqual);

	// Generate breadcrumbs
	const { linkTexts, linkUrls } = useMemo(
		() =>
			getBreadcrumbsForCollection({
				collection: collectionsInfo as any,
				cityDisplayName: city.displayName,
				cityUrlSlugs: city.urlSlugs || [],
				lang,
			}),
		[collectionsInfo, city.displayName, city.urlSlugs, lang],
	);

	const { showDescription, setShowDescription } = usePopupTracking({
		collectionId,
		collectionName: collectionDisplayName,
		isMobile: false,
	});

	// Get sectionsMetadata from Zustand
	const sectionsMetadata = useZStore(
		state => state.collectionSectionsMetadata[collectionId],
	);

	// Get TOP_SHOWS section metadata from store (for endpoint-based loading)
	// Only render TopShows if metadata exists from API
	const topShowsSectionMetadata = useZStore(state =>
		getSectionMetadataByName(
			state,
			collectionId,
			ENTERTAINMENT_COLLECTION_TOP_SHOWS_SECTION_NAME,
		),
	);

	// Generate sectionId for TOP_SHOWS using displayName from API to match tab carousel
	const topShowsSectionId = useMemo(
		() =>
			topShowsSectionMetadata?.displayName
				? getSectionContainerId({
						type: LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
						title: topShowsSectionMetadata.displayName,
				  })
				: undefined,
		[topShowsSectionMetadata?.displayName],
	);

	// Filter out TOP_SHOWS from sections and split into first fold and second fold
	const filteredSections = useMemo(
		() =>
			sectionsMetadata?.filter(
				section =>
					section.name !==
					ENTERTAINMENT_COLLECTION_TOP_SHOWS_SECTION_NAME,
			) || [],
		[sectionsMetadata],
	);

	const firstFoldChildCollectionSection = useMemo(
		() =>
			filteredSections.slice(
				0,
				ENTERTAINMENT_COLLECTION_PAGE_FIRST_FOLD_SECTIONS_COUNT,
			),
		[filteredSections],
	);

	const secondFoldChildCollectionSection = useMemo(
		() =>
			filteredSections.slice(
				ENTERTAINMENT_COLLECTION_PAGE_FIRST_FOLD_SECTIONS_COUNT,
			),
		[filteredSections],
	);

	const scrollToTopShows = () => {
		const topShowsSection = document.querySelector(`#${topShowsSectionId}`);
		const scrollOffset = isDesktop
			? SCROLL_OFFSET.dweb
			: SCROLL_OFFSET.mweb;

		if (topShowsSection) {
			const rect = topShowsSection.getBoundingClientRect();
			const scrollPosition = window.scrollY + rect.top - scrollOffset;
			window.scrollTo({
				top: scrollPosition,
				behavior: 'smooth',
			});
		}
	};

	useEffect(() => {
		const track = () => {
			trackPageView({
				pageType: PAGE_TYPE.COLLECTION,
				[ANALYTICS_PROPERTIES.LAYOUT_TYPE]:
					COLLECTION_TYPE.ENTERTAINMENT,
			});
		};

		return scheduleIdleTask(track);
	}, []);

	const styles = entertainmentCollectionPageRecipe();

	return (
		<Box className={styles.root} ref={collectionWrapperRef as any}>
			<HelmetUtilities {...helmetFunctions} />
			<Box className={styles.contentWrapper}>
				<Box className={styles.collectionHeaderContainer}>
					<MastheadSection
						collectionId={collectionId}
						onReadMoreClick={() => setShowDescription(true)}
					/>
				</Box>
				<Conditional if={!isDesktop && showDescription}>
					<CollectionDescriptionSwipesheet
						label={collectionDisplayName}
						description={subtext ?? ''}
						onClose={() => setShowDescription(false)}
						onCtaClick={scrollToTopShows}
					/>
				</Conditional>

				<SectionsTabCarousel
					collectionId={collectionId}
					onOverrideLazyload={onOverrideLazyload}
					resetAtTop
					showIcons
					wrapperClassName={styles.sectionsTabCarouselWrapper}
					hide={false}
					topOffset={SCROLL_OFFSET}
					intersectionObserverOptions={{ threshold: 0 }}
				/>
				<Conditional
					if={!!topShowsSectionMetadata && !!topShowsSectionId}
				>
					<Box className={styles.contentContainer}>
						<TopShows
							collectionId={collectionId}
							sectionMetadata={topShowsSectionMetadata!}
							lang={lang}
							isMobile={!isDesktop}
							rank={1}
							sectionId={topShowsSectionId!}
						/>
					</Box>
				</Conditional>
				<Box className={styles.contentContainer}>
					<Box className={styles.childCollectionsContainer}>
						{firstFoldChildCollectionSection.map(
							(section, index) => (
								<LazyComponent
									key={`child-collection-section-${section.displayName}-${index}`}
									id={getSectionContainerId({
										type: LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
										title: section.displayName,
									})}
									loader={
										<ChildCollectionSectionSkeleton
											isMobile={!isDesktop}
										/>
									}
									// Render the first section eagerly on mweb to improve LCP,
									// since the first VerticalProductCard image is the LCP element.
									target={
										index === 0 && !isDesktop
											? 'NONE'
											: 'USER'
									}
								>
									<ChildCollectionSection
										collectionId={collectionId}
										sectionMetadata={section}
										isMobile={!isDesktop}
										lang={lang}
										rank={index + 2}
									/>
								</LazyComponent>
							),
						)}
					</Box>
				</Box>
				<Box className={styles.reviewSectionContainer}>
					<LazyComponent
						id='collection-reviews-section-wrapper'
						placeHolderHeight={isDesktop ? '28.75rem' : '28.125rem'}
					>
						<CollectionReviewsSection
							collectionId={collectionId}
							lang={lang}
							isMobile={!isDesktop}
						/>
					</LazyComponent>
				</Box>
				<Box className={styles.contentContainer}>
					<Box className={styles.childCollectionsContainer}>
						{secondFoldChildCollectionSection.map(
							(section, index) => (
								<LazyComponent
									key={`child-collection-section-${section.displayName}-${index}`}
									id={getSectionContainerId({
										type: LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
										title: section.displayName,
									})}
									loader={
										<ChildCollectionSectionSkeleton
											isMobile={!isDesktop}
										/>
									}
								>
									<ChildCollectionSection
										collectionId={collectionId}
										sectionMetadata={section}
										isMobile={!isDesktop}
										lang={lang}
										rank={
											index +
											2 +
											firstFoldChildCollectionSection.length
										}
									/>
								</LazyComponent>
							),
						)}
					</Box>
				</Box>
			</Box>
			<LazyComponent
				id={ENTERTAINMENT_BELOW_FOLD_CONTENT_WRAPPER_ID}
				placeHolderHeight={isDesktop ? '32rem' : '24rem'}
			>
				<BelowFoldContent
					collectionId={collectionId}
					isMobile={!isDesktop}
					payloadLongFormContent={payloadLongFormContent}
					collectionDisplayName={collectionDisplayName}
					primaryCityCode={primaryCity?.code}
					primaryCityDisplayName={primaryCity?.displayName}
					breadcrumbLinkTexts={linkTexts}
					breadcrumbLinkUrls={linkUrls}
				/>
			</LazyComponent>
		</Box>
	);
};

export default EntertainmentCollectionPage;
