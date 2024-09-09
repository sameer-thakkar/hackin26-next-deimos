/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledContainer = styled.div`
	.container {
		@media (max-width: 768px) {
			padding-inline: 1.5rem;
		}
	}
	.mweb-container {
		.heading-text {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			color: ${colors.GREY_DS.G2};
			margin-inline: 1.5rem;
			margin-block-end: 0.375rem;
		}
	}
`;
