import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import {
	BlogsCarouselContainer,
	BlogsContainer,
} from 'Components/common/blogsSection/styles';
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
		margin: ${({ $noBlogs }) => ($noBlogs ? '4rem 0 0' : '4.8rem 0 0')};

		.core-text-header {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}

	${LongformWrapper} {
		padding: 4.8rem 2.4rem 0;
	}

	${BlogsCarouselContainer} {
		margin-left: 0;
	}

	${BlogsContainer} {
		margin-top: 0.8rem;
	}

	.nearby-cities-carousel {
		&-wrapper {
			margin: 4.8rem 0 0;
		}

		&-heading {
			margin: 0 2.4rem 2.4rem;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}

	.download-app-section-wrapper {
		margin-top: 4.5rem;
	}

	@media only screen and (min-width: 768px), print {
		${ThingsToDoSectionWrapper} {
			margin-top: 6.2rem;

			.core-text-header {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			}
		}

		${BlogsContainer} {
			margin: 6.2rem 0 0 0;
		}

		${LongformWrapper} {
			padding: 6.2rem 0 0;
		}

		.nearby-cities-carousel-wrapper {
			margin: 6.2rem 0 0;
		}

		.download-app-section-wrapper {
			margin-top: 5.9rem;
		}
	}
`;
