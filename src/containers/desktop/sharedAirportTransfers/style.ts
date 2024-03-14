import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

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
	grid-row-gap: 3.2rem;

	max-width: 69rem;
	margin: 0 3.2rem;

	.page-loader.overlay {
		left: 0;
		top: 0;
	}
`;

export const Section = styled.div`
	display: grid;
	grid-row-gap: 2.4rem;
	max-width: 79.3rem;
	column-gap: 0.8rem;

	border-bottom: 1px solid ${COLORS.GRAY.G6};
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

	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 99.125rem;
	}

	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 88.11rem;
	}
`;
