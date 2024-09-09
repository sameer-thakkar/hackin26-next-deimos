/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const SeatmapErrorWrapper = styled.div<{ isOnSeatmap?: boolean }>`
	margin-top: auto;
	margin-bottom: ${({ isOnSeatmap }) => (isOnSeatmap ? 0 : '1rem')};
	display: flex;
	padding: 0.5rem 0.75rem;
	position: absolute;
	bottom: ${({ isOnSeatmap }) => (isOnSeatmap ? '9.25rem' : 0)};
	width: ${({ isOnSeatmap }) =>
		isOnSeatmap ? 'calc( 100% - 3rem )' : 'calc( 100% - 0.8125rem )'};
	left: ${({ isOnSeatmap }) => (isOnSeatmap ? '1.5rem' : 0)};
	border-radius: 0.25rem;
	transform: ${({ isOnSeatmap }) => !isOnSeatmap && 'translateX(0.4063rem)'};
	background-color: ${COLORS.WARNING_RED.EXTRA};
	box-shadow: 0 0 0.0625rem rgba(0, 0, 0, 0.1),
		0 0.125rem 0.5rem rgba(0, 0, 0, 0.1);
	gap: 0.5rem;
	z-index: ${({ isOnSeatmap }) => (isOnSeatmap ? 0 : 200)};
	align-items: center;
	.icon {
		width: 1.25rem;
		height: 1.25rem;
	}
	.message {
		text-align: left;
		color: ${COLORS.GRAY.G2};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	}
`;
