import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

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
