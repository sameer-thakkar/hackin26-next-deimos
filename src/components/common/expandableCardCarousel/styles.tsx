/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { StyledSliderCard } from 'Components/common/expandableCard/styles';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledExpandableCardCarousel = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;

	.heading {
		&-wrapper {
			display: flex;
			justify-content: space-between;
			margin-bottom: 1rem;
		}

		&-text {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${colors.GREY[44]};
		}
	}

	.arrow-button-list {
		padding-top: 0.375rem;
		width: 100%;
		transform: unset;
	}

	.expandable-carousel-wrapper {
		position: relative;
	}

	.expandable-carousel {
		transition: left 800ms cubic-bezier(0.7, 0, 0.3, 1);
		gap: 1.5rem;

		${StyledSliderCard} {
			&:last-child {
				margin-right: 1.5rem;
			}
		}
	}

	.expandable-no-carousel {
		display: flex;
		flex-direction: row;
		gap: 1.5rem;
	}

	.top-collections-no-carousel-wrapper {
		display: flex;
		flex-direction: row;
		gap: 1.5rem;
	}

	@media only screen and (min-width: 768px), print {
		.heading {
			&-wrapper {
				margin-bottom: 1.625rem;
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
	padding-top: 0.375rem;
	scroll-snap-type: x mandatory;
	scroll-behavior: smooth;

	&::-webkit-scrollbar {
		display: none;
	}

	${StyledSliderCard} {
		scroll-snap-align: start;

		&:last-child {
			position: relative;

			&::after {
				position: absolute;
				content: '';
				width: 1.5rem;
				right: -1.5rem;
				height: 100%;
			}
		}
	}
`;
