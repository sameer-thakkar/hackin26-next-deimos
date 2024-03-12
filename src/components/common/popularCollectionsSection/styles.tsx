import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { StyledCollectionSliderCard } from 'Components/common/collectionSliderCard/styles';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const PopularCollectionsCarouselWrapper = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;

	.heading {
		&-wrapper {
			display: flex;
			justify-content: space-between;
			margin-bottom: 1.6rem;
		}

		&-text {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${colors.GREY[44]};
		}
	}

	.arrow-button-list {
		padding-top: 0.6rem;
		width: 100%;
		transform: unset;
	}

	.carousel-wrapper {
		position: relative;
	}

	.top-collections-carousel-wrapper {
		transition: left 800ms cubic-bezier(0.7, 0, 0.3, 1);
		gap: 2.4rem;

		${StyledCollectionSliderCard} {
			&:last-child {
				margin-right: 2.4rem;
			}
		}
	}

	.top-collections-no-carousel-wrapper {
		display: flex;
		flex-direction: row;
		gap: 2.4rem;
	}

	@media only screen and (min-width: 768px), print {
		.heading {
			&-wrapper {
				margin-bottom: 2.6rem;
			}

			&-text {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			}
		}
	}
`;

export const PopularCollectionsMobileCarousel = styled.div`
	display: flex;
	flex-direction: row;
	overflow: scroll;
	padding-top: 0.6rem;
	scroll-snap-type: x mandatory;
	scroll-behavior: smooth;

	&::-webkit-scrollbar {
		display: none;
	}

	${StyledCollectionSliderCard} {
		scroll-snap-align: start;

		&:last-child {
			position: relative;

			&::after {
				position: absolute;
				content: '';
				width: 24rem;
				right: -24rem;
				height: 100%;
			}
		}
	}
`;
