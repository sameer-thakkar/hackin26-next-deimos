/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const CategoryRatingText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	color: ${colors.WHITE};
	text-transform: uppercase;
	width: 100%;
	display: flex;
	justify-content: space-between;
	align-items: center;
	flex-wrap: wrap;
	padding: 5rem 1.5rem 0.375rem 1.5rem;
	background: ${colors.DARK_PURPLE_BANNER_BG};
	background: linear-gradient(
		0deg,
		rgba(20, 0, 41, 1) 28%,
		rgba(0, 0, 0, 0) 100%
	);
	position: relative;
	margin-top: -5rem;
	pointer-events: none;
`;

export const PrimarySubCategoryIcon = styled.div<{ $svgUrl: string | false }>`
	background-color: ${colors.WHITE};
	height: 0.875rem;
	width: 0.875rem;
	margin-top: 0.125rem;
	mask: ${({ $svgUrl }) => `url("${$svgUrl}") no-repeat center / contain`};
`;

export const ProductName = styled.h1<{ $hasRedesignedDescriptors: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	font-size: 1.125rem;
	line-height: 1.5rem;
	background-color: ${colors.DARK_PURPLE_BANNER_BG};
	color: ${colors.WHITE};
	padding: 0.125rem 1.5rem 1.5rem 1.5rem;
	padding: ${({ $hasRedesignedDescriptors }) =>
		$hasRedesignedDescriptors
			? '0.125rem 1.5rem 0.5rem 1.5rem'
			: '0.125rem 1.5rem 1.5rem 1.5rem'};
`;

export const ProductRating = styled.button<{ $isSafariMobile: boolean }>`
	display: flex;
	align-items: center;
	padding: 0.125rem 0.25rem;
	gap: 0.25rem;
	color: ${colors.CANDY_PINK};
	border-radius: 0.25rem;
	pointer-events: all;

	div {
		display: flex;
		align-items: center;
		gap: 0.125rem;
	}

	.product-rating {
		&-value {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};

			&.new {
				text-transform: uppercase;
			}
		}

		&-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};

			span {
				text-decoration-line: underline;
			}
		}
	}

	svg {
		margin-top: ${({ $isSafariMobile }) =>
			$isSafariMobile ? '0' : '0.125rem'};
	}
`;
