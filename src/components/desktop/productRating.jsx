import React from 'react';
import PropTypes from 'prop-types';
import Rating from '../common/rating';
import { smoothScroll } from 'Utils/scrollUtils';
/* Comps */
import LSpan from '../common/localizedTags/localizedSpan';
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
		const { avgRating, numRatings } = this.props;
		return (
			<div
				className='product-rating-wrapper'
				onClick={this.onRatingClick}
			>
				<div className='product-rating-value'>
					<span>{avgRating.toFixed(1)}</span>
				</div>
				<Rating value={avgRating} />
				<div className='product-review-link'>
					<LSpan>
						{numRatings}{' '}
						{numRatings > 1
							? strings.RATINGS.plural
							: strings.RATINGS.singular}
					</LSpan>
				</div>
			</div>
		);
	}
}

ProductRating.propTypes = {
	avgRating: PropTypes.number,
	numRatings: PropTypes.number,
	reviewsCount: PropTypes.number,
};

export default ProductRating;
