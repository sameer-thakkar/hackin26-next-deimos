import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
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
	margin-top: 1.2rem;
	cursor: ${props =>
		(props as any).hasReviewsSection ? 'pointer' : 'default'};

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

type Props = {
	avgRating?: number;
	numRatings?: number;
	reviewsCount?: number;
	trackRatingsWidgetClicks?: any;
	onClick?: () => void;
};

const ProductRating = ({
	avgRating,
	numRatings,
	reviewsCount,
	trackRatingsWidgetClicks,
	onClick,
}: Props) => {
	const onRatingClick = () => {
		const reviewSectionNode = document?.querySelector('#reviews-section');
		trackRatingsWidgetClicks?.();
		if (reviewSectionNode) {
			smoothScroll(reviewSectionNode, 200, () => {}, null, false, 120);
		}
	};

	return (
		<RatingWrapper
			onClick={onClick ? onClick : onRatingClick}
			// @ts-expect-error TS(2769): No overload matches this call.
			hasReviewsSection={reviewsCount > 0}
			data-qa-marker='product-rating'
		>
			<StarIcon />
			{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
			<RatingValue>{avgRating.toFixed(1)}</RatingValue>
			<ReviewLink>
				(
				<LSpan
					className={`rating-link ${
						// @ts-expect-error TS(2532): Object is possibly 'undefined'.
						reviewsCount > 0 ? 'active-link' : ''
					}`}
				>
					{numRatings}{' '}
					{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
					{numRatings > 1
						? strings.RATINGS.plural
						: strings.RATINGS.singular}
				</LSpan>
				)
			</ReviewLink>
		</RatingWrapper>
	);
};

export default ProductRating;
