/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import {
	CollectionContainerWrapper,
	CollectionName,
	ImageContainer,
} from 'Components/mobile/collectionCard/styles';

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
`;

export const SpaceBlock = styled.div`
	height: 1.5rem;
`;

export const MwebGridContainer = styled.div`
	margin: 1.25rem 1.5rem 0;
	@media (max-width: 768px) {
		margin: 0rem 1.5rem 0;
	}
`;
export const StyledPaginatorContainer = styled.div`
	width: max-content;
	margin: 0 auto;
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
	padding: 0 0.625rem;
	justify-content: space-evenly;
	@media (min-width: 768px) {
		width: 76.875rem;
		padding: 0;
		margin-inline-start: -0.75rem;
		justify-content: initial;
	}
	margin-block-end: 0.625rem;

	@media (max-width: 768px) {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
		padding: 0 1.5rem;

		${CollectionContainerWrapper} {
			margin: 0;
		}

		${CollectionName} {
			width: auto;
		}

		${ImageContainer} {
			height: auto;
			width: auto;
		}
	}
`;
