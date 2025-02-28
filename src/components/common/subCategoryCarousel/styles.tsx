/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css as pandaCSS } from '@headout/pixie/css';

import { EntityIconActiveStyles } from 'Components/common/categoriesAndSubCategories/style';
import { SubCategoryCarouselTabVariant } from 'Components/common/subCategoryCarousel/interface';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SubCategoryCarouselWrapper = styled.div<{
	$sticky?: boolean;
	$hasBoxShadow?: boolean;
}>`
	width: 100%;

	${({ $sticky }) =>
		$sticky &&
		css`
			position: sticky;
			top: 3.5rem;
			z-index: 99;
			background: ${colors.WHITE};
			padding: 1rem 0;
		`};

	${({ $sticky, $hasBoxShadow }) =>
		$sticky &&
		$hasBoxShadow &&
		css`
			box-shadow: rgba(0, 0, 0, 0.1) 0px 2px 8px 0px,
				rgba(0, 0, 0, 0.1) 0px 0px 1px 0px;
		`};

	@media only screen and (min-width: 768px), print {
		${({ $sticky }) =>
			$sticky &&
			css`
				position: sticky;
				top: 8rem;
			`};
	}
`;

export const SubCategoryCarouselContainer = styled.div<{
	$variant?: SubCategoryCarouselTabVariant;
	$sticky?: boolean;
}>`
	margin: 1.5rem auto 2rem;
	position: relative;
	max-width: 75rem;
	min-width: 62.5rem;
	li {
		list-style: none;
	}
	.prev-button-wrapper {
		left: 0;
		top: 1.375rem;
		height: 2.5rem;
		width: 2rem;
		background: ${colors.WHITE};
	}

	.next-button-wrapper {
		right: 0;
		top: 1.375rem;
		height: 2.5rem;
		width: 2rem;
		background: ${colors.WHITE};
	}

	.arrow-button {
		width: 2rem;
		height: 2rem;
		display: flex;
		justify-content: center;
		align-items: center;
		margin-top: -1rem;

		svg {
			width: 0.75rem;
			height: 0.75rem;
		}
	}

	.arrow-button-list {
		width: 100%;
		transform: none;
		padding: 0.125rem 0;
	}

	.sub-category-filters-link {
		&:first-child {
			margin-left: 0;
		}

		&:last-child {
			margin-right: 0;
		}
	}

	${({ $variant }) =>
		$variant === SubCategoryCarouselTabVariant.UNDERLINED &&
		css`
			border-bottom: 0.0625rem solid ${colors.GREY.E2};
			position: relative;

			.arrow-button-list {
				padding-bottom: 0;
			}
		`}

	${({ $sticky }) =>
		$sticky &&
		css`
			margin: 0 auto;
		`};
`;

export const MobileSubCategoryCarouselContainer = styled.div<{
	$variant?: SubCategoryCarouselTabVariant;
}>`
	display: flex;
	overflow-x: scroll;
	list-style: none;

	&::-webkit-scrollbar {
		display: none;
	}

	.custom-swiper-slides-wrapper {
		padding-left: 1.5rem;
	}

	${({ $variant }) =>
		$variant === SubCategoryCarouselTabVariant.UNDERLINED &&
		css`
			padding: 0.125rem 0 0 0;
			position: relative;

			.arrow-button-list {
				padding-bottom: 0;
			}
		`}
`;

export const SubCategoryCardContainer = styled.div<{
	$svgUrl?: string;
	$variant?: SubCategoryCarouselTabVariant;
}>`
	display: flex;
	border: 0.0625rem solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 0.4375rem 0.6875rem;
	border-radius: 0.25rem;
	background: ${colors.WHITE};
	cursor: pointer;

	a:not(.block):not(sup) {
		font-size: unset;
		line-height: unset;
		text-decoration: unset;
	}

	.sub-category-name {
		color: ${colors.GREY['44']};
		white-space: nowrap;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}

	&.selected {
		background: ${colors.PURPS_LEVEL[10]};
		border: 0.0625rem solid ${colors.PURPS_LEVEL[10]};

		.sub-category-name {
			color: ${colors.PURPS};
		}

		.sub-category-icon img {
			${EntityIconActiveStyles}
		}
	}

	${({ $variant }) =>
		$variant === SubCategoryCarouselTabVariant.UNDERLINED &&
		css`
			border: unset;
			padding: 0.5rem 0 0.75rem 0;
			border-radius: unset;
			position: relative;

			.sub-category-icon {
				margin-left: 0;
			}

			&.selected {
				border: unset;
				background: ${colors.WHITE};
			}

			&.selected:after {
				position: absolute;
				content: '';
				left: 0;
				bottom: -0.0625rem;
				height: 0.125rem;
				background: ${colors.PURPS};
				width: 100%;
			}
		`};

	@media only screen and (min-width: 768px), print {
		padding: 0.6875rem 0.9375rem;
		max-height: 2.75rem;

		.sub-category-name {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		}

		&:hover {
			background: ${colors.PURPS_LEVEL[10]};
			border: 0.0625rem solid ${colors.PURPS_LEVEL[10]};

			.sub-category-name {
				color: ${colors.PURPS};
			}

			.sub-category-icon img {
				${EntityIconActiveStyles}
			}
		}

		${({ $variant }) =>
			$variant === SubCategoryCarouselTabVariant.UNDERLINED &&
			css`
				padding: 0.75rem 0;

				&:hover {
					border: unset;
					background: ${colors.WHITE};
				}

				&.selected:after {
					bottom: 0;
				}
			`}
	}
`;

export const LinkContainer = styled.li<{
	$variant?: SubCategoryCarouselTabVariant;
}>`
	margin-right: 0.5rem;
	height: 100%;

	${({ $variant }) =>
		$variant === SubCategoryCarouselTabVariant.UNDERLINED &&
		css`
			border-width: 0 0 0.0625rem 0;
			border-bottom: 0.0625rem solid ${colors.GREY.E2};
			margin-right: 0;
			padding-right: 1.25rem;
		`};

	@media only screen and (min-width: 768px), print {
		margin-right: 0.75rem;

		${({ $variant }) =>
			$variant === SubCategoryCarouselTabVariant.UNDERLINED &&
			css`
				border-width: 0;
				margin-right: 0;
				padding-right: 1.5rem;
			`};
	}
`;

export const mobileSubCategorySlidesWrapperOverrideStyles = pandaCSS.raw({
	'& > div:first-child': {
		paddingLeft: 'space.24',
	},
});
