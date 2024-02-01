import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const UndoWrapper = styled.div<{ isOnSeatmap?: boolean }>`
	margin: auto auto 0;
	margin-bottom: ${({ isOnSeatmap }) => (isOnSeatmap ? 0 : '1.6rem')};
	display: flex;
	justify-content: space-between;
	position: absolute;
	bottom: ${({ isOnSeatmap }) => (isOnSeatmap ? '8rem' : 0)};
	width: calc(100% - 4.8rem);
	transform: ${({ isOnSeatmap }) => !isOnSeatmap && 'translateX(2.4rem)'};
	left: ${({ isOnSeatmap }) => (isOnSeatmap ? '2.4rem' : 0)};
	padding: 1.2rem;
	border-radius: 0.4rem;
	background-color: ${COLORS.GRAY.G2};
	box-shadow: 0 0 0.1rem rgba(0, 0, 0, 0.1),
		0 0.2rem 0.8rem rgba(0, 0, 0, 0.1);
	z-index: 200;
	.undo-message {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		color: ${COLORS.GRAY.G8};
	}
	.undo-cta {
		display: flex;
		gap: 0.4rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
		color: #fff;
		cursor: pointer;
	}
`;
