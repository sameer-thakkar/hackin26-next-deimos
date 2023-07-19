import styled, { keyframes } from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const TimeSlotContainer = styled.div<{ isInCalendar?: boolean }>`
	width: 100%;
	display: flex;
	position: relative;
	flex-direction: column;
	gap: ${({ isInCalendar }) => (isInCalendar ? '1.6rem' : '1.2rem')};
	height: 100%;
	overflow: scroll;
	&::-webkit-scrollbar {
		width: 0;
		display: none;
		-ms-overflow-style: none;
	}
	& {
		scrollbar-width: none;
	}
	@media (max-width: 768px) {
		gap: 0;
	}
`;

export const TimeSlot = styled.div<{
	isSelected: boolean;
	isInCalendar?: boolean;
	isInDateTimeDrawer?: boolean;
}>`
	cursor: pointer;
	height: ${({ isInCalendar, isInDateTimeDrawer }) => {
		if (isInCalendar) return '8.2rem';
		if (isInDateTimeDrawer) return '6.2rem';
		return '6rem';
	}};
	width: 100%;
	border: ${({ isSelected }) =>
		isSelected ? '' : `0.1rem solid ${COLORS.GRAY.G6}`};
	border-radius: 0.4rem;
	padding: 1.2rem ${({ isInCalendar }) => isInCalendar && '1.6rem'};
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	background-color: ${({ isSelected }) =>
		isSelected ? colors.PURPS_LEVEL[10] : colors.WHITE};
	&:hover {
		background-color: ${({ isSelected }) =>
			isSelected ? colors.PURPS_LEVEL[10] : COLORS.GRAY.G6};
	}
	@media (max-width: 768px) {
		margin-bottom: 1.6rem;
	}
	.right-side {
		display: flex;
		align-items: center;
		gap: ${({ isInDateTimeDrawer }) =>
			isInDateTimeDrawer ? '1.2rem' : '1.6rem'};
		svg {
			fill: ${({ isSelected }) =>
				isSelected ? COLORS.TEXT.PURPS_3 : COLORS.GRAY.G2};
			stroke: ${({ isSelected }) =>
				isSelected ? COLORS.TEXT.PURPS_3 : COLORS.GRAY.G2};
		}
	}
	.content-column {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: flex-start;
		gap: 0.4rem;
		.time {
			color: ${({ isSelected }) =>
				isSelected ? COLORS.TEXT.PURPS_3 : COLORS.GRAY.G2};
			${({ isInCalendar }) =>
				getFontDetailsByLabel(
					isInCalendar
						? TYPE_LABELS.SUBHEADING_LARGE
						: TYPE_LABELS.SUBHEADING_REGULAR,
				)}
		}
		.selling-fast-booster {
			color: ${({ isSelected }) =>
				isSelected ? COLORS.TEXT.PURPS_3 : COLORS.GRAY.G2};
			${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)}
			${({ isInCalendar }) =>
				isInCalendar &&
				`font-size: 1.2rem;
				line-height: 1.6rem;
				`};
			.fire-icon {
				font-size: 1rem;
			}
		}
		.price-block-time-slot {
			display: flex;
			gap: 0.4rem;
			align-items: baseline;
			justify-content: flex-end;
			width: 100%;
			.scratch-price-time-slot {
				font-family: ${fonts.HALYARD.TEXT};
				font-weight: 400;
				font-size: ${({ isInCalendar }) =>
					isInCalendar ? '1.2rem' : '1rem'};
				text-decoration: line-through;
				color: ${({ isSelected }) =>
					isSelected ? COLORS.TEXT.PURPS_3 : COLORS.GRAY.G4A};
			}
			.original-price {
				color: ${({ isSelected }) =>
					isSelected ? COLORS.TEXT.PURPS_3 : COLORS.GRAY.G3};
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
				${({ isInCalendar }) => isInCalendar && `font-size: 1.6rem;`};
			}
		}
		.save-value-time-slot {
			padding: 0.1rem 0.2rem;
			color: ${({ isSelected }) =>
				isSelected ? COLORS.TEXT.PURPS_3 : COLORS.TEXT.OKAY_GREEN_3};
			background-color: ${({ isSelected }) =>
				isSelected ? colors.WHITE : colors.BACKGROUND_GREEN};
			margin-left: auto;
			border-radius: 0.2rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
			${({ isInCalendar }) => isInCalendar && `font-size: 1.2rem;`};
		}
	}
`;

