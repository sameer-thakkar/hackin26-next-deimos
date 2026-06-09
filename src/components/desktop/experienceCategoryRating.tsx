import { type KeyboardEvent, type MouseEvent, useCallback } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { StarRating } from '@headout/espeon/components/StarRating';
import { token } from '@headout/pixie/tokens';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import TYPE_LABELS from 'Static/typography/labels';

const ExperienceCategoryWrapper = styled.div`
	display: flex;
	align-items: center;
	gap: 0.75rem;
	margin-top: 0.75rem;

	.product-category {
		display: flex;
		gap: 0.75rem;
		align-items: center;
		color: ${token('colors.core.grey.800')};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}

	.dot-spacer {
		background: ${token('colors.core.grey.700')};
		height: 0.25rem;
		width: 0.25rem;
		border-radius: 0.625rem;
		margin-top: 0.125rem;
	}
`;
const ProductRating = styled.button<{ $hasReviews?: boolean }>`
	display: flex;
	align-items: center;
	cursor: ${({ $hasReviews }) => ($hasReviews ? 'pointer' : 'default')};

	&:disabled {
		cursor: default;
	}
`;

type Props = {
	primarySubCategory?: Record<string, any>;
	reviewsDetails: {
		reviewsCount: number;
		ratingsCount: number;
		averageRating: number;
		showRatings?: boolean;
	};
	trackWidgetClick?: () => void;
	onRatingsClick?: () => void;
};

const ExperienceCategoryRating = ({
	primarySubCategory,
	reviewsDetails,
	trackWidgetClick,
	onRatingsClick,
}: Props) => {
	const intl = useIntlAdapter();
	const { reviewsCount, ratingsCount, averageRating, showRatings } =
		reviewsDetails;

	const lang = useAppSelector(state => getCurrentLanguageCode(state));

	const onRatingClick = useCallback(() => {
		if (!showRatings) return;
		trackWidgetClick?.();
		onRatingsClick?.();
	}, [trackWidgetClick, onRatingsClick, showRatings]);

	const handleRatingCountClick = useCallback(
		(e?: MouseEvent<HTMLSpanElement> | KeyboardEvent<HTMLSpanElement>) => {
			e?.stopPropagation();
			onRatingClick();
		},
		[onRatingClick],
	);

	return (
		<ExperienceCategoryWrapper>
			<ProductRating
				aria-label='View product ratings'
				$hasReviews={reviewsCount > 0}
				disabled={!showRatings}
				onClick={onRatingClick}
			>
				<StarRating
					rating={averageRating}
					ratingCount={ratingsCount}
					onRatingCountClick={handleRatingCountClick}
					size='medium'
					multipleStars={false}
					lang={lang}
					showNewLabel={!showRatings}
					ratingLabelText={intl.t('CMN_NEW')}
				/>
			</ProductRating>

			<Conditional if={!!primarySubCategory?.displayName}>
				<div className='dot-spacer' />

				<LSpan className='product-category'>
					{primarySubCategory?.displayName}
				</LSpan>
			</Conditional>
		</ExperienceCategoryWrapper>
	);
};

export default ExperienceCategoryRating;
