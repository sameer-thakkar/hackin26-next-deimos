/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { SwapButton } from 'Components/common/airportTransfers/selectPage/styles';

import TYPE_LABELS from 'Static/typography/labels';

export const SearchUnitContainer = styled.div<{
	$isAnyPopupOpenOnMweb?: boolean;
}>`
	margin-top: -0.625rem;
	position: relative;

	z-index: 1;
	@media (max-width: 768px) {
		z-index: ${({ $isAnyPopupOpenOnMweb }) =>
			$isAnyPopupOpenOnMweb ? 1112 : 1};
	}
`;

export const FlexContainer = styled.div`
	display: flex;

	button:active {
		filter: brightness(1) !important;
		outline: none;
	}
`;

export const OneTripTypeText = styled.h4`
	margin-top: 0.3125rem;
	margin-bottom: 0.75rem;

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	color: ${COLORS.GRAY.G2};

	@media (max-width: 768px) {
		margin-top: 0.125rem;
	}
`;

export const TabButton = styled.button<{ $selected: boolean }>`
	display: flex;
	align-items: center;
	gap: 0.25rem;
	background: ${({ $selected }) => ($selected ? 'white' : COLORS.GRAY.G8)};
	padding: 0.75rem 1.25rem 1.5rem 1.25rem;
	z-index: ${({ $selected }) => ($selected ? 1 : 0)};

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	font-size: 0.9375rem;
	color: ${({ $selected }) =>
		$selected ? COLORS.BRAND_COLORS.PURPS : COLORS.GRAY.G3};

	border-radius: 10px 10px 0px 0px;
	border: 1px solid ${COLORS.GRAY.G6};

	${props =>
		props.$selected
			? css`
					border-bottom: 1px solid transparent;
			  `
			: css`
					border: 1px solid transparent;
			  `};

	cursor: pointer;
	pointer-events: ${({ $selected }) => ($selected ? 'none' : 'auto')};

	transform: translateY(10px);

	&:first-child {
		${({ $selected }) =>
			!$selected &&
			`padding-right: 1.625rem; border-top-right-radius: 0px`};
	}

	&:last-child {
		transform: translateY(10px) translateX(-10px);
		z-index: ${({ $selected }) => ($selected ? 2 : 0)};
		${({ $selected }) =>
			!$selected &&
			`padding-left: 1.625rem; border-top-left-radius: 0px`};
	}

	svg {
		width: 0.75rem;
		height: 0.75rem;
		margin-top: 0.125rem;

		path {
			stroke: ${({ $selected }) =>
				$selected ? COLORS.BRAND_COLORS.PURPS : COLORS.GRAY.G3};
		}
	}
	.return-svg path {
		fill: ${({ $selected }) =>
			$selected ? COLORS.BRAND_COLORS.PURPS : COLORS.GRAY.G3};
		stroke: none;
	}

	${({ $selected }) =>
		!$selected &&
		`&:hover {
		background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};
	};`}

	// remove press effect
&:active {
		filter: brightness(1) !important;
	}
	/* rounded bottom border stuff */

	position: relative;
	&::before,
	&::after {
		content: '';
		position: absolute;
		bottom: 8px;
		width: 10px;
		height: 10px;
		border: 1px solid ${COLORS.GRAY.G6};
		z-index: -2;
	}

	&::before {
		left: -10px;
		border-bottom-right-radius: 10px;
		border-width: 0 1px 1px 0;
		box-shadow: 4.75px 4.75px 0 4.75px white;
	}

	&::after {
		right: -10px;
		border-bottom-left-radius: 10px;
		border-width: 0 0 1px 1px;
		box-shadow: -4.75px 4.75px 0 4.75px white;
	}

	&:first-child::before {
		display: none;
	}

	&:last-child::before {
		display: ${({ $selected }) => ($selected ? 'block' : 'none')};
	}

	&:last-child::after {
		display: ${({ $selected }) => ($selected ? 'block' : 'none')};
	}

	@media (max-width: 768px) {
		padding: 0.75rem 1rem 1.25rem 1rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

export const InputsWrapper = styled.div<{
	$areTabButtonsHidden?: boolean;
}>`
	position: relative;
	padding: 1.25rem;
	background-color: white;
	width: 100%;
	border: 1px solid ${COLORS.GRAY.G6};
	border-radius: 10px;

	.separator {
		order: 1;
		width: 0.0625rem;
		height: 100%;
		background-color: ${COLORS.GRAY.G6};

		.one-direction-icon {
			position: absolute;
			top: calc(50% - 0.9375rem);
			left: calc(50% - 1rem);

			height: 2rem;
			width: 2rem;
		}

		${SwapButton} {
			border-radius: 1.25rem;

			&:hover {
				box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
			}

			:hover circle {
				fill: white;
			}
		}
	}

	@media (min-width: 769px) {
		${({ $areTabButtonsHidden }) =>
			$areTabButtonsHidden &&
			css`
				padding: 0;
				border: none;
				border-radius: 0;
			`};
	}

	@media (max-width: 768px) {
		padding: 1rem;

		.separator {
			position: absolute;
			width: 0;
			right: 1rem;
			top: -0.1563rem;
			z-index: 2;

			svg {
				width: 2.25rem;
				height: 2.25rem;
			}

			.one-direction-icon {
				transform: rotate(90deg);
				right: 1rem;
				left: unset;
			}

			${SwapButton} {
				&:hover {
					box-shadow: none;
				}
				right: 1rem;
			}
		}

		${({ $areTabButtonsHidden }) =>
			$areTabButtonsHidden &&
			css`
				padding: 0;
				.separator {
					position: static;
					height: 1px;
					width: calc(100% - 5rem);
					margin: 0 1rem;

					button {
						top: calc(50% - 1.125rem);
					}
				}

				${BorderedContainer} {
					grid-template-rows: 1fr auto 1fr;
					row-gap: 0;
				}
			`};
	}
`;

export const BorderedContainer = styled.div`
	border-radius: 8px;
	border: 1px solid ${COLORS.GRAY.G6};

	display: grid;
	grid-template-columns: 1fr auto 1fr;

	@media (max-width: 768px) {
		grid-template-columns: 1fr;
		grid-template-rows: 1fr 1fr;
		row-gap: 1rem;

		border: none;
	}
`;
