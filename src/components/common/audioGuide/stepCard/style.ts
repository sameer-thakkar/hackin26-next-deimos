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
	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${colors.GREY_DS.G2};
		margin-top: 0.75rem;
	}

	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		color: ${colors.GREY_DS.G2};
		margin-top: 0.25rem;
		margin-bottom: 0.625rem;
		max-width: 18.85rem;
	}

	.step-count {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		color: ${colors.BRAND_COLORS.PURPS};
	}

	@media only screen and (max-width: 680px) {
		align-self: flex-start;
		padding: 1.25rem 1.25rem 0 1.25rem;

		.step-count {
			margin-top: 1.25rem;
		}
	}
`;

export const DownloadAppIcons = styled.div`
	display: flex;
	align-items: center;
	padding: 0 1rem 1rem 0;

	a img {
		height: 2.375rem;
	}

	.play-store {
		margin-left: 1.125rem;
	}
`;
