import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import cookies from 'nookies';

import Conditional from 'Components/common/conditional';
import SortOptions from 'Components/mobile/productPageRevamped/sortOptions';
/* Comps */
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';
import ReviewElement from 'Components/common/productPageRevamped/reviewElement';
import RatingBar from 'Components/common/productPageRevamped/ratingBar';
import RatingsStarsAndAverage from 'Components/common/productPageRevamped/ratingsStarsAndAverage';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { trackEvent } from 'Utils/analytics';
import TYPE_LABELS from 'Static/typography/labels';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { HSID_DEFAULT_VALUE } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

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

class ReviewSection extends React.PureComponent {
	static propTypes = {
		userReviews: PropTypes.object,
		averageRating: PropTypes.number,
		collapsed: PropTypes.bool,
		onShowMoreClick: PropTypes.func,
		reviewsCount: PropTypes.number,
		ratingsCount: PropTypes.number,
		ratingsSplit: PropTypes.object,
		product: PropTypes.object,
		trackShowMoreReviewsClicks: PropTypes.func,
		showSortOption: PropTypes.boolean,
		sortType: PropTypes.string,
	};

	state = {
		showCount: this.props.collapsed ? 5 : 10,
		paginationStep: 20,
		allReviews: this.props.userReviews,
		displaySortOptionsDrawer: false,
		sortOptionSelected: this.props.sortType,
		sortType: 'RECENT',
		finalSortType: 'RECENT',
		experimentVariant: null,
		isExperimentTracked: false,
	};

	onShowMoreClick = e => {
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
	onCollapsedShowMoreClick = e => {
		e.stopPropagation(); // prevent Accordion collapse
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
		this.setState(prevState => ({
			displaySortOptionsDrawer: !prevState.displaySortOptionsDrawer,
		}));
	};

	handleSortOptions = e => {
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
					.sort((a, b) => a.rating - b.rating);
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
					.sort((a, b) => b.rating - a.rating);
				this.setState(() => ({
					allReviews: descendingReviews,
				}));

				trackEvent({
					eventName: 'Reviews Sorted',
					label: this.state.sortType,
				});
				break;

			case 'RECENT':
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

		if (!hsid || hsid === HSID_DEFAULT_VALUE || this.isExperimentTracked)
			return;

		if (!this.isExperimentTracked) {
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
		} = this.props;
		const {
			showCount,
			sortOptionSelected,
			displaySortOptionsDrawer,
			experimentVariant,
		} = this.state;
		const userReviews = this.getProcessedReviews(showCount);
		const reviewSectionComps = userReviews.map((userReview, index) => (
			<ReviewElement
				experimentVariant={experimentVariant}
				{...userReview}
				key={index}
			/>
		));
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

export default ReviewSection;
