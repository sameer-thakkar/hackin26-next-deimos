import styled, { keyframes } from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';
import { COLORS } from '@headout/fresh-aer';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const LocationPickerContainer = styled.div<{
	$reverse: boolean;
}>`
	display: grid;
	grid-template-columns: 1fr 1fr;
	grid-auto-flow: column;
	position: relative;

	min-width: min-content;

	grid-column-gap: 0.8rem;

	> .field:last-child {
		order: ${({ $reverse }) => ($reverse ? 1 : 2)};
	}

	> .field:first-child {
		order: ${({ $reverse }) => ($reverse ? 2 : 1)};
	}

	width: 53.5rem;

	@media (max-width: 768px) {
		width: auto;
		grid-auto-flow: row;
		grid-template-columns: 1fr;
		grid-auto-rows: 1fr;
		grid-row-gap: 1.6rem;

		> div:last-child {
			margin-left: 0;
		}

		> div:first-child {
			margin-left: 0;
		}
	}
`;

export const SwapButton = styled.button`
	position: absolute;
	left: calc(50% - 1.6rem);
	top: calc(50% - 1.6rem);
	z-index: 1;
	border: none;
	background: none;
	cursor: pointer;
	transform: rotate(-90deg);

	svg {
		width: 3.2rem;
		height: 3.2rem;
	}

	transition: transform 0.3s cubic-bezier(0.075, 0.82, 0.165, 1);

	&.reverse {
		transform: rotate(90deg);
	}

	:hover circle {
		fill: ${COLORS.GRAY.G8};
		stroke: ${COLORS.GRAY.G6};
	}

	@media (max-width: 768px) {
		right: 1rem;
		left: initial;
		transform: rotate(0deg);

		svg {
			width: 3.8rem;
			height: 3.8rem;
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
		margin-left: 0.4rem;
	}

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
	}
`;

export const InputsWrapper = styled.div`
	display: grid;
	grid-template-columns: 1fr max-content max-content max-content;
	column-gap: 1.2rem;
	grid-auto-flow: column;

	background-color: white;
	padding: 2.4rem;
	width: 100%;
	border-radius: 1.2rem;
	border: 1px solid ${COLORS.GRAY.G6};

	box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1),
		0px 0px 1px 0px rgba(0, 0, 0, 0.1);

	border: 1px solid ${COLORS.GRAY.G6};

	box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1),
		0px 0px 1px 0px rgba(0, 0, 0, 0.1);

	.search-button {
		height: 100%;
		border-radius: 0.8rem;

		max-width: 100%;
		width: 11.4rem;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
		}

		:hover {
			background-color: ${COLORS.TEXT.PURPS_3};
		}
	}

	.disabled-button {
		background-color: ${COLORS.GRAY.G5};
		box-shadow: none;

		color: ${COLORS.GRAY.G2};
	}

	position: relative;
	z-index: 1;

	@media (max-width: 768px) {
		.search-button {
			width: 100%;
		}

		padding: 1.6rem;
	}
`;

export const BestValueBooster = styled.div`
	position: absolute;
	top: 1.8rem;
	left: -1.2rem;
	z-index: 1;
	background-color: ${COLORS.BUTTON.OKAY_GREEN};

	color: white;
	font-family: ${fonts.HALYARD.TEXT};
	font-size: 1.2rem;
	font-weight: 700;
	line-height: 2rem; /* 166.667% */
	letter-spacing: 0.03rem;
	text-transform: uppercase;

	display: flex;
	align-items: center;

	padding: 0.2rem 1rem;

	transform: skew(-10deg);

	border-radius: 0.2rem;

	svg {
		width: 1.2rem;
	}

	svg {
		margin-right: 0.4rem;
	}
	svg path {
		fill: white;
	}
`;
