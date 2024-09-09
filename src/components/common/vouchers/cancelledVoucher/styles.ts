/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const CancelledVoucherContainer = styled.div`
	width: 594px;
	padding: 2rem 1.5rem 3rem 1.5rem;
	margin: 0 auto;

	hr {
		margin: 1rem 0 1.5rem 0;
		border-top: 0.0625rem solid #6f6f6f;
	}

	a {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		color: ${colors.CANDY_1};
		text-decoration: underline !important;
	}

	.voucher-cancel-heading {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY_DS.G2};
		margin-top: 2rem;
	}

	.voucher-cancel-content {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2};
		margin-top: 1rem;
	}
`;
