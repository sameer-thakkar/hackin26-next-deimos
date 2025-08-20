/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const TimeSlotContainer = styled.div<{
	isInCalendar?: boolean;
	isBroadwayTimeSlot?: boolean;
	isDesktop?: boolean;
}>`
	width: 100%;
	display: flex;
	position: relative;
	flex-direction: column;
	gap: ${({ isInCalendar }) => (isInCalendar ? '1rem' : '0.75rem')};
	height: ${({ isBroadwayTimeSlot }) =>
		isBroadwayTimeSlot ? 'auto' : '100%'};

	${({ isBroadwayTimeSlot, isDesktop }) =>
		!isBroadwayTimeSlot || !isDesktop ? 'overflow: scroll;' : ''}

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
	isBroadwayTimeSlot?: boolean;
}>`
	cursor: pointer;
	height: ${({ isInCalendar, isInDateTimeDrawer, isBroadwayTimeSlot }) => {
		if (isBroadwayTimeSlot) return 'auto';
		if (isInCalendar) return '5.125rem';
		if (isInDateTimeDrawer) return '3.875rem';
		return '3.75rem';
	}};
	width: 100%;
	border: ${({ isSelected, isBroadwayTimeSlot }) =>
		isSelected
			? isBroadwayTimeSlot
				? `1px solid ${colors.PURPS}`
				: ''
			: `0.0625rem solid ${COLORS.GRAY.G6}`};

	border-radius: ${({ isBroadwayTimeSlot }) =>
		isBroadwayTimeSlot ? '8px' : '4px'};
	padding: 0.75rem ${({ isInCalendar }) => isInCalendar && '1rem'};
	display: flex;
	flex-direction: row;
	justify-content: ${({ isBroadwayTimeSlot }) =>
		isBroadwayTimeSlot ? 'center' : 'space-between'};
	background-color: ${({ isSelected }) =>
		isSelected ? colors.PURPS_LEVEL[10] : colors.WHITE};

	${({ isBroadwayTimeSlot }) => isBroadwayTimeSlot && 'padding: 0.75rem;'}

	&:hover {
		background-color: ${({ isSelected }) =>
			isSelected ? colors.PURPS_LEVEL[10] : COLORS.GRAY.G6};
	}
	@media (max-width: 768px) {
		margin-bottom: 1rem;
	}
	.right-side {
		display: flex;
		align-items: center;
		gap: ${({ isInDateTimeDrawer }) =>
			isInDateTimeDrawer ? '0.75rem' : '1rem'};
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
		gap: 0.25rem;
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
				`font-size: 0.75rem;
                line-height: 1rem;
                `};
			.fire-icon {
				font-size: 0.625rem;
			}
		}
		.price-block-time-slot {
			display: flex;
			gap: 0.25rem;
			align-items: baseline;
			justify-content: flex-end;
			width: 100%;
			.scratch-price-time-slot {
				font-family: ${fonts.HALYARD.TEXT};
				font-weight: 400;
				font-size: ${({ isInCalendar }) =>
					isInCalendar ? '0.75rem' : '0.625rem'};
				text-decoration: line-through;
				color: ${({ isSelected }) =>
					isSelected ? COLORS.TEXT.PURPS_3 : COLORS.GRAY.G4A};
			}
			.original-price {
				color: ${({ isSelected }) =>
					isSelected ? COLORS.TEXT.PURPS_3 : COLORS.GRAY.G3};
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
				${({ isInCalendar }) => isInCalendar && `font-size: 1rem;`};
			}
		}
		.save-value-time-slot {
			padding: 0.0625rem 0.125rem;
			color: ${({ isSelected }) =>
				isSelected ? COLORS.TEXT.PURPS_3 : COLORS.TEXT.OKAY_GREEN_3};
			background-color: ${({ isSelected }) =>
				isSelected ? colors.WHITE : colors.BACKGROUND_GREEN};
			margin-left: auto;
			border-radius: 0.125rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
			${({ isInCalendar }) => isInCalendar && `font-size: 0.75rem;`};
		}
	}
`;

export const SingleTimeSlot = styled.div<{
	isInCalendar?: boolean;
	isInDateTimeDrawer?: boolean;
	isBroadwayTimeSlot?: boolean;
	isDesktop?: boolean;
}>`
	display: flex;
	flex-direction: column;
	padding: 1rem;
	background: ${COLORS.BACKGROUND.FADED_PALE};
	border-radius: ${({ isDesktop }) => (isDesktop ? '0.5rem' : '0.75rem')};
	gap: ${({ isInDateTimeDrawer }) =>
		isInDateTimeDrawer ? '0.5rem' : '0.25rem'};
	align-items: flex-start;
	margin-bottom: ${({ isBroadwayTimeSlot }) =>
		isBroadwayTimeSlot ? '0.25rem' : '0.75rem'};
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
		isInCalendar || isInDateTimeDrawer ? '1.25rem' : 0};
	.time {
		display: flex;
		gap: 0.75rem;
		.time-index {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
			width: 1.375rem;
			height: 2.5rem;
			color: ${COLORS.BRAND_COLORS.WHITE};
			display: flex;
			justify-content: center;
			align-items: center;
			background-color: ${COLORS.TEXT.PEACHY_ORANGE_3};
			border-radius: 0.125rem;
		}
		.show-details {
			display: flex;
			flex-direction: column;
			gap: 0.25rem;
			color: ${COLORS.TEXT.PEACHY_ORANGE_3};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
			@media (max-width: 768px) {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
			}
			.duration {
				display: flex;
				gap: 0.2969rem;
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
		gap: 0.75rem;
		align-items: center;
		color: ${COLORS.TEXT.PEACHY_ORANGE_3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		.spacer {
			width: 1.375rem;
			height: 3rem;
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
	height: 100%;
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
	width: 3rem;
	height: 3rem;
	display: flex;

	&:after,
	&:before {
		content: '';
		position: absolute;
		border-radius: 100%;
		border: 0.375rem solid ${colors.GREY_DS.G8};
		width: 100%;
		height: 100%;
	}

	&:before {
		border-top-color: ${colors.PURPS};
		z-index: 1;
		animation: ${SpinAnimation} 1s infinite;
	}

	@media (max-width: 768px) {
		width: 2.25rem;
		height: 2.25rem;

		&:after,
		&:before {
			width: 2.25rem;
			height: 2.25rem;
			border-width: 0.25rem;
		}
	}
`;

export const NextButtonWrapper = styled.div<{
	isMwebBroadwayTimeSlot?: boolean;
}>`
	width: 100%;

	@media (max-width: 768px) {
		margin-top: ${({ isMwebBroadwayTimeSlot }) =>
			isMwebBroadwayTimeSlot ? '52px' : 'auto'};
	}
`;
