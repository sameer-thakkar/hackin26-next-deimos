/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const HeadingMediumStyle = `
	font-size: 21px;
	font-weight: 600;
	font-family: halyard-text;
	letter-spacing: 0;
	line-height: 28px;
`;

export const VoucherContainer = styled.div`
	-moz-column-break-after: page;
	break-after: page;

	hr {
		border-top: 1px solid #e2e2e2;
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

		hr.my-24 {
			margin: 24px 0 24px 0;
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

	/* h3 {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)};
		color: ${colors.GREY_DS.G2};
	} */

	img {
		object-fit: contain;
	}

	/* .tour-name {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY_DS.G3};
	} */

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		h2 {
			/* ${HeadingMediumStyle}
			color: ${colors.GREY[22]}; */
			margin-top: 12px;
		}

		.tour-name {
			/* ${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			color: ${colors.GREY_DS.G2}; */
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
			/* ${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${colors.GREY_DS.G2}; */
			margin-top: 16px;
		}

		p {
			/* ${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			color: ${colors.GREY_DS.G2}; */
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

export const VoucherTicketContainer = styled.div<{
	$hideProtected?: boolean;
}>`
	h2 {
		color: ${colors.GREY[22]};
	}

	/* padding-bottom: 24px; */

	.ticket-subheading {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2};
	}

	hr {
		margin: 24px 0 24px 0;
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		.voucher-ticket-header {
			margin-bottom: ${({ $hideProtected }) =>
				$hideProtected ? '6px' : '20px'};
		}

		h2 {
			/* ${HeadingMediumStyle}; */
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
			margin-bottom: ${({ $hideProtected }) =>
				$hideProtected ? '12px' : '24px'};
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
		letter-spacing: 0rem;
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
export const CalloutContainer = styled.div`
	max-width: 547px;
	left: 0px;
	top: 0px;
	border-radius: 12px;
	padding: 16px 20px 16px 20px;
	background: ${colors.FADED_PALE};
	margin-bottom: 24px;

	.icon-container {
		margin-bottom: 8px;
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
		/* color: ${colors.GREY[22]}; */
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		h2 {
			/* ${HeadingMediumStyle}; */
			margin-bottom: 20px;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		h2 {
			/* ${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}; */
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

export const MachineTranslatedContentCallout = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	padding: 0.75rem 0.5rem;
	border-radius: 8px;
	background: ${colors.GREY.F8};
	gap: 0.5rem;

	.icon-container {
		height: 1.5rem;
		width: 1.5rem;
	}

	.text-container {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;

		.text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}

		.cta {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			color: ${colors.BEACH};
			text-decoration: underline;
			cursor: pointer;
		}
	}

	/* for desktop & prints */
	@media only screen and (min-width: 768px), print {
		padding: 0.75rem;
		gap: 0.75rem;

		.text-container {
			flex-direction: row;
			flex-wrap: wrap;
			gap: 0.25rem;

			.text {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			}

			.cta {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			}
		}
	}
`;

export const VoucherFooterSection = styled.details`
	/* h1 {
		margin-bottom: 8px;
		color: ${colors.GREY[22]};
	} */

	summary::-webkit-details-marker {
		display: none;
	}

	p.description {
		/* ${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2}; */
		margin: 6px 0 20px;
	}

	.flex-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.rotate {
		transform: rotate(180deg);
	}

	.redemption-instruction {
		margin-top: 20px;
	}

	.mt-8 {
		margin-top: 8px;
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		/* h1 {
			${HeadingMediumStyle};
		} */

		.arrow-icon {
			display: none;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		/* h1 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			color: ${colors.GREY_DS.G2};
		} */
	}
`;

export const VoucherCancellationPolicy = styled.div`
	/* h3 {
		color: ${colors.GREY[22]};
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2};
	} */

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		h3 {
			/* ${HeadingMediumStyle}; */
			margin-bottom: 8px;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		h3 {
			/* ${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}; */
			margin-bottom: 8px;
		}
	}
`;

export const VoucherPartnerDetails = styled.div`
	h3 {
		margin-bottom: 16px;
	}
`;

export const PageIndicator = styled.div`
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	padding: 0.5rem 0.75rem;
	gap: 0.5rem;
	width: fit-content;
	height: 2.25rem;
	background: ${colors.FADED_GREEN};
	border: 0.0625rem solid ${colors.OKAY_GREEN};
	border-radius: 0.25rem;
	margin: 1.5rem 0 2rem 0;

	.page-count {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.OKAY_GREEN};
	}

	@media only screen and (max-width: 640px), print {
		margin: 1rem 0 1.5rem 0;

		.page-count {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}
	}
`;

export const VoucherHelpSection = styled.div`
	h3 {
		/* color: ${colors.GREY[22]}; */
		margin-bottom: 16px;
	}

	.help-section-paragraph {
		/* ${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}; */
		/* color: ${colors.GREY_DS.G3}; */
		margin-bottom: 0.125rem;
	}

	.help-page-link a {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	.help-page-link {
		margin-bottom: 1rem;
	}

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		/* h3 {
			${HeadingMediumStyle};
		} */
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}
`;

export const PageBreakHR = styled.div`
	width: 100vw;
	margin: 4rem 0 1rem 0;
	border-top: 0.0625rem solid ${colors.GREY_DS.G5};

	@media print {
		display: none;
	}
`;

export const enterCodeText = css({
	marginTop: '4px',
});

export const dexAudioGuideTitle = css({
	marginBottom: '8px',
	maxWidth: '270px',
});

export const dexAudioGuideSubtitle = css({
	marginBottom: '4px',
});
