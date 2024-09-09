/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const BottomBarDetails = styled.div`
	margin-right: 0.75rem;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	.scratch-price {
		text-decoration: line-through;
		font-size: 0.625rem;
		font-weight: 400;
		color: ${COLORS.GRAY.G4};
		font-family: ${fonts.HALYARD.TEXT};
		line-height: 0.75rem;
		text-decoration-line: line-through;
	}
	.price-block {
		display: flex;
		gap: 0.25rem;
		align-items: center;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	}
	.drawer-toggle {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		color: ${colors.TEXT_BEACH};
		margin-top: 0.125rem;
		white-space: nowrap;
	}
`;
``;

export const NextButtonWrapper = styled.button<{ isLoading?: boolean }>`
	width: 9.5rem;
	height: 2.75rem;
	margin-left: auto;
`;

export const SelectionPageBottomBar = styled.div`
	display: flex;
	align-items: center;
	padding: 0 1.5rem;
	min-height: 4.25rem;
	border-top: 0.0625rem solid ${COLORS.GRAY.G6};
`;

export const SeatCountWrapper = styled.div<{ seatCount: number }>`
	margin-right: 0.75rem;
	width: 2.25rem;
	height: 2.25rem;
	border-radius: 0.5rem;
	display: flex;
	justify-content: center;
	align-items: center;
	background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};
	position: relative;
	.seat-count-wrapper {
		position: absolute;
		top: 0;
		right: -0.25rem;
		width: 1rem;
		height: 1rem;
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
				width: 1rem;
				height: 1rem;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
				color: #ffffff;
				display: flex;
				justify-content: center;
				align-items: center;
			}
		}
	}
`;
