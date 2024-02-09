import { useCallback } from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { StarFullSvg } from 'Assets/svg/star';

import { truncateNumber } from 'Utils/gen';
import { getCategoryIconUrl } from 'Utils/imageUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ExperienceCategoryWrapper = styled.div`
	display: flex;
	align-items: center;
	gap: 0.8rem;
	margin-top: 1.4rem;

	.product-category {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		font-weight: 400;
		text-transform: uppercase;
		color: ${colors.GREY_DS['G3']};
	}

	.dot-spacer {
		background: ${colors.GREY_DS['G4a']};
		height: 0.4rem;
		width: 0.4rem;
		border-radius: 1rem;
		margin-top: 0.2rem;
	}
`;
const ProductRating = styled.button`
	display: flex;
	align-items: center;

	.product-rating-value {
		color: ${colors.CANDY_1};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};

		&.rating {
			text-decoration: underline;
			margin-left: 0.4rem;
		}

		&.new {
			cursor: initial;
		}
	}

	.product-rating-text {
		margin-left: 0.2rem;
		color: ${colors.CANDY_1};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};

		span {
			text-decoration: underline;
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
		ratingsCount: number;
		averageRating: number;
		showRatings?: boolean;
	};
	trackWidgetClick?: () => void;
};

const ACCORDION_TITLE_HEIGHT = 140;

const ExperienceCategoryRating = ({
	primarySubCategory,
	reviewsDetails,
	trackWidgetClick,
}: Props) => {
	const { ratingsCount, averageRating, showRatings } = reviewsDetails;
	const formattedRatingsCount = ratingsCount
		.toLocaleString()
		.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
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
		<ExperienceCategoryWrapper>
			<Conditional if={!!primarySubCategory?.displayName}>
				<LSpan className='product-category'>
					<PrimarySubCategoryIcon
						$svgUrl={categoryIconUrl}
						role='img'
						aria-hidden='true'
					/>

					{primarySubCategory?.displayName}
				</LSpan>
				<div className='dot-spacer' />
			</Conditional>

			<ProductRating
				onClick={onRatingClick}
				aria-label='View product ratings'
			>
				<Conditional if={showRatings}>
					<StarFullSvg
						width={12}
						height={12}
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
						<LSpan>{truncateNumber(ratingsCount)}</LSpan>
						{')'}
					</div>
				</Conditional>
			</ProductRating>
		</ExperienceCategoryWrapper>
	);
};

export default ExperienceCategoryRating;
