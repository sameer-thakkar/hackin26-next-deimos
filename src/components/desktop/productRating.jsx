import React from 'react';
import PropTypes from 'prop-types';
import Rating from '../common/rating';
import smoothScroll from 'Utils/scrollUtils';
import Conditional from '../core/common/conditional';
/* Comps */
import LSpan from '../core/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';

class ProductRating extends React.PureComponent {
	onRatingClick = () => {
		const domElement = document.querySelector('.reviews-section');
		if (domElement) {
			smoothScroll(domElement, 200, () => {}, null, false, 120);
		}
	};
	render() {
		const { avgRating, numRatings, reviewsCount } = this.props;
		return (
			<div
				className='product-rating-wrapper'
				onClick={this.onRatingClick}
			>
				<div className='product-rating-value'>
					<span>{avgRating.toFixed(1)}</span>
				</div>
				<Rating value={avgRating} />
				<Conditional if={reviewsCount > 0}>
					<div className='product-review-link'>
						<LSpan>
							{numRatings}{' '}
							{numRatings > 1 ? strings.PPPR_REVIEWS : 'Review'}
						</LSpan>
					</div>
				</Conditional>
			</div>
		);
	}
}

ProductRating.propTypes = {
	avgRating: PropTypes.number.isRequired,
	numRatings: PropTypes.number.isRequired,
	reviewsCount: PropTypes.number.isRequired,
};

export default ProductRating;
