import React from 'react';
import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

/* Comps */
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Rating from 'Components/common/rating';

import { truncateNumber } from 'Utils/gen';
import { smoothScroll } from 'Utils/scrollUtils';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const RatingWrapper = styled.div`
	display: flex;
	align-items: center;

	.product-rating-value {
		font-family: ${fonts.HALYARD.TEXT};
		font-weight: 500;
		font-size: 1.5rem;

		color: ${COLORS.TEXT.HEADOUT_CANDY_1};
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

type Props = {
	avgRating?: number;
	numRatings?: number;
	reviewSectionRef?: any;
};

class ProductRating extends React.PureComponent<Props> {
	onRatingClick = () => {
		// @ts-expect-error TS(2339): Property 'trackRatingsWidgetClicks' does not exist... Remove this comment to see the full error message
		const { trackRatingsWidgetClicks } = this.props;
		trackRatingsWidgetClicks?.();
		const domElement = document.querySelector('#reviews-section');
		if (domElement) {
			smoothScroll(domElement, 200, () => {}, null, false, 60);
		}
	};

	render() {
		const { avgRating, numRatings } = this.props;
		return (
			<RatingWrapper>
				<span className='product-rating-value'>
					{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
					{avgRating.toFixed(1)}
				</span>
				<Rating value={avgRating} isMobile={true} />
				<ReviewCount onClick={this.onRatingClick}>
					<LSpan className='product-review'>
						({truncateNumber(numRatings).toLowerCase()})
					</LSpan>
				</ReviewCount>
			</RatingWrapper>
		);
	}
}

export default ProductRating;
