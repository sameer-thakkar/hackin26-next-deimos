/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const TabsWrapper = styled.div<{ $showHoHoExperimentV2?: boolean }>`
	display: grid;
	width: auto;
	row-gap: 1.25rem;
	margin-top: 1.5rem;
	position: relative;
	@media (max-width: 768px) {
		row-gap: 1rem;
		overflow: hidden;
		width: unset;
		margin: 0.75rem -1rem 0;
		${({ $showHoHoExperimentV2 }) =>
			$showHoHoExperimentV2 && 'margin-top: 0;'}
	}
`;

export const TabControl = styled.div`
	position: relative;
	display: grid;
	grid-auto-flow: column;
	justify-content: left;
	column-gap: 1.5rem;
	border-bottom: 1px solid ${COLORS.GRAY.G6};
	overflow-x: scroll;
	overflow-y: hidden;
	grid-auto-columns: max-content;
	width: 100%;

	&::-webkit-scrollbar {
		display: none;
	}
	-ms-overflow-style: none;
	scrollbar-width: none;

	@media (max-width: 768px) {
		column-gap: 1rem;
		padding: 0 1rem;
	}
`;

export const Tab = styled.div<{
	active?: boolean;
}>`
	padding-bottom: 8px;
	border-bottom: 2px solid ${COLORS.BRAND_COLORS.PURPS};
	width: max-content;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
	color: ${COLORS.GRAY.G3};

	${({ active }) =>
		active
			? `color: ${COLORS.TEXT.PURPS_3};`
			: `border-color: transparent;`};
	cursor: pointer;
	@media (max-width: 768px) {
		color: ${({ active }) =>
			active ? COLORS.TEXT.PURPS_3 : COLORS.GRAY.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)}
	}
`;

export const Panel = styled.div<{
	active?: boolean;
	$showHoHoExperimentV2?: boolean;
}>`
	display: ${({ active }) => (active ? 'block' : 'none')};
	@media (max-width: 768px) {
		padding: 0 1rem;
		padding-bottom: 10px;
		${({ $showHoHoExperimentV2 }) =>
			$showHoHoExperimentV2 &&
			`
				padding-bottom: 0;
			`}
	}
`;
