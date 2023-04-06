import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const HorizontalTabSection = styled.div`
	margin-top: 3.2rem;
	margin-bottom: 1.2rem;

	.themeTabScroller {
		width: 100%;
		&::after {
			content: '';
			height: 0.1rem;
			width: 100%;
			position: absolute;
			bottom: 0;
			left: 0;
			background-color: ${colors.GREY_DS.G6};
		}
	}

	.arrow-button-list {
		width: 100%;
		transform: none;
	}

	.prev-button-wrapper {
		left: 0;

		&::before {
			left: 0;
			background: linear-gradient(
				90deg,
				white 25%,
				rgba(255, 255, 255, 0) 100%
			);
		}
	}

	.next-button-wrapper {
		right: 0;

		&::before {
			right: 0;
			background: linear-gradient(
				270deg,
				white 25%,
				rgba(255, 255, 255, 0) 100%
			);
		}
	}

	.prev-button-wrapper,
	.next-button-wrapper {
		top: 1.4rem;

		&::before {
			position: absolute;
			bottom: 0;
			height: 3.2rem;
			width: 18rem;
			content: '';
			z-index: 0;
			pointer-events: none;
		}
	}

	.prev-button,
	.next-button {
		height: 2.4rem;
		width: 2.4rem;
		top: 1.65rem;

		svg {
			height: 0.9rem;
		}
	}

	.prev-button {
		left: 0.8rem;
	}

	.next-button {
		right: 0.8rem;
	}

	@media (max-width: 768px) {
		margin-top: 2.4rem;
	}
`;

export const TabSectionMobile = styled.div`
	width: 100%;
	position: relative;
	overflow-x: auto;
	display: flex;
	flex-direction: row;
	padding: 0 2.4rem;

	&::-webkit-scrollbar {
		display: none;
	}
`;

export const CategorySubCategoryIcon = styled.div<{
	$isActive?: boolean;
	$svgUrl: string;
	$isCategory?: boolean;
}>`
	flex-shrink: 1;
	background-color: ${({ $isActive }) =>
		$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2};
	mask: ${({ $svgUrl }) => `url("${$svgUrl}") no-repeat center / contain`};
	height: 2rem;
	width: 2rem;
	margin-right: ${({ $isCategory }) => ($isCategory ? 1.2 : 0.8)}rem;

	@media (max-width: 768px) {
		height: 1.6rem;
		width: 1.6rem;
		margin-right: 0.8rem;
	}
`;

export const SubCategoriesContainer = styled.div<{
	$isActive?: boolean;
	$isExperiencePage?: boolean;
}>`
	margin-top: ${({ $isExperiencePage }) =>
		$isExperiencePage ? '3.2' : '2.4'}rem;
	width: 100%;
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	gap: 1.6rem 2.4rem;
	align-items: flex-start;
	justify-items: flex-start;
	grid-auto-flow: row;
	display: ${({ $isActive }) => !$isActive && 'none'};

	@media (max-width: 768px) {
		margin-top: ${({ $isExperiencePage }) =>
			$isExperiencePage ? '2.4' : '1.6'}rem;
		width: 100%;
		padding: 0
			${({ $isExperiencePage }) => ($isExperiencePage ? '0' : '2.4')}rem;
		grid-template-columns: repeat(2, 1fr);
		gap: 1.6rem 2rem;
	}
`;

export const SubCategory = styled.a`
	display: flex;
	flex-direction: row;
	flex-wrap: nowrap;
	align-items: center;
	justify-content: center;
	transition: all 0.7s ease;
	height: 2rem;
	max-width: calc((120rem - 2.4rem * 3) / 4);
	cursor: pointer;
	text-decoration: none;

	.subCategoryText {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		flex: 1;
		text-overflow: ellipsis;
		white-space: nowrap;
		overflow: hidden;
	}

	&:hover {
		.subCategoryText {
			color: ${colors.BRAND_COLORS.PURPS};
		}

		.subCategoryIcon {
			background-color: ${colors.BRAND_COLORS.PURPS};
		}
	}

	@media (max-width: 768px) {
		height: 1.6rem;
		max-width: calc((100vw - 2rem - 4.8rem) / 2);

		.subCategoryText {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			border-bottom: 0.1rem solid ${colors.GREY_DS.G2};
		}

		&:hover {
			.subCategoryText {
				border-bottom: 0.1rem solid ${colors.BRAND_COLORS.PURPS};
			}
		}
	}
`;

export const Tab = styled.div<{ $isActive: boolean }>`
	z-index: 1;
	display: flex;
	flex-direction: row;
	flex-wrap: nowrap;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	transition: all 0.7s ease;
	padding-bottom: 1.2rem;
	position: relative;

	border-bottom: ${({ $isActive }) =>
		$isActive
			? `.15rem solid ${colors.BRAND_COLORS.PURPS}`
			: `.15rem solid ${colors.GREY_DS.G6}`};

	.categoryText {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		flex: 1;
		width: max-content;
		color: ${({ $isActive }) => $isActive && colors.BRAND_COLORS.PURPS};
	}

	@media (max-width: 768px) {
		border-bottom: ${({ $isActive }) =>
			$isActive
				? `.1rem solid ${colors.BRAND_COLORS.PURPS}`
				: `.1rem solid ${colors.GREY_DS.G6}`};

		.categoryText {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		}
	}
`;

export const Spacer = styled.div`
	position: relative;
	bottom: 100%;
	min-width: 2.8rem;
	border-bottom: 0.15rem solid ${colors.GREY_DS.G6};

	@media (max-width: 768px) {
		border-bottom: 0.1rem solid ${colors.GREY_DS.G6};
	}
`;
