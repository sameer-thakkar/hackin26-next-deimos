import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const SeatmapErrorWrapper = styled.div<{ isOnSeatmap?: boolean }>`
	margin-top: auto;
	margin-bottom: ${({ isOnSeatmap }) => (isOnSeatmap ? 0 : '1.6rem')};
	display: flex;
	padding: 0.8rem 1.2rem;
	position: absolute;
	bottom: ${({ isOnSeatmap }) => (isOnSeatmap ? '14.8rem' : 0)};
	width: ${({ isOnSeatmap }) =>
		isOnSeatmap ? 'calc( 100% - 4.8rem )' : 'calc( 100% - 1.3rem )'};
	left: ${({ isOnSeatmap }) => (isOnSeatmap ? '2.4rem' : 0)};
	border-radius: 0.4rem;
	transform: ${({ isOnSeatmap }) => !isOnSeatmap && 'translateX(0.65rem)'};
	background-color: ${COLORS.WARNING_RED.EXTRA};
	box-shadow: 0 0 0.1rem rgba(0, 0, 0, 0.1),
		0 0.2rem 0.8rem rgba(0, 0, 0, 0.1);
	gap: 0.8rem;
	z-index: ${({ isOnSeatmap }) => (isOnSeatmap ? 0 : 200)};
	align-items: center;
	.icon {
		width: 2rem;
		height: 2rem;
	}
	.message {
		text-align: left;
		color: ${COLORS.GRAY.G2};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	}
`;
