/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { HtmlContentWrapper } from 'Components/common/htmlContent';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const DetailsWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 2rem;

	&#details-section-wrapper {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		font-family: ${fonts.HALYARD.TEXT};

		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
			font-family: ${fonts.HALYARD.TEXT};
		}

		li {
			:last-of-type {
				margin-bottom: 0;
			}
		}
		@media (min-width: 769px) {
			width: 44.625rem;
		}
	}

	@media (max-width: 768px) {
		gap: 2.25rem;
		&#details-section-wrapper {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};

			h3 {
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};

				:first-child {
					margin-top: 0.5rem;
				}
			}
		}
	}
`;

export const Section = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;

	.content-html h3:first-child {
		margin-top: 0;
	}

	&#inclusions {
		.content-html ul {
			list-style: none;
			padding-left: 0;

			li {
				position: relative;
				padding-left: 20px;

				&::before {
					content: url('/static/svg/tick.svg');
					position: absolute;
					margin-left: -0.2rem;
					margin-top: -0.09rem;
					left: 0;
					transform: scale(0.7);
				}
			}
		}
	}

	&#exclusions {
		.content-html ul {
			list-style: none;
			padding-left: 0;

			li {
				position: relative;
				padding-left: 20px;

				&::before {
					content: url('/static/svg/close.svg');
					position: absolute;
					margin-left: -0.2rem;
					margin-top: -0.09rem;
					left: 0;
					transform: scale(0.7);
				}
			}
		}
	}

	${HtmlContentWrapper} {
		p,
		li,
		a {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			font-family: ${fonts.HALYARD.TEXT};
		}
		@media (max-width: 768px) {
			h4,
			h3,
			h2,
			strong {
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
				font-family: ${fonts.HALYARD.TEXT};
			}
			p,
			li,
			a {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			}
		}
	}
`;
