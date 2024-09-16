/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import {
	Container as Button,
	Icon,
} from 'Components/common/pillSingleSelector/styles';
import { disableActions } from 'Components/common/youtubeVideo/style';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const hideCount = css`
	height: 0;
	min-width: 0;
	visibility: hidden;
	opacity: 0;
	margin-right: 0;
	transform: scale(0);
	padding: 0;

	.counter-text {
		display: none;
	}

	@media (max-width: 768px) {
		height: 0;
		min-width: 0;
	}
`;

export const CountContainer = styled.div<{ $isVisible?: boolean }>`
	height: 1.25rem;
	padding: 0.1875rem 0.25rem 0.25rem 0.25rem;
	border-radius: 1.625rem;
	min-width: 1.25rem;

	background-color: ${colors.BRAND_COLORS.PURPS};

	display: flex;
	justify-content: center;
	align-items: center;
	flex-wrap: wrap;

	transition: all 0.3s;

	visibility: visible;
	opacity: 1;
	margin-right: 0.375rem;
	transform: scale(1);
	transform-origin: center;

	.counter-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		line-height: 0.625rem;
		height: 0.75rem;
		color: ${colors.GREY_DS.G8};
		text-align: center;
	}

	@media (max-width: 768px) {
		height: 1rem;
		min-width: 1rem;

		.counter-text {
			font-family: halyard-display, -apple-system, BlinkMacSystemFont,
				'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
			height: 0.625rem;
			font-size: 0.625rem;
			font-style: normal;
			font-weight: 500;
			line-height: 0.625rem;
		}
	}

	${({ $isVisible }) => !$isVisible && hideCount}
`;

export const CheckBoxContainer = styled.span`
	display: flex;
	justify-content: center;
	align-items: center;

	height: 1.25rem;
	width: 1.25rem;
	border-radius: 0.125rem;

	background-color: ${colors.WHITE};
	border: 0.0625rem solid ${colors.GREY_DS.G6};

	svg {
		opacity: 0;
		transform: scale(0.75);
		transition: all 0.3s;
	}
`;

export const DropdownItemInfoContainer = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
`;

export const DropdownItem = styled.label<{ $isSelected?: boolean }>`
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	width: 100%;
	padding: 0.75rem 1.5rem;
	background-color: ${({ $isSelected }) =>
		$isSelected ? colors.PURPS_LEVEL[10] : colors.WHITE};
	cursor: pointer;
	transition: all 0.3s;

	.dropdown-content-title {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)}
		color: ${({ $isSelected }) =>
			$isSelected ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2};
		transition: all 0.3s;
	}

	input {
		display: none;
	}

	&:hover {
		background-color: ${({ $isSelected }) =>
			$isSelected ? colors.PURPS_LEVEL[10] : colors.GREY_DS.G8};
	}

	${({ $isSelected }) =>
		$isSelected &&
		`
        ${CheckBoxContainer} {
			background-color: ${colors.BRAND_COLORS.PURPS};
            border: 0.0625rem solid ${colors.BRAND_COLORS.PURPS};

            svg {
                opacity: 1;
                transform: scale(1);
            }
        }
    `};
`;

export const Dropdown = styled.div<{
	$isVisible?: boolean;
}>`
	visibility: ${({ $isVisible }) => ($isVisible ? 'visible' : 'hidden')};
	opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
	transform-origin: 2.5rem 0;
	box-shadow: 0px 4px 8px 0px #0000001f, 0px -1px 2px 0px #00000014;

	${({ $isVisible }) =>
		!$isVisible &&
		`
	transform: translateY(-10%) scale(0);
	box-shadow: 0px 4px 8px 0px transparent, 0px -1px 2px 0px transparent;`}

	transition: all .2s ease-in-out;
	position: absolute;
	top: calc(100% + 0.625rem);
	width: 17.5rem;
	max-height: 23rem;
	z-index: 98; //header is 100
	background-color: ${colors.WHITE};
	border-radius: 0.5rem;
	overflow-x: auto;

	&::-webkit-scrollbar {
		display: none;
	}

	${DropdownItem} {
		${({ $isVisible }) => !$isVisible && disableActions}

		&:first-child {
			margin-top: 0.5rem;
		}

		&:last-child {
			margin-bottom: 0.5rem;
		}
	}
`;

export const Container = styled.div<{
	$showPrevShadow?: boolean;
	$showNextShadow?: boolean;
	$isVisible?: boolean;
	$isSelected?: boolean;
}>`
	position: relative;

	${Button} {
		${({ $isSelected }) =>
			$isSelected && `border: 1px solid ${colors.BRAND_COLORS.PURPS}`};
		svg {
			height: 0.875rem;
			width: 0.875rem;
			margin-top: 0.125rem;
			margin-left: 0.375rem;

			@media (max-width: 768px) {
				height: 0.75rem;
				width: 0.75rem;
			}
		}
	}
	@media (min-width: 768px) {
		&::before,
		&::after {
			content: '';
			position: absolute;
			height: 6rem;
			width: 17.5rem;
			z-index: 99;
			transition: all 0.3s;
			${disableActions};

			background: linear-gradient(
				0deg,
				rgba(255, 255, 255, 0) 0%,
				#ffffff 100%
			);
		}

		&::before {
			visibility: ${({ $showPrevShadow, $isVisible }) =>
				$showPrevShadow && $isVisible ? 'visible' : 'hidden'};
			opacity: ${({ $showPrevShadow, $isVisible }) =>
				$showPrevShadow && $isVisible ? 1 : 0};
			top: calc(100% + 0.625rem);
			border-radius: 0.5rem 0.5rem 0 0;
		}

		&::after {
			visibility: ${({ $showNextShadow, $isVisible }) =>
				$showNextShadow && $isVisible ? 'visible' : 'hidden'};
			opacity: ${({ $showNextShadow, $isVisible }) =>
				$showNextShadow && $isVisible ? 1 : 0};
			top: calc(100% + 23.625rem);
			transform: translateY(-100%);
			border-radius: 0 0 0.5rem 0.5rem;
			background: linear-gradient(
				180deg,
				rgba(255, 255, 255, 0) 0%,
				#ffffff 100%
			);
		}
	}
`;

export const ButtonsContainer = styled.div`
	display: flex;
	flex-direction: row;
	width: 100%;
	gap: 0.5rem;
	padding-bottom: 3rem;
`;

export const BottomSheetHeader = styled.div`
	display: flex;
	flex-direction: row;
	width: 100%;
	justify-content: space-between;
	align-items: center;
	padding: 1.5rem 1.5rem 1rem;

	border-bottom: 1px solid ${colors.GREY_DS.G6};

	svg {
		height: 0.9375rem;

		rect {
			fill: transparent;
		}
		path {
			stroke: black;
		}
	}
`;

export const BottomSheetHeaderText = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
`;

export const BottomSheetInnerContainer = styled.div`
	max-height: 21.125rem;
	overflow-y: scroll;
	padding: 0 1.5rem;

	${DropdownItem} {
		padding: 0.75rem 0;
		background-color: transparent;

		&:not(:last-child) {
			border-bottom: 0.0625rem solid ${colors.GREY_DS.G6};
		}

		&:first-child {
			margin-top: 0.5rem;
		}

		&:last-child {
			margin-bottom: 0.5rem;
		}

		${Icon} {
			height: 1rem;
			width: 1rem;
			margin-right: 0.75rem;
		}
	}
`;
