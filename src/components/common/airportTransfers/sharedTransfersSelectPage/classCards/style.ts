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
	grid-column-gap: 2.4rem;

	& > div:only-child {
		grid-column: 1 / -1;
	}

	@media (max-width: 768px) {
		overflow-x: auto;
		overflow-y: hidden;

		column-gap: 1.6rem;
		padding: 0 1.6rem 0 1.6rem;

		margin: 0 -1.6rem;

		scroll-snap-type: x mandatory;
		overscroll-behavior-x: auto;
		scroll-padding-left: 1.6rem;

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
	gap: 1.6rem;
	padding: 1.6rem;

	border-radius: 1.2rem;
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
		gap: 1.2rem;
		border-radius: 1rem;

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

	grid-column-gap: 1.2rem;
	grid-row-gap: ${({ $isFullWidth }) => ($isFullWidth ? '0' : '2.4rem')};

	${({ $isFullWidth }) => $isFullWidth && 'margin-bottom: -0.4rem;'};

	.unavailable {
		${unavailableStyles};
		color: ${COLORS.TEXT.PEACHY_ORANGE_3} !important;
		svg {
			margin-top: 0.25rem;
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
			font-size: 1.8rem;
			font-style: normal;
			font-weight: 500;
			line-height: 2rem; /* 111.111% */
		}

		.unavailable {
			${unavailableStyles};
			margin-top: 0.5rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			color: ${COLORS.GRAY.G3};
			display: flex;
			align-items: center;
			color: ${COLORS.TEXT.PEACHY_ORANGE_3} !important;
			svg {
				margin-top: 0.25rem;
			}
		}
	}

	.radio {
		order: ${({ $isFullWidth }) => ($isFullWidth ? 0 : 1)};
		margin-top: 0.2rem;
		width: 1.8rem;
		height: 1.8rem;
	}

	svg {
		width: 2rem;
		height: 2rem;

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
		gap: ${({ $isFullWidth }) => ($isFullWidth ? '0.6rem' : '0.2rem')};

		& > div {
			margin-right: 0;
			${({ $isFullWidth }) =>
				$isFullWidth &&
				css`
					display: flex;
					gap: 0.6rem;
				`};
		}

		.tour-price {
			color: ${({ $isUnavailable }) =>
				$isUnavailable ? COLORS.GRAY.G4 : COLORS.GRAY.G2};
			font-family: ${fonts.HALYARD.TEXT};
			font-size: 1.7rem;
			font-weight: 500;
		}

		.tour-scratch-price {
			color: ${COLORS.GRAY.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			font-size: 1.2rem;
		}
	}

	@media (max-width: 768px) {
		grid-auto-flow: column;
		grid-template-columns: 1fr auto;
		grid-row-gap: 2rem;

		margin-bottom: 0;

		svg {
			grid-row: span 2;
		}

		.radio {
			order: 1;
			width: 1.6rem;
			height: 1.6rem;
		}

		.pricing {
			flex-direction: column;
			justify-content: flex-end;
			align-items: flex-start;
			gap: 0.2rem;

			.tour-price {
				font-size: 1.5rem;
				line-height: 2rem;
			}
		}

		.ticket-description .title {
			font-size: 1.6rem;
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
		gap: 1rem;
		column-gap: 3rem;
		list-style: initial;

		margin-left: ${({ $isFullWidth }) => ($isFullWidth ? '2rem' : '0')};

		li {
			list-style-position: ${({ $isFullWidth }) =>
				$isFullWidth ? 'outside' : 'inside'};
			list-style-image: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAiIGhlaWdodD0iOCIgdmlld0JveD0iMCAwIDEwIDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik05LjUgMC41TDMuMzEyNSA3TDAuNSA0LjA0NTQ1IiBzdHJva2U9IiMwODgyMjkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K');

			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			line-height: normal;

			&::marker {
				margin-top: 0.5rem;
			}
		}
	}

	@media (max-width: 768px) {
		ul {
			margin-left: ${({ $isFullWidth }) =>
				$isFullWidth ? '1.5rem' : '0'};
			gap: 0.8rem;
			display: grid;
			li {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
				font-size: 1.4rem;
				${({ $isFullWidth }) =>
					!$isFullWidth &&
					`text-indent: -1.6rem;
				padding-left: 1.6rem;`};
			}
		}
	}
`;
