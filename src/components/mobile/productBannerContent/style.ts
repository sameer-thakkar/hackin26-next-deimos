import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const CategoryRatingText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	color: ${colors.WHITE};
	width: 100%;
	display: flex;
	justify-content: space-between;
	align-items: center;
	flex-wrap: wrap;
	padding: 8rem 2.4rem 0.4rem 2.4rem;
	background: ${colors.DARK_PURPLE_BANNER_BG};
	background: linear-gradient(
		0deg,
		rgba(20, 0, 41, 1) 28%,
		rgba(0, 0, 0, 0) 100%
	);
	position: relative;
	margin-top: -8rem;
	pointer-events: none;
`;

export const ProductName = styled.h1`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	font-size: 1.8rem;
	line-height: 2.4rem;
	background-color: ${colors.DARK_PURPLE_BANNER_BG};
	color: ${colors.WHITE};
	padding: 0.2rem 2.4rem 2.4rem 2.4rem;
`;

export const ProductRating = styled.button<{ $ratingColor: string }>`
	display: flex;
	align-items: center;
	padding: 0.2rem;
	background-color: ${colors.WHITE};
	color: ${({ $ratingColor }) => $ratingColor};
	border-radius: 0.4rem;
	pointer-events: all;

	.product-rating-value {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
		text-transform: uppercase;
		margin: 0 0.2rem 0 0.25rem;
		font-size: 1.2rem;
	}

	.product-rating-text {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
		font-size: 1rem;
	}
`;
