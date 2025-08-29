/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import type { SpanTwoStyleProps } from './interface';

export const VoucherGridContainer = styled.div`
	display: grid;
	gap: 1rem;

	/* h4 {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY[66]};
	} */

	/* .voucher-grid-paragraph {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY_DS.G2};

		@media only screen and (max-width: 640px) {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			color: ${colors.GREY_DS.G2};
		}
	} */

	/* for desktop & prints */
	@media only screen and (min-width: 641px), print {
		grid-template-columns: repeat(4, minmax(0, 1fr));
		column-gap: 16px;
		row-gap: 12px;

		h4 {
			margin-bottom: 0.125rem;
		}
	}

	/* for mobile screen */
	@media only screen and (max-width: 640px) {
		grid-template-columns: repeat(1, minmax(0, 1fr));

		h4 {
			margin-bottom: 0.25rem;
		}
	}
`;

export const SpanTwoResponsiveContainerFixedRowOne = styled.div<SpanTwoStyleProps>`
	grid-column: span 2 / span 2;

	@media only screen and (min-width: 720px), print {
		grid-column: ${props =>
			props.two ? 'span 2 / span 2' : 'span 1 / span 1'};
		grid-row: 1;

		.span-two {
			grid-column: span 2 / span 2 !important;
		}
	}
`;

export const SpanTwoResponsiveContainerFixedRowThree = styled.div`
	grid-column: span 2 / span 2;

	@media only screen and (min-width: 720px), print {
		grid-column: span 1 / span 1;
		grid-row: 3;
	}
`;

export const SpanFourResponsiveContainer = styled.div`
	grid-column: span 2 / span 2;

	@media only screen and (min-width: 720px), print {
		grid-column: span 4 / span 4;
		grid-row: 5;
	}
`;

export const SpanFour = styled.div`
	grid-column: span 4 / span 4;
`;

export const SpanTwoContainer = styled.div`
	grid-column: span 2 / span 2;
`;

export const SpanOneContainer = styled.div`
	grid-column: span 1 / span 1;
`;

export const LineDivider = styled.div`
	display: none;
	@media only screen and (min-width: 720px), print {
		display: block;
		grid-column: span 4 / span 4;
		/* border-top: 1px solid ${colors.GREY_DS.G6}; */
	}
`;

export const GrayG6Divider = styled.div`
	display: block;
	grid-column: span 4 / span 4;
	border-top: 1px solid ${colors.GREY_DS.G6};
`;

export const VoucherGridLink = styled.a`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};

	.directions {
		margin-top: 0.125rem;
	}

	@media only screen and (max-width: 640px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};

		.directions {
			margin-top: 0.25rem;
		}
	}
`;
