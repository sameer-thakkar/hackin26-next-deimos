import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StepContainer = styled.div`
	border: 0.1rem solid ${colors.GREY_DS.G6};
	border-radius: 0.8rem;
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 1rem 2.4rem 1rem 5.4rem;
	height: 28.1rem;
	margin-bottom: 2.6rem;

	@media only screen and (max-width: 680px) {
		height: fit-content;
		flex-direction: column;
		padding: 0rem;
	}
`;

export const StepContainerDetails = styled.div`
	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${colors.GREY_DS.G2};
		margin-top: 1.6rem;
	}

	.step-count {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY_DS.G3};
	}

	@media only screen and (max-width: 680px) {
		align-self: flex-start;
		padding: 2rem 2rem 0 2rem;

		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			margin: 0.8rem 0 2.9rem 0;
		}

		.step-count {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			margin-top: 2rem;
		}
	}
`;

export const DownloadAppIcons = styled.div`
	display: flex;
	align-items: center;
	padding: 0 2rem 2rem 0;

	a img {
		height: 3.8rem;
	}

	.play-store {
		margin-left: 1.8rem;
	}
`;
