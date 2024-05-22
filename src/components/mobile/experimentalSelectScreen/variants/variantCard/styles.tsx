import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SelectionList = styled.div<{ $isSelected?: boolean }>`
	border: 0.0625rem solid ${colors.GREY.E2};
	border-radius: 0.5rem;
	margin-top: 1rem;
`;

export const AvailabilityContainer = styled.div`
	display: flex;
	align-items: center;
	gap: 0.25rem;
	color: ${colors.BEACH};
	margin-top: 0.5rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	span {
		text-decoration: underline;
		margin-top: -0.0625rem;
	}

	.chevron-icon {
		margin-top: 0.125rem;
	}

	.calendar-icon {
		margin-top: 0.0625rem;
	}
`;

export const Selection = styled.div<{
	$disabled: boolean;
	$isNextTab?: boolean;
}>`
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 1rem;
	position: relative;

	&:not(:last-of-type)::after {
		content: '';
		position: absolute;
		width: 90%;
		height: 0.0625rem;
		background: ${colors.GREY.E2};
		left: 50%;
		transform: translateX(-50%);
		bottom: 0;
	}

	.subtext {
		margin-left: 1.5rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color: ${colors.GREY[66]};
		margin-top: 0.125rem;
	}

	.title {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		span {
			color: ${({ $disabled, $isNextTab }) =>
				$disabled
					? colors.GREY['9F']
					: $isNextTab
					? colors.GREY_DS.G3
					: colors.GREY[44]};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		}
	}
`;

export const ReadMoreButton = styled.div<{ $addTopMargin?: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	color: ${colors.GREY[66]};
	text-decoration: underline;
	${({ $addTopMargin }) => $addTopMargin && 'margin-top: 0.125rem;'}
`;

export const PriceSection = styled.div<{ $isUnavailable?: boolean }>`
	margin-top: 1rem;
	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color: ${colors.GREY[66]};
		span {
			font-size: 0.75rem !important;
			text-decoration: line-through;
		}
	}
	h6 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
		color: ${({ $isUnavailable }) =>
			$isUnavailable ? colors.GREY[88] : colors.GREY[44]};
	}
	.final-price {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}
`;

export const SavingTag = styled.div<{ $isUnavailable?: boolean }>`
	display: flex;
	align-items: center;
	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		background: ${({ $isUnavailable }) =>
			$isUnavailable ? colors.GREY['9F'] : '#088943'};
		transform: translateX(-0.0625rem);
		padding: 0.0625rem 0.25rem 0.125rem 0.0625rem;
		color: white;
		height: 22.5px;
		display: flex;
		align-items: center;
		border-radius: 0 0.25rem 0.25rem 0;
	}
`;

export const CardHeader = styled.div<{ $isSelected?: boolean }>`
	padding: 0.75rem;
	${({ $isSelected }) =>
		$isSelected &&
		'background: linear-gradient(180deg, rgba(248, 246, 255, 0.80) 0.41%, rgba(255, 255, 255, 0.00) 76%), #FFF;'}
`;

export const RadioButton = styled.div<{
	$isSelected?: boolean;
	$isUnavailable?: boolean;
}>`
	height: 1.25rem;
	width: 1.25rem;
	margin-top: 0.125rem;
	border: 0.0625rem solid ${colors.GREY_DS.G6};
	background: ${({ $isUnavailable }) =>
		$isUnavailable ? colors.GREY.G8 : colors.WHITE};
	border-radius: 50%;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;

	&.selected {
		background: ${colors.PURPS};
		position: relative;
		border: none;

		div {
			height: 0.5rem;
			width: 0.5rem;
			background: ${colors.WHITE};
			border-radius: 50%;
		}
	}
`;

export const VariantCardWrapper = styled.div<{
	$isSelected?: boolean;
	$isAvailable?: boolean;
}>`
	border: 0.0625rem solid ${colors.GREY.E2};
	${({ $isAvailable }) =>
		$isAvailable && `box-shadow: 0 0.125rem 0.375rem 0 #0000000d;`}

	border-radius: 0.75rem;
	overflow: hidden;
	${({ $isSelected }) =>
		$isSelected && `border-color: ${colors.PURPS_LEVEL[50]};`}
`;

export const TitleSection = styled.div<{ $isUnavailable?: boolean }>`
	display: flex;
	gap: 0.75rem;
	justify-content: space-between;
	width: 100%;
	h4 {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
		color: ${({ $isUnavailable }) =>
			$isUnavailable ? colors.GREY[88] : colors.GREY_DS.G2};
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
	animation: ${bounceAlpha} 1.5s infinite cubic-bezier(0.6, 0, 0.4, 1.5);
`;
