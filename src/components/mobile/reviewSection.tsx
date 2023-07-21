import React from 'react';
import { connect } from 'react-redux';
import cookies from 'nookies';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import RatingBar from 'Components/common/ratingBar';
import RatingsStarsAndAverage from 'Components/common/ratingsStarsAndAverage';
import ReviewElement from 'Components/common/reviewElement';
import TravelerMedia from 'Components/common/travelerMediaTiles';
import type {
	TFetchReviewsCallback,
	TProps as TTravelerMediaProps,
} from 'Components/common/travelerMediaTiles/interface';
import SortOptions from 'Components/mobile/sortOptions';

import { trackEvent } from 'Utils/analytics';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getCurrentLanguageCode, getTravelerMedia } from 'Utils/stateUtils';

import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { HSID_DEFAULT_VALUE } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const Wrapper = styled.div`
	margin: 0.8rem 0;
	font-family: ${fonts.HALYARD.TEXT};
`;

const ShowMoreButton = styled.button`
	border: 1px solid ${colors.GREY['44']};
	background-color: white;
	border-radius: 0.8rem;
	padding: 1.1rem 4rem 1.3rem;
	margin-top: 2.4rem;
	width: 100%;
	text-align: center;
	cursor: pointer;
	.show-more-text {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
		color: ${colors.GREY['44']};
	}
`;

const RatingsGraph = styled.div`
	padding-bottom: 1.6rem;
	border-bottom: 1px dashed ${colors.GREY['E2']};
`;

type Props = {
	userReviews?: any;
	averageRating?: number;
	collapsed?: boolean;
	onShowMoreClick?: (...args: any[]) => any;
	reviewsCount?: number;
	ratingsCount?: number;
	ratingsSplit?: any;
	product?: any;
	trackShowMoreReviewsClicks?: (...args: any[]) => any;
	showSortOption?: boolean;
	sortType?: string;
	currentLanguage?: string;
	travelerMediaData?: TTravelerMediaProps;
	fetchTravelerMedia?: TFetchReviewsCallback;
};

type State = any;

class ReviewSection extends React.PureComponent<Props, State> {
	state = {
		showCount: this.props.collapsed ? 5 : 10,
		paginationStep: 20,
		allReviews: this.props.userReviews,
		displaySortOptionsDrawer: false,
		sortOptionSelected: this.props.sortType,
		sortType: 'MOST_RELEVANT',
		finalSortType: 'MOST_RELEVANT',
		experimentVariant: null,
		isExperimentTracked: false,
	};

	onShowMoreClick = (e: any) => {
		e.stopPropagation(); // prevent Accordion Collapse
		this.props.trackShowMoreReviewsClicks?.();
		const showAllReviewsCount = this.getShowAllReviewsCount();
		const count =
			this.state.showCount + this.state.paginationStep >
			showAllReviewsCount
				? showAllReviewsCount
				: this.state.showCount + this.state.paginationStep;
		this.setState({ showCount: count });
	};
	onCollapsedShowMoreClick = (e: any) => {
		e.stopPropagation(); // prevent Accordion collapse
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onShowMoreClick();
	};

	getProcessedReviews = (showCount = 5) => {
		if (this.props.showSortOption) {
			return this.state.allReviews.slice(0, showCount);
		}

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

		if (
			!hsid ||
			hsid === HSID_DEFAULT_VALUE ||
			(this as any).isExperimentTracked
		)
			return;

		if (!(this as any).isExperimentTracked) {
			this.setState({ isExperimentTracked: true });

			const ABTestingVariant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.REVIEW_MEDIA_VISIBILITY,
				hsid,
				true,
			);

			this.setState({ experimentVariant: ABTestingVariant });

			trackEvent({
				eventName: 'Experiment Viewed',
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.REVIEW_MEDIA_VISIBILITY,
				[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]: ABTestingVariant,
			});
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
		} = this.props;
		const {
			showCount,
			sortOptionSelected,
			displaySortOptionsDrawer,
			experimentVariant,
		} = this.state;
		const userReviews = this.getProcessedReviews(showCount);
		const reviewSectionComps = userReviews.map(
			(userReview: any, index: any) => (
				<ReviewElement
					key={index + userReview?.id}
					experimentVariant={experimentVariant}
					currentLanguage={currentLanguage}
					{...userReview}
				/>
			),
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
				<div>
					<RatingsStarsAndAverage averageRating={averageRating} />
					<RatingsGraph>
						{/* @ts-expect-error TS(7005): Variable 'ratingBarComps' implicitly has an 'any[]... Remove this comment to see the full error message */}
						{ratingBarComps}

						<Conditional if={showSortOption}>
							<SortOptions
								displaySortDrawer={this.displaySortDrawer}
								sortOptionSelected={sortOptionSelected}
								displaySortOptionsDrawer={
									displaySortOptionsDrawer
								}
								handleSortOptions={this.handleSortOptions}
								applySort={this.applySort}
								closeDrawerHandler={this.closeDrawerHandler}
							/>
						</Conditional>
					</RatingsGraph>
				</div>
				<Conditional if={travelerMediaData}>
					<TravelerMedia
						{...travelerMediaData!}
						fetchReviews={fetchTravelerMedia}
						lang={currentLanguage}
						tgid={id}
					/>
				</Conditional>
				{reviewSectionComps}

				<Conditional if={showCount < this.getShowAllReviewsCount()}>
					{collapsed ? (
						<ShowMoreButton onClick={this.onCollapsedShowMoreClick}>
							<LSpan className='show-more-text'>
								{strings.PPPR_SHOW_MORE_CTA}
							</LSpan>
						</ShowMoreButton>
					) : (
						<ShowMoreButton
							className='show-more-button'
							onClick={this.onShowMoreClick}
						>
							<LSpan className='show-more-text'>
								{strings.formatString(
									strings.PPPR_LOAD_MORE,
									Math.min(
										20,
										this.getShowAllReviewsCount() -
											showCount,
									),
								)}
							</LSpan>
						</ShowMoreButton>
					)}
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
