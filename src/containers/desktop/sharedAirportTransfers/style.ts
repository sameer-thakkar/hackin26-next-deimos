import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const MainContainer = styled.div`
	gap: 9.6rem;
	max-width: 124.8rem;
	margin: 3.2rem auto;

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
	grid-row-gap: 2.4rem;

	max-width: 69rem;
	margin: 0 3.2rem;

	.date-heading {
		margin-bottom: 0.4rem;
	}

	.page-loader.overlay {
		left: 0;
		top: 0;
	}

	.tour-name {
		line-height: 2.4rem;
	}

	.search-unit-wrapper {
		margin-bottom: 0.4rem;
	}
`;

export const Section = styled.div<{ $showBottomBorder?: boolean }>`
	display: grid;
	grid-row-gap: 2.8rem;
	max-width: 79.3rem;
	column-gap: 0.8rem;
	${({ $showBottomBorder }) =>
		$showBottomBorder !== false &&
		css`
			border-bottom: 1px solid ${COLORS.GRAY.G6};
		`}
	padding-bottom: 2.8rem;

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
		padding-bottom: 2.8rem;

		& > div {
			column-gap: 7.2rem;

			& > div {
				max-width: unset;
			}
		}
	}

	.only-one-ticket-text {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		margin-top: 0.4rem;

		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${COLORS.GRAY.G2};
		font-size: 1.4rem;

		svg {
			margin-top: 0.275rem;
			width: 1.6rem;
			height: 1.6rem;
		}
	}

	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 99.125rem;
	}

	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 88.11rem;
	}
`;

export const InfoBanner = styled.div`
	display: grid;
	grid-template-columns: 2rem auto 1.6rem;
	margin-bottom: 0.4rem;
	align-items: center;
	background-color: ${COLORS.BACKGROUND.FADED_PALE};
	color: ${COLORS.GRAY.G2};
	padding: 1.2rem 1.4rem 1.2rem 1.2rem;
	gap: 0.6rem;
	border-radius: 0.8rem;

	svg {
		height: 1.8rem;
		width: 1.8rem;

		path {
			stroke: ${COLORS.TEXT.JOY_MUSTARD_3};
		}
	}

	svg.close-icon {
		cursor: pointer;
		height: 1.6rem;
		width: 1.6rem;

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
