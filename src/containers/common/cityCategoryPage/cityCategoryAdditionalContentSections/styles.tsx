/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { BlogsContainer } from 'Components/common/blogsSection/styles';
import { LongformWrapper } from 'Components/common/longFormContent';
import { ThingsToDoSectionWrapper } from 'Components/common/thingsToDoSection/style';

import TYPE_LABELS from 'Static/typography/labels';

export const StyledCityCategoryAdditionalContentSectionsWrapper = styled.div<{
	$noBlogs?: boolean;
}>`
	display: flex;
	flex-direction: column;
	width: 100%;

	${ThingsToDoSectionWrapper} {
		margin: ${({ $noBlogs }) => ($noBlogs ? '2.5rem 0 0' : '3rem 0 0')};

		.core-text-header {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}

		@media (max-width: 768px) {
			padding-left: 1.5rem;
			padding-right: 1.5rem;
		}
	}

	${LongformWrapper} {
		padding: 3rem 1.5rem 0;
	}

	${BlogsContainer} {
		margin-top: 0.5rem;
	}

	.nearby-cities-carousel {
		&-wrapper {
			margin: 3rem 0 0;
		}

		&-heading {
			margin: 0 1.5rem 1.5rem;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}

	.download-app-section-wrapper {
		margin-top: 2.8125rem;
	}

	@media only screen and (min-width: 768px), print {
		${ThingsToDoSectionWrapper} {
			margin-top: 3.875rem;

			.core-text-header {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			}
		}

		${BlogsContainer} {
			margin: 3.875rem 0 0 0;
		}

		${LongformWrapper} {
			padding: 3.875rem 0 0;
		}

		.nearby-cities-carousel-wrapper {
			margin: 3.875rem 0 0;
		}

		.download-app-section-wrapper {
			margin-top: 3.6875rem;
		}

		#review-section-wrapper {
			width: 100vw;
			position: relative;
			left: calc(-50vw + 50%);
		}
	}
`;
