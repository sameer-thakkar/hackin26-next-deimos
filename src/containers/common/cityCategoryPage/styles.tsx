/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import {
	PopularCollectionsMobileCarousel,
	StyledExpandableCardCarousel,
} from 'Components/common/expandableCardCarousel/styles';
import {
	MobileSubCategoryCarouselContainer,
	SubCategoryCarouselWrapper,
} from 'Components/common/subCategoryCarousel/styles';

import COLORS from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledCategoryPageWrapper = styled.div<{
	$isTicketCategory?: boolean;
}>`
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 100%;
	padding: 1rem 0 1.125rem;
	position: relative;

	.page-header-wrapper,
	.page-content-wrapper {
		width: 100%;
	}

	.page-content-wrapper {
		overflow-x: hidden;
		margin-top: ${({ $isTicketCategory }) =>
			$isTicketCategory ? '1.75rem' : '0'};
	}

	.page-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${COLORS.GREY['44']};
		margin: ${({ $isTicketCategory }) =>
			$isTicketCategory ? '0 0 0.25rem 1.5rem' : '0 0 1rem 1.5rem'};
	}

	.horizontal-scroll-wrapper {
		margin-top: 0;
	}

	.popular-collections-section {
		margin: 0 0 2.875rem 0;
		width: 100%;
	}

	@media only screen and (max-width: 767px), print {
		${MobileSubCategoryCarouselContainer} {
			padding-left: ${({ $isTicketCategory }) =>
				$isTicketCategory ? '1.5rem' : '0'};
		}

		${SubCategoryCarouselWrapper} {
			padding: ${({ $isTicketCategory }) =>
				$isTicketCategory ? '0.625rem 0 0.75rem 0' : '0 0 0 1.5rem'};
			margin-bottom: ${({ $isTicketCategory }) =>
				$isTicketCategory ? '0' : '2.625rem'};
		}

		.popular-collections-section {
			${StyledExpandableCardCarousel} {
				.heading-wrapper {
					margin-left: 1.5rem;
				}
			}

			${PopularCollectionsMobileCarousel} {
				padding-left: 1.5rem;
				scroll-padding-left: 1.5rem;
			}
		}
	}

	@media only screen and (min-width: 768px), print {
		padding: 2rem 0;

		.page-header-wrapper,
		.page-content-wrapper {
			max-width: 75rem;
			min-width: 62.5rem;
		}

		.page-header-wrapper {
			width: 100%;
		}

		.page-content-wrapper {
			overflow-x: unset;
			margin-top: ${({ $isTicketCategory }) =>
				$isTicketCategory ? '2rem' : '1.875rem'};
		}

		.page-heading {
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
			margin: ${({ $isTicketCategory }) =>
				$isTicketCategory ? '0 0 0.875rem 0' : '0 0 1.625rem 0'};
		}

		.popular-collections-section {
			margin: 0 0 3.875rem;
		}
	}
`;

export const StyledCategoryBreadcrumbContainer = styled.div`
	width: 100%;
	margin-bottom: 2.625rem;
	overflow: auto hidden;

	@media only screen and (max-width: 767px), print {
		margin-top: 1.5rem;
	}
`;

export const StyledCategoryRatingsContainer = styled.div`
	display: flex;
	margin: 0 0 0.25rem 1.5rem;
	align-items: center;

	.star-icon-container {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-right: 0.125rem;
	}

	.average-rating {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		color: ${COLORS.CANDY_1};
		margin-right: 0.25rem;
	}

	.ratings-count {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${COLORS.GREY['88']};
	}

	@media only screen and (min-width: 768px), print {
		margin: 0 0 0.5rem 0;

		.average-rating {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		}

		.ratings-count {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		}
	}
`;
