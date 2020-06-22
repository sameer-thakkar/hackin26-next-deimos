import React from 'react';
import PropTypes from 'prop-types';
import smoothScroll from 'Utils/scrollUtils';
/* Comps */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';
import Rating from 'Components/common/rating';
import withAmp from 'HOC/withAmp';

class ProductRating extends React.PureComponent {
	onRatingClick = () => {
		const domElement = document.querySelector('.reviews-section');
		if (domElement) {
			smoothScroll(domElement, 200, () => {}, null, false, 60);
		}
	};

	productPageSvg = require('Static/svg/product.svg');

	render() {
		const { avgRating, numRatings, amp } = this.props;
		return (
			<div className='product-rating-wrapper'>
				<div className='product-rating-value'>
					<span>{avgRating.toFixed(1)}</span>
				</div>
				<Rating value={avgRating} />
				<div
					className='product-review'
					onClick={!amp ? this.onRatingClick : null}
					on={
						amp
							? 'tap:AMP.scrollTo(id="reviews-section", position="center")'
							: null
					}
					role={amp ? 'button' : null}
					tabIndex={amp ? '0' : null}
				>
					<LSpan>
						{numRatings}{' '}
						{numRatings > 1
							? strings.PPPR_REVIEWS
							: strings.PPPR_RATINGS.singular}
					</LSpan>
				</div>
			</div>
		);
	}
}

ProductRating.propTypes = {
	avgRating: PropTypes.number.isRequired,
	numRatings: PropTypes.number.isRequired,
	reviewSectionRef: PropTypes.any,
	amp: PropTypes.bool,
};

export default withAmp(ProductRating);
