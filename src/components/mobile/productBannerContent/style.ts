import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const CategoryRatingText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	color: ${colors.WHITE};
	text-transform: uppercase;
	width: 100%;
	display: flex;
	justify-content: space-between;
	align-items: center;
	flex-wrap: wrap;
	padding: 8rem 2.4rem 0.6rem 2.4rem;
	background: ${colors.DARK_PURPLE_BANNER_BG};
	background: linear-gradient(
		0deg,
		rgba(20, 0, 41, 1) 28%,
		rgba(0, 0, 0, 0) 100%
	);
	position: relative;
	margin-top: -8rem;
	pointer-events: none;

	.product-category {
		display: flex;
		align-items: center;
		gap: 0.4rem;

		&-icon {
			margin-bottom: 0.2rem;
		}
	}
`;

export const PrimarySubCategoryIcon = styled.div<{ $svgUrl: string | false }>`
	background-color: ${colors.WHITE};
	height: 1.4rem;
	width: 1.4rem;
	margin-top: 0.2rem;
	mask: ${({ $svgUrl }) => `url("${$svgUrl}") no-repeat center / contain`};
`;

export const ProductName = styled.h1<{ $hasRedesignedDescriptors: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	font-size: 1.8rem;
	line-height: 2.4rem;
	background-color: ${colors.DARK_PURPLE_BANNER_BG};
	color: ${colors.WHITE};
	padding: 0.2rem 2.4rem 2.4rem 2.4rem;
	padding: ${({ $hasRedesignedDescriptors }) =>
		$hasRedesignedDescriptors
			? '0.2rem 2.4rem 0.8rem 2.4rem'
			: '0.2rem 2.4rem 2.4rem 2.4rem'};
`;

export const ProductRating = styled.button`
	display: flex;
	align-items: center;
	padding: 0.2rem 0.4rem;
	gap: 0.4rem;
	color: ${colors.CANDY_PINK};
	border-radius: 0.4rem;
	pointer-events: all;

	div {
		display: flex;
		align-items: center;
		gap: 0.2rem;
	}

	.product-rating-value {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};

		&.rating {
			text-decoration-line: underline;
		}
	}

	.product-rating-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};

		span {
			text-decoration-line: underline;
		}
	}

	svg {
		margin-top: 0.2rem;
	}
`;
