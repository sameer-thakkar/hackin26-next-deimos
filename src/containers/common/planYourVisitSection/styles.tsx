/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledTab = styled.div<{ active: boolean }>`
	color: ${p => (p.active ? colors.PURPS : colors.CHARCOAL)};
	cursor: pointer;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	white-space: nowrap;
	padding: 0 0.5rem 0.5rem;
	&.p-0 {
		padding: 0 0.5rem 0.5rem 0;
	}
	@media (min-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		padding: 0 0.75rem 0.75rem;
		&.p-0 {
			padding: 0 0.75rem 0.75rem 0;
		}
	}
`;
export const StyledContainer = styled.div`
	margin-top: 1.5rem;
	@media (min-width: 768px) {
		margin-top: 2rem;
	}
`;
export const StyledTabsContainer = styled.div`
	@media (max-width: 768px) {
		margin-inline: -1.5rem;
		.tabs-header-container {
			padding-inline-start: 1.5rem;
			.mobile-tab:last-child {
				padding-inline-end: 1.5rem;
			}
		}
	}
`;
