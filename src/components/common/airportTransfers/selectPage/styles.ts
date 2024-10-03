/* eslint-disable-next-line no-restricted-imports */
import styled, { css, keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { TopText } from 'Components/desktop/airportTransfersSelectPage/locationPicker/style';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const secondFieldDesktopStyles = css`
	@media (min-width: 769px) {
		& > ${TopText} {
			left: 3.16rem;
		}
		input {
			padding-left: 3.125rem;
		}
		span {
			left: 1.25rem;
		}
	}
`;

export const LocationPickerContainer = styled.div<{
	$reverse: boolean;
}>`
	display: grid;
	grid-template-columns: 1fr 1fr;
	grid-auto-flow: column;
	position: relative;

	min-width: min-content;

	grid-column-gap: 0.5rem;

	& > .field:last-child {
		order: ${({ $reverse }) => ($reverse ? 1 : 2)};

		${({ $reverse }) => !$reverse && secondFieldDesktopStyles};
	}

	& > .field:first-child {
		order: ${({ $reverse }) => ($reverse ? 2 : 1)};

		${({ $reverse }) => $reverse && secondFieldDesktopStyles};
	}

	width: clamp(100%, 36.25rem, 100%);

	@media (max-width: 768px) {
		width: auto;
		grid-auto-flow: row;
		grid-template-columns: 1fr;
		grid-auto-rows: 1fr;
		grid-row-gap: 1rem;

		> div:last-child {
			margin-left: 0;
		}

		> div:first-child {
			margin-left: 0;
		}

		button:active {
			filter: brightness(1) !important;
		}
	}
`;

export const SwapButton = styled.button`
	position: absolute;
	left: calc(50% - 1rem);
	top: calc(50% - 1rem);
	z-index: 1;
	border: none;
	background: none;
	cursor: pointer;
	transform: rotate(90deg);

	svg {
		width: 2rem;
		height: 2rem;
	}

	transition: transform 0.3s cubic-bezier(0.7, 1, 0.3, 1);

	&.reverse {
		transform: rotate(270deg);
	}

	border-radius: 2rem;

	@media (hover: hover) {
		&:hover {
			box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
		}
	}

	:hover circle {
		fill: white;
	}

	@media (max-width: 768px) {
		right: 0.625rem;
		left: initial;
		transform: rotate(0deg);
		top: calc(50% - 1.2rem);

		&:active {
			outline: none !important;
			box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
		}

		svg {
			width: 2.25rem;
			height: 2.25rem;
		}

		&.reverse {
			transform: rotate(180deg);
		}
	}
`;

const shine = keyframes`
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: 200px 0;
  }
`;

export const Shimmer = styled.div`
	animation: ${shine} 2s infinite linear;
	background: linear-gradient(to right, #e6e5e5 8%, #f9f7f7 38%, #e6e5e5 54%);
	background-size: 200px 100%;
	position: relative;
`;

export const StyledPrice = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	color: ${COLORS.GRAY.G3};
`;

export const MoreDetailsButton = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	display: flex;
	align-items: center;
	color: #60c;

	svg {
		margin-left: 0.25rem;
	}

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
	}
`;

export const InputsWrapper = styled.div`
	position: relative;
	width: 100%;
	display: grid;
	grid-template-columns: 1.66fr minmax(19rem, 1fr) 11rem 7.625rem;
	grid-template-rows: 3.875rem;
	column-gap: 0.75rem;
	grid-auto-flow: column;
	min-width: max-content;

	background-color: white;
	padding: 1.25rem;
	border-radius: 0.75rem;
	border: 1px solid ${COLORS.GRAY.G6};

	box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1),
		0px 0px 1px 0px rgba(0, 0, 0, 0.1);

	border: 1px solid ${COLORS.GRAY.G6};

	box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1),
		0px 0px 1px 0px rgba(0, 0, 0, 0.1);

	.search-button {
		height: 100%;
		border-radius: 0.5rem;

		max-width: 100%;

		svg {
			width: 1.875rem;
		}
	}

	z-index: 1;

	@media (max-width: 768px) {
		z-index: unset;
		min-width: unset;
		grid-template-rows: 1fr;
		position: fixed;
		width: calc(100vw - 3rem);

		.search-button {
			width: 100%;

			span {
				${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}
			}
		}

		.disabled-button {
			background-color: ${COLORS.GRAY.G5};
			box-shadow: none;

			color: ${COLORS.GRAY.G2};
		}

		padding: 1rem;

		.popup-header {
			margin-bottom: 0;
		}
	}
`;

export const BestValueBooster = styled.div`
	position: absolute;
	top: 0.75rem;
	left: -0.75rem;
	z-index: 1;
	background-color: ${COLORS.BUTTON.OKAY_GREEN};

	color: white;
	font-family: ${fonts.HALYARD.TEXT};
	font-size: 0.75rem;
	font-weight: 700;
	line-height: 1.25rem; /* 166.667% */
	letter-spacing: 0.0187rem;
	text-transform: uppercase;

	display: flex;
	align-items: center;

	padding: 0.125rem 0.625rem;

	transform: skew(-10deg);

	border-radius: 0.125rem;

	svg {
		width: 0.75rem;
	}

	svg {
		margin-right: 0.25rem;
	}
	svg path {
		fill: white;
	}
`;
