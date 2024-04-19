import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { ModalOverlay } from 'Containers/desktop/universalSearch/style';

import TYPE_LABELS from 'Static/typography/labels';

export const BackgroundOverlay = styled(ModalOverlay)`
	display: flex;
	justify-content: center;
	align-items: center;
`;

export const ModalTransitionState = styled.main`
	@keyframes openAnimation {
		from {
			width: 40rem;
			height: 43.4rem;
		}
		to {
			width: 101.8rem;
			height: 54.4rem;
		}
	}
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	border-radius: 2rem;
	width: 40rem;
	height: 43.4rem;
	animation: openAnimation 0.6s cubic-bezier(0.7, 0, 0.3, 1) 0.2s forwards;
`;

export const ModalWrapper = styled.main<{ $animateContent?: boolean }>`
	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	${({ $animateContent }) =>
		$animateContent &&
		`
			& > * {
				opacity: 0;
				animation: fadeIn 0.3s ease-in 0.1s forwards;
			}
		`}
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	border-radius: 2rem;
	min-width: 101.8rem;
	min-height: fit-content;
	width: 101.8rem;
	height: fit-content;
	padding: 2rem;
	display: flex;
	gap: 1.6rem;
	position: relative;
`;

export const SvgContainer = styled.div`
	width: 61rem;
	max-height: calc(100% - 4rem);
	border-radius: 0.8rem;
	background-color: ${COLORS.GRAY.G7};
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 3rem 11.5rem;
	overflow: hidden;
	position: absolute;
	top: 2rem;
	bottom: -2rem;
`;

export const BookingDetailsContainer = styled.div`
	height: fit-content;
	width: 35.2rem;
	margin-left: auto;

	& > div {
		border-radius: 0.4rem;
	}

	.extra-charges-breakup-wrapper {
		margin-top: 3.2rem;
		padding-bottom: 0;
	}
`;

export const BookingDetailsHeading = styled.h3`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	color: ${COLORS.GRAY.G2};
	margin: 1.6rem 0 2.4rem;
`;

export const BookingDetail = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 1.2rem;
`;

export const BookingIconTextWrapper = styled.span`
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
	padding: 0 2.4rem;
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
	padding: 0.8rem 2.4rem 0;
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
	padding-top: 2.3rem;
	border-top: 1px ${COLORS.GRAY.G6} solid;
	margin-top: 1.6rem;
	border-radius: 0 !important;
	.total-payable,
	.price {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${COLORS.GRAY.G2};
	}
`;

export const PriceBreakupWrapper = styled.div`
	margin-bottom: 1.6rem;
`;
