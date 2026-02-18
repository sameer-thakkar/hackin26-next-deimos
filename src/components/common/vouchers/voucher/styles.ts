/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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
