import styled from 'styled-components';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { getFontDetailsByLabel } from '@headout/aer';

export const PendingVoucherContainer = styled.div`
	width: 594px;
	padding: 32px 24px 48px 24px;
	margin: 0 auto;

	.flex-container {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.status {
		margin: 16px 0;
		background: ${colors.FADED_PALE};
		border-radius: 12px;
		padding: 16px 20px;
		display: flex;
		align-items: flex-start;

		svg {
			margin-top: 4px;
		}

		div {
			margin-left: 10px;

			p {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
				color: ${colors.GREY_DS.G2};
			}
		}
	}

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY_DS.G2};
		margin-bottom: 8px;
	}

	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${colors.GREY_DS.G2};
	}

	h4 {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY_DS.G3};
	}

	.voucher-pending-note {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		color: ${colors.GREY_DS.G2};
		margin-top: 8px;

		a {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			color: ${colors.CANDY_1};
			text-decoration: underline !important;
		}
	}
`;
