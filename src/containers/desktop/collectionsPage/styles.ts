/* eslint-disable no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { sva } from '@headout/pixie/css';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const collectionsPageRecipe = sva({
	slots: ['floatingActionButtonContainer', 'floatingActionButton'],
	base: {
		floatingActionButtonContainer: {
			width: '100vw',
			display: 'flex',
			justifyContent: 'center',
			position: 'fixed',
			left: 0,
			zIndex: 3,
			bottom: 0,
			transition:
				'transform 0.2s cubic-bezier(0, 0, 0.3, 1), bottom 0.2s cubic-bezier(0.7, 0, 0, 1)',
		},
		floatingActionButton: {
			width: 'auto',
			boxShadow:
				'0px -2px 2px 0px rgba(255, 255, 255, 0.20) inset, 0px 2px 12px -2px rgba(0, 0, 0, 0.20)',
		},
	},
	compoundVariants: [
		{
			isDesktop: true,
			showFloatingActionButton: true,
			css: {
				floatingActionButtonContainer: {
					transform: 'translateY(-2rem)',
				},
			},
		},
		{
			isDesktop: true,
			showFloatingActionButton: false,
			css: {
				floatingActionButtonContainer: {
					bottom: '-space.48',
				},
			},
		},
	],
});

/* Styled Components */
export const CollectionWrapper = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: flex-start;
	margin-bottom: 4.5rem;

	.feed-section-header-title {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	.dummy-box {
		min-width: 62.5rem;
		max-width: 75rem;
		height: 200px;
		width: 75rem;
		margin: 1px auto;
		background: #0f9c5e;
		display: flex;
		justify-content: center;
		align-items: center;
		font-size: 10px;
	}

	@media (min-width: 768px) {
		.blogs-section-container {
			margin: 2.25rem 0;
		}
	}
`;

export const SpaceBlock = styled.div<{ size: number }>`
	width: 100%;
	height: ${({ size }) => size || 1.6}rem;
`;

export const BreadCrumbContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	min-width: 62.5rem;
	margin: 2rem auto 0;
`;

export const SectionContainer = styled.div<{
	$marginTop: number;
	$isPoiCollection?: boolean;
}>`
	max-width: 75rem;
	min-width: 62.5rem;
	display: flex;
	margin: 0 auto;
	margin-top: ${({ $marginTop }) => `${$marginTop}rem`};
	flex-direction: column;
	width: 100%;

	&.headout-picks {
		margin: 4.5rem auto 3.75rem;
	}

	&.section-top-spacer {
		margin: 1rem auto 0;
	}

	&.pinned-cards {
		margin: 3rem auto 0 auto;
	}

	&.nearby-destinations-section {
		margin: 0 auto;
	}

	&.product-cards {
		margin: ${({ $isPoiCollection }) =>
			$isPoiCollection ? '2.25rem auto 0 auto' : '6rem auto 0 auto'};
		gap: 2.875rem;
	}

	&.carousel-sections {
		margin: 0 auto 3rem auto;
	}
	&.about-poi,
	&.why-visit,
	&.highlights {
		margin-block: 2.25rem;
	}

	&.blogs-section {
		margin: 0 auto -4.5rem;
	}

	&.nearby-cities-section {
		margin: 4.5rem auto 0;

		.cities-list-v2-scroll-wrapper {
			margin-bottom: 0;
		}
	}
`;

export const BigSpaceBlock = styled.div`
	width: 100%;
	height: 2.5rem;
`;
