import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BlogsContainer = styled.div<{
	hasGreyBackground: boolean;
}>`
	margin-top: 4.8rem;

	${({ hasGreyBackground }) =>
		hasGreyBackground &&
		css`
			padding-top: 2.4rem;
			background: ${colors.GREY_DS.G8};
		`};

	@media (min-width: 768px) {
		background: ${colors.WHITE};
		margin: 7.2rem auto;
	}
`;

export const SectionHeaderContainer = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 2.4rem;

	@media only screen and (min-width: 768px), print {
		margin-bottom: 1.2rem;
	}
`;

export const SectionHeading = styled.h2`
	margin-left: 2.4rem;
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
	padding: 0 2.4rem;
`;

export const NoCarouselBlogsContainer = styled.div`
	display: flex;
	flex-direction: column;
	padding: 0 2.4rem;

	@media only screen and (min-width: 768px), print {
		flex-direction: row;
		padding: 0;
	}
`;

export const BlogsCarouselContainer = styled.div`
	@media only screen and (min-width: 768px), print {
		margin-left: 1.15rem;
	}
`;
