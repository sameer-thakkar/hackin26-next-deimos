import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const BottomBarDetails = styled.div`
	margin-right: 1.2rem;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	.scratch-price {
		text-decoration: line-through;
		font-size: 1rem;
		font-weight: 400;
		color: ${COLORS.GRAY.G4};
		font-family: ${fonts.HALYARD.TEXT};
		line-height: 1.2rem;
		text-decoration-line: line-through;
	}
	.price-block {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	}
	.drawer-toggle {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		color: ${colors.TEXT_BEACH};
		margin-top: 0.2rem;
		white-space: nowrap;
	}
`;

export const NextButton = styled.button<{ isLoading?: boolean }>`
	background-color: ${colors.PURPS};
	border-radius: 0.8rem;
	padding: ${({ isLoading }) => !isLoading && '1.1rem 6.1rem 1.3rem'};
	width: 15.2rem;
	height: 4.4rem;
	display: flex;
	justify-content: center;
	opacity: 0.5;
	cursor: pointer;
	opacity: 1;
	margin-left: auto;
	&:hover {
		background-color: darken(${COLORS.PURPS}, 10%);
	}

	&:disabled {
		background-color: ${COLORS.GRAY.G5};
	}
	color: ${colors.WHITE};
	text-transform: capitalize;
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
`;

export const SelectionPageBottomBar = styled.div`
	display: flex;
	align-items: center;
	padding: 0 2.4rem;
	min-height: 6.8rem;
	border-top: 0.1rem solid ${COLORS.GRAY.G6};
`;

export const SeatCountWrapper = styled.div<{ seatCount: number }>`
	margin-right: 1.2rem;
	width: 3.6rem;
	height: 3.6rem;
	border-radius: 0.8rem;
	display: flex;
	justify-content: center;
	align-items: center;
	background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};
	position: relative;
	.seat-count-wrapper {
		position: absolute;
		top: 0;
		right: -0.4rem;
		width: 1.6rem;
		height: 1.6rem;
		background: ${COLORS.BRAND_COLORS.PURPS};
		border-radius: 50%;
		overflow: hidden;
		@keyframes pulsate-fwd {
			0% {
				-webkit-transform: scale(1);
				transform: scale(1);
			}
			50% {
				-webkit-transform: scale(1.2);
				transform: scale(1.2) translateY(-10px);
			}
			100% {
				-webkit-transform: scale(1);
				transform: scale(1);
			}
		}
		&.pulsate-fwd {
			-webkit-animation: pulsate-fwd 350ms cubic-bezier(0.6, 0, 0.4, 1)
				both;
			animation: pulsate-fwd 350ms cubic-bezier(0.6, 0, 0.4, 1) both;
		}
		.seat-count-list {
			transform: translateY(
				${({ seatCount }) => (seatCount - 1) * -16}px
			);
			position: relative;
			top: 0;
			display: flex;
			flex-direction: column;
			transition: transform 250ms cubic-bezier(0.4, 0, 0.2, 1);
			.seat-count {
				width: 1.6rem;
				height: 1.6rem;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
				color: #ffffff;
				display: flex;
				justify-content: center;
				align-items: center;
			}
		}
	}
`;
