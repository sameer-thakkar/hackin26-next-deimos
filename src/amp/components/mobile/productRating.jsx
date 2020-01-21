import React from 'react';
import PropTypes from 'prop-types';
import Star from '../common/star';
import { scrollTo, topPosition } from 'Utils/scrollUtils';

class ProductRating extends React.PureComponent {
	onRatingClick = () => {
		const domElement = document.querySelector('.reviews-section');
		const domPosition = topPosition(domElement);
		scrollTo(null, 200, domPosition - 60);
	};
	render() {
		const { avgRating, numRatings } = this.props;
		return (
			<div className='product-rating-wrapper'>
				<div className='product-rating-value'>
					<span>{avgRating.toFixed(1)}</span>
				</div>
				<div className='rating-container-single-star'>
					<Star fillValue={1} />
				</div>
				<div className='product-review' onClick={this.onRatingClick}>
					<span>
						{numRatings} {numRatings > 1 ? 'Ratings' : 'Rating'}
					</span>
				</div>
			</div>
		);
	}
}

ProductRating.propTypes = {
	avgRating: PropTypes.number.isRequired,
	numRatings: PropTypes.number.isRequired,
};

export default ProductRating;
