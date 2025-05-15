// eslint-disable-next-line no-restricted-imports
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { EntityIconActiveStyles } from 'Components/common/categoriesAndSubCategories/style';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SectionsTabCarouselContainer = styled.div<{
	isOnCollectionsPage?: boolean;
	$carouselTop?: number | string;
	$hasBoxShadow?: boolean;
	$hide?: boolean;
}>`
	display: flex;
	overflow-x: scroll;
	margin: 0.375rem 0;
	padding: ${({ isOnCollectionsPage }) =>
		isOnCollectionsPage ? '0.75rem 1.25rem' : '0.75rem'};
	position: sticky;
	top: 3.5rem;
	z-index: 99; // if changing this to over 100 [n], ensure you increase z-index of StickyFooter to be n+1.
	background: ${colors.WHITE};

	${({ $hasBoxShadow }) =>
		$hasBoxShadow &&
		css`
			box-shadow: rgba(0, 0, 0, 0.1) 0px 2px 8px 0px,
				rgba(0, 0, 0, 0.1) 0px 0px 1px 0px;
		`};

	${({ $hide }) =>
		$hide &&
		css`
			opacity: 0;
			transform: translateY(-100%);
			transition: opacity 0.3s ease-out, transform 0.3s ease-out;
			pointer-events: none;
		`};

	&.shadowed-box {
		border-bottom: 1px solid ${colors.GREY_DS.G6};
	}

	&::-webkit-scrollbar {
		width: 0;
		height: 0;
	}

	.prev-button-wrapper {
		left: 0;
		top: 0.9375rem;
		height: 2.5rem;
		width: 2.125rem;
		background: ${colors.WHITE};
	}

	.next-button-wrapper {
		right: 0;
		top: 0.9375rem;
		height: 2.5rem;
		width: 2.125rem;
		background: ${colors.WHITE};
	}

	.arrow-button {
		width: 2.125rem;
		height: 2.125rem;
		display: flex;
		justify-content: center;
		align-items: center;
		margin-top: -0.9375rem;

		svg {
			width: 0.75rem;
			height: 0.75rem;
		}
	}

	.arrow-button-list {
		width: 100%;
		transform: none;
	}
`;

export const SubCategoryCardContainer = styled.button<{
	$hasSectionIcon?: boolean;
}>`
	display: flex;
	border: 1px solid ${colors.GREY['E2']};
	justify-content: center;
	align-items: center;
	padding: 0.4375rem 0.6875rem;
	border-radius: 0.25rem;
	background: ${colors.WHITE};
	margin: 0 0.25rem;
	cursor: pointer;
	gap: ${({ $hasSectionIcon }) => ($hasSectionIcon ? '0.5rem' : '0')};

	.sub-category-name {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		white-space: nowrap;
	}

	&.selected {
		background: ${colors.PURPS_LEVEL[10]};
		border: 1px solid ${colors.PURPS_LEVEL[10]};

		.sub-category-name {
			color: ${colors.PURPS};
		}

		${({ $hasSectionIcon }) =>
			$hasSectionIcon &&
			css`
				svg {
					${EntityIconActiveStyles};
				}
			`}
	}
`;
