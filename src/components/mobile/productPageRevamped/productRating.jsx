import React from 'react';
import PropTypes from 'prop-types';
import { smoothScroll } from 'Utils/scrollUtils';
import styled from 'styled-components';
/* Comps */
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Constants */
import Rating from 'Components/common/productPageRevamped/rating';
import withAmp from 'HOC/withAmp';
import { truncateNumber } from 'Utils/gen';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

const RatingWrapper = styled.div`
	display: flex;
	align-items: flex-start;

	.product-rating-value {
		font-family: ${fonts.HALYARD.TEXT};
		font-weight: 500;
		font-size: 1.5rem;

		color: ${colors.CANDY_PINK_1};
	}

	svg {
		width: 1.4rem;
		margin: 0 0.5rem;
	}
`;

const ReviewCount = styled.div`
	height: 100%;
	line-height: 1;

	.product-review {
		color: ${colors.GREY.G3};
	}
`;

class ProductRating extends React.PureComponent {
	onRatingClick = () => {
		const {
			trackRatingsWidgetClicks,
			toggleShouldFireSectionViewedEvents,
		} = this.props;
		trackRatingsWidgetClicks?.();
		const domElement = document.querySelector('#reviews-section');
		if (domElement) {
			toggleShouldFireSectionViewedEvents?.(false);
			smoothScroll(
				domElement,
				200,
				() => {
					toggleShouldFireSectionViewedEvents?.(true);
				},
				null,
				false,
				60,
			);
		}
	};

	render() {
		const { avgRating, numRatings, amp } = this.props;
		return (
			<RatingWrapper>
				<span className='product-rating-value'>
					{avgRating.toFixed(1)}
				</span>
				<Rating value={avgRating} isMobile={true} />
				<ReviewCount
					onClick={!amp ? this.onRatingClick : null}
					on={
						amp
							? 'tap:AMP.scrollTo(id="reviews-section", position="center")'
							: null
					}
					role={amp ? 'button' : null}
					tabIndex={amp ? '0' : null}
				>
					<LSpan className='product-review'>
						({truncateNumber(numRatings).toLowerCase()})
					</LSpan>
				</ReviewCount>
			</RatingWrapper>
		);
	}
}

ProductRating.propTypes = {
	avgRating: PropTypes.number,
	numRatings: PropTypes.number,
	reviewSectionRef: PropTypes.any,
	amp: PropTypes.bool,
};

export default withAmp(ProductRating);
