/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StepContainer = styled.div`
	border: 0.0625rem solid ${colors.GREY_DS.G6};
	border-radius: 0.5rem;
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0.625rem 1.5rem 0.625rem 3.375rem;
	height: 17.5625rem;
	margin-bottom: 1.625rem;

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
		margin-top: 1rem;
	}

	.step-count {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY_DS.G3};
	}

	@media only screen and (max-width: 680px) {
		align-self: flex-start;
		padding: 1.25rem 1.25rem 0 1.25rem;

		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			margin: 0.5rem 0 1.8125rem 0;
		}

		.step-count {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			margin-top: 1.25rem;
		}
	}
`;

export const DownloadAppIcons = styled.div`
	display: flex;
	align-items: center;
	padding: 0 1.25rem 1.25rem 0;

	a img {
		height: 2.375rem;
	}

	.play-store {
		margin-left: 1.125rem;
	}
`;
