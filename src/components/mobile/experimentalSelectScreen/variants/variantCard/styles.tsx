import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SelectionList = styled.div<{ $isSelected?: boolean }>`
	border: 0.1rem solid ${colors.GREY.E2};
	border-radius: 0.8rem;
	margin-top: 1.6rem;
`;

export const AvailabilityContainer = styled.div`
	display: flex;
	align-items: center;
	gap: 0.4rem;
	color: ${colors.BEACH};
	margin-top: 0.8rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	span {
		text-decoration: underline;
		margin-top: -0.1rem;
	}

	.chevron-icon {
		margin-top: 0.2rem;
	}

	.calendar-icon {
		margin-top: 0.1rem;
	}
`;

export const Selection = styled.div<{
	$disabled: boolean;
	$isNextTab?: boolean;
}>`
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 1.6rem;
	position: relative;

	&:not(:last-of-type)::after {
		content: '';
		position: absolute;
		width: 90%;
		height: 0.1rem;
		background: ${colors.GREY.E2};
		left: 50%;
		transform: translateX(-50%);
		bottom: 0;
	}

	.subtext {
		margin-left: 2.4rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color: ${colors.GREY[66]};
		margin-top: 0.2rem;
	}

	.title {
		display: flex;
		align-items: center;
		gap: 0.8rem;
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
	${({ $addTopMargin }) => $addTopMargin && 'margin-top: 0.2rem;'}
`;

export const PriceSection = styled.div<{ $isUnavailable?: boolean }>`
	margin-top: 1.6rem;
	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color: ${colors.GREY[66]};
		font-size: 1.2rem !important;
		span {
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
		gap: 0.4rem;
	}
`;

export const SavingTag = styled.div<{ $isUnavailable?: boolean }>`
	display: flex;
	align-items: center;
	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		background: ${({ $isUnavailable }) =>
			$isUnavailable ? colors.GREY['9F'] : '#088943'};
		transform: translateX(-0.1rem);
		padding: 0.1rem 0.4rem 0.2rem 0.1rem;
		color: white;
		height: 22.5px;
		display: flex;
		align-items: center;
		border-radius: 0 0.4rem 0.4rem 0;
	}
`;

export const CardHeader = styled.div<{ $isSelected?: boolean }>`
	padding: 1.2rem;
	${({ $isSelected }) =>
		$isSelected &&
		'background: linear-gradient(180deg, rgba(248, 246, 255, 0.80) 0.41%, rgba(255, 255, 255, 0.00) 76%), #FFF;'}
`;

export const RadioButton = styled.div<{
	$isSelected?: boolean;
	$isUnavailable?: boolean;
}>`
	height: 2rem;
	width: 2rem;
	margin-top: 0.2rem;
	border: 0.1rem solid ${colors.GREY_DS.G6};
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
			height: 0.8rem;
			width: 0.8rem;
			background: ${colors.WHITE};
			border-radius: 50%;
		}
	}
`;

export const VariantCardWrapper = styled.div<{
	$isSelected?: boolean;
	$isAvailable?: boolean;
}>`
	border: 0.1rem solid ${colors.GREY.E2};
	${({ $isAvailable }) =>
		$isAvailable && `box-shadow: 0 0.2rem 0.6rem 0 #0000000d;`}

	border-radius: 1.2rem;
	overflow: hidden;
	${({ $isSelected }) =>
		$isSelected && `border-color: ${colors.PURPS_LEVEL[50]};`}
`;

export const TitleSection = styled.div<{ $isUnavailable?: boolean }>`
	display: flex;
	gap: 1.2rem;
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
	height: 1.6rem;
	width: 1.6rem;
	position: relative;
`;

export const Arrow = styled.span`
	position: absolute;
	top: 0.6rem;
	left: 0;
	width: 1.6rem;
	height: 1.6rem;
	margin-top: -0.2rem;
	background-size: contain;
	animation: ${bounceAlpha} 1.5s infinite cubic-bezier(0.6, 0, 0.4, 1.5);
`;
