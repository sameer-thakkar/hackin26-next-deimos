/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { StyledCollectionStackCard } from 'Components/common/collectionStackCard/styles';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledSkeletonCollectionStackCard = styled.div`
	position: relative;
	width: 16.875rem;
	flex-shrink: 0;

	.stack {
		display: flex;
		flex-direction: column;
		width: 100%;
		position: absolute;
		left: 0;
		top: -0.875rem;

		&-card-1 {
			height: 0.4375rem;
			background: ${Colors.WHITE};
			margin: 0 1.625rem -0.0625rem;
			border: 1px solid ${Colors.GREY.E2};
			border-top-left-radius: 0.2344rem;
			border-top-right-radius: 0.2344rem;
			transition: height 350ms cubic-bezier(0.7, 0, 0.3, 1);
		}

		&-card-2 {
			height: 0.5625rem;
			background: ${Colors.GREY.G8};
			margin: 0 0.9375rem -0.0625rem;
			border: 1px solid ${Colors.GREY.E2};
			border-top-left-radius: 0.25rem;
			border-top-right-radius: 0.25rem;
			transition: height 350ms cubic-bezier(0.7, 0, 0.3, 1);
		}
	}

	.main-card {
		display: flex;
		flex-direction: column;
		width: 100%;
		justify-content: flex-end;
		background: ${Colors.GREY.G8};
		height: 20.125rem;
		border-radius: 0.75rem;
		border: 1px solid ${Colors.GREY.E2};
		padding: 1rem;
	}

	.skeleton-div {
		height: 1.25rem;
		background: ${Colors.GREY.F0};
		border-radius: 0.25rem;
	}

	.heading-skeleton {
		width: 4.2825rem;
		margin-bottom: 0.125rem;
	}

	.description-skeleton {
		width: 13.375rem;
		margin-bottom: 0.25rem;
		height: 1.5rem;
	}

	.long-description-skeleton {
		width: 100%;
		margin-bottom: 0.5rem;
		height: 3.8125rem;
	}

	.pricing-skeleton {
		width: 3.625rem;
		margin-bottom: 0.125rem;
		height: 1rem;
	}

	.pricing-subtext-skeleton {
		width: 2.9375rem;
	}

	@media only screen and (min-width: 768px), print {
		width: 17.625rem;
		flex-shrink: unset;

		.main-card {
			height: 22.25rem;
		}

		.description-skeleton {
			width: 13.625rem;
			margin-bottom: 0.75rem;
		}

		.pricing-skeleton {
			width: 4.3125rem;
		}

		.pricing-subtext-skeleton {
			width: 3.3125rem;
		}

		&:last-child {
			margin-right: 0;
		}
	}
`;

export const StyledCitySubCategorySections = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	margin: 2.875rem 0 0 0;
	gap: 2.875rem;

	.skeleton-row {
		display: flex;
		gap: 1rem;
		width: 100%;
		padding: 0.875rem 0 0 1.5rem;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scroll-behavior: smooth;
		scroll-padding-left: 1.5rem;

		&::-webkit-scrollbar {
			display: none;
		}

		${StyledSkeletonCollectionStackCard} {
			scroll-snap-align: start;

			&:last-child {
				margin-right: 15rem;
			}
		}
	}

	@media only screen and (min-width: 768px), print {
		margin: 3.875rem 0 0;
		gap: 3.875rem;

		.skeleton-row {
			width: calc(100% + 0.7188rem);
			transform: translateX(-0.7188rem);
			gap: 1.5rem;
			padding: 0.875rem 0 0;

			${StyledSkeletonCollectionStackCard} {
				&:last-child {
					margin-right: 0;
				}
			}
		}
	}
`;

export const StyledSubCategorySection = styled.div`
	display: flex;
	flex-direction: column;

	.heading {
		&-wrapper {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: 1.25rem;
			padding: 0 1.5rem;
		}

		&-text {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${Colors.GREY['44']};
		}
	}

	.section-action-container {
		display: flex;
		gap: 1rem;
		align-items: center;
	}

	.sub-category-collections-carousel {
		gap: 1.5rem;
	}

	.arrow-button-list {
		padding-top: 0.875rem;
	}

	@media only screen and (min-width: 768px), print {
		.heading {
			&-wrapper {
				margin-bottom: 1.75rem;
				padding: 0;
			}

			&-text {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			}
		}

		.arrow-button-list {
			width: 100%;
			transform: none;
		}

		${StyledCollectionStackCard} {
			&:last-child {
				margin-right: 1.5rem;
			}
		}
	}
`;

export const StyledMobileSubCategorySectionCarousel = styled.div`
	display: flex;
	flex-direction: row;
	overflow: scroll;
	scroll-snap-type: x mandatory;
	scroll-behavior: smooth;
	gap: 1rem;
	padding: 0.875rem 0 0 1.5rem;
	scroll-padding-left: 1.5rem;

	&::-webkit-scrollbar {
		display: none;
	}

	${StyledCollectionStackCard} {
		scroll-snap-align: start;

		&:last-child {
			position: relative;

			&::after {
				position: absolute;
				content: '';
				width: 15rem;
				right: -15rem;
				height: 100%;
			}
		}

		// For Handling an edge case where only single card is there, prevent extra scrolling
		&:first-child {
			&::after {
				width: 0;
				right: 0;
			}
		}
	}
`;

export const StyledSubCategorySectionSeeAllButton = styled.a<{
	$isSafari?: boolean;
}>`
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.25rem;
	margin-right: 1.5rem;

	.text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${Colors.GREY['44']};
	}

	.icon {
		display: flex;
		justify-content: center;
		align-items: center;
		height: 0.75rem;
		width: 0.75rem;
		margin: ${({ $isSafari }) =>
			$isSafari ? '0 0 0.0625rem' : '0.125rem 0 0'};
	}

	@media only screen and (min-width: 768px), print {
		margin-right: 0;

		.text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			text-decoration: underline;
		}
	}
`;
