import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const AudioGuideContainer = styled.div`
	background: ${colors.GREY.FLOATING};
	border-radius: 0.8rem;
	height: 28.1rem;
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin: 6rem auto 0 auto;
	padding-left: 10.2rem;
	overflow: hidden;
	min-width: auto;
	max-width: 120rem;

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
		color: ${colors.GREY_DS.G3};
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		color: ${colors.GREY_DS.G3};
		margin-top: 1.2rem;
	}

	@media only screen and (max-width: 680px) {
		margin: 4rem 0 0 0;
		flex-direction: column;
		padding: 4rem 2.4rem 0 2.4rem;
		height: fit-content;
		min-width: auto;
		max-width: auto;

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			margin-top: 1.6rem;
		}

		img {
			margin-top: 2.4rem !important;
		}
	}
`;
