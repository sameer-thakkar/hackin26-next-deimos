import { useEffect, useMemo, useRef } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import ChildCollectionSection from 'Containers/common/entertainmentCollectionPage/components/childCollectionSection';
import TopShows from 'Containers/common/entertainmentCollectionPage/components/topShows';

import Conditional from 'Components/common/conditional';
import CuratedCollectionHeader from 'Components/common/curatedCollectionHeader';
import type { TCuratedCollectionHeaderProps } from 'Components/common/curatedCollectionHeader/types';
import LazyComponent from 'Components/common/lazyComponent';
import ReviewSection from 'Components/common/reviewSection';
// Static imports to prevent flickering in first fold
import DesktopSectionsTabCarousel from 'Components/desktop/sectionsTabCarousel';
import MobileSectionsTabCarousel from 'Components/mobile/sectionsTabCarousel';

import useOnScreen from 'Hooks/useOnScreen';
import { usePopupTracking } from 'Hooks/usePopupTracking';
import { trackPageView, trackSectionViews } from 'Utils/analytics';
import { getSectionContainerId } from 'Utils/cityUtils';
import { mapStateToProps } from 'Utils/entertainmentCollectionUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCollectionCitiesRanking,
	getCollectionReviews,
	getCurrentCity,
} from 'Utils/stateUtils';

import type { TCollectionSection } from 'ReduxTypes/collection';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';
import {
	COLLECTION_TYPE,
	LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { SCROLL_OFFSET } from './constants';
import { entertainmentCollectionPageRecipe } from './styles';
import type { TEntertainmentCollectionPageProps } from './types';
import { parseCarouselSection } from './utils';

const CollectionBelowFoldSectionsDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "collection-below-fold-sections-desktop" */ 'Components/desktop/collectionBelowFoldSectionsDesktop'
		),
);
const CollectionReviewsModal = dynamic(
	() =>
		import(
			/* webpackChunkName: "collection-reviews-modal" */ 'Components/desktop/collectionReviewsModal'
		),
	{
		ssr: false,
	},
);
const CollectionBelowFoldSectionsMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "collection-below-fold-sections-mobile" */ 'Components/mobile/collectionBelowFoldSectionsMobile'
		),
);
const CollectionReviewsSwipesheet = dynamic(
	() =>
		import(
			/* webpackChunkName: "collection-reviews-swipesheet" */ 'Components/mobile/collectionReviewsSwipesheet'
		),
	{
		ssr: false,
	},
);
const CollectionDescriptionSwipesheet = dynamic(
	() =>
		import(
			/* webpackChunkName: "collection-description-swipesheet" */ 'Components/mobile/collectionDescriptionSwipesheet'
		),
);

