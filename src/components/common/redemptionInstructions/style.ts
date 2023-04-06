import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const RedemptionContainer = styled.div`
	.footer-instructions {
		h2,
		p > strong {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			color: ${colors.GREY_DS.G2};
			margin-top: 2.4rem;
			margin-bottom: 0.8rem;
		}

		h3,
		b {
			font-family: halyard-text;
			font-weight: 400;
			font-size: 1.4rem;
			line-height: 2rem;
			color: ${colors.GREY_DS.G2};
		}

		li,
		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			color: ${colors.GREY_DS.G2};
		}

		img {
			margin: 2.4rem 0;
		}

		a {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			margin-top: 0.8rem;
		}

		p > strong,
		b {
			display: inline-block !important;
		}

		ul,
		ol {
			margin: 0px;
			padding-left: 2rem;
			list-style: square;
		}

		ul ::marker,
		ol::marker {
			font-size: 0.8rem;
			text-align: center;
		}
	}
`;
