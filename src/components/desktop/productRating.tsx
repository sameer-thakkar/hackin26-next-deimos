import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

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
	margin-top: 0.75rem;
	cursor: ${props =>
		(props as any).hasReviewsSection ? 'pointer' : 'default'};

	svg {
		width: 1.25rem;
		height: 1.25rem;
	}
`;

const RatingValue = styled.div`
	margin-left: 0.5rem;
	color: ${COLORS.TEXT.HEADOUT_CANDY_1};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
`;

const ReviewLink = styled.div<{ $isShowingRatingsCount?: boolean }>`
	margin-left: ${({ $isShowingRatingsCount }) =>
		$isShowingRatingsCount ? '0.5rem' : '0'};
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	.rating-link {
		color: ${({ $isShowingRatingsCount }) =>
			$isShowingRatingsCount
				? colors.GREY['66']
				: colors.BRAND_COLORS.HEADOUT_CANDY};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		&.active-link {
			text-decoration: ${({ $isShowingRatingsCount }) =>
				$isShowingRatingsCount ? 'underline' : 'none'};
		}
	}
`;

type Props = {
	avgRating?: number;
	numRatings?: number;
	reviewsCount?: number;
	trackRatingsWidgetClicks?: any;
	onClick?: () => void;
	showRatings?: boolean;
};

const ProductRating = ({
	avgRating,
	numRatings,
	reviewsCount,
	trackRatingsWidgetClicks,
	onClick,
	showRatings = true,
}: Props) => {
	const onRatingClick = () => {
		const reviewSectionNode = document?.querySelector('#reviews-section');
		trackRatingsWidgetClicks?.();
		if (reviewSectionNode) {
			smoothScroll(reviewSectionNode, 200, () => {}, null, false, 120);
		}
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			onRatingClick();

			// Re-focus on the summary to prevent shifting back up.
			const reviewSectionSummary: HTMLElement | null =
				document.querySelector(
					'#reviews-section > div > details > summary',
				);

			if (reviewSectionSummary) reviewSectionSummary.focus();
		}
	};

	return (
		<RatingWrapper
			onClick={onClick || onRatingClick}
			// @ts-expect-error TS(2769): No overload matches this call.
			hasReviewsSection={reviewsCount > 0}
			data-qa-marker='product-rating'
		>
			{showRatings && (
				<>
					<StarIcon aria-hidden='true' role='img' />
					<RatingValue aria-hidden='true'>
						{avgRating?.toFixed(1)}
					</RatingValue>
				</>
			)}
			<ReviewLink
				role='link'
				tabIndex={0}
				aria-label='Scroll to reviews section'
				aria-describedby='reviews-section'
				onKeyDown={handleKeyPress}
				$isShowingRatingsCount={showRatings}
			>
				(
				<LSpan
					className={`rating-link ${
						reviewsCount && reviewsCount > 0 ? 'active-link' : ''
					}`}
				>
					{showRatings && numRatings
						? `${numRatings} ${
								numRatings > 1
									? strings.REVIEWS.plural.toLowerCase()
									: strings.REVIEWS.singular.toLowerCase()
						  }`
						: strings.CMN_NEW}
				</LSpan>
				)
			</ReviewLink>

			{/* NOTE: For screen readers only. */}
			<span className={'sr-only'}>
				Rated {avgRating?.toFixed(1)} out of 5.0 from {numRatings}{' '}
				{strings.RATINGS.plural}.
			</span>
		</RatingWrapper>
	);
};

export default ProductRating;
