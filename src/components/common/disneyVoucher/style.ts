/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyleWrapper = styled.div`
	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		margin-bottom: 0.25rem;
		color: ${colors.GREY_DS.G2};
	}

	h4 {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		margin: 1.5rem 0 0.25rem 0;
		color: ${colors.GREY_DS.G3};
	}

	.disclaimer-paragraph {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_XS)};
		color: ${colors.GREY_DS.G2};
	}

	.date {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		color: ${colors.GREY_DS.G2};
	}

	.ticket-container {
		margin-top: 1.5rem;
	}

	@media only screen and (max-width: 640px) {
		.image-container {
			display: flex;
			justify-content: center;
			align-items: center;
		}

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			margin-bottom: 0.5rem;
		}

		h4 {
			margin-top: 1rem;
		}

		.ticket-container {
			margin-top: 2rem;
		}
	}
`;
