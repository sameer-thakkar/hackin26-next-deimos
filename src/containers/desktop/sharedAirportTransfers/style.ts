/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const MainContainer = styled.div`
	gap: 6rem;
	max-width: 78rem;
	margin: 2rem auto;

	align-items: start;

	min-height: 90vh;

	@media (max-height: 840px) {
		min-height: 118vh;
	}
`;

export const MainContentWrapper = styled.div<{
	hasBookPageInstructions?: boolean;
	showPromoBanner?: boolean;
}>`
	display: grid;
	grid-row-gap: 1.5rem;

	max-width: 43.125rem;
	margin: 0 2rem;

	.date-heading {
		margin-bottom: 0.25rem;
	}

	.page-loader.overlay {
		left: 0;
		top: 0;
	}

	.tour-name {
		line-height: 1.5rem;
	}

	.search-unit-wrapper {
		margin-bottom: 0.25rem;
	}

	.instructions-banner {
		margin: revert;
	}
`;

export const Section = styled.div<{ $showBottomBorder?: boolean }>`
	display: grid;
	grid-row-gap: 1.75rem;
	max-width: 49.5rem;
	column-gap: 0.5rem;
	${({ $showBottomBorder }) =>
		$showBottomBorder !== false &&
		css`
			border-bottom: 1px solid ${COLORS.GRAY.G6};
		`}
	padding-bottom: 1.75rem;

	&.hidden-element {
		display: none;
	}

	&:empty {
		display: none;
	}

	&.tour-selection-section {
		padding-bottom: 0;
	}

	.tour-selection-bar {
		border: none;
		padding: 0;
		padding-bottom: 1.75rem;

		& > div {
			column-gap: 4.5rem;

			& > div {
				max-width: unset;
			}
		}
	}

	.only-one-ticket-text {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		margin-top: 0.25rem;

		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${COLORS.GRAY.G2};
		font-size: 0.875rem;

		svg {
			margin-top: 0.1719rem;
			width: 1rem;
			height: 1rem;
		}
	}

	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 61.9531rem;
	}

	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 55.0688rem;
	}
`;

export const InfoBanner = styled.div`
	display: grid;
	grid-template-columns: 1.25rem auto 1rem;
	margin-bottom: 0.25rem;
	align-items: center;
	background-color: ${COLORS.BACKGROUND.FADED_PALE};
	color: ${COLORS.GRAY.G2};
	padding: 0.75rem 0.875rem 0.75rem 0.75rem;
	gap: 0.375rem;
	border-radius: 0.5rem;

	svg {
		height: 1.125rem;
		width: 1.125rem;

		path {
			stroke: ${COLORS.TEXT.JOY_MUSTARD_3};
		}
	}

	svg.close-icon {
		cursor: pointer;
		height: 1rem;
		width: 1rem;

		path {
			stroke: ${COLORS.GRAY.G2};
		}
	}

	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}

		b {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
		}
	}
`;
