import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { StyledCollectionStackCard } from 'Components/common/collectionStackCard/styles';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledSkeletonCollectionStackCard = styled.div`
	position: relative;
	width: 27rem;
	flex-shrink: 0;

	.stack {
		display: flex;
		flex-direction: column;
		width: 100%;
		position: absolute;
		left: 0;
		top: -1.4rem;

		&-card-1 {
			height: 0.7rem;
			background: ${Colors.WHITE};
			margin: 0 2.6rem -0.1rem;
			border: 1px solid ${Colors.GREY.E2};
			border-top-left-radius: 0.375rem;
			border-top-right-radius: 0.375rem;
			transition: height 350ms cubic-bezier(0.7, 0, 0.3, 1);
		}

		&-card-2 {
			height: 0.9rem;
			background: ${Colors.GREY.G8};
			margin: 0 1.5rem -0.1rem;
			border: 1px solid ${Colors.GREY.E2};
			border-top-left-radius: 0.4rem;
			border-top-right-radius: 0.4rem;
			transition: height 350ms cubic-bezier(0.7, 0, 0.3, 1);
		}
	}

	.main-card {
		display: flex;
		flex-direction: column;
		width: 100%;
		justify-content: flex-end;
		background: ${Colors.GREY.G8};
		height: 32.2rem;
		border-radius: 1.2rem;
		border: 1px solid ${Colors.GREY.E2};
		padding: 1.6rem;
	}

	.skeleton-div {
		height: 2rem;
		background: ${Colors.GREY.F0};
		border-radius: 0.4rem;
	}

	.heading-skeleton {
		width: 6.852rem;
		margin-bottom: 0.2rem;
	}

	.description-skeleton {
		width: 21.4rem;
		margin-bottom: 0.4rem;
		height: 2.4rem;
	}

	.long-description-skeleton {
		width: 100%;
		margin-bottom: 0.8rem;
		height: 6.1rem;
	}

	.pricing-skeleton {
		width: 5.8rem;
		margin-bottom: 0.2rem;
		height: 1.6rem;
	}

	.pricing-subtext-skeleton {
		width: 4.7rem;
	}

	@media only screen and (min-width: 768px), print {
		width: 28.2rem;
		flex-shrink: unset;

		.main-card {
			height: 35.6rem;
		}

		.description-skeleton {
			width: 21.8rem;
			margin-bottom: 1.2rem;
		}

		.pricing-skeleton {
			width: 6.9rem;
		}

		.pricing-subtext-skeleton {
			width: 5.3rem;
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
	margin: 4.6rem 0 0 2.4rem;
	gap: 4.6rem;

	.skeleton-row {
		display: flex;
		gap: 1.6rem;
		width: 100%;
		padding-top: 1.4rem;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scroll-behavior: smooth;

		&::-webkit-scrollbar {
			display: none;
		}

		${StyledSkeletonCollectionStackCard} {
			scroll-snap-align: start;

			&:last-child {
				margin-right: 24rem;
			}
		}
	}

	@media only screen and (min-width: 768px), print {
		margin: 6.2rem 0 0;
		gap: 6.2rem;

		.skeleton-row {
			width: calc(100% + 1.15em);
			transform: translateX(-1.15em);
			gap: 2.4rem;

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
			margin-bottom: 2rem;
			padding-right: 2.4rem;
		}

		&-text {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${Colors.GREY['44']};
		}
	}

	.section-action-container {
		display: flex;
		gap: 1.6rem;
		align-items: center;
	}

	.sub-category-collections-carousel {
		gap: 2.4rem;
	}

	.arrow-button-list {
		padding-top: 1.4rem;
	}

	@media only screen and (min-width: 768px), print {
		.heading {
			&-wrapper {
				margin-bottom: 2.8rem;
				padding-right: 0;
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
				margin-right: 2.4rem;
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
	gap: 1.6rem;
	padding-top: 1.4rem;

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
				width: 24rem;
				right: -24rem;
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
	gap: 0.4rem;
	margin-right: 2.4rem;

	.text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${Colors.GREY['44']};
	}

	.icon {
		display: flex;
		justify-content: center;
		align-items: center;
		height: 1.2rem;
		width: 1.2rem;
		margin: ${({ $isSafari }) => ($isSafari ? '0 0 0.1rem' : '0.2rem 0 0')};
	}

	@media only screen and (min-width: 768px), print {
		margin-right: 0;

		.text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			text-decoration: underline;
		}
	}
`;
