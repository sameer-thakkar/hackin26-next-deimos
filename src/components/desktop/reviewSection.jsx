import React from 'react';
import { OrderedMap } from 'immutable';
import Link from 'next/link';
import PropTypes from 'prop-types';
import ReviewElement from './reviewElement';
import ProductUtils from 'Utils/productUtils';
import Conditional from '../core/common/conditional';
import RatingBar from './ratingBar';
import Rating from '../common/rating';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

export default class ReviewSection extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
		userReviews: PropTypes.object,
		collapsed: PropTypes.bool,
		showCount: PropTypes.number,
		totalReviews: PropTypes.number,
	};

	state = {
		showCount: this.props.showCount || 3,
		collapsed: false,
		paginationStep: 20,
	};

	onShowMoreClick = () => {
		const count =
			this.state.showCount + this.state.paginationStep >
			this.props.userReviews.size
				? this.props.userReviews.size
				: this.state.showCount + this.state.paginationStep;
		this.setState({ showCount: count });
	};

	getProcessedReviews = (showCount = 3) =>
		this.props.userReviews.slice(0, showCount);

	render() {
		const { product, collapsed, userReviews, params } = this.props;

		if (!product || !userReviews) {
			return null;
		}
		const { reviewsDetails } = product;
		const { ratingsCount, ratingsSplit, averageRating } = reviewsDetails;

		const ratingBarComps = [];

		new OrderedMap()
			.set('5', 0)
			.set('4', 0)
			.set('3', 0)
			.set('2', 0)
			.set('1', 0)
			.merge(ratingsSplit)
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
						totalCount={ratingsCount}
					/>,
				);
			});

		const { paginationStep } = this.state;
		const reviewSectionComps = this.getProcessedReviews(
			this.state.showCount,
		).map((userReview, index) => (
			<ReviewElement {...userReview.toJS()} key={index} />
		));
		const totalReviews =
			this.props.totalReviews || this.props.userReviews.size;
		const reviewsPageUrl = ProductUtils.getReviewsPageUrl({
			product,
			paramLang: params.lang,
		});
		return (
			<div className='reviews-section'>
				<div className='sub-header'>
					<LSpan>{strings.PPRS_RATINGS_AND_REVIEWS}</LSpan>
				</div>
				<div className='ratings-desc'>
					<div className='ratings-average'>
						<div className='ratings-average-number'>
							<div className='ratings-average-number-text'>
								{parseFloat(averageRating.toFixed(1))}
							</div>
							<div className='ratings-average-number-overall'>
								<LSpan>{strings.RP_OUT_OF_FIVE}</LSpan>
							</div>
						</div>
						<Rating value={averageRating} />
					</div>
					<div className='ratings-dist'>{ratingBarComps}</div>
				</div>
				{reviewSectionComps}
				{collapsed ? (
					<Conditional if={this.state.showCount < totalReviews}>
						<Link
							as={reviewsPageUrl}
							href={`${
								params.lang ? `/[lang]` : ''
							}/reviews/[id][...slug]`}
						>
							<a
								className='show-more-reviews-link block'
								target='_blank'
								rel='nofollow noreferrer noopener'
							>
								<div className='show-more-button'>
									<span>
										<LSpan>
											{strings.RP_SHOW_ALL_REVIEWS}
										</LSpan>
									</span>
								</div>
							</a>
						</Link>
					</Conditional>
				) : (
					<Conditional if={this.state.showCount < totalReviews}>
						<div
							className='show-more-button'
							onClick={this.onShowMoreClick}
						>
							<LSpan>
								{strings.formatString(
									strings.PPPR_LOAD_MORE,
									Math.min(
										paginationStep,
										totalReviews - this.state.showCount,
									),
								)}
							</LSpan>
						</div>
					</Conditional>
				)}
			</div>
		);
	}
}