export const SingleTimeSlot = styled.div<{
	isInCalendar?: boolean;
	isInDateTimeDrawer?: boolean;
}>`
	display: flex;
	flex-direction: column;
	padding: 1.6rem;
	background: ${COLORS.BACKGROUND.FADED_PALE};
	border-radius: 0.4rem;
	gap: ${({ isInDateTimeDrawer }) =>
		isInDateTimeDrawer ? '0.8rem' : '0.4rem'};
	align-items: flex-start;
	margin-bottom: 1.2rem;
	@media (max-width: 768px) {
		padding: 1.6rem 1.2rem;
	}
	.sub-heading {
		text-align: left;
		color: ${COLORS.TEXT.PEACHY_ORANGE_3};
		${({ isInCalendar, isInDateTimeDrawer }) => {
			if (isInCalendar)
				return getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM);
			if (isInDateTimeDrawer)
				return getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR);
			return getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR);
		}}
	}
	.time {
		color: ${COLORS.TEXT.PEACHY_ORANGE_3};
		${({ isInCalendar, isInDateTimeDrawer }) => {
			if (isInCalendar)
				return getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL);
			if (isInDateTimeDrawer)
				return getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD);
			return getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY);
		}}
	}
`;

export const TwoPartTimeSlot = styled.div<{
	isInCalendar?: boolean;
	isInDateTimeDrawer?: boolean;
}>`
	display: flex;
	flex-direction: column;
	text-align: left;
	margin-bottom: ${({ isInCalendar, isInDateTimeDrawer }) =>
		isInCalendar || isInDateTimeDrawer ? '2rem' : 0};
	.time {
		display: flex;
		gap: 1.2rem;
		.time-index {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
			width: 2.2rem;
			height: 4rem;
			color: ${COLORS.BRAND_COLORS.WHITE};
			display: flex;
			justify-content: center;
			align-items: center;
			background-color: ${COLORS.TEXT.PEACHY_ORANGE_3};
			border-radius: 0.2rem;
		}
		.show-details {
			display: flex;
			flex-direction: column;
			gap: 0.4rem;
			color: ${COLORS.TEXT.PEACHY_ORANGE_3};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
			@media (max-width: 768px) {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
			}
			.duration {
				display: flex;
				gap: 0.475rem;
				align-items: baseline;
				p {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
					@media (max-width: 768px) {
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
					}
				}
				svg {
					path {
						fill: ${COLORS.TEXT.PEACHY_ORANGE_3};
					}
					line {
						stroke: ${COLORS.TEXT.PEACHY_ORANGE_3};
					}
				}
			}
		}
	}
	.gap {
		display: flex;
		gap: 1.2rem;
		align-items: center;
		color: ${COLORS.TEXT.PEACHY_ORANGE_3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		.spacer {
			width: 2.2rem;
			height: 4.8rem;
			background-color: ${COLORS.BACKGROUND.FADED_PALE};
		}
		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		}
	}
`;

export const LoaderWrapper = styled.div`
	display: flex;
	flex-grow: 1;
	width: 100%;
	height: 80%;
	justify-content: center;
	align-items: center;
	margin: auto auto;
`;

const SpinAnimation = keyframes`
	0% {
		transform: rotate(0deg);
	}
	100% {
		transform: rotate(360deg);
	}
`;

export const InlineLoader = styled.div`
	position: relative;
	width: 4.8rem;
	height: 4.8rem;
	display: flex;

	&:after,
	&:before {
		content: '';
		position: absolute;
		border-radius: 100%;
		border: 0.6rem solid ${colors.GREY_DS.G8};
		width: 100%;
		height: 100%;
	}

	&:before {
		border-top-color: ${colors.PURPS};
		z-index: 1;
		animation: ${SpinAnimation} 1s infinite;
	}

	@media (max-width: 768px) {
		width: 3.6rem;
		height: 3.6rem;

		&:after,
		&:before {
			width: 3.6rem;
			height: 3.6rem;
			border-width: 0.4rem;
		}
	}
`;

export const ContinueButton = styled.div`
	background-color: ${colors.PURPS};
	border-radius: 0.8rem;
	padding: 1.1rem 2rem 1.3rem;
	width: 100%;
	height: 4.8rem;
	display: flex;
	justify-content: center;
	cursor: pointer;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	&:hover {
		background-color: darken(${COLORS.PURPS}, 10%);
	}
	@media (max-width: 768px) {
		height: 4.4rem;
		margin-top: auto;
		font-size: 1.6rem;
		line-height: 2rem;
		letter-spacing: 0.06rem;
	}
`;
