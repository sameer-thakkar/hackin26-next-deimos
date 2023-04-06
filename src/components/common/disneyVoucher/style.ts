import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyleWrapper = styled.div`
	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		margin-bottom: 0.4rem;
		color: ${colors.GREY_DS.G2};
	}

	h4 {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		margin: 2.4rem 0 0.4rem 0;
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

	.qr-container {
		position: relative;
		margin-top: 2.4rem;
		width: fit-content;

		.qr-ticket-type {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			color: ${colors.GREY_DS.G2};
			position: absolute;
			top: 78%;
			left: 50%;
			-webkit-transform: translateX(-50%);
			transform: translateX(-50%);
			display: flex;
			justify-content: center;
		}

		.ticket-name {
			font-family: halyard-text;
			font-size: 0.8rem;
			line-height: 0.8rem;
			color: ${colors.GREY_DS.G2};
			font-weight: 400;
			margin-top: 0.4rem;
			letter-spacing: 0px;
			text-transform: uppercase;
			display: flex;
			justify-content: center;
		}

		img {
			height: 11rem;
			width: 11rem;
		}
	}

	@media only screen and (max-width: 640px) {
		.image-container {
			display: flex;
			justify-content: center;
			align-items: center;
		}

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			margin-bottom: 0.8rem;
		}

		h4 {
			margin-top: 1.6rem;
		}

		.qr-container {
			margin-top: 3.2rem;

			.ticket-name {
				${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)};
			}

			.qr-ticket-type {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			}

			img {
				height: 20rem;
				width: 20rem;
			}
		}
	}
`;
