/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const SelectedSeatsWrapper = styled.div<{ collapsed: boolean }>`
	position: relative;
	display: ${({ collapsed }) => (collapsed ? 'none' : 'flex')};
	flex-direction: column;
	padding: 0 1.5rem;
	background-color: ${COLORS.GRAY.G8};
	flex-grow: 1;
	overflow: hidden;
	@media (max-width: 768px) {
		height: 19.5rem;
		flex-grow: 1;
	}
`;

export const SelectedSeatsHeading = styled.div`
	padding: 1.5rem 0 0.75rem;
	flex-shrink: 0;
	position: sticky;
	top: 0;
	background-color: ${COLORS.GRAY.G8};
	display: flex;
	justify-content: space-between;
	align-items: center;
	.seat-count {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
		color: ${COLORS.GRAY.G2}
	}
	.clear-all {
		cursor: pointer;
		color: ${COLORS.TEXT.WARNING_RED_1};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	}
	@media (max-width: 768px) {
		padding: 1.25rem 0 0;
	}
`;

export const SeatsWrapper = styled.div`
	background-color: ${COLORS.GRAY.G8};
	overflow: scroll;
	-ms-overflow-style: none;
	scrollbar-width: none;
	position: relative;
	&::-webkit-scrollbar {
		display: none;
	}
	.separator-gradient {
		position: sticky;
		top: 0;
		height: 1rem;
		z-index: 100000000;
		background: -moz-linear-gradient(
			180deg,
			${COLORS.GRAY.G8} 0,
			rgba(255, 255, 255, 0) 100%
		);
		background: -webkit-linear-gradient(
			180deg,
			${COLORS.GRAY.G8} 0,
			rgba(255, 255, 255, 0) 100%
		);
		background: linear-gradient(
			180deg,
			${COLORS.GRAY.G8} 0,
			rgba(255, 255, 255, 0) 100%
		);
	}
`;
