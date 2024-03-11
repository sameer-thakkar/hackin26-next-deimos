import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { SwapButton } from 'Components/common/airportTransfers/selectPage/styles';

import TYPE_LABELS from 'Static/typography/labels';

export const SearchUnitContainer = styled.div<{
	$isAnyPopupOpenOnMweb?: boolean;
}>`
	margin-top: -0.8rem;
	position: relative;

	z-index: 1;
	@media (max-width: 768px) {
		z-index: ${({ $isAnyPopupOpenOnMweb }) =>
			$isAnyPopupOpenOnMweb ? 1112 : 1};
	}
`;

export const FlexContainer = styled.div`
	display: flex;
`;

export const OneTripTypeText = styled.h4`
	margin-top: 0.5rem;
	margin-bottom: 1.2rem;

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	color: ${COLORS.GRAY.G2};

	@media (max-width: 768px) {
		margin-top: 0.2rem;
	}
`;

export const TabButton = styled.button<{ $selected: boolean }>`
	display: flex;
	align-items: center;
	gap: 0.4rem;
	background: ${({ $selected }) => ($selected ? 'white' : COLORS.GRAY.G8)};
	padding: 1.2rem 2rem 2.4rem 2rem;
	z-index: ${({ $selected }) => ($selected ? 1 : 0)};

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	font-size: 1.5rem;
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
			`padding-right: 2.6rem; border-top-right-radius: 0px`};
	}

	&:last-child {
		transform: translateY(10px) translateX(-10px);
		z-index: ${({ $selected }) => ($selected ? 2 : 0)};
		${({ $selected }) =>
			!$selected && `padding-left: 2.6rem; border-top-left-radius: 0px`};
	}

	svg {
		width: 1.2rem;
		height: 1.2rem;
		margin-top: 0.2rem;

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
		filter: none !important;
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
		padding: 1.2rem 1.6rem 2rem 1.6rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

export const InputsWrapper = styled.div<{
	$areTabButtonsHidden?: boolean;
}>`
	position: relative;
	padding: 2rem;
	background-color: white;
	width: 100%;
	border: 1px solid ${COLORS.GRAY.G6};
	border-radius: 10px;

	.separator {
		order: 1;
		width: 0.1rem;
		height: 100%;
		background-color: ${COLORS.GRAY.G6};

		.one-direction-icon {
			position: absolute;
			top: calc(50% - 1.5rem);
			left: calc(50% - 1.6rem);

			height: 3.2rem;
			width: 3.2rem;
		}

		${SwapButton} {
			border-radius: 2rem;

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
		padding: 1.6rem;

		.separator {
			position: absolute;
			width: 0;
			right: 1.6rem;
			top: -0.25rem;
			z-index: 2;

			svg {
				width: 3.6rem;
				height: 3.6rem;
			}

			.one-direction-icon {
				transform: rotate(90deg);
				left: -4.4rem;
			}

			${SwapButton} {
				&:hover {
					box-shadow: none;
				}
				right: 1.6rem;
			}
		}

		${({ $areTabButtonsHidden }) =>
			$areTabButtonsHidden &&
			css`
				padding: 0;
				.separator {
					position: static;
					height: 1px;
					width: calc(100% - 8rem);
					margin: 0 1.6rem;

					button {
						top: calc(50% - 1.8rem);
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
		row-gap: 1.6rem;

		border: none;
	}
`;
