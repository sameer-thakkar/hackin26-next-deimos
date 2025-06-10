/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import { unavailableStyles } from '../pickupDropoffLocationField/style';

export const ClassCardsContainer = styled.div`
	display: grid;
	grid-template-columns: 1fr 1fr;
	grid-template-rows: auto auto 1fr;
	grid-column-gap: 1.5rem;

	& > div:only-child {
		grid-column: 1 / -1;
	}

	@media (max-width: 768px) {
		overflow-x: auto;
		overflow-y: hidden;

		column-gap: 1rem;
		padding: 0 1rem 0 1rem;

		margin: 0 -1rem;

		scroll-snap-type: x mandatory;
		overscroll-behavior-x: auto;
		scroll-padding-left: 1rem;

		-webkit-overflow-scrolling: touch;

		& > div {
			width: 65vw;
			max-height: 100%;

			&:only-child {
				width: 100%;
			}

			scroll-snap-align: start;
		}

		::-webkit-scrollbar {
			display: none;
		}
	}
`;

export const StyledContainer = styled.div<{
	$selected: boolean;
	$isUnavailable: boolean;
}>`
	grid-row: span 3;
	display: grid;
	grid-template-rows: subgrid;
	gap: 1rem;
	padding: 1rem;

	border-radius: 0.75rem;
	border: 1px solid
		${({ $selected }) =>
			$selected ? COLORS.BRAND_COLORS.PURPS : COLORS.GRAY.G6};
	background: ${COLORS.BRAND_COLORS.WHITE};

	cursor: ${({ $isUnavailable }) =>
		$isUnavailable ? 'not-allowed' : 'pointer'};

	.separator {
		width: 100%;
		height: 1px;
		background: linear-gradient(
			90deg,
			${COLORS.GRAY.G6} 0%,
			rgba(226, 226, 226, 0) 100%
		);
	}

	@media (max-width: 768px) {
		gap: 0.75rem;
		border-radius: 0.625rem;

		.separator {
			margin-bottom: 0;
		}

		max-height: 100%;
	}
`;

export const Header = styled.div<{
	$isFullWidth: boolean;
	$isUnavailable: boolean;
}>`
	display: grid;
	grid-auto-flow: ${({ $isFullWidth }) => ($isFullWidth ? 'row' : 'column')};
	grid-template-columns: ${({ $isFullWidth }) =>
		$isFullWidth ? 'auto 1fr auto' : '1fr auto'};

	grid-column-gap: 0.75rem;
	grid-row-gap: ${({ $isFullWidth }) => ($isFullWidth ? '0' : '1.5rem')};

	${({ $isFullWidth }) => $isFullWidth && 'margin-bottom: -0.25rem;'};

	.unavailable {
		${unavailableStyles};
		color: ${COLORS.TEXT.PEACHY_ORANGE_3} !important;
		svg {
			margin-top: 0.1563rem;
		}
	}

	.disabled circle {
		fill: ${COLORS.GRAY.G7};
		stroke: ${COLORS.GRAY.G6};
	}

	.ticket-description {
		max-width: 92.5%;
		.title {
			color: ${({ $isUnavailable }) =>
				$isUnavailable ? COLORS.GRAY.G4 : COLORS.GRAY.G2};
			font-family: ${fonts.HALYARD.TEXT};
			font-size: 1.125rem;
			font-style: normal;
			font-weight: 500;
			line-height: 1.25rem; /* 111.111% */
		}

		.unavailable {
			${unavailableStyles};
			margin-top: 0.3125rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			color: ${COLORS.GRAY.G3};
			display: flex;
			align-items: center;
			color: ${COLORS.TEXT.PEACHY_ORANGE_3} !important;
			svg {
				margin-top: 0.1563rem;
			}
		}
	}

	.radio {
		order: ${({ $isFullWidth }) => ($isFullWidth ? 0 : 1)};
		margin-top: 0.125rem;
		width: 1.125rem;
		height: 1.125rem;
	}

	svg {
		width: 1.25rem;
		height: 1.25rem;

		overflow: visible;

		grid-row: ${({ $isFullWidth }) => ($isFullWidth ? '1' : 'span 2')};
	}

	.pricing {
		display: flex;
		flex-direction: ${({ $isFullWidth }) =>
			$isFullWidth ? 'row' : 'column'};
		justify-content: ${({ $isFullWidth }) =>
			$isFullWidth ? 'initial' : 'flex-end'};
		align-items: ${({ $isFullWidth }) =>
			$isFullWidth ? 'start' : 'flex-start'};
		gap: ${({ $isFullWidth }) => ($isFullWidth ? '0.375rem' : '0.125rem')};

		& > div {
			margin-right: 0;
			${({ $isFullWidth }) =>
				$isFullWidth &&
				css`
					display: flex;
					gap: 0.375rem;
				`};
		}

		.tour-price {
			color: ${({ $isUnavailable }) =>
				$isUnavailable ? COLORS.GRAY.G4 : COLORS.GRAY.G2};
			font-family: ${fonts.HALYARD.TEXT};
			font-size: 1.0625rem;
			font-weight: 500;
		}

		.tour-scratch-price {
			color: ${COLORS.GRAY.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			font-size: 0.75rem;
		}
	}

	@media (max-width: 768px) {
		grid-auto-flow: column;
		grid-template-columns: 1fr auto;
		grid-row-gap: 1.25rem;

		margin-bottom: 0;

		svg {
			grid-row: span 2;
		}

		.radio {
			order: 1;
			width: 1rem;
			height: 1rem;
		}

		.pricing {
			flex-direction: column;
			justify-content: flex-end;
			align-items: flex-start;
			gap: 0.125rem;

			.tour-price {
				font-size: 0.9375rem;
				line-height: 1.25rem;
			}
		}

		.ticket-description .title {
			font-size: 1rem;
		}
	}
`;

export const VariantInfo = styled.div<{
	$isFullWidth: boolean;
}>`
	color: ${COLORS.GRAY.G3};

	ul {
		display: ${({ $isFullWidth }) => ($isFullWidth ? 'flex' : 'grid')};
		flex-wrap: wrap;
		gap: 0.625rem;
		column-gap: 1.875rem;
		list-style: initial;

		margin-left: ${({ $isFullWidth }) => ($isFullWidth ? '1.25rem' : '0')};

		li {
			list-style-position: ${({ $isFullWidth }) =>
				$isFullWidth ? 'outside' : 'inside'};
			list-style-image: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAiIGhlaWdodD0iOCIgdmlld0JveD0iMCAwIDEwIDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik05LjUgMC41TDMuMzEyNSA3TDAuNSA0LjA0NTQ1IiBzdHJva2U9IiMwODgyMjkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K');

			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			line-height: normal;

			&::marker {
				margin-top: 0.3125rem;
			}
		}
	}

	@media (max-width: 768px) {
		ul {
			margin-left: ${({ $isFullWidth }) =>
				$isFullWidth ? '0.9375rem' : '0'};
			gap: 0.5rem;
			display: grid;
			li {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
				font-size: 0.875rem;
				${({ $isFullWidth }) =>
					!$isFullWidth &&
					`text-indent: -1rem;
                padding-left: 1rem;`};
			}
		}
	}
`;

export const VariantCardListContainer = styled.div`
	margin-bottom: 1.5rem;

	#slides-wrapper .slides-wrapper {
		padding-left: 0.125rem;
		overflow: visible;
	}
`;
