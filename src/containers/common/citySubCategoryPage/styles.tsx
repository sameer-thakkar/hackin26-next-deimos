import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { StyledCategoryRatingsContainer } from 'Containers/common/cityCategoryPage/styles';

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
	padding: 1.6rem 0 1.8rem;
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
			$isTicketCategory ? '0 0 0.4rem 2.4rem' : '0 0 2.2rem 2.4rem'};
	}

	.category-link-tag {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 0.4rem;
		margin: 0.2rem 0 0.4rem 2.4rem;

		&-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			color: ${Colors.GREY['66']};
			text-transform: uppercase;
		}
	}

	.popular-collections-section {
		margin: 3.2rem 0 4.8rem 2.4rem;
	}

	@media only screen and (max-width: 767px), print {
		${MobileSubCategoryCarouselContainer} {
			padding-left: 2.4rem;
		}

		.top-experiences {
			&-wrapper {
				margin: ${({ $isPopularCollectionsHidden }) =>
					$isPopularCollectionsHidden ? '3.2rem 0 4rem' : '0 0 4rem'};
			}

			&-heading {
				margin-bottom: 0.8rem;
			}
		}
	}

	@media only screen and (min-width: 768px), print {
		padding: 3.2rem 0;

		.page-header-wrapper,
		.page-content-wrapper {
			max-width: 120em;
			min-width: 100em;
		}

		.page-content-wrapper {
			margin-top: 3rem;
			overflow-x: unset;
		}

		.page-heading {
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
			margin: ${({ $isTicketCategory }) =>
				$isTicketCategory ? '0 0 0.6rem 0' : '0 0 0.2rem 0'};
		}

		.popular-collections-section {
			margin: 0 0 6.2rem;
		}

		.top-experiences {
			&-heading {
				margin-bottom: 2rem;
			}
		}
	}
`;

export const StyledSubCategoryBreadcrumbContainer = styled.div`
	width: 100%;
	margin-bottom: 4.2rem;
	overflow: auto hidden;
`;

export const StyledSubCategoryRatingsContainer = styled(
	StyledCategoryRatingsContainer,
)<{
	$isTicketCategory?: boolean;
}>`
	margin-bottom: ${({ $isTicketCategory }) =>
		$isTicketCategory ? '2.2rem' : '0.4rem'};

	@media only screen and (min-width: 768px), print {
		margin-bottom: ${({ $isTicketCategory }) =>
			$isTicketCategory ? '0.8rem' : '0.4rem'};
	}
`;
