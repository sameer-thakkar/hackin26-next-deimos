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
	height: 2rem;
	padding: 0.3rem 0.4rem 0.4rem 0.4rem;
	border-radius: 2.6rem;
	min-width: 2rem;

	background-color: ${colors.BRAND_COLORS.PURPS};

	display: flex;
	justify-content: center;
	align-items: center;
	flex-wrap: wrap;

	transition: all 0.3s;

	visibility: visible;
	opacity: 1;
	margin-right: 0.6rem;
	transform: scale(1);
	transform-origin: center;

	.counter-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		line-height: 1rem;
		height: 1.2rem;
		color: ${colors.GREY_DS.G8};
		text-align: center;
	}

	@media (max-width: 768px) {
		height: 1.6rem;
		min-width: 1.6rem;

		.counter-text {
			font-family: halyard-display, -apple-system, BlinkMacSystemFont,
				'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
			height: 1rem;
			font-size: 1rem;
			font-style: normal;
			font-weight: 500;
			line-height: 1rem;
		}
	}

	${({ $isVisible }) => !$isVisible && hideCount}
`;

export const CheckBoxContainer = styled.span`
	display: flex;
	justify-content: center;
	align-items: center;

	height: 2rem;
	width: 2rem;
	border-radius: 0.2rem;

	background-color: ${colors.WHITE};
	border: 0.1rem solid ${colors.GREY_DS.G6};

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
	padding: 1.2rem 2.4rem;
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
			border: 0.1rem solid ${colors.BRAND_COLORS.PURPS};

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
	transform-origin: 4rem 0;
	box-shadow: 0px 4px 8px 0px #0000001f, 0px -1px 2px 0px #00000014;

	${({ $isVisible }) =>
		!$isVisible &&
		`
	transform: translateY(-10%) scale(0);
	box-shadow: 0px 4px 8px 0px transparent, 0px -1px 2px 0px transparent;`}

	transition: all .2s ease-in-out;
	position: absolute;
	top: calc(100% + 1rem);
	width: 28rem;
	max-height: 36.8rem;
	z-index: 100;
	background-color: ${colors.WHITE};
	border-radius: 0.8rem;
	overflow-x: auto;

	&::-webkit-scrollbar {
		display: none;
	}

	${DropdownItem} {
		${({ $isVisible }) => !$isVisible && disableActions}

		&:first-child {
			margin-top: 0.8rem;
		}

		&:last-child {
			margin-bottom: 0.8rem;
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
			height: 1.4rem;
			width: 1.4rem;
			margin-top: 0.2rem;
			margin-left: 0.6rem;

			@media (max-width: 768px) {
				height: 1.2rem;
				width: 1.2rem;
			}
		}
	}

	&::before,
	&::after {
		content: '';
		position: absolute;
		height: 9.6rem;
		width: 28rem;
		z-index: 101;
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
		top: calc(100% + 1rem);
		border-radius: 0.8rem 0.8rem 0 0;
	}

	&::after {
		visibility: ${({ $showNextShadow, $isVisible }) =>
			$showNextShadow && $isVisible ? 'visible' : 'hidden'};
		opacity: ${({ $showNextShadow, $isVisible }) =>
			$showNextShadow && $isVisible ? 1 : 0};
		top: calc(100% + 1rem + 36.8rem);
		transform: translateY(-100%);
		border-radius: 0 0 0.8rem 0.8rem;
		background: linear-gradient(
			180deg,
			rgba(255, 255, 255, 0) 0%,
			#ffffff 100%
		);
	}
`;

export const ButtonsContainer = styled.div`
	display: flex;
	flex-direction: row;
	width: 100%;
	gap: 0.8rem;
	padding-bottom: 4.8rem;
`;

export const BottomSheetHeader = styled.div`
	display: flex;
	flex-direction: row;
	width: 100%;
	justify-content: space-between;
	align-items: center;
	padding: 2.4rem 2.4rem 1.6rem;

	border-bottom: 1px solid ${colors.GREY_DS.G6};

	svg {
		height: 1.5rem;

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
	max-height: 33.8rem;
	overflow-y: scroll;
	padding: 0 2.4rem;

	${DropdownItem} {
		padding: 1.2rem 0;
		background-color: transparent;

		&:not(:last-child) {
			border-bottom: 0.1rem solid ${colors.GREY_DS.G6};
		}

		&:first-child {
			margin-top: 0.8rem;
		}

		&:last-child {
			margin-bottom: 0.8rem;
		}

		${Icon} {
			height: 1.6rem;
			width: 1.6rem;
			margin-right: 1.2rem;
		}
	}
`;
