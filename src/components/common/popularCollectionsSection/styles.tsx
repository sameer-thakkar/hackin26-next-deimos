/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from '../localizedTags/localizedSpan';

export const PopularCollectionsCarouselWrapper = styled.div`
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

	.carousel-wrapper {
		position: relative;
	}

	.top-collections-carousel-wrapper {
		transition: left 800ms cubic-bezier(0.7, 0, 0.3, 1);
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

export const StyledPill = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 0.75rem;
	background: rgba(255, 255, 255, 0.2);
	border: 1px solid #ffffff33;
	backdrop-filter: blur(0.125rem);
	padding: 0.25rem 0.5rem;
	height: 1.25rem;

	.content-text {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
		color: ${colors.WHITE};
		white-space: nowrap;
	}

	@media only screen and (min-width: 768px), print {
		padding: 0.375rem 0.75rem;
		height: 1.5rem;
	}
`;

export const StyledCurrencyTag = styled(LSpan)`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};

	@media (min-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
	}
`;
