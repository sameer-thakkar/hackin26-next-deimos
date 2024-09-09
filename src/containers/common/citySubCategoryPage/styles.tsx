/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { StyledCategoryRatingsContainer } from 'Containers/common/cityCategoryPage/styles';

import {
	PopularCollectionsMobileCarousel,
	StyledExpandableCardCarousel,
} from 'Components/common/expandableCardCarousel/styles';
import { MobileSubCategoryCarouselContainer } from 'Components/common/subCategoryCarousel/styles';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledCitySubCategoryPageWrapper = styled.div<{
	$isTicketCategory?: boolean;
	$isPopularCollectionsHidden?: boolean;
}>`
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 1rem 0 1.125rem;
	width: 100%;

	.page-header-wrapper,
	.page-content-wrapper {
		width: 100%;
	}

	.page-content-wrapper {
		overflow-x: hidden;
		margin-top: 0;
	}

	.page-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${Colors.GREY['44']};
		margin: ${({ $isTicketCategory }) =>
			$isTicketCategory ? '0 0 0.25rem 1.5rem' : '0 0 1.375rem 1.5rem'};
	}

	.category-link-tag {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 0.25rem;
		margin: 0.125rem 0 0.25rem 1.5rem;

		&-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			color: ${Colors.GREY['66']};
			text-transform: uppercase;
		}
	}

	.popular-collections-section {
		margin: 2rem 0 3rem 0;
	}

	@media only screen and (max-width: 767px), print {
		${MobileSubCategoryCarouselContainer} {
			padding-left: 1.5rem;
		}

		.top-experiences {
			&-wrapper {
				margin: ${({ $isPopularCollectionsHidden }) =>
					$isPopularCollectionsHidden
						? '2rem 0 2.5rem'
						: '0 0 2.5rem'};
			}

			&-heading {
				margin-bottom: 0.5rem;
			}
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

		.page-content-wrapper {
			margin-top: 1.875rem;
			overflow-x: unset;
		}

		.page-heading {
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
			margin: ${({ $isTicketCategory }) =>
				$isTicketCategory ? '0 0 0.375rem 0' : '0 0 0.125rem 0'};
		}

		.popular-collections-section {
			margin: 0 0 3.875rem;
		}

		.top-experiences {
			&-heading {
				margin-bottom: 1.25rem;
			}
		}
	}
`;

export const StyledSubCategoryBreadcrumbContainer = styled.div`
	width: 100%;
	margin-bottom: 2.625rem;
	overflow: auto hidden;
`;

export const StyledSubCategoryRatingsContainer = styled(
	StyledCategoryRatingsContainer,
)<{
	$isTicketCategory?: boolean;
}>`
	margin-bottom: ${({ $isTicketCategory }) =>
		$isTicketCategory ? '1.375rem' : '0.25rem'};

	@media only screen and (min-width: 768px), print {
		margin-bottom: 0.5rem;
	}
`;
