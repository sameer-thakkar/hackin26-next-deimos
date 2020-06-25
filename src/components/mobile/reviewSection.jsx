import React from 'react';
import PropTypes from 'prop-types';
import { OrderedMap } from 'immutable';
import ReviewElement from './reviewElement';
import Rating from 'Components/common/rating';
import RatingBar from './ratingBar';
import Conditional from 'Components/core/common/conditional';
/* Comps */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';

export default class ReviewSection extends React.PureComponent {
	static propTypes = {
		userReviews: PropTypes.object.isRequired,
		averageRating: PropTypes.number.isRequired,
		collapsed: PropTypes.bool.isRequired,
		onShowMoreClick: PropTypes.func,
		reviewsCount: PropTypes.number.isRequired,
		ratingsCount: PropTypes.number.isRequired,
		ratingsSplit: PropTypes.object.isRequired,
	};

	state = {
		showCount: this.props.collapsed ? 3 : 10,
		paginationStep: 20,
	};

	onShowMoreClick = () => {
		const showAllReviewsCount = this.getShowAllReviewsCount();
		const count =
			this.state.showCount + this.state.paginationStep >
			showAllReviewsCount
				? showAllReviewsCount
				: this.state.showCount + this.state.paginationStep;
		this.setState({ showCount: count });
	};

	getProcessedReviews = (showCount = 3) =>
		this.props.userReviews.slice(0, showCount);

	getShowAllReviewsCount = () =>
		this.props.collapsed
			? this.props.reviewsCount
			: this.props.userReviews.size;

	render() {
		const userReviews = this.getProcessedReviews(this.state.showCount);
		const reviewSectionComps = userReviews.map((userReview, index) => (
			<ReviewElement {...userReview.toJS()} key={index} />
		));
		const ratingBarComps = [];

		new OrderedMap()
			.set('5', 0)
			.set('4', 0)
			.set('3', 0)
			.set('2', 0)
			.set('1', 0)
			.merge(this.props.ratingsSplit)
			.forEach((countStr, ratingStr) => {
				const rating = Number(ratingStr);
				const count = Number(countStr);

				if (rating === 0) {
					return;
				}
				ratingBarComps.push(
					<RatingBar
						key={rating}
						rating={rating}
						count={count}
						totalCount={this.props.ratingsCount}
					/>,
				);
			});

		// const totalReviews = this.props.reviewsCount || this.props.userReviews.size;

		return (
			<div className='reviews-section'>
				<Conditional if={this.props.collapsed}>
					<div className='sub-header'>
						<LSpan>{strings.PPRS_RATINGS_AND_REVIEWS}</LSpan>
					</div>
				</Conditional>
				<div className='ratings-desc'>
					<div className='ratings-average'>
						<div className='ratings-average-number'>
							<div className='ratings-average-number-text'>
								{parseFloat(
									this.props.averageRating.toFixed(1),
								)}
							</div>
							<div className='ratings-average-number-overall'>
								{strings.PPPR_OUT_OF_5}
							</div>
						</div>
						<Rating value={this.props.averageRating} />
					</div>
					<div className='ratings-dist'>{ratingBarComps}</div>
				</div>
				{reviewSectionComps}
				<Conditional
					if={this.state.showCount < this.getShowAllReviewsCount()}
				>
					{this.props.collapsed ? (
						<div
							className='show-more-button'
							onClick={this.props.onShowMoreClick}
						>
							<LSpan>{strings.PPPR_SHOW_MORE_CTA}</LSpan>
						</div>
					) : (
						<div
							className='show-more-button'
							onClick={this.onShowMoreClick}
						>
							<LSpan>
								{strings.formatString(
									strings.PPPR_LOAD_MORE,
									Math.min(
										20,
										this.getShowAllReviewsCount() -
											this.state.showCount,
									),
								)}
							</LSpan>
						</div>
					)}
				</Conditional>
			</div>
		);
	}
}
