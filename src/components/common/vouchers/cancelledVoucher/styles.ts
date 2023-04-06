import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const CancelledVoucherContainer = styled.div`
	width: 594px;
	padding: 3.2rem 2.4rem 4.8rem 2.4rem;
	margin: 0 auto;

	hr {
		margin: 1.6rem 0 2.4rem 0;
		border-top: 0.1rem solid #6f6f6f;
	}

	a {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		color: ${colors.CANDY_1};
		text-decoration: underline !important;
	}

	.voucher-cancel-heading {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY_DS.G2};
		margin-top: 3.2rem;
	}

	.voucher-cancel-content {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2};
		margin-top: 1.6rem;
	}
`;
