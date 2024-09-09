/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const AudioGuideContainer = styled.div`
	background: ${colors.GREY.FLOATING};
	border-radius: 0.5rem;
	height: 17.5625rem;
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin: 3.75rem auto 0 auto;
	padding-left: 6.375rem;
	overflow: hidden;
	min-width: auto;
	max-width: 75rem;

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
		color: ${colors.GREY_DS.G3};
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		color: ${colors.GREY_DS.G3};
		margin-top: 0.75rem;
	}

	@media only screen and (max-width: 680px) {
		margin: 2.5rem 0 0 0;
		flex-direction: column;
		padding: 2.5rem 1.5rem 0 1.5rem;
		height: fit-content;
		min-width: auto;
		max-width: auto;

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			margin-top: 1rem;
		}

		img {
			margin-top: 1.5rem !important;
		}
	}
`;
