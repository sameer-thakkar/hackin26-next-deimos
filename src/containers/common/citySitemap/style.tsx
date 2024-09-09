/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const MainContainer = styled.div`
	display: flex;
	flex-direction: column;
	margin-bottom: 1.5rem;

	@media (min-width: 768px) {
		margin-top: 2.25rem;
	}

	.core-column-container {
		.cities-list-v2-scroll-wrapper {
			margin-bottom: 0;
		}

		.margin-to-right {
			margin: 0.75rem 1.5rem 0.75rem 0;
		}
	}

	.container {
		margin: 0 auto;
		width: 100%;
		max-width: 75rem;
	}

	.feed-section-header {
		@media (max-width: 768px) {
			padding: 1.5rem 1.5rem 0;
		}
	}

	.non-discoverable-section {
		margin-top: 1rem;
	}

	@media only screen and (min-width: 768px), print {
		.non-discoverable-section {
			margin-top: 0;
		}

		.core-column-container {
			margin-bottom: 2.875rem;
		}
	}
`;

export const SpaceBlock = styled.div`
	height: 1.5rem;
`;

export const MwebGridContainer = styled.div`
	margin: 1.25rem 1.5rem 0;

	@media (max-width: 768px) {
		margin: 0 1.5rem 0;
	}
`;

export const StyledFilterTabsContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	margin: 0.375rem auto 1.125rem;
	padding: 0.625rem 1.5rem;
	overflow-x: auto;

	@media (min-width: 768px) {
		margin: 1.25rem auto 1.25rem;
		padding: initial;
	}
`;
export const StyledResponsiveGrid = styled.div`
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	width: 100%;
	margin: 0 auto;

	@media (min-width: 768px) {
		&.cities-list-v2-scroll-wrapper {
			width: 76.875rem;
			padding: 0;
			margin-inline-start: -0.75rem;
			margin-top: 0;
			justify-content: initial;
		}
	}
`;
