/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const SeatDetailsWrapper = styled.div<{
	isInvalid: boolean;
	isUndoSeat?: boolean;
	idx: number;
}>`
	@keyframes slideDown {
		from {
			opacity: 0;
			transform: translateY(-100%);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	position: ${({ isUndoSeat }) => (isUndoSeat ? 'absolute' : 'relative')};
	display: flex;
	padding: 0.75rem;
	align-items: center;
	margin-bottom: 0.75rem;
	width: 100%;
	background-color: white;
	box-shadow: 0 0.25rem 0.75rem rgba(0, 0, 0, 0.04);
	border-radius: 0.5rem;
	border: ${({ isInvalid }) =>
		isInvalid && `1px solid ${COLORS.PRIMARY.WARNING_RED}`};
	animation: ${({ isUndoSeat }) =>
		isUndoSeat && `slideDown 0.3s cubic-bezier(0.6, 0, 0.4, 1) forwards`};
	.container-column {
		flex: auto;
		display: flex;
		flex-direction: column;
	}
	.delete-icon {
		cursor: pointer;
		margin-left: 0.75rem;
	}
`;

export const SeatDescription = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
	color: ${COLORS.GRAY.G3};
	text-align: left;
`;

export const SeatDetails = styled.div<{ seatColor?: string; hasDesc?: string }>`
	display: flex;
	justify-content: space-between;
	margin-bottom: ${({ hasDesc }) => (hasDesc ? '0.25rem' : '')};
	align-items: center;
	.seat-location {
		display: flex;
		flex-direction: column;
		.seat-description {
			margin-bottom: 0.25rem;
			display: flex;
			align-items: center;
			.seat-color {
				margin-right: 0.5rem;
				width: 1rem;
				height: 1rem;
				border-radius: 50%;
				background-color: ${({ seatColor }) => seatColor};
				box-shadow: 0px 0px 12px ${({ seatColor }) => seatColor}4D;
			}
			.seat-name {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
				color: ${COLORS.GRAY.G2};
			}
		}
		.seat-section {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
			color: ${COLORS.GRAY.G4};
			text-align: left;
		}
	}
	.seat-price {
		display: flex;
		flex-direction: column;
		align-items: end;
		.scratch-price {
			margin-right: 0.125rem;
			font-family: ${fonts.HALYARD.TEXT};
			text-decoration: line-through;
			font-size: 0.625rem;
			font-weight: 400;
			color: ${COLORS.GRAY.G4A};
		}
		.discounted-price {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
			color: ${COLORS.GRAY.G2};
		}
	}
`;

export const DummyPlaceHolder = styled.div<{ height: number }>`
	@keyframes growDown {
		from {
			min-height: 0;
		}
		to {
			min-height: ${({ height }) => `${height}px`};
		}
	}
	animation: growDown 0.2s cubic-bezier(0, 0, 0.3, 1) forwards;
`;
