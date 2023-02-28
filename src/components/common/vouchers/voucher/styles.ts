import styled from 'styled-components';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { getFontDetailsByLabel } from '@headout/aer';

export const VoucherContainer = styled.div`
	-moz-column-break-after: page;
	break-after: page;

	hr {
		border-top: 1px solid #6f6f6f;
	}

	a {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		color: ${colors.CANDY_1};
		text-decoration: underline !important;
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		width: 594px;
		padding: 32px 24px 48px 24px;
		margin: 0 auto;

		.voucher-logo-container {
			img {
				width: 153px;
				height: 24px;
			}
		}

		hr {
			margin: 16px 0 24px 0;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		padding: 24px;

		.voucher-logo-container {
			img {
				width: 100px;
				height: 16px;
			}
		}

		hr {
			margin: 24px 0 32px 0;
		}
	}

	@media print {
		padding: 0;
	}
`;

export const VoucherLogoContainer = styled.div`
	padding-bottom: 24px;
`;

export const VoucherHeaderContainer = styled.div`
	display: flex;
	justify-content: space-between;

	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)};
		color: ${colors.GREY_DS.G2};
	}

	img {
		object-fit: contain;
	}

	.tour-name {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY_DS.G3};
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			color: ${colors.GREY_DS.G2};
			margin-top: 12px;
		}

		.tour-name {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			color: ${colors.GREY_DS.G2};
			margin-top: 4px;
		}

		img {
			width: 125px;
			height: 69px;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		flex-direction: column;
		align-items: start;

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${colors.GREY_DS.G2};
			margin-top: 16px;
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			color: ${colors.GREY_DS.G2};
			margin-top: 8px;
		}

		img {
			width: 70px;
			height: 40px;
		}
	}
`;

export const VendorImage = styled.div`
	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		img {
			width: 125px !important;
			height: 70px !important;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		margin-top: 12px;
		img {
			width: 70px !important;
			height: 40px !important;
		}
	}
`;

export const VoucherTicketContainer = styled.div`
	h2 {
		color: ${colors.GREY_DS.G2};
	}

	.ticket-subheading {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2};
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		.voucher-ticket-header {
			margin-bottom: 16px;
		}

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			margin-top: 24px;
		}

		.ticket-subheading {
			margin-top: 8px;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		hr {
			margin-top: 20px;
		}

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			margin-top: 32px;
			margin-bottom: 24px;
		}

		.ticket-subheading {
			margin-bottom: 16px;
		}
	}
`;

export const VoucherCallout = styled.div`
	max-height: 126px;
	max-width: 547px;
	left: 0px;
	top: 0px;
	border-radius: 12px;
	padding: 16px 20px 16px 20px;
	background: ${colors.FADED_PALE};
	margin-bottom: 24px;

	.icon-container {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.callout-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		color: ${colors.GREY_DS.G2};
	}

	.callout-message {
		font-family: halyard-text;
		font-size: 14px;
		font-weight: 300;
		line-height: 22px;
		letter-spacing: 0em;
		text-align: left;
	}

	.highlight {
		font-weight: 400;
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		.callout-heading {
			padding-bottom: 2px;
		}

		.callout-message {
			margin-top: 2px;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		.callout-message {
			margin-top: 12px;
		}
	}
`;

export const VoucherPaxDetails = styled.div`
	h2 {
		color: ${colors.GREY_DS.G2};
	}
	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			margin-bottom: 16px;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			margin-bottom: 24px;
		}
	}
`;

export const DummyCallout = styled.div`
	background: #ffe5e5;
	display: flex;
	align-items: center;
	border-radius: 12px;
	padding: 16px 20px;
	margin-bottom: 32px;
	margin-top: 8px;

	p {
		margin-left: 10px;
		color: ${colors.GREY_DS.G2};
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		height: 56px;

		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		height: 72px;

		svg {
			width: 30px !important;
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}
	}
`;

export const VoucherFooterSection = styled.details`
	h1 {
		margin-bottom: 8px;
	}

	.flex-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.rotate {
		transform: rotate(180deg);
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		h1 {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			color: ${colors.GREY_DS.G2};
		}
		.arrow-icon {
			display: none;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		h1 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			color: ${colors.GREY_DS.G2};
		}
	}
`;

export const VoucherCancellationPolicy = styled.div`
	h3 {
		color: ${colors.GREY_DS.G2};
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2};
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			margin-bottom: 8px;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			margin-bottom: 8px;
		}
	}
`;

export const VoucherHelpSection = styled.div`
	h3 {
		color: ${colors.GREY_DS.G2};
		margin-bottom: 16px;
	}

	.helpSectionP {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY_DS.G3};
		margin-bottom: 2px;
	}

	.help-page-link a {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	.help-page-link {
		margin-bottom: 16px;
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}
`;