const EntertainmentCollectionPage = (
	props: TEntertainmentCollectionPageProps,
) => {
	const topShowsSectionId = getSectionContainerId({
		type: LAZY_COMPONENT_SECTION_WRAPPER_PREFIX,
		title: strings.ENTERTAINMENT_COLLECTIONS.TOP_SHOWS,
	});
	const isDesktop = PlatformUtils.isDesktop();
	const showSectionTabsRef = useRef<HTMLDivElement>(null);
	const collectionWrapperRef = useRef<HTMLDivElement>(null);
	const shouldShowSectionTabs = useOnScreen({
		ref: showSectionTabsRef,
		options: {
			threshold: 0,
		},
	});
	const {
		helmetFunctions,
		collectionsInfo,
		lang,
		onOverrideLazyload,
		id: collectionId,
		payloadLongFormContent,
	} = props;

	const city = useSelector(getCurrentCity);
	const { cityCode } = city ?? {};
	const { hasReviews, collectionRanking } = useSelector(state => {
		const reviewData = getCollectionReviews(state, collectionId);
		const citiesRanking = getCollectionCitiesRanking(state, cityCode);
		const collectionRank = citiesRanking?.findIndex(
			(rank: number) => rank === Number(collectionId),
		);

		return {
			hasReviews: !!(
				reviewData?.reviews && reviewData?.reviews.length > 0
			),
			collectionRanking: {
				rank: collectionRank + 1,
				totalCount: citiesRanking?.length,
			},
		};
	});

	const {
		displayName: collectionDisplayName,
		subtext,
		heroImageUrl,
		ratingsInfo,
		videos,
		collectionSectionProductMap,
	} = collectionsInfo;

	const {
		showReviews: showReviewsPopup,
		setShowReviews: setShowReviewsPopup,
		showDescription,
		setShowDescription,
	} = usePopupTracking({
		collectionId,
		collectionName: collectionDisplayName,
		isMobile: false,
	});

	const carouselSections = useMemo(
		() =>
			parseCarouselSection(
				collectionSectionProductMap.CAROUSEL as TCollectionSection[],
			),
		[collectionSectionProductMap.CAROUSEL],
	);
	const firstFoldChildCollectionSection = carouselSections.slice(1, 4); // First 3 elements appear above review section
	const secondFoldChildCollectionSection = carouselSections.slice(4); // Remaining elements appear below review section

	const commonHeaderProps: TCuratedCollectionHeaderProps = {
		id: Number(collectionId),
		poiCount: 0,
		displayName: collectionDisplayName,
		subtext,
		image: heroImageUrl,
		video: videos[0]?.url,
		ratingsInfo,
		hasReviews,
		collectionRanking,
		cityCode,
		onReviewsClick: () => setShowReviewsPopup(true),
		onReadMoreClick: () => setShowDescription(true),
	};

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
		trackPageView({
			pageType: PAGE_TYPE.COLLECTION,
			'Layout Type': COLLECTION_TYPE.ENTERTAINMENT,
		});
	}, []);

	const styles = entertainmentCollectionPageRecipe();

	return (
		<div className={styles.root} ref={collectionWrapperRef}>
			<HelmetUtilities {...helmetFunctions} />
			<div className={styles.contentWrapper} ref={showSectionTabsRef}>
				<div className={styles.collectionHeaderContainer}>
					<CuratedCollectionHeader {...commonHeaderProps} />
				</div>
				<Conditional if={hasReviews && showReviewsPopup && isDesktop}>
					<CollectionReviewsModal
						collectionId={collectionId}
						showModal={showReviewsPopup}
						onClose={() => setShowReviewsPopup(false)}
					/>
				</Conditional>
				<Conditional if={!isDesktop && showDescription}>
					<CollectionDescriptionSwipesheet
						label={collectionDisplayName}
						description={subtext}
						onClose={() => setShowDescription(false)}
						onCtaClick={scrollToTopShows}
					/>
				</Conditional>
				<Conditional if={!isDesktop}>
					<CollectionReviewsSwipesheet
						collectionId={collectionId}
						open={showReviewsPopup}
						setOpen={setShowReviewsPopup}
						onCtaClick={scrollToTopShows}
						containerRef={collectionWrapperRef}
					/>
				</Conditional>

				<Conditional if={carouselSections.length > 0}>
					<Conditional if={isDesktop}>
						<DesktopSectionsTabCarousel
							sectionTabInfos={carouselSections}
							resetAtTop
							topOffset={SCROLL_OFFSET.dweb}
							showIcons
							onOverrideLazyload={onOverrideLazyload}
							wrapperClassName={styles.sectionsTabCarouselWrapper}
							hide={!shouldShowSectionTabs}
						/>
					</Conditional>
					<Conditional if={!isDesktop}>
						<MobileSectionsTabCarousel
							sectionTabsInfo={carouselSections}
							resetAtTop
							topOffset={SCROLL_OFFSET.mweb}
							onOverrideLazyload={onOverrideLazyload}
							showIcons
							intersectionObserverOptions={{
								threshold: 0,
							}}
							wrapperClassName={styles.sectionsTabCarouselWrapper}
							hide={!shouldShowSectionTabs}
						/>
					</Conditional>
				</Conditional>
				<div className={styles.contentContainer}>
					<TopShows
						collectionId={collectionId}
						lang={lang}
						isMobile={!isDesktop}
						rank={1}
						sectionId={topShowsSectionId}
					/>
					<div className={styles.childCollectionsContainer}>
						{firstFoldChildCollectionSection.map(
							(section, index) => (
								<LazyComponent
									key={`child-collection-section-${section.lazyContainerId}`}
									id={section.lazyContainerId}
									placeHolderHeight={
										isDesktop ? '474px' : '428px'
									}
								>
									<ChildCollectionSection
										sectionData={section}
										isMobile={!isDesktop}
										lang={lang}
										rank={index + 2} // 1 is for top shows
									/>
								</LazyComponent>
							),
						)}
					</div>
				</div>
				<div className={styles.reviewSectionContainer}>
					<ReviewSection
						collectionId={collectionId}
						lang={lang}
						isMobile={!isDesktop}
						onScrollIntoView={trackSectionViews(
							ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
							COLLECTION_PAGE.REVIEWS,
						)}
					/>
				</div>
				<div className={styles.contentContainer}>
					<div className={styles.childCollectionsContainer}>
						{secondFoldChildCollectionSection.map(
							(section, index) => (
								<LazyComponent
									key={`child-collection-section-${section.lazyContainerId}`}
									id={section.lazyContainerId}
									placeHolderHeight={
										isDesktop ? '474px' : '428px'
									}
								>
									<ChildCollectionSection
										sectionData={section}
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
					</div>
				</div>
			</div>
			<Conditional if={isDesktop}>
				<CollectionBelowFoldSectionsDesktop
					collectionId={collectionId}
					lang={lang}
					payloadLongFormContent={payloadLongFormContent}
					consumer='entertainmentCollection'
				/>
			</Conditional>
			<Conditional if={!isDesktop}>
				<CollectionBelowFoldSectionsMobile
					collectionId={collectionId}
					lang={lang}
					payloadLongFormContent={payloadLongFormContent}
					consumer='entertainmentCollection'
				/>
			</Conditional>
		</div>
	);
};

export default connect(mapStateToProps)(EntertainmentCollectionPage);
