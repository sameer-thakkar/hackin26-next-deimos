import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { smoothScroll } from 'Utils/scrollUtils';
import Conditional from 'Components/common/conditional';
/* Comps */
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';
import { StarIcon } from 'Constants/descriptorSvg';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const RatingWrapper = styled.div`
	display: flex;
	align-items: center;
	width: fit-content;
	margin: 1em 0 2em 0;
	cursor: pointer;
`;

const RatingValue = styled.div`
	margin-left: 0.5rem;
	font-family: ${fonts.HALYARD.DISPLAY};
	font-weight: 500;
	font-size: 2.1em;
	color: ${colors.CANDY_PINK_1};
`;

const ReviewLink = styled.div`
	margin-left: 1rem;
	font-size: 1.7rem;

	color: ${colors.GREY['66']};
	.rating-link {
		font-size: 1.7rem;
		text-decoration: underline;
	}
`;

const ProductRating = ({ avgRating, numRatings, reviewsCount }) => {
	const onRatingClick = () => {
		const domElement = document.querySelector('#reviews-section');
		if (domElement) {
			smoothScroll(domElement, 200, () => {}, null, false, 120);
		}
	};

	return (
		<RatingWrapper onClick={onRatingClick}>
			<StarIcon />
			<RatingValue>{avgRating.toFixed(1)}</RatingValue>
			<Conditional if={reviewsCount > 0}>
				<ReviewLink>
					(
					<LSpan className='rating-link'>
						{numRatings}{' '}
						{numRatings > 1 ? strings.PPPR_REVIEWS : 'Review'}
					</LSpan>
					)
				</ReviewLink>
			</Conditional>
		</RatingWrapper>
	);
};

ProductRating.propTypes = {
	avgRating: PropTypes.number.isRequired,
	numRatings: PropTypes.number.isRequired,
	reviewsCount: PropTypes.number.isRequired,
};

export default ProductRating;
