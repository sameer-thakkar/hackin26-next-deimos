import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import cookies from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Button } from '@headout/eevee';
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
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getTravelerMedia } from 'Utils/stateUtils';

import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';

import { SELECT_PAGE } from 'Constants/analytics';
import {
	DEFAULT_TOP_REVIEWS_COUNT,
	HSID_DEFAULT_VALUE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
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
`;

const buttonWrapper = pixieCss({
	marginTop: 'space.24',
	width: 'fill',
	color: 'semantic.text.grey.1 !important',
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
};

type State = any;

class ReviewSection extends React.PureComponent<Props, State> {
	state = {
		showCount: this.props.collapsed ? 5 : this.props.paginationStep ?? 10,
		paginationStep: this.props.paginationStep ?? 20,
		allReviews: this.props.userReviews,
		displaySortOptionsDrawer: false,
		sortOptionSelected: this.props.sortType,
		sortType: 'MOST_RELEVANT',
		finalSortType: 'MOST_RELEVANT',
		experimentVariant: null,
		isExperimentTracked: false,
		topReviewIds: [],
	};

	onShowMoreClick = (e: any) => {
		e.stopPropagation(); // prevent Accordion Collapse
		this.props?.trackReviewsClicks?.();
		const showAllReviewsCount = this.getShowAllReviewsCount();
		const count =
			this.state.showCount + this.state.paginationStep >
			showAllReviewsCount
				? showAllReviewsCount
				: this.state.showCount + this.state.paginationStep;
		this.setState({ showCount: count });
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
		if (this.props.showSortOption) {
			return this.state.allReviews.slice(0, showCount);
		}

		if (!this.props.userReviews || this.props.userReviews.length === 0)
			return [];

		return this.props.userReviews.slice(0, showCount);
	};

	getShowAllReviewsCount = () =>
		this.props.collapsed
			? this.props.reviewsCount
			: this.props.userReviews.length;

	displaySortDrawer = () => {
		this.setState((prevState: any) => ({
			displaySortOptionsDrawer: !prevState.displaySortOptionsDrawer,
		}));
	};

	handleSortOptions = (e: any) => {
		const sortType = e.target.dataset.sort;

		this.setState(() => ({
			sortOptionSelected: e.target.value,
			sortType,
		}));
	};

	applySort = () => {
		switch (this.state.sortType) {
			case 'LOW_TO_HIGH':
				const ascendeingReviews = this.state.allReviews
					.slice()
					.sort((a: any, b: any) => a.rating - b.rating);
				this.setState(() => ({
					allReviews: ascendeingReviews,
				}));

				trackEvent({
					eventName: 'Reviews Sorted',
					label: this.state.sortType,
				});

				break;

			case 'HIGH_TO_LOW':
				const descendingReviews = this.state.allReviews
					.slice()
					.sort((a: any, b: any) => b.rating - a.rating);
				this.setState(() => ({
					allReviews: descendingReviews,
				}));

				trackEvent({
					eventName: 'Reviews Sorted',
					label: this.state.sortType,
				});
				break;

			case 'MOST_RELEVANT':
				this.setState(() => ({
					allReviews: this.props.userReviews,
				}));

				trackEvent({
					eventName: 'Reviews Sorted',
					label: this.state.sortType,
				});
				break;

			default:
				return;
		}

		this.setState(() => ({
			displaySortOptionsDrawer: false,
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

	componentDidMount() {
		const cookie = cookies.get();
		const hsid = cookie['h-sid'];

		if (this.props?.topReviews) {
			this.setState({
				topReviewIds: this.props?.topReviews?.map(
					(review: any) => review.id,
				),
			});
		}

		if (
			!hsid ||
			hsid === HSID_DEFAULT_VALUE ||
			(this as any).isExperimentTracked
		)
			return;

		if (!(this as any).isExperimentTracked && !this.props.isOnSelectPage) {
			this.setState({ isExperimentTracked: true });

			const ABTestingVariant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.REVIEW_MEDIA_VISIBILITY,
				hsid,
				true,
			);

			this.setState({ experimentVariant: ABTestingVariant });
		}
	}

	render() {
		const {
			collapsed,
			ratingsCount,
			averageRating,
			ratingsSplit,
			showSortOption,
			currentLanguage,
			travelerMediaData,
			fetchTravelerMedia,
			product: { id },
			reviewCountries,
			topReviews,
			hideUserMedia,
			isInModal,
		} = this.props;

		const {
			showCount,
			sortOptionSelected,
			displaySortOptionsDrawer,
			experimentVariant,
		} = this.state;
		const userReviews = this.getProcessedReviews(showCount);
		const reviewSectionComps = [...userReviews].map(
			(userReview: any, index: any) => {
				if (
					this.state?.topReviewIds?.includes(userReview?.id as never)
				) {
					return null;
				}
				return (
					<ReviewElement
						key={index + userReview?.id}
						experimentVariant={experimentVariant}
						currentLanguage={currentLanguage}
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
						experimentVariant={experimentVariant}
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
		return (
			<Wrapper>
				<TrustOverlay />
				<div>
					<RatingsStarsAndAverage averageRating={averageRating} />
					<RatingsGraph>
						{/* @ts-expect-error TS(7005): Variable 'ratingBarComps' implicitly has an 'any[]... Remove this comment to see the full error message */}
						{ratingBarComps}
					</RatingsGraph>
				</div>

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

						<Divider />
					</>
				</Conditional>

				<Conditional if={showSortOption}>
					<SortOptions
						displaySortDrawer={this.displaySortDrawer}
						sortOptionSelected={sortOptionSelected}
						displaySortOptionsDrawer={displaySortOptionsDrawer}
						handleSortOptions={this.handleSortOptions}
						applySort={this.applySort}
						closeDrawerHandler={this.closeDrawerHandler}
					/>
				</Conditional>

				<Conditional if={userReviews && userReviews.length > 0}>
					<>
						{topReviewSectionComps}
						{reviewSectionComps}

						<Conditional
							if={
								showCount >= DEFAULT_TOP_REVIEWS_COUNT &&
								showCount < this.getShowAllReviewsCount()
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
										onClick={this.onCollapsedShowMoreClick}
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
										onClick={this.onShowMoreClick}
									/>
								</div>
							)}
						</Conditional>
					</>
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
