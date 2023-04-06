import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const PendingVoucherContainer = styled.div`
	width: 594px;
	padding: 3.2rem 2.4rem 4.8rem 2.4rem;
	margin: 0 auto;

	.flex-container {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.status {
		margin: 1.6rem 0;
		background: ${colors.FADED_PALE};
		border-radius: 1.2rem;
		padding: 1.6rem 2rem;
		display: flex;
		align-items: flex-start;

		svg {
			margin-top: 0.4rem;
		}

		div {
			margin-left: 1rem;

			p {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
				color: ${colors.GREY_DS.G2};
			}
		}
	}

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY_DS.G2};
		margin-bottom: 0.8rem;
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
		margin-top: 0.8rem;

		a {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			color: ${colors.CANDY_1};
			text-decoration: underline !important;
		}
	}
`;
