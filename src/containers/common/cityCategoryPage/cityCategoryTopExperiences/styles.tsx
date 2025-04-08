/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { SwiperContainer } from 'Containers/common/personaAffinity/filterBox/styles';

import Colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledCityCategoryTopExperiences = styled.div<{
	$noFiltersShown?: boolean;
}>`
	.top-experiences {
		&-heading {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			margin: ${({ $noFiltersShown }) =>
				$noFiltersShown ? '0 0 1.5rem 1.5rem' : '0 0 1rem 1.5rem'};
			color: ${Colors.GREY['44']};
		}

		&-filter {
			margin: 0 0 1.5rem 0;
		}
	}

	.mobile-list-wrapper {
		.mobile-grid-wrapper {
			flex-direction: column;
			padding: 0 1.5rem;
			align-items: center;
			overflow-x: hidden;
		}
	}

	${SwiperContainer} {
		padding: 0 0 0 1.5rem;
	}

	@media only screen and (min-width: 768px), print {
		.top-experiences {
			&-heading {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
				margin: ${({ $noFiltersShown }) =>
					$noFiltersShown ? '0 0 2rem' : '0 0 1.5rem'};
			}

			&-filter {
				margin: 0 1.5rem 2rem 0;
			}
		}

		${SwiperContainer} {
			padding: 0;
		}
	}
`;

export const StyledCategoryModalDivider = styled.div`
	width: calc(100vw - 3rem);
	height: 0.0625rem;
	background: ${Colors.GREY['E2']};
	margin: auto;
`;
