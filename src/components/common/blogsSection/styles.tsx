/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BlogsContainer = styled.div<{
	hasGreyBackground: boolean;
}>`
	margin-top: 1.5rem;
	@media (min-width: 768px) {
		margin-top: 2.25rem;

		.blogs-section-title {
			margin: 0;
		}
	}

	${({ hasGreyBackground }) =>
		hasGreyBackground &&
		css`
			padding-top: 1.5rem;
			background: ${colors.GREY_DS.G8};
		`};

	@media (min-width: 768px) {
		background: ${colors.WHITE};
		margin: 4.5rem 0;
	}
`;

export const SectionHeaderContainer = styled.div<{ tofuVariant: boolean }>`
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: ${({ tofuVariant }) => (tofuVariant ? '1rem' : '1.5rem')};

	@media only screen and (min-width: 768px), print {
		margin-bottom: 0.75rem;
	}
`;

export const SectionHeading = styled.h2`
	margin-left: 1.5rem;
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};

	@media only screen and (min-width: 768px), print {
		margin-left: 0;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

export const MobileBlogsContainer = styled.div`
	display: flex;
	flex-direction: column;
	padding: 0 1.5rem;
`;

export const NoCarouselBlogsContainer = styled.div`
	display: flex;
	flex-direction: column;
	padding: 0 1.5rem;

	@media only screen and (min-width: 768px), print {
		flex-direction: row;
		padding: 0;
	}
`;
