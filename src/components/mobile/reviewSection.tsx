import React, { useMemo } from 'react';

import { EReviewRatingFilter, EReviewSortType } from '@headout/espeon/types';

import type { TReviewCountries } from 'Components/common/aggregatedCountries/interface';
import type {
	TFetchReviewsCallback,
	TProps as TTravelerMediaProps,
} from 'Components/common/travelerMediaTiles/interface';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { fetchFilteredReviews, getRatingFilterLabel } from 'Utils/reviewUtils';
import { getTravelerMedia } from 'Utils/stateUtils';

import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';

import EspeonMobileReviewSection from './espeonReviewsSection';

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
	initialReviewSortType?: EReviewSortType | null;
	initialMediaFilter?: boolean;
	onReviewFilterChange?: (filter: EReviewRatingFilter | null) => void;
	onReviewSortChange?: (sort: EReviewSortType | null) => void;
	onMediaFilterChange?: (hasMediaFilter: boolean) => void;
	reduxState?: any;
	shouldAutoFetchOnOpen?: boolean;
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

			const { currentLanguage, product, reduxState } = this.props;
			const { id } = product;

			const reviewsData = await fetchFilteredReviews({
				id,
				language: currentLanguage ?? 'en',
				offset,
				reviewRatingFilter,
				reviewSortType,
				hasMediaFilter,
				state: reduxState,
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
			fetchTravelerMedia,
			reviewCountries,
			topReviews,
			hideUserMedia,
			isInModal,
			userReviews,
			shouldAutoFetchOnOpen,
		} = this.props;

		return (
			<EspeonMobileReviewSection
				userReviews={userReviews}
				averageRating={averageRating}
				collapsed={collapsed}
				onShowMoreClick={this.props.onShowMoreClick}
				reviewsCount={this.props.reviewsCount}
				ratingsCount={ratingsCount}
				ratingsSplit={ratingsSplit}
				reviewCountries={reviewCountries}
				product={this.props.product}
				trackReviewsClicks={this.props.trackReviewsClicks}
				showSortOption={this.props.showSortOption}
				sortType={this.props.sortType}
				currentLanguage={currentLanguage}
				fetchTravelerMedia={fetchTravelerMedia}
				paginationStep={this.state.paginationStep}
				isOnSelectPage={this.props.isOnSelectPage}
				topReviews={topReviews}
				hideUserMedia={hideUserMedia}
				isInModal={isInModal}
				initialReviewRatingFilter={this.props.initialReviewRatingFilter}
				initialReviewSortType={this.props.initialReviewSortType}
				initialMediaFilter={this.props.initialMediaFilter}
				onReviewFilterChange={this.props.onReviewFilterChange}
				onReviewSortChange={this.props.onReviewSortChange}
				onMediaFilterChange={this.props.onMediaFilterChange}
				reduxState={this.props.reduxState}
				shouldAutoFetchOnOpen={shouldAutoFetchOnOpen}
			/>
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
		reduxState: state,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	fetchTravelerMedia(id: string | number, offset = 0, limit = 5) {
		dispatch(fetchTravelerMediaByTgid({ tgId: id, offset, limit }));
	},
});

const ConnectedReviewSection = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch],
	);
	return <ReviewSection {...ownProps} {...stateProps} {...dispatchProps} />;
};

export default ConnectedReviewSection;
