/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const UndoWrapper = styled.div<{ isOnSeatmap?: boolean }>`
	margin: auto auto 0;
	margin-bottom: ${({ isOnSeatmap }) => (isOnSeatmap ? 0 : '1rem')};
	display: flex;
	justify-content: space-between;
	position: absolute;
	bottom: ${({ isOnSeatmap }) => (isOnSeatmap ? '5rem' : 0)};
	width: calc(100% - 3rem);
	transform: ${({ isOnSeatmap }) => !isOnSeatmap && 'translateX(1.5rem)'};
	left: ${({ isOnSeatmap }) => (isOnSeatmap ? '1.5rem' : 0)};
	padding: 0.75rem;
	border-radius: 0.25rem;
	background-color: ${COLORS.GRAY.G2};
	box-shadow: 0 0 0.0625rem rgba(0, 0, 0, 0.1),
		0 0.125rem 0.5rem rgba(0, 0, 0, 0.1);
	z-index: 200;
	.undo-message {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		color: ${COLORS.GRAY.G8};
	}
	.undo-cta {
		display: flex;
		gap: 0.25rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
		color: #fff;
		cursor: pointer;
	}
`;
