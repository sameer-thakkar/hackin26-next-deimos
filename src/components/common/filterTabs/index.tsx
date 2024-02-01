import React, { ReactElement } from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledHorizontalTabsContainer = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-items: flex-start;
	gap: 1rem;
	width: max-content;
`;

export const StyledTab = styled.span`
	display: flex;
	justify-content: center;
	align-items: center;
	border: 1px solid ${colors.GREY['E2']};
	border-radius: 0.4rem;
	background: ${colors.WHITE};
	cursor: pointer;
	&.selected,
	&:hover {
		background: ${colors.PURPS_LEVEL[10]};
		border: 1px solid ${colors.PURPS_LEVEL[10]};
		.btn-text {
			color: ${colors.PURPS};
		}
	}
	.btn-text {
		padding: 0.7rem 1.1rem;
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		white-space: nowrap;
		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}
	}
`;

const FilterTabs = ({ children }: { children: ReactElement[] }) => {
	return (
		<StyledHorizontalTabsContainer>
			{children}
		</StyledHorizontalTabsContainer>
	);
};

export default FilterTabs;
