/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const DetailsWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 48px;

	&#details-section-wrapper {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};

		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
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
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};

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
`;

export const SectionHeader = styled.div<{ $showHoHoExperimentV2?: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	margin-bottom: 0.5rem;

	@media (max-width: 768px) {
		${({ $showHoHoExperimentV2 }) =>
			$showHoHoExperimentV2
				? `
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		`
				: `
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		`}
		margin-bottom: 0.25rem;
	}
`;
