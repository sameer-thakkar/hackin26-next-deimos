import React from 'react';
import { Link } from 'react-router';
import PropTypes from 'prop-types';
import ReviewElement from './reviewElement';
import Rating from '../common/rating';
import Conditional from 'Components/core/common/conditional';
import ProductUtils from 'Utils/productUtils';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

export default class ReviewSection extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		userReviews: PropTypes.object.isRequired,
		averageRating: PropTypes.number.isRequired,
		collapsed: PropTypes.bool.isRequired,
		onShowMoreClick: PropTypes.func,
		totalReviews: PropTypes.number, // Only required when collapsed=true
	};

	state = {
		showCount: this.props.collapsed ? 5 : 10,
	};

	getProcessedReviews = (showCount = 3) =>
		this.props.userReviews.slice(0, showCount);

	render() {
		const userReviews = this.getProcessedReviews(this.state.showCount);
		const reviewSectionComps = userReviews.map((userReview, index) => (
			<ReviewElement {...userReview.toJS()} key={index} />
		));

		const ratingBarComps = [];

		return (
			<div className='reviews-section'>
				{this.props.collapsed ? (
					<div className='sub-header'>
						<span>Ratings & Reviews</span>
					</div>
				) : null}
				<div className='ratings-desc'>
					<div className='ratings-average'>
						<div className='ratings-average-number'>
							<div className='ratings-average-number-text'>
								{parseFloat(
									this.props.averageRating.toFixed(1),
								)}
							</div>
							<div className='ratings-average-number-overall'>
								out of 5
							</div>
						</div>
						<Rating value={this.props.averageRating} />
					</div>
					<div className='ratings-dist'>{ratingBarComps}</div>
				</div>
				{reviewSectionComps}
				{/* TODO: Hardcoded 3 for now since we're not taking count as input. */}
				<Conditional if={this.props.totalReviews > 3}>
					<Link
						className='block'
						to={ProductUtils.getReviewsPageUrl({
							product: this.props.product,
						})}
						target='_blank'
						rel='noopener noreferrer'
					>
						<div className='show-more-button'>
							<LSpan>{strings.RP_SHOW_ALL_REVIEWS}</LSpan>
						</div>
					</Link>
				</Conditional>
			</div>
		);
	}
}
