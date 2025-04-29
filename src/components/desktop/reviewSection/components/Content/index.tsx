import { Suspense, useCallback } from 'react';
import dynamic from 'next/dynamic';

import { Button, Text } from '@headout/eevee';
import { EmptyState as ReviewEmptyState } from '@headout/espeon/components/ReviewSection/component/EmptyState';
import { Filters as ReviewFilterAndSorter } from '@headout/espeon/components/ReviewSection/component/Filters';
import { EReviewRatingFilter } from '@headout/espeon/types';

import Conditional from 'Components/common/conditional';
import RatingBar from 'Components/common/ratingBar';
import RatingsStarsAndAverage from 'Components/common/ratingsStarsAndAverage';
import ReviewElement from 'Components/common/reviewElement';
import TravelerMedia from 'Components/common/travelerMediaTiles';
import TrustOverlay from 'Components/common/TrustElements/Overlay';
import { useReviews } from 'Components/desktop/reviewSection/hooks/useReviews';

import { trackEvent } from 'Utils/analytics';
import { getRatingFilterLabel, getSortTypeLabel } from 'Utils/reviewUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { DEFAULT_TOP_REVIEWS_COUNT } from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	buttonWrapper,
	divider,
	Ratings,
	RatingsGraph,
	ReviewElementsWrapper,
	reviewsHeading,
	Wrapper,
} from './styles';
import type { TReviewContentProps } from './types';

const AggregatedCountries = dynamic(
	() =>
		import(
			/* webpackChunkName: 'AggregatedCountries' */ 'Components/common/aggregatedCountries'
		),
);

