import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { smoothScroll } from 'Utils/scrollUtils';

import { StarIcon } from 'Constants/descriptorSvg';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const RatingWrapper = styled.div`
	display: flex;
	align-items: center;
	width: fit-content;
	margin-top: 0.8rem;
	cursor: ${props => (props.hasReviewsSection ? 'pointer' : 'default')};

	svg {
		width: 2rem;
		height: 2rem;
	}
`;

const RatingValue = styled.div`
	margin-left: 0.8rem;
	color: ${colors.CANDY_PINK_1};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
`;

const ReviewLink = styled.div`
	margin-left: 0.8rem;
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};

	.rating-link {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};

		&.active-link {
			text-decoration: underline;
		}
	}
`;

const ProductRating = ({
	avgRating,
	numRatings,
	reviewsCount,
	trackRatingsWidgetClicks,
}) => {
	const onRatingClick = () => {
		const reviewSectionNode = document?.querySelector('#reviews-section');
		trackRatingsWidgetClicks?.();
		if (reviewSectionNode) {
			smoothScroll(reviewSectionNode, 200, () => {}, null, false, 120);
		}
	};

	return (
		<RatingWrapper
			onClick={onRatingClick}
			hasReviewsSection={reviewsCount > 0}
			data-qa-marker='product-rating'
		>
			<StarIcon />
			<RatingValue>{avgRating.toFixed(1)}</RatingValue>
			<ReviewLink>
				(
				<LSpan
					className={`rating-link ${
						reviewsCount > 0 ? 'active-link' : ''
					}`}
				>
					{numRatings}{' '}
					{numRatings > 1
						? strings.RATINGS.plural
						: strings.RATINGS.singular}
				</LSpan>
				)
			</ReviewLink>
		</RatingWrapper>
	);
};

ProductRating.propTypes = {
	avgRating: PropTypes.number,
	numRatings: PropTypes.number,
	reviewsCount: PropTypes.number,
};

export default ProductRating;
