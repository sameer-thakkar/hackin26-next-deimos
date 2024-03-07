import { useCallback } from 'react';
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { StarFullSvg } from 'Assets/svg/star';

import { truncateNumber } from 'Utils/gen';
import { getCategoryIconUrl } from 'Utils/imageUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ExperienceCategoryWrapper = styled.div<{ $isRedesigned: boolean }>`
	display: flex;
	align-items: center;
	gap: 0.8rem;
	margin-top: 1.4rem;

	.product-category {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		font-weight: 400;
		text-transform: uppercase;
		color: ${colors.GREY_DS['G3']};
	}
	${({ $isRedesigned }) =>
		$isRedesigned &&
		`
		margin-top: 2.4rem;
		gap: 1.2rem;
		.product-category {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		}
	`}

	.dot-spacer {
		background: ${colors.GREY_DS['G4a']};
		height: 0.4rem;
		width: 0.4rem;
		border-radius: 1rem;
		margin-top: 0.2rem;
	}
`;
const ProductRating = styled.button<{
	$hasReviews?: boolean;
	$isRedesigned: boolean;
}>`
	display: flex;
	align-items: center;

	.product-rating-value {
		color: ${colors.CANDY_1};
		${({ $isRedesigned }) =>
			getFontDetailsByLabel(
				$isRedesigned
					? TYPE_LABELS.UI_LABEL_LARGE_HEAVY
					: TYPE_LABELS.UI_LABEL_REGULAR_HEAVY,
			)}

		&.rating {
			margin-left: 0.4rem;
		}

		&.new {
			text-transform: uppercase;
			cursor: initial;
		}
	}

	.product-rating-text {
		margin-left: 0.2rem;
		color: ${colors.CANDY_1};
		${({ $isRedesigned }) =>
			getFontDetailsByLabel(
				$isRedesigned
					? TYPE_LABELS.UI_LABEL_LARGE
					: TYPE_LABELS.UI_LABEL_REGULAR,
			)}

		span {
			all: unset;
			${({ $hasReviews }) =>
				$hasReviews &&
				css`
					text-decoration: underline;
				`}
		}
	}

	svg {
		margin-top: 0.2rem;
	}
`;

const PrimarySubCategoryIcon = styled.div<{ $svgUrl: string | false }>`
	background-color: ${colors.GREY_DS['G3']};
	height: 1.4rem;
	width: 1.4rem;
	margin-top: 0.2rem;
	mask: ${({ $svgUrl }) => `url("${$svgUrl}") no-repeat center / contain`};
`;

type Props = {
	primarySubCategory?: Record<string, any>;
	reviewsDetails: {
		reviewsCount: number;
		ratingsCount: number;
		averageRating: number;
		showRatings?: boolean;
	};
	isRedesignedVariant: boolean;
	trackWidgetClick?: () => void;
};

const ACCORDION_TITLE_HEIGHT = 140;

const ExperienceCategoryRating = ({
	primarySubCategory,
	reviewsDetails,
	isRedesignedVariant,
	trackWidgetClick,
}: Props) => {
	const { reviewsCount, ratingsCount, averageRating, showRatings } =
		reviewsDetails;

	const onRatingClick = useCallback(() => {
		if (!showRatings) return;
		trackWidgetClick?.();
		const ratingSection = document.querySelector('#reviews-section');
		if (ratingSection) {
			const elementPosition = ratingSection.getBoundingClientRect().top;
			const offsetPosition =
				elementPosition + window.scrollY - ACCORDION_TITLE_HEIGHT;

			window.scrollTo({
				top: offsetPosition,
				behavior: 'smooth',
			});
		}
	}, [trackWidgetClick]);

	const categoryIconUrl =
		!!primarySubCategory &&
		getCategoryIconUrl({
			entityId: primarySubCategory.id,
			isCategory: false,
		});

	return (
		<ExperienceCategoryWrapper $isRedesigned={isRedesignedVariant}>
			<Conditional if={!!primarySubCategory?.displayName}>
				<LSpan className='product-category'>
					<Conditional if={!isRedesignedVariant}>
						<PrimarySubCategoryIcon
							$svgUrl={categoryIconUrl}
							role='img'
							aria-hidden='true'
						/>
					</Conditional>

					{primarySubCategory?.displayName}
				</LSpan>

				<div className='dot-spacer' />
			</Conditional>

			<ProductRating
				onClick={onRatingClick}
				aria-label='View product ratings'
				$hasReviews={reviewsCount > 0}
				$isRedesigned={isRedesignedVariant}
			>
				<Conditional if={showRatings}>
					<StarFullSvg
						width={isRedesignedVariant ? 16 : 12}
						height={isRedesignedVariant ? 16 : 12}
						color={colors.CANDY_1}
					/>
				</Conditional>

				<span
					className={`product-rating-value ${
						showRatings ? 'rating' : 'new'
					}`}
				>
					{showRatings ? averageRating.toFixed(1) : strings.CMN_NEW}
				</span>

				<Conditional if={showRatings}>
					<div className='product-rating-text'>
						{'('}
						<LSpan>
							{truncateNumber(ratingsCount)}{' '}
							{strings.REVIEWS.toLowerCase()}
						</LSpan>
						{')'}
					</div>
				</Conditional>
			</ProductRating>
		</ExperienceCategoryWrapper>
	);
};

export default ExperienceCategoryRating;