const ReviewContent = ({
	collapsed,
	isPopUp,
	id,
	userReviews,
	initialShowCount,
	product,
	reviewCountries,
	travelerMediaData,
	fetchTravelerMedia,
	lang,
	compactHeader,
	showPopup,
	totalReviews,
	onShowAllClick,
	modalRef,
	onReviewFilterChange,
	onReviewSortChange,
	onMediaFilterChange,
	onReviewsDataChange,
	initialMediaFilter,
	initialReviewSortType,
	initialReviewRatingFilter,
}: TReviewContentProps) => {
	const { reviewsDetails } = product;
	const { ratingsCount, ratingsSplit, averageRating, displayConfig } =
		reviewsDetails;
	const { exposeRatings, exposeLoadMore, exposeFiltering, exposeSorting } =
		displayConfig;

	const {
		showCount,
		reviews,
		reviewRatingFilter,
		reviewSortType,
		hasMediaFilter,
		offset,
		isFetching,
		onShowMoreClick,
		getProcessedReviews,
		handleFilterChange,
		handleSortChange,
		resetFilters,
		ratingData,
	} = useReviews({
		id,
		initialReviews: userReviews,
		initialShowCount,
		product,
		ratingsSplit,
		onReviewFilterChange,
		onReviewSortChange,
		onMediaFilterChange,
		onReviewsDataChange,
		initialMediaFilter,
		initialReviewSortType,
		initialReviewRatingFilter,
	});

	const ratingBarComps: React.ReactNode[] = [];

	Object.keys(ratingData)
		.reverse()
		.forEach(ratingStr => {
			const rating = Number(ratingStr);
			const count = Number(ratingData[ratingStr as any]);

			if (rating === 0) {
				return;
			}
			ratingBarComps.push(
				<RatingBar
					key={rating}
					rating={rating}
					count={count}
					totalCount={ratingsCount}
				/>,
			);
		});

	const getReviewSectionComps = useCallback(
		(showCount = initialShowCount) =>
			getProcessedReviews(showCount).map((userReview: any) => (
				<ReviewElement
					key={userReview.id}
					currentLanguage={lang}
					compactHeader={compactHeader}
					isPartner={userReview.source === 'PARTNER'}
					{...userReview}
				/>
			)),
		[reviews],
	);

	const handleShowAllClick = (e: any) => {
		e.stopPropagation();
		onShowAllClick?.();
		modalRef.current?.open();
	};

	const showReviews = userReviews && userReviews.length > 0;

	return (
		<Wrapper $isPopup={isPopUp}>
			<TrustOverlay isDesktop />

			<Conditional if={exposeRatings}>
				<Ratings
					$hideBottomBorder={
						!userReviews?.length ||
						!!reviewCountries?.countries?.length
					}
				>
					<RatingsStarsAndAverage
						ratingsCount={ratingsCount}
						averageRating={averageRating}
					/>

					<RatingsGraph data-qa-marker='ratings-graph'>
						{ratingBarComps}
					</RatingsGraph>
				</Ratings>
			</Conditional>

			<Conditional
				if={
					!!reviewCountries?.countries?.length &&
					reviewCountries.countries.length > 5
				}
			>
				<AggregatedCountries reviewCountries={reviewCountries!} />
			</Conditional>

			<Conditional if={travelerMediaData}>
				<TravelerMedia
					{...travelerMediaData!}
					lang={lang}
					tgid={id}
					fetchReviews={fetchTravelerMedia}
					isDesktop
				/>
			</Conditional>

			<Conditional if={showReviews}>
				<div className={divider} />
				<Text
					textStyle={'Semantics/Heading/Regular'}
					className={reviewsHeading}
				>
					{strings.REVIEW_SECTION.REVIEW_SECTION_HEADER}
				</Text>

				<Conditional if={exposeSorting || exposeFiltering}>
					<Suspense>
						<ReviewFilterAndSorter
							currentSortType={reviewSortType}
							currentRatingFilter={reviewRatingFilter}
							showOnlyReviewsWithMedia={hasMediaFilter}
							displayConfig={displayConfig}
							isDesktop
							onSortTypeChange={sortType => {
								handleSortChange(sortType);
								trackEvent({
									eventName:
										ANALYTICS_EVENTS.REVIEW_SORT_BY_CLICKED,
									[ANALYTICS_PROPERTIES.SORTING_CRITERA]:
										sortType,
									[ANALYTICS_PROPERTIES.TGID]: id,
									[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
									[ANALYTICS_PROPERTIES.PLATFORM_NAME]:
										'Desktop',
									[ANALYTICS_PROPERTIES.NUMBER_OF_REVIEWS]:
										reviews.length,
									[ANALYTICS_PROPERTIES.AVERAGE_RATING]:
										averageRating,
								});
							}}
							onFilterChange={({ rating, withImages }) => {
								const index = Object.values(
									EReviewRatingFilter,
								).findIndex(
									currRating => currRating === rating,
								);

								if (reviewRatingFilter !== rating) {
									trackEvent({
										eventName:
											ANALYTICS_EVENTS.REVIEW_FILTER_CLICKED,
										[ANALYTICS_PROPERTIES.FILTER_CRITERIA]:
											getRatingFilterLabel(index),
										[ANALYTICS_PROPERTIES.TGID]: id,
										[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
										[ANALYTICS_PROPERTIES.PLATFORM_NAME]:
											'Desktop',
										[ANALYTICS_PROPERTIES.NUMBER_OF_REVIEWS]:
											reviews.length,
										[ANALYTICS_PROPERTIES.AVERAGE_RATING]:
											averageRating,
									});
								}

								if (withImages !== hasMediaFilter)
									trackEvent({
										eventName:
											ANALYTICS_EVENTS.REVIEW_FILTER_CLICKED,
										[ANALYTICS_PROPERTIES.FILTER_CRITERIA]:
											'With Images',
										[ANALYTICS_PROPERTIES.TGID]: id,
										[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
										[ANALYTICS_PROPERTIES.PLATFORM_NAME]:
											'Desktop',
										[ANALYTICS_PROPERTIES.NUMBER_OF_REVIEWS]:
											reviews.length,
										[ANALYTICS_PROPERTIES.AVERAGE_RATING]:
											averageRating,
										[ANALYTICS_PROPERTIES.IS_SELECTED]:
											withImages,
									});

								handleFilterChange({ rating, withImages });
							}}
							labels={strings.REVIEW_SECTION}
							getRatingFilterLabel={getRatingFilterLabel}
							getSortTypeLabel={getSortTypeLabel}
						/>
					</Suspense>
				</Conditional>
				<Conditional if={reviews && reviews.length > 0}>
					<>
						<ReviewElementsWrapper>
							{getReviewSectionComps(
								isPopUp
									? showCount
									: showPopup
									? initialShowCount
									: showCount,
							)}
						</ReviewElementsWrapper>
						<Conditional
							if={
								showCount >= DEFAULT_TOP_REVIEWS_COUNT &&
								showCount < totalReviews &&
								offset !== null &&
								exposeLoadMore
							}
						>
							{collapsed ? (
								<div className={buttonWrapper}>
									<Button
										as='button'
										variant='secondary'
										btnType='black'
										primaryText={
											strings.RP_SHOW_ALL_REVIEWS
										}
										onClick={handleShowAllClick}
										data-qa-marker='show-all-reviews-button'
										data-qa-id='show-all-reviews-button'
									/>
								</div>
							) : (
								<div className={buttonWrapper}>
									<Button
										as='button'
										variant='secondary'
										btnType='black'
										primaryText={strings.PPPR_SHOW_MORE_CTA}
										onClick={onShowMoreClick}
										data-qa-marker='show-more-reviews-button'
										data-qa-id='show-more-reviews-button'
										state={
											isFetching ? 'loading' : 'default'
										}
									/>
								</div>
							)}
						</Conditional>
					</>
				</Conditional>
				<Conditional
					if={
						(!reviews || reviews.length === 0) &&
						(exposeSorting || exposeFiltering)
					}
				>
					<ReviewEmptyState
						labels={strings.REVIEW_SECTION}
						onClick={resetFilters}
					/>
				</Conditional>
			</Conditional>
		</Wrapper>
	);
};

export default ReviewContent;
