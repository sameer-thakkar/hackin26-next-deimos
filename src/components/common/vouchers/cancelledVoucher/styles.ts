import styled from 'styled-components';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { getFontDetailsByLabel } from '@headout/aer';

export const CancelledVoucherContainer = styled.div`
	width: 594px;
	padding: 32px 24px 48px 24px;
	margin: 0 auto;

	hr {
		margin: 16px 0 24px 0;
		border-top: 1px solid #6f6f6f;
	}

	a {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		color: ${colors.CANDY_1};
		text-decoration: underline !important;
	}

	.voucher-cancel-heading {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY_DS.G2};
		margin-top: 32px;
	}

	.voucher-cancel-content {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2};
		margin-top: 16px;
	}
`;
