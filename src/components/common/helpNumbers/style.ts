/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const HelpNumbersParagraph = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	color: ${colors.GREY_DS.G2};

	.helpPageLink {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
		color: ${colors.GREY_DS.G2};
		text-decoration: none !important;
	}
`;
