import React, { Suspense } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Button, Text } from '@headout/eevee';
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

import { trackEvent } from 'Utils/analytics';
import {
	fetchFilteredReviews,
	getRatingFilterLabel,
	getSortTypeLabel,
} from 'Utils/reviewUtils';
import { getTravelerMedia } from 'Utils/stateUtils';

import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';
import type { TReviewMediasResponse } from 'ReduxTypes/review';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';
import {
	DEFAULT_TOP_REVIEWS_COUNT,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const AggregatedCountries = dynamic(
	() =>
		/* webpackChunkName: 'AggregatedCountries' */ import(
			'Components/common/aggregatedCountries'
		),
);
const SortOptions = dynamic(
	() =>
		/* webpackChunkName: 'SortOptions' */ import(
			'Components/mobile/sortOptions'
		),
);

const Wrapper = styled.div`
	margin: 0.5rem 0;
	font-family: ${fonts.HALYARD.TEXT};
`;

const RatingsGraph = styled.div`
	padding-bottom: 1rem;
`;

const Divider = styled.div`
	border-bottom: 1px dashed ${colors.GREY_DS['G6']};
	margin-top: 1.5rem;
`;

const buttonWrapper = pixieCss({
	marginTop: 'space.24',
	width: 'fill',
	color: 'semantic.text.grey.1 !important',
});

const reviewsHeading = pixieCss({
	marginTop: 'space.24',
});

type Props = {
	userReviews?: any;
	averageRating?: number;
	collapsed?: boolean;
	onShowMoreClick?: (...args: any[]) => any;
	reviewsCount?: number;
	ratingsCount?: number;
	ratingsSplit?: any;
	reviewCountries?: TReviewCountries;
	product?: any;
	trackReviewsClicks?: (...args: any[]) => any;
	showSortOption?: boolean;
	sortType?: string;
	currentLanguage?: string;
	travelerMediaData?: TTravelerMediaProps;
	fetchTravelerMedia?: TFetchReviewsCallback;
	paginationStep?: number;
	isOnSelectPage?: boolean;
	topReviews?: any[];
	hideUserMedia?: boolean;
	isInModal?: boolean;
	initialReviewRatingFilter?: EReviewRatingFilter | null;
	initialReviewSortType?: EReviewSortType;
	initialMediaFilter?: boolean;
	onReviewFilterChange?: (filter: EReviewRatingFilter | null) => void;
	onReviewSortChange?: (sort: EReviewSortType | null) => void;
	onMediaFilterChange?: (hasMediaFilter: boolean) => void;
	onReviewsDataChange?: (reviews: TReviewMediasResponse['items']) => void;
};

type State = {
	showCount: number;
	paginationStep: number;
	allReviews: any[];
	displaySortOptionsDrawer: boolean;
	sortOptionSelected: string | undefined;
	sortType: string;
	finalSortType: string;
	reviewRatingFilter: EReviewRatingFilter | null;
	reviewSortType: EReviewSortType;
	hasMediaFilter: boolean;
	offset: number | null;
	isFetching: boolean;
	topReviewIds?: any[];
};

class ReviewSection extends React.PureComponent<Props, State> {
	state = {
		showCount: this.props.collapsed ? 5 : this.props.paginationStep ?? 10,
		paginationStep: this.props.paginationStep ?? 20,
		allReviews: this.props.userReviews,
		displaySortOptionsDrawer: false,
		sortOptionSelected: this.props.sortType,
		sortType: this.props.initialReviewSortType ?? 'MOST_RELEVANT',
		finalSortType: 'MOST_RELEVANT',
		reviewRatingFilter: this.props.initialReviewRatingFilter ?? null,
		reviewSortType:
			this.props.initialReviewSortType ?? EReviewSortType.MostRelevant,
		hasMediaFilter: this.props.initialMediaFilter ?? false,
		offset: this.props.userReviews
			? Math.max(5, this.props.userReviews.length || 0)
			: 0,
		isFetching: !this.props.userReviews?.length,
		topReviewIds: [],
	};

	fetchReviews = async (
		hasMediaFilter = false,
		reviewRatingFilter: EReviewRatingFilter | null = null,
		reviewSortType = EReviewSortType.MostRelevant,
		offset: number | null = 0,
	) => {
		try {
			if (offset === null) return;
			this.setState({ isFetching: true });

			const { currentLanguage, product } = this.props;
			const { id } = product;

			const reviewsData = await fetchFilteredReviews({
				id,
				language: currentLanguage ?? 'en',
				offset,
				reviewRatingFilter,
				reviewSortType,
				hasMediaFilter,
			});

			this.setState({ isFetching: false });

			const {
				result: { reviews: receivedReviews },
			} = reviewsData ?? {};

			const { items: newReviews = [], nextOffset = null } =
				receivedReviews;

			const updatedReviews =
				offset === 0
					? newReviews
					: [...this.state.allReviews, ...newReviews];

			this.setState({
				allReviews: updatedReviews,
				offset: nextOffset,
				showCount: updatedReviews.length,
			});
			this.props.onReviewsDataChange?.(updatedReviews);
		} catch (error) {
			this.setState({ isFetching: false });
			return;
		}
	};

	onShowMoreClick = (e: any) => {
		e.stopPropagation(); // prevent Accordion Collapse
		this.props?.trackReviewsClicks?.();

		const { hasMediaFilter, reviewRatingFilter, reviewSortType, offset } =
			this.state;
		this.fetchReviews(
			hasMediaFilter,
			reviewRatingFilter,
			reviewSortType,
			offset,
		);

		trackEvent({
			eventName: 'Show More Reviews Clicked',
			Label: 'Show more reviews',
		});
	};

	onCollapsedShowMoreClick = (e: any) => {
		if (this.props?.trackReviewsClicks) {
			trackEvent({
				eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
				Label: 'Show all reviews',
			});
		}
		e.stopPropagation(); // prevent Accordion collapse
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onShowMoreClick();
	};

	getProcessedReviews = (showCount = 5) => {
		return this.state.allReviews.slice(0, showCount);
	};

	getShowAllReviewsCount = () =>
		this.props.collapsed
			? this.props.reviewsCount
			: this.props.userReviews.length;

	displaySortDrawer = () => {
		this.setState((prevState: State) => ({
			displaySortOptionsDrawer: !prevState.displaySortOptionsDrawer,
		}));
	};

	closeDrawerHandler = () => {
		this.setState(() => ({
			displaySortOptionsDrawer: false,
		}));

		trackEvent({
			eventName: 'Sort By Drawer Closed',
		});
	};

	handleSortTypeChange = (sortType: EReviewSortType) => {
		this.setState(
			{
				offset: 0,
				reviewSortType: sortType,
			},
			() => {
				const { hasMediaFilter, reviewRatingFilter } = this.state;
				this.fetchReviews(
					hasMediaFilter,
					reviewRatingFilter,
					sortType,
					0,
				);
				this.props.onReviewSortChange?.(sortType);
			},
		);

		const { product, currentLanguage } = this.props;
		const { allReviews } = this.state;

		const {
			id,
			reviewsDetails: { averageRating },
		} = product;

		trackEvent({
			eventName: ANALYTICS_EVENTS.REVIEW_SORT_BY_CLICKED,
			[ANALYTICS_PROPERTIES.SORTING_CRITERA]: sortType,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.LANGUAGE]: currentLanguage,
			[ANALYTICS_PROPERTIES.PLATFORM_NAME]: 'Mobile',
			[ANALYTICS_PROPERTIES.NUMBER_OF_REVIEWS]: allReviews.length,
			[ANALYTICS_PROPERTIES.AVERAGE_RATING]: averageRating,
		});
	};

	handleFilterChange = ({
		rating,
		withImages,
	}: {
		rating: EReviewRatingFilter | null;
		withImages: boolean;
	}) => {
		const { product, currentLanguage } = this.props;
		const { allReviews, reviewRatingFilter, hasMediaFilter } = this.state;

		const index = Object.values(EReviewRatingFilter).findIndex(
			currRating => currRating === rating,
		);

		const {
			id,
			reviewsDetails: { averageRating },
		} = product;

		if (rating !== reviewRatingFilter)
			trackEvent({
				eventName: ANALYTICS_EVENTS.REVIEW_FILTER_CLICKED,
				[ANALYTICS_PROPERTIES.FILTER_CRITERIA]:
					getRatingFilterLabel(index),
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.LANGUAGE]: currentLanguage,
				[ANALYTICS_PROPERTIES.PLATFORM_NAME]: 'Mobile',
				[ANALYTICS_PROPERTIES.NUMBER_OF_REVIEWS]: allReviews.length,
				[ANALYTICS_PROPERTIES.AVERAGE_RATING]: averageRating,
			});

		if (withImages !== hasMediaFilter)
			trackEvent({
				eventName: ANALYTICS_EVENTS.REVIEW_FILTER_CLICKED,
				[ANALYTICS_PROPERTIES.FILTER_CRITERIA]: 'With Images',
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.LANGUAGE]: currentLanguage,
				[ANALYTICS_PROPERTIES.PLATFORM_NAME]: 'Mobile',
				[ANALYTICS_PROPERTIES.NUMBER_OF_REVIEWS]: allReviews.length,
				[ANALYTICS_PROPERTIES.AVERAGE_RATING]: averageRating,
				[ANALYTICS_PROPERTIES.IS_SELECTED]: withImages,
			});

		this.setState(
			{
				offset: 0,
				reviewRatingFilter: rating,
				hasMediaFilter: withImages,
			},
			() => {
				const { reviewSortType } = this.state;
				this.fetchReviews(withImages, rating, reviewSortType, 0);
				this.props.onReviewFilterChange?.(rating);
				this.props.onMediaFilterChange?.(withImages);
			},
		);
	};

	componentDidMount() {
		if (this.props?.topReviews) {
			this.setState({
				topReviewIds: this.props?.topReviews?.map(
					(review: any) => review.id,
				),
			});
		}
	}

	render() {
		const {
			collapsed,
			ratingsCount,
			averageRating,
			ratingsSplit,
			currentLanguage,
			travelerMediaData,
			fetchTravelerMedia,
			product: { id, reviewsDetails },
			reviewCountries,
			topReviews,
			hideUserMedia,
			isInModal,
			userReviews,
		} = this.props;

		const {
			showCount,
			isFetching,
			reviewRatingFilter,
			hasMediaFilter,
			reviewSortType,
		} = this.state;
		const allReviews = this.getProcessedReviews(showCount);
		const reviewSectionComps = [...allReviews].map(
			(userReview: any, index: any) => {
				if (
					this.state?.topReviewIds?.includes(userReview?.id as never)
				) {
					return null;
				}
				return (
					<ReviewElement
						key={index + userReview?.id}
						currentLanguage={currentLanguage}
						isPartner={userReview.source === 'PARTNER'}
						{...userReview}
					/>
				);
			},
		);

		const topReviewSectionComps = [...(topReviews || [])].map(
			(userReview: any, index: any) => {
				return (
					<ReviewElement
						key={index + userReview?.id}
						currentLanguage={currentLanguage}
						{...userReview}
					/>
				);
			},
		);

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

		const {
			exposeRatings,
			exposeLoadMore,
			exposeFiltering,
			exposeSorting,
		} = reviewsDetails?.displayConfig ?? {};

		const showReviews =
			(userReviews && userReviews.length > 0) ||
			(topReviews && topReviews.length > 0);

		return (
			<Wrapper>
				<TrustOverlay />
				<Conditional if={exposeRatings}>
					<div>
						<RatingsStarsAndAverage averageRating={averageRating} />
						<RatingsGraph>
							{/* @ts-expect-error TS(7005): Variable 'ratingBarComps' implicitly has an 'any[]... Remove this comment to see the full error message */}
							{ratingBarComps}
						</RatingsGraph>
					</div>
				</Conditional>

				<Conditional
					if={
						!!reviewCountries?.countries?.length &&
						reviewCountries.countries.length > 5
					}
				>
					<AggregatedCountries
						slideAnimation
						lang={currentLanguage}
						reviewCountries={reviewCountries!}
					/>
				</Conditional>

				<Conditional
					if={
						travelerMediaData &&
						travelerMediaData.total &&
						!hideUserMedia
					}
				>
					<>
						<TravelerMedia
							{...travelerMediaData!}
							fetchReviews={fetchTravelerMedia}
							lang={currentLanguage}
							tgid={id}
							isInModal={isInModal}
						/>
					</>
				</Conditional>

				<Conditional if={showReviews}>
					<Divider />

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
								displayConfig={reviewsDetails?.displayConfig}
								isDesktop={false}
								onSortTypeChange={this.handleSortTypeChange}
								onFilterChange={this.handleFilterChange}
								labels={strings.REVIEW_SECTION}
								getRatingFilterLabel={getRatingFilterLabel}
								getSortTypeLabel={getSortTypeLabel}
							/>
						</Suspense>
					</Conditional>

					<Conditional if={allReviews && allReviews.length > 0}>
						<>
							<Conditional
								if={
									!hasMediaFilter &&
									!reviewRatingFilter &&
									reviewSortType ===
										EReviewSortType.MostRecent
								}
							>
								{topReviewSectionComps}
							</Conditional>

							{reviewSectionComps}

							<Conditional
								if={
									showCount >= DEFAULT_TOP_REVIEWS_COUNT &&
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
											onClick={
												this.onCollapsedShowMoreClick
											}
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
											primaryText={
												strings.PPPR_SHOW_MORE_CTA
											}
											onClick={this.onShowMoreClick}
											state={
												isFetching
													? 'loading'
													: 'default'
											}
										/>
									</div>
								)}
							</Conditional>
						</>
					</Conditional>

					<Conditional
						if={
							(!allReviews || allReviews.length === 0) &&
							(exposeSorting || exposeFiltering)
						}
					>
						<ReviewEmptyState
							labels={strings.REVIEW_SECTION}
							onClick={() => {
								this.setState(
									{
										reviewRatingFilter: null,
										hasMediaFilter: false,
										reviewSortType:
											EReviewSortType.MostRelevant,
										sortType: 'MOST_RELEVANT',
										offset: 0,
									},
									() => {
										this.fetchReviews();
										this.props.onReviewFilterChange?.(null);
										this.props.onReviewSortChange?.(null);
										this.props.onMediaFilterChange?.(false);
									},
								);
							}}
						/>
					</Conditional>
				</Conditional>
			</Wrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		product: { id },
	} = ownProps;

	const travelerMediaData = getTravelerMedia(
		state,
		id,
	) as TTravelerMediaProps;

	return {
		travelerMediaData,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	fetchTravelerMedia(id: string | number, offset = 0, limit = 5) {
		dispatch(fetchTravelerMediaByTgid({ tgId: id, offset, limit }));
	},
});

export default connect(mapStateToProps, mapDispatchToProps)(ReviewSection);
