import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import cookies from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import { Button, Text } from '@headout/eevee';
import type { TModalRef } from '@headout/espeon/components/common/Modal';
import { Modal } from '@headout/espeon/components/common/Modal';
import { EmptyState as ReviewEmptyState } from '@headout/espeon/components/ReviewSection/component/EmptyState';
import { Filters as ReviewFilterAndSorter } from '@headout/espeon/components/ReviewSection/component/Filters';
import { EReviewRatingFilter, EReviewSortType } from '@headout/espeon/types';
import { css as pixieCss } from '@headout/pixie/css';

import type { TReviewCountries } from 'Components/common/aggregatedCountries/interface';
import Conditional from 'Components/common/conditional';
import RatingBar from 'Components/common/ratingBar';
import RatingsStarsAndAverage from 'Components/common/ratingsStarsAndAverage';
import ReviewElement from 'Components/common/reviewElement';
import TravelerMedia from 'Components/common/travelerMediaTiles';
import type {
	TFetchReviewsCallback,
	TProps as TTravelerMediaProps,
} from 'Components/common/travelerMediaTiles/interface';
import TrustOverlay from 'Components/common/TrustElements/Overlay';

import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import {
	fetchFilteredReviews,
	getRatingFilterLabel,
	getSortTypeLabel,
} from 'Utils/reviewUtils';
import { getCurrentLanguageCode, getTravelerMedia } from 'Utils/stateUtils';

import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';
import type { TReviewMediasResponse } from 'ReduxTypes/review';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	DEFAULT_TOP_REVIEWS_COUNT,
	HSID_DEFAULT_VALUE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const AggregatedCountries = dynamic(
	() =>
		/* webpackChunkName: 'AggregatedCountries' */ import(
			'Components/common/aggregatedCountries'
		),
);

const Wrapper = styled.div<{ $isPopup?: boolean }>`
	width: ${({ $isPopup }) => ($isPopup ? '792px' : '100%')};
`;

const Ratings = styled.div<{ $hideBottomBorder?: boolean }>`
	padding: 1.25rem 0;
	display: flex;
	justify-content: space-between;
	${({ $hideBottomBorder }) =>
		!$hideBottomBorder &&
		css`
			border-bottom: 1px dashed ${colors.GREY.E2};
		`};
`;

const RatingsGraph = styled.div`
	font-weight: 400;
	padding-left: 2.5rem;
	flex: 1 1 auto;
	max-width: 28.375rem;
`;

const ReviewElementsWrapper = styled.div`
	width: 100%;
`;

const buttonWrapper = pixieCss({
	marginTop: 'space.40',
	width: 'fit-content',
	'& a': {
		color: 'semantic.text.grey.1 !important',
	},
});

const divider = pixieCss({
	borderBottom: '1px dashed token(colors.core.grey.300)',
	marginTop: 'space.24',
});

const reviewsHeading = pixieCss({
	marginTop: 'space.32',
});

const PAGINATION_STEP = 5;

type Props = {
	product?: any;
	params?: any;
	lang?: string;
	userReviews?: any;
	collapsed?: boolean;
	compactHeader?: boolean;
	showCount?: number;
	totalReviews?: number;
	onShowAllClick?: () => void;
	showSortOption?: boolean;
	travelerMediaData?: TTravelerMediaProps;
	fetchTravelerMedia?: TFetchReviewsCallback;
	reviewCountries?: TReviewCountries;
	showPopup?: boolean;
};

