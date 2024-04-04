import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { TimerWrapper } from 'Components/common/timer';

import TYPE_LABELS from 'Static/typography/labels';

export const PageWrapper = styled.main`
	min-height: calc(100vh - 17.2rem);
	min-height: calc(var(--1dvh, 1vh) * 100 - 17.2rem);
	min-height: calc(100dvh - 17.2rem);
	display: flex;
	flex-direction: column;
	position: relative;
	margin-bottom: 11.6rem;
	${TimerWrapper} {
		margin-bottom: 0;
	}
`;

export const BookingDetailsHeading = styled.h3`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
	color: ${COLORS.GRAY.G2};
	margin: 0 0 1.6rem;
`;

export const BookingDetailsContainer = styled.article`
	height: fit-content;
	width: 100%;
	padding: 2.4rem 2.4rem 1.6rem;
	flex-grow: 1;
	display: flex;
	flex-direction: column;
`;

export const BookingDetails = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 1.2rem;
	margin-bottom: 1.6rem;
`;

export const BookingIconTextWrapper = styled.span`
	display: flex;
	align-items: center;
	flex-grow: 1;
	min-width: calc(50% - 1.2rem);
	display: flex;
	align-items: center;
	svg {
		margin-right: 8px;
	}
	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
	}
`;

export const TicketHeader = styled.div`
	padding: 0 1.2rem;
	display: flex;
	flex-direction: column;
	gap: 0.4rem;
	.section-label {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${COLORS.GRAY.G4};
	}
	.section-name {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		color: ${COLORS.GRAY.G2};
	}
`;

export const TicketBody = styled.div<{ $sectionColor: string }>`
	padding: 0.8rem 1.2rem 0;
	min-height: 4rem;
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 0.4rem;
	background-image: repeating-linear-gradient(
			0deg,
			#e2e2e2,
			#e2e2e2 5px,
			transparent 5px,
			transparent 10px,
			#e2e2e2 10px
		),
		repeating-linear-gradient(
			90deg,
			#e2e2e2,
			#e2e2e2 5px,
			transparent 5px,
			transparent 10px,
			#e2e2e2 10px
		),
		repeating-linear-gradient(
			180deg,
			#e2e2e2,
			#e2e2e2 5px,
			transparent 5px,
			transparent 10px,
			#e2e2e2 10px
		),
		repeating-linear-gradient(
			270deg,
			#e2e2e2,
			#e2e2e2 5px,
			transparent 5px,
			transparent 10px,
			#e2e2e2 10px
		);
	background-size: 0 100%, 100% 1px, 0 100%, 100% 0;
	background-position: 0 0, 0 0, 100% 0, 0 100%;
	background-repeat: no-repeat;
	&::before,
	&::after {
		position: absolute;
		content: '';
		width: 1.6rem;
		height: 1.6rem;
		border-radius: 50%;
		border: 0.1rem solid ${COLORS.GRAY.G6};
		background-color: ${COLORS.BRAND_COLORS.WHITE};
		top: -0.75rem;
		z-index: 2;
	}
	&::before {
		left: -0.8rem;
	}
	&::after {
		right: -0.8rem;
	}
	.seats-container {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		.seat-color {
			min-width: 1.2rem;
			min-height: 1.2rem;
			width: 1.2rem;
			height: 1.2rem;
			border-radius: 100%;
			background-color: ${({ $sectionColor }) => $sectionColor};
			margin: auto 0;
		}
		.seat-numbers {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			color: ${COLORS.GRAY.G2};
		}
	}
	.seat-numbers-label {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${COLORS.GRAY.G4A};
	}
`;

export const TicketWrapper = styled.article`
	padding: 1.2rem 0;
	border-radius: 0.8rem;
	box-shadow: 0px 0px 0px 0.1rem ${COLORS.GRAY.G6} inset;
	width: 100%;
	min-height: 11.6rem;
	position: relative;
	overflow: hidden;
	display: flex;
	flex-direction: column;
	gap: 0.8rem;
`;

export const BookingTotalPayableWrapper = styled.div`
	display: flex;
	justify-content: space-between;
	width: 100%;
	.total-payable,
	.price {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${COLORS.GRAY.G2};
	}
`;

export const TotalPayableRightSection = styled.div`
	display: flex;
	justify-content: end;
	width: fit-content;
	gap: 0.8rem;
`;

export const BottomBar = styled.div<{
	$showBreakup: boolean;
}>`
	display: flex;
	position: fixed;
	flex-direction: column;
	bottom: 0;
	gap: 1.2rem;
	width: 100%;
	box-shadow: 0 -0.2rem 1.2rem 0 #5454541a;
	padding: 1.6rem 2.4rem;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	z-index: 100;

	.button-container {
		display: flex;
		gap: 1.7rem;
	}

	.extra-charges-breakup-wrapper {
		${({ $showBreakup }) =>
			$showBreakup
				? `max-height: 100%; transition: max-height 400ms ease-in-out, padding 400ms ease-in-out;`
				: `max-height: 0; padding: 0; transition: max-height 350ms ease-out, padding 350ms ease-out;`};
		overflow: hidden;
		height: 100%;
	}

	.breakup-toggle {
		transform: ${({ $showBreakup }) =>
			$showBreakup ? 'rotate(0deg)' : 'rotate(180deg)'};
	}
`;

export const SeatmapContainer = styled.div`
	margin-top: 1.6rem;
	padding-top: 1.6rem;
	border-top: 1px ${COLORS.GRAY.G6} solid;
	flex-grow: 1;
	display: flex;
	flex-direction: column;
	gap: 1.2rem;
	position: relative;
	.heading {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
		color: ${COLORS.GRAY.G3};
	}
	.svg-container {
		border: 0.1rem solid ${COLORS.GRAY.G6};
		background-color: ${COLORS.GRAY.G8};
		border-radius: 0.8rem;
		position: absolute;
		top: 4.4rem;
		bottom: 0;
		width: 100%;
		padding: 0.8rem 0;
		display: flex;
		justify-content: center;
		align-items: center;
		overflow: hidden;
		& > svg {
			position: absolute;
			top: 0.8rem;
			right: 0.8rem;
			z-index: 100;
		}
	}
`;

export const SeatmapSvgContainer = styled.article`
	position: absolute;
	background-color: ${COLORS.GRAY.G8};
	width: 100%;
	top: 3.4rem;
	bottom: 0;
	padding: 2.4rem;
	overflow: hidden;
	display: flex;
	justify-content: center;
	align-items: center;
`;

export const ModalCTASectionWrapper = styled.div`
	position: fixed;
	bottom: 0;
	padding: 1.6rem 2.4rem;
	display: flex;
	flex-direction: column;
	gap: 1.6rem;
	width: 100vw;
	box-shadow: rgba(84, 84, 84, 0.1) 0 -0.2rem 1.2rem;
`;
