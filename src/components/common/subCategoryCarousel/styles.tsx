import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { EntityIconActiveStyles } from 'Components/common/categoriesAndSubCategories/style';
import { SubCategoryCarouselTabVariant } from 'Components/common/subCategoryCarousel/interface';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SubCategoryCarouselWrapper = styled.div<{
	$sticky?: boolean;
}>`
	width: 100%;

	${({ $sticky }) =>
		$sticky &&
		css`
			position: sticky;
			top: 5.6rem;
			z-index: 99;
			background: ${colors.WHITE};
			padding: 1.6rem 0;
		`};

	@media only screen and (min-width: 768px), print {
		${({ $sticky }) =>
			$sticky &&
			css`
				position: sticky;
				top: 12.8rem;
			`};
	}
`;

export const SubCategoryCarouselContainer = styled.div<{
	$variant?: SubCategoryCarouselTabVariant;
	$sticky?: boolean;
}>`
	margin: 2.4em auto 3.2em;
	position: relative;
	max-width: 120em;
	min-width: 100em;

	.prev-button-wrapper {
		left: 0;
		top: 2.2rem;
		height: 4em;
		width: 3.2em;
		background: ${colors.WHITE};
	}

	.next-button-wrapper {
		right: 0;
		top: 2.2rem;
		height: 4em;
		width: 3.2em;
		background: ${colors.WHITE};
	}

	.arrow-button {
		width: 3.2em;
		height: 3.2em;
		display: flex;
		justify-content: center;
		align-items: center;
		margin-top: -1.6em;

		svg {
			width: 1.2em;
			height: 1.2em;
		}
	}

	.arrow-button-list {
		width: 100%;
		transform: none;
		padding: 0.2rem 0;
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
			border-bottom: 0.1rem solid ${colors.GREY.E2};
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
	padding: 0.2rem 1.8rem;
	list-style: none;

	&::-webkit-scrollbar {
		display: none;
	}

	${({ $variant }) =>
		$variant === SubCategoryCarouselTabVariant.UNDERLINED &&
		css`
			padding: 0.2rem 0 0 0;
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
	border: 0.1rem solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 0.7rem 1.1rem;
	border-radius: 0.4rem;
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
		border: 0.1rem solid ${colors.PURPS_LEVEL[10]};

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
			padding: 0.8rem 0 1.2rem 0;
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
				bottom: -0.1rem;
				height: 0.2rem;
				background: ${colors.PURPS};
				width: 100%;
			}
		`};

	@media only screen and (min-width: 768px), print {
		padding: 1.1rem 1.5rem;
		max-height: 4.4rem;

		.sub-category-name {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		}

		&:hover {
			background: ${colors.PURPS_LEVEL[10]};
			border: 0.1rem solid ${colors.PURPS_LEVEL[10]};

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
				padding: 1.2rem 0;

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
	margin-right: 0.8rem;
	height: 100%;

	&:last-child {
		margin-right: 0;
	}

	${({ $variant }) =>
		$variant === SubCategoryCarouselTabVariant.UNDERLINED &&
		css`
			border-width: 0 0 0.1rem 0;
			border-bottom: 0.1rem solid ${colors.GREY.E2};
			margin-right: 0;
			padding-right: 2rem;
		`};

	@media only screen and (min-width: 768px), print {
		margin-right: 1.2rem;

		${({ $variant }) =>
			$variant === SubCategoryCarouselTabVariant.UNDERLINED &&
			css`
				border-width: 0;
				margin-right: 0;
				padding-right: 2.4rem;
			`};
	}
`;
