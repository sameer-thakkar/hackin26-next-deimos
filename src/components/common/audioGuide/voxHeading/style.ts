/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const AudioGuideHeader = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_LARGE)};
		color: ${colors.GREY_DS.G2};
		margin-top: 4.5rem;
	}

	.subheading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		color: ${colors.GREY_DS.G3};
		margin-top: 1rem;
	}

	@media only screen and (max-width: 680px) {
		align-items: flex-start;

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
			margin-top: 2rem;
		}

		.subheading {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			margin-top: 0.5rem;
		}
	}
`;
