/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const PendingVoucherContainer = styled.div`
	width: 594px;
	padding: 2rem 1.5rem 3rem 1.5rem;
	margin: 0 auto;

	.flex-container {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.status {
		margin: 1rem 0;
		background: ${colors.FADED_PALE};
		border-radius: 0.75rem;
		padding: 1rem 1.25rem;
		display: flex;
		align-items: flex-start;

		svg {
			margin-top: 0.25rem;
		}

		div {
			margin-left: 0.625rem;

			p {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
				color: ${colors.GREY_DS.G2};
			}
		}
	}

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY_DS.G2};
		margin-bottom: 0.5rem;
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
		margin-top: 0.5rem;

		a {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			color: ${colors.CANDY_1};
			text-decoration: underline !important;
		}
	}
`;
