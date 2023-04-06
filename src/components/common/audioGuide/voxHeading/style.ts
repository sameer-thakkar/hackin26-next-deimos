import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const AudioGuideHeader = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_LARGE)};
		color: ${colors.GREY_DS.G2};
		margin-top: 7.2rem;
	}

	.subheading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		color: ${colors.GREY_DS.G3};
		margin-top: 1.6rem;
	}

	@media only screen and (max-width: 680px) {
		align-items: flex-start;

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
			margin-top: 3.2rem;
		}

		.subheading {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			margin-top: 0.8rem;
		}
	}
`;
