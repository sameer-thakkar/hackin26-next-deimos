import styled from 'styled-components';

export const MainContainer = styled.div`
	display: flex;
	flex-direction: column;
	margin-bottom: 2.4rem;

	@media (min-width: 768px) {
		margin-top: 3.6rem;
	}

	.core-column-container {
		.cities-list-v2-scroll-wrapper {
			margin-bottom: 0;
		}

		.margin-to-right {
			margin: 1.2em 2.4em 1.2em 0;
		}
	}

	.container {
		margin: 0 auto;
		width: 100%;
		max-width: 120rem;
	}

	.feed-section-header {
		@media (max-width: 768px) {
			padding: 2.4rem 2.4rem 0;
		}
	}

	.non-discoverable-section {
		margin-top: 1.6rem;
	}

	@media only screen and (min-width: 768px), print {
		.non-discoverable-section {
			margin-top: 0;
		}

		.core-column-container {
			margin-bottom: 4.6rem;
		}
	}
`;

export const SpaceBlock = styled.div`
	height: 2.4rem;
`;

export const MwebGridContainer = styled.div`
	margin: 2rem 2.4rem 0;

	@media (max-width: 768px) {
		margin: 0 2.4rem 0;
	}
`;

export const StyledFilterTabsContainer = styled.div`
	width: 100%;
	max-width: 120rem;
	margin: 0.6rem auto 1.8rem;
	padding: 1rem 2.4rem;
	overflow-x: auto;

	@media (min-width: 768px) {
		margin: 2rem auto 2rem;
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
			width: 123rem;
			padding: 0;
			margin-inline-start: -1.2rem;
			margin-top: 0;
			justify-content: initial;
		}
	}
`;
