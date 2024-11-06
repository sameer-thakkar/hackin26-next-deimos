/* eslint-disable-next-line no-restricted-imports */
import styled, { css, keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const SelectionList = styled.div<{ $isSelected?: boolean }>`
	border: 0.0625rem solid ${colors.GREY.E2};
	border-radius: 0.5rem;
	margin-top: 1rem;
`;

export const AvailabilityContainer = styled.div<{
	$disableUnderline?: boolean;
}>`
	display: flex;
	align-items: center;
	gap: 4px;
	color: #02819c;
	margin-top: 0.3975rem;
	font-family: ${fonts.HALYARD.TEXT};
	font-size: 0.75rem;
	font-weight: 500;
	line-height: 1rem;
	height: 1rem;

	span {
		text-decoration: ${props =>
			props.$disableUnderline ? 'none' : 'underline'};
		margin-top: -0.0625rem;
	}

	.chevron-icon {
		margin-top: 0.0625rem;
		margin-left: -2px;
	}
	.calendar-icon {
		margin-top: 0.0625rem;
	}
`;

export const SelectionText = styled.div`
	display: flex;
	flex-direction: column;
	gap: 2px;

	.fieldTitle {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color: ${colors.GREY[66]};
	}

	.fieldValue {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
		color: ${colors.GREY[44]};
	}
`;

const scaleAnimation = keyframes`
  from {
    transform: scale(0.9);
  }
  to {
    transform: scale(1);
  }
`;

export const Selection = styled.div<{
	$disabled: boolean;
	$isNextTab?: boolean;
	$isPaxSelection?: boolean;
	$showItem?: boolean;
	$isNotClickable: boolean;
}>`
	display: flex;
	align-items: center;
	justify-content: space-between;
	position: relative;
	border: 1px solid ${colors.GREY['E2']};
	border-radius: 8px;
	height: ${({ $showItem }) => ($showItem ? '3.5rem' : '0')};
	border-color: ${({ $showItem }) =>
		$showItem ? colors.GREY['E2'] : 'transparent'};
	padding: ${({ $showItem }) => ($showItem ? '0.5rem 0.75rem' : '0')};
	overflow: hidden;
	transition: height 150ms ease-in-out, border-color 150ms ease-in-out 10ms,
		padding 10ms ease-in-out;

	${({ $isNotClickable: $isFlexiOrSingleTimeSlot, $showItem }) =>
		$isFlexiOrSingleTimeSlot &&
		$showItem &&
		css`
			border: none;
			border-radius: 0;
			padding-block: 0;
			padding-inline: 0.625rem;
			height: 2.5rem;
			&::before {
				content: '';
				position: absolute;
				border-radius: 20px;
				height: 100%;
				width: 2px;
				background: ${colors.GREY.C4};
				left: 0;
			}
		`}
`;

export const ReadMoreButton = styled.div<{
	$addTopMargin?: boolean;
	$isExpanded?: boolean;
	$overrideMargin?: boolean;
	$isPaxInfo?: boolean;
}>`
	${({ $isPaxInfo }) =>
		$isPaxInfo
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};

	color: ${({ $isPaxInfo }) =>
		$isPaxInfo ? colors.GREY[44] : colors.GREY[66]};
	display: flex;
	align-items: center;
	gap: 4px;

	${({ $addTopMargin }) =>
		$addTopMargin ? 'margin-top: 0.125rem;' : 'margin-top: 0.0625rem;'}

	${({ $isPaxInfo, $isExpanded }) =>
		!$isPaxInfo && $isExpanded ? 'margin-top: 0.25rem;' : 'margin-top: 0;'};

	${({ $overrideMargin }) => $overrideMargin && 'margin-top: 6px;'}

	div {
		padding-top: 0.15rem;
		svg {
			width: 14px;
			height: 14px;
			${({ $isExpanded }) =>
				$isExpanded
					? 'transform: rotate(180deg);'
					: 'transform: rotate(0);'}
		}
	}
`;

export const PricingAndCTASection = styled.div`
	display: flex;
	width: 100%;
	justify-content: space-between;

	margin-top: 1.25rem;

	align-items: flex-end;

	button {
		min-width: max-content;
		border-radius: 8px;
		height: 2.25rem;

		&:hover:not(.selected) {
			background-color: white;
		}

		@media (hover: hover) {
			&:hover {
				background-color: #f3e9ff;
			}
		}

		&:active {
			background-color: #e6ccff; // fixes hoverc
		}
	}
`;

export const PriceSection = styled.div<{
	$isUnavailable?: boolean;
	$disablePriceMargin?: boolean;
	$marginTop?: string | number | null;
}>`
	display: flex;
	flex-direction: column;
	${({ $marginTop }) => $marginTop && `margin-top: ${$marginTop}rem`};

	.from-text {
		font-family: ${fonts.HALYARD.TEXT};
		font-size: 0.75rem;
		font-weight: 300;
		line-height: 1rem;
		margin: 0;
		padding: 0;
		color: ${colors.GREY[66]};
	}

	.from-price-container {
		display: flex;
		align-items: center;
		gap: 0.125rem;
	}

	.scratch-price {
		font-family: ${fonts.HALYARD.TEXT};
		font-size: 0.75rem;
		font-weight: 300;
		line-height: 1rem;
		margin: 0;
		padding: 0;
		color: ${colors.GREY[66]};
		text-decoration: line-through;
	}

	.final-price {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		margin-top: ${({ $disablePriceMargin }) =>
			$disablePriceMargin ? '0' : '0.125rem'};
		.price-value {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)}
			color: ${({ $isUnavailable }) =>
				$isUnavailable ? colors.GREY[88] : colors.GREY[22]};
		}
		.sold-out {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			font-size: 1.125rem;
			color: ${colors.GREY[44]};
		}
	}
`;

export const SavingTag = styled.div<{ $isUnavailable?: boolean }>`
	display: flex;
	align-items: center;
	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		background: ${({ $isUnavailable }) =>
			$isUnavailable ? colors.GREY['9F'] : '#088943'};
		transform: translateX(-0.0625rem);
		padding: 0.0625rem 0.375rem 0.1875rem 0.125rem;
		color: white;
		height: 20px;
		display: flex;
		align-items: center;
		border-radius: 0 0.25rem 0.25rem 0;
	}
`;

export const CardHeader = styled.div`
	padding: 0.75rem;
	padding-top: 0.5rem;
`;

export const VariantCardWrapper = styled.div<{
	$isSelected?: boolean;
	$isAvailable?: boolean;
	$isClicked?: boolean;
	$shouldScaleDown?: boolean;
}>`
	border-width: 1px 1px 3px 1px;
	border-style: solid;
	border-color: ${colors.GREY['E2']};
	border-radius: 0.75rem;
	overflow: hidden;
	${({ $isSelected }) =>
		$isSelected && `border-color: ${colors.PURPS_LIGHT};`}
	transition: all 150ms ease-in-out;
`;

export const TitleSection = styled.div<{ $isUnavailable?: boolean }>`
	display: flex;
	gap: 0.75rem;
	justify-content: space-between;
	width: 100%;
	padding-top: 0.125rem;
	.title {
		font-size: 1.125rem;
		line-height: 1.5rem;
		font-weight: 500;
		letter-spacing: 0;
		font-family: ${fonts.HALYARD.TEXT};
		color: ${({ $isUnavailable }) =>
			$isUnavailable ? colors.GREY['9F'] : colors.GREY[22]};
	}
`;

const bounceAlpha = keyframes`
  0% { opacity: 0; transform: translateX(-8px); }
  20% { opacity: 1; transform: translateX(0px); }
  80% { opacity: 1; transform: translateX(0px); }
  100% { opacity: 0; transform: translateX(8px); }
`;

export const ChevronWrapper = styled.div`
	height: 1rem;
	width: 1rem;
	position: relative;
`;

export const Arrow = styled.span`
	position: absolute;
	top: 0.375rem;
	left: 0;
	width: 1rem;
	height: 1rem;
	margin-top: -0.125rem;
	background-size: contain;
	animation: ${bounceAlpha} 1.5s infinite cubic-bezier(0.4, 0, 0.2, 1);
`;

export const SelectionDetails = styled.div<{
	$showItem?: boolean;
	$isMultiTime: boolean;
}>`
	padding: ${({ $showItem }) => ($showItem ? '1rem 0.75rem' : '0')};
	${({ $isMultiTime }) => $isMultiTime && `padding-top: 0.25rem;`};
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
`;

export const DashedSeparatorHorizontal = styled.div`
	height: 1px;
	width: 92%;

	margin: 0 auto;
	border: 0;
	border-top: 1px dashed ${colors.GREY.E2};

	border-image: repeating-linear-gradient(
		to right,
		${colors.GREY.E2},
		${colors.GREY.E2} 4px,
		transparent 4px,
		transparent 10px
	);
	border-image-slice: 1;
`;
