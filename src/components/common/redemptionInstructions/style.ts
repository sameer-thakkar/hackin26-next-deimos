/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const RedemptionContainer = styled.div`
	.footer-instructions {
		h2,
		p > strong {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			color: ${colors.GREY_DS.G2};
			margin-top: 1.5rem;
			margin-bottom: 0.5rem;
		}

		h3,
		b {
			font-family: halyard-text;
			font-weight: 400;
			font-size: 0.875rem;
			line-height: 1.25rem;
			color: ${colors.GREY_DS.G2};
		}

		li,
		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			color: ${colors.GREY_DS.G2};
		}

		img {
			margin: 1.5rem 0;
		}

		a {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			margin-top: 0.5rem;
		}

		p > strong,
		b {
			display: inline-block !important;
		}

		ul,
		ol {
			margin: 0px;
			padding-left: 1.25rem;
			list-style: square;
		}

		ul ::marker,
		ol::marker {
			font-size: 0.5rem;
			text-align: center;
		}
	}
`;
