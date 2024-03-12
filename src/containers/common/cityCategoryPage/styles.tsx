import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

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
  padding: 1.6rem 0 1.8rem;
  position: relative;

  .page-header-wrapper,
  .page-content-wrapper {
    width: 100%;
  }

  .page-content-wrapper {
    overflow-x: hidden;
    margin-top: ${({ $isTicketCategory }) =>
		$isTicketCategory ? '2.8rem' : '0'};
  }

  .page-heading {
    ${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
    color: ${COLORS.GREY['44']};
    margin: ${({ $isTicketCategory }) =>
		$isTicketCategory ? '0 0 0.4rem 2.4rem' : '0 0 1.6rem 2.4rem'};
  }

}

.horizontal-scroll-wrapper {
  margin-top: 0;
}

.popular-collections-section {
  margin: 0 0 4.6rem 2.4rem;
  width: 100%;
}

@media only screen and (max-width: 767px), print {
  ${MobileSubCategoryCarouselContainer} {
    padding-left: ${({ $isTicketCategory }) =>
		$isTicketCategory ? '2.4rem' : '0'};
  }

  ${SubCategoryCarouselWrapper} {
    padding: ${({ $isTicketCategory }) =>
		$isTicketCategory ? '1rem 0 1.2rem 0' : '0 0 0 2.4rem'};
    margin-bottom: ${({ $isTicketCategory }) =>
		$isTicketCategory ? '0' : '4.2rem'};
  }
}

@media only screen and (min-width: 768px), print {
  padding: 3.2rem 0;

  .page-header-wrapper,
  .page-content-wrapper {
    max-width: 120rem;
    min-width: 100rem;
  }

  .page-header-wrapper {
    width: 100%;
  }

  .page-content-wrapper {
    overflow-x: unset;
    margin-top: ${({ $isTicketCategory }) =>
		$isTicketCategory ? '3.2rem' : '3rem'};
  }

  .page-heading {
    ${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
    margin: ${({ $isTicketCategory }) =>
		$isTicketCategory ? '0 0 1.4rem 0' : '0 0 2.6rem 0'};
  }

  .popular-collections-section {
    margin: 0 0 6.2rem;
  }
}
`;

export const StyledCategoryBreadcrumbContainer = styled.div`
	width: 100%;
	margin-bottom: 4.2rem;
	overflow: auto hidden;

	@media only screen and (max-width: 767px), print {
		margin-top: 2.4rem;
	}
`;

export const StyledCategoryRatingsContainer = styled.div`
	display: flex;
	margin: 0 0 0.4rem 2.4rem;
	align-items: center;

	.star-icon-container {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-right: 0.2rem;
	}

	.average-rating {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		color: ${COLORS.CANDY_1};
		margin-right: 0.4rem;
	}

	.ratings-count {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${COLORS.GREY['88']};
	}

	@media only screen and (min-width: 768px), print {
		margin: 0 0 0.8rem 0;

		.average-rating {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		}

		.ratings-count {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		}
	}
`;
