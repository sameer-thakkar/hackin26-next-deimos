import { useCallback } from 'react';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { StarFullSvg } from 'Assets/svg/star';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ExperienceCategoryWrapper = styled.div`
	display: flex;
	align-items: center;
	gap: 0.8rem;
	margin-top: 1.4rem;

	.product-category {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		color: ${colors.GREY_DS['G3']};
	}

	.vertical-divider {
		border-left: 0.1rem solid ${colors.GREY['9F']};
		height: 1.2rem;
		margin-top: 0.2rem;
	}
`;
const ProductRating = styled.button`
	display: flex;
	align-items: center;

	.product-rating-value {
		margin-left: 0.2rem;
		color: ${colors.CANDY_1};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	}

	.product-rating-text {
		margin-left: 0.4rem;
		color: ${colors.GREY['G3']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		font-size: 1.5rem;
		span {
			text-decoration: underline;
		}
	}
`;

type Props = {
	primarySubCategory: string | null;
	reviewsDetails: {
		ratingsCount: number;
		averageRating: number;
	};
	trackWidgetClick?: () => void;
};

const ACCORDION_TITLE_HEIGHT = 140;

const ExperienceCategoryRating = ({
	primarySubCategory,
	reviewsDetails,
	trackWidgetClick,
}: Props) => {
	const { ratingsCount, averageRating } = reviewsDetails;
	const formattedRatingsCount = ratingsCount
		.toLocaleString()
		.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
	const onRatingClick = useCallback(() => {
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

	return (
		<ExperienceCategoryWrapper>
			<Conditional if={!!primarySubCategory}>
				<LSpan className='product-category'>{primarySubCategory}</LSpan>
				<div className='vertical-divider' />
			</Conditional>

			<ProductRating
				onClick={onRatingClick}
				aria-label='View product ratings'
			>
				<Conditional if={!!averageRating}>
					<StarFullSvg
						width={16}
						height={16}
						color={colors.CANDY_1}
					/>
				</Conditional>

				<span className='product-rating-value'>
					{averageRating ? averageRating.toFixed(1) : strings.CMN_NEW}
				</span>

				<Conditional if={!!averageRating}>
					<div className='product-rating-text'>
						{'('}
						<LSpan>{formattedRatingsCount}</LSpan>
						{')'}
					</div>
				</Conditional>
			</ProductRating>
		</ExperienceCategoryWrapper>
	);
};

export default ExperienceCategoryRating;
