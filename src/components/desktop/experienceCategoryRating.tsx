import { type KeyboardEvent, type MouseEvent, useCallback } from 'react';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { StarRating } from '@headout/espeon/components/StarRating';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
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
		text-transform: uppercase;
		color: ${colors.GREY_DS['G3']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	}

	.dot-spacer {
		background: ${colors.GREY_DS['G4a']};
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
	const { reviewsCount, ratingsCount, averageRating, showRatings } =
		reviewsDetails;

	const lang = useSelector(state => getCurrentLanguageCode(state));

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
			<Conditional if={!!primarySubCategory?.displayName}>
				<LSpan className='product-category'>
					{primarySubCategory?.displayName}
				</LSpan>

				<div className='dot-spacer' />
			</Conditional>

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
					ratingLabelText={strings.CMN_NEW}
				/>
			</ProductRating>
		</ExperienceCategoryWrapper>
	);
};

export default ExperienceCategoryRating;
