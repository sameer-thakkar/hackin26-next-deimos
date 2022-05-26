import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { smoothScroll } from 'Utils/scrollUtils';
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
	cursor: ${props => (props.hasReviewsSection ? 'pointer' : 'default')};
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
	toggleShouldFireSectionViewedEvents,
}) => {
	const onRatingClick = () => {
		const reviewSectionNode = document?.querySelector('#reviews-section');
		trackRatingsWidgetClicks?.();
		if (reviewSectionNode) {
			toggleShouldFireSectionViewedEvents?.(false);
			smoothScroll(
				reviewSectionNode,
				200,
				() => {
					toggleShouldFireSectionViewedEvents?.(true);
				},
				null,
				false,
				120,
			);
		}
	};

	return (
		<RatingWrapper
			onClick={onRatingClick}
			hasReviewsSection={reviewsCount > 0}
			className={'TC_product_rating'}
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
