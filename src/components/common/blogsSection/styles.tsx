/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css as pixieCss } from '@headout/pixie/css';
import { token } from '@headout/pixie/tokens';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BlogsContainer = styled.div<{
	hasGreyBackground: boolean;
}>`
	margin-top: 1.5rem;
	@media (min-width: 768px) {
		margin-top: 2.25rem;

		.blogs-section-title {
			margin-top: 0;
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
	margin-bottom: ${({ tofuVariant }) =>
		tofuVariant ? token('spacing.space.16') : token('spacing.space.24')};

	@media only screen and (min-width: 768px), print {
		margin-bottom: ${token('spacing.space.32')};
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

export const sectionHeadingStyles = pixieCss({
	color: 'semantic.text.grey.2',
	textStyle: 'heading.large',
	marginLeft: 'space.0',

	'@media (max-width: 768px)': {
		textStyle: 'heading.regular',
		marginLeft: 'space.16',
	},
});
export const MobileBlogsContainer = styled.div`
	display: flex;
	flex-direction: column;
	padding: 0 1.5rem;
`;

export const NoCarouselBlogsContainer = styled.div`
	display: flex;
	flex-direction: column;
	padding: 0 1rem;

	@media only screen and (min-width: 768px), print {
		flex-direction: row;
		padding: 0;
	}
`;