const ReviewSection = ({
	product,
	params,
	collapsed = false,
	compactHeader,
	showCount: initialShowCount,
	totalReviews: totalReviewsCount,
	onShowAllClick,
	travelerMediaData,
	fetchTravelerMedia,
	lang,
	userReviews,
	reviewCountries,
	showPopup = true,
}: Props) => {
	const [showCount, setShowCount] = useState(initialShowCount || 3);
	const [numberOfTimesShowMoreClicked, setNumberOfTimesShowMoreClicked] =
		useState(0);
	const [reviews, setReviews] =
		useState<TReviewMediasResponse['items']>(userReviews);
	const [reviewRatingFilter, setReviewRatingFilter] =
		useState<EReviewRatingFilter | null>(null);
	const [reviewSortType, setReviewSortType] = useState<EReviewSortType>(
		EReviewSortType.MostRelevant,
	);
	const [hasMediaFilter, setHasMediaFilter] = useState<boolean>(false);
	const [offset, setOffset] = useState<number | null>(
		!userReviews ? 0 : Math.max(5, userReviews?.length || 0),
	);
	const [isFetching, setIsFetching] = useState(!userReviews?.length);
	const [isExperimentTracked, setIsExperimentTracked] = useState(false);
	const [experimentVariant, setExperimentVariant] = useState<string | null>(
		null,
	);
	const cookie = cookies.get();
	const hsid = cookie['h-sid'];
	const modalRef = useRef<TModalRef>(null);

	const { id } = product;

	const language = useSelector(state => getCurrentLanguageCode(state));

	useEffect(() => {
		if (!hsid || hsid === HSID_DEFAULT_VALUE || isExperimentTracked) return;

		if (!isExperimentTracked) {
			setIsExperimentTracked(true);

			const ABTestingVariant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.REVIEW_MEDIA_VISIBILITY,
				hsid,
				true,
			);

			setExperimentVariant(ABTestingVariant);
		}
	}, [hsid]);

	const fetchReviews = useCallback(
		async (
			hasMediaFilter = false,
			reviewRatingFilter: EReviewRatingFilter | null = null,
			reviewSortType = EReviewSortType.MostRelevant,
			offset: number | null = 0,
		) => {
			try {
				if (offset === null) return;
				setIsFetching(true);
				const reviewsData = await fetchFilteredReviews({
					id,
					language,
					offset,
					reviewRatingFilter,
					reviewSortType,
					hasMediaFilter,
				});

				setIsFetching(false);

				const {
					result: { reviews: receivedReviews },
				} = reviewsData ?? {};

				const { items: newReviews = [], nextOffset = null } =
					receivedReviews;

				const updatedReviews =
					offset === 0 ? newReviews : [...reviews, ...newReviews];

				setShowCount(updatedReviews.length);
				setReviews(updatedReviews);
				setOffset(nextOffset);
			} catch (error) {
				setIsFetching(false);
				return;
			}
		},
		[reviews],
	);

	const { reviewsDetails } = product;
	const { ratingsCount, ratingsSplit, averageRating, displayConfig } =
		reviewsDetails;

	const onShowMoreClick = () => {
		fetchReviews(
			hasMediaFilter,
			reviewRatingFilter,
			reviewSortType,
			offset,
		);
		trackEvent({
			eventName: 'Show More Reviews Clicked',
			...getExperiencePageEventCommonProperties(product),
			'Click Count': numberOfTimesShowMoreClicked + 1,
		});
		setNumberOfTimesShowMoreClicked(numberOfTimesShowMoreClicked + 1);
	};

	const getProcessedReviews = (showCount = 3) => {
		return reviews.slice(0, showCount);
	};

	// @ts-expect-error TS(7034): Variable 'ratingBarComps' implicitly has type 'any... Remove this comment to see the full error message
	const ratingBarComps = [];

	const ratingData = {
		5: 0,
		4: 0,
		3: 0,
		2: 0,
		1: 0,
		...ratingsSplit,
	};
	Object.keys(ratingData)
		.reverse()
		.forEach(ratingStr => {
			const rating = Number(ratingStr);
			const count = Number(ratingData[ratingStr]);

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
					experimentVariant={experimentVariant}
					currentLanguage={params.lang}
					compactHeader={compactHeader}
					isPartner={userReview.source === 'PARTNER'}
					{...userReview}
				/>
			)),
		[reviews],
	);

	if (!product) {
		return null;
	}

	const totalReviews = totalReviewsCount || userReviews.length;

	const handleShowAllClick = (e: any) => {
		e.stopPropagation();
		onShowAllClick?.();
		fetchReviews(hasMediaFilter, reviewRatingFilter, reviewSortType, 0);
		modalRef.current?.open();
	};

	const { exposeRatings, exposeLoadMore, exposeFiltering, exposeSorting } =
		displayConfig;

	const showReviews = userReviews && userReviews.length > 0;

	const reviewComponents = (collapsed: boolean, isPopUp = false) => (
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
						{/* @ts-expect-error TS(7005): Variable 'ratingBarComps' implicitly has an 'any[]... Remove this comment to see the full error message */}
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
								setOffset(0);
								setReviewSortType(sortType);
								fetchReviews(
									hasMediaFilter,
									reviewRatingFilter,
									sortType,
								);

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

								setOffset(0);
								setReviewRatingFilter(rating);
								setHasMediaFilter(withImages);
								fetchReviews(
									withImages,
									rating,
									reviewSortType,
								);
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
						onClick={() => {
							// move to default state
							setOffset(0);
							setReviewRatingFilter(null);
							setHasMediaFilter(false);
							setReviewSortType(EReviewSortType.MostRelevant);
							setShowCount(userReviews.length);
							fetchReviews();
						}}
					/>
				</Conditional>
			</Conditional>
		</Wrapper>
	);

	return (
		<>
			<Conditional if={showPopup}>
				<Modal
					ref={modalRef}
					headerScrollBehavior={false}
					showCloseIcon
					header={
						<Text textStyle={'Semantics/Heading/Medium'}>
							{strings.REVIEWS.plural}
						</Text>
					}
				>
					{reviewComponents(false, true)}
				</Modal>
			</Conditional>
			{reviewComponents(collapsed)}
		</>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		params: { id, lang },
	} = ownProps;
	const travelerMediaData = getTravelerMedia(
		state,
		id,
	) as TTravelerMediaProps;

	return {
		travelerMediaData,
		lang,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	fetchTravelerMedia(id: string | number, offset = 0, limit = 5) {
		dispatch(fetchTravelerMediaByTgid({ tgId: id, offset, limit }));
	},
});

export default connect(mapStateToProps, mapDispatchToProps)(ReviewSection);
