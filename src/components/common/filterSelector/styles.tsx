/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const SelectorWrapper = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	.lang-filter-label {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
	}
`;

export const DropDown = styled.div`
	width: 25rem;
	height: 3.25rem;
	padding: 0.875rem 1rem;
	border: 0.0625rem solid ${COLORS.GRAY.G6};
	border-radius: 0.25rem;
	display: flex;
	margin-right: -0.0625rem;
	align-items: center;
	justify-content: space-between;
	cursor: pointer;
	position: relative;
	border-radius: 8px;

	&:hover {
		box-shadow: 0 0.1875rem 0.25rem ${colors.GREY.F3};
	}
	.selected-item {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	}
	.chevron {
		transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);
	}
`;

export const DropDownMenu = styled.dialog`
	position: absolute;
	cursor: default;
	top: 3.625rem;
	background: ${COLORS.BRAND_COLORS.WHITE};
	padding: 0.75rem 0.5rem;
	width: 100%;
	max-height: 24.875rem;
	z-index: 100;
	box-shadow: 0 0.125rem 0.5rem 0 #0000001a, 0 0 0.0625rem 0 #0000001a;
	border-radius: 0.5rem;
	overflow-y: scroll;
	::-webkit-scrollbar {
		width: 0.25rem;
		border-radius: 0.25rem;
	}
	::-webkit-scrollbar-track {
		background: ${COLORS.GRAY.G8};
		border-radius: 0.25rem;
	}
	::-webkit-scrollbar-thumb {
		background: ${COLORS.GRAY.G6};
		border-radius: 0.25rem;
	}
`;

export const FilterSelectorList = styled.div`
	width: 100%;
	display: flex;
	flex-direction: column;
	@media (max-width: 768px) {
		gap: 0.75rem;
	}
	hr {
		border: none;
		height: 0.0625rem;
		background-color: ${COLORS.GRAY.G6};
		@media (max-width: 768px) {
			display: none;
		}
	}
`;

export const FilterSelectorListItem = styled.div<{
	selected?: boolean;
	unavailable?: boolean;
	showBorder?: boolean;
}>`
	width: 100%;
	min-height: 3.875rem;
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0.75rem 0.5rem;
	background-color: ${({ selected }) => {
		if (selected) return COLORS.PURPS_LEVEL[10];
		return COLORS.BRAND_COLORS.WHITE;
	}};
	${({ showBorder }) =>
		showBorder && `border-top: 1px solid ${COLORS.GRAY.G6}`};
	${({ selected }) =>
		selected &&
		`
        border-radius: 0.375rem;
        cursor: pointer;
        `};
	@media (max-width: 768px) {
		padding: 0.75rem;
		border-radius: 0.375rem;
		border: ${({ selected }) =>
			selected
				? `1px solid ${COLORS.BRAND_COLORS.PURPS}`
				: `1px solid ${COLORS.GRAY.G6}`};
		background-color: ${({ selected, unavailable }) => {
			if (selected) return COLORS.PURPS_LEVEL[10];
			else if (unavailable) return COLORS.GRAY.G8;
			return COLORS.BRAND_COLORS.WHITE;
		}};
		transform: scale(1);
		&:active {
			transform: scale(0.98);
		}
	}
	${({ selected, unavailable }) =>
		!unavailable &&
		!selected &&
		`
        cursor: pointer;
        &:hover {
            border-radius: 0.25rem;
            background-color: ${COLORS.GRAY.G8};
		}
	`}
	.left-group,
        .right-group {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		height: min-content;
	}
	.left-group {
		.filter-name {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
			color: ${({ selected, unavailable }) => {
				if (selected) return COLORS.BRAND_COLORS.PURPS;
				if (unavailable) return COLORS.GRAY.G4;
				return COLORS.GRAY.G2;
			}};
		}
		.closest-availability {
			cursor: pointer;
			display: flex;
			align-items: center;
			gap: 0.25rem;
			.right-arrow-chevron {
				margin-top: 2px;
			}
			span {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
				text-decoration: underline;
				color: ${COLORS.TEXT.PEACHY_ORANGE_3};
			}
		}
	}
	.right-group {
		align-items: end;
		gap: 0.25rem;
		.sold-out {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			color: ${COLORS.GRAY.G4};
		}
		.scratch-price {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			color: ${({ selected }) =>
				selected ? COLORS.TEXT.PURPS_3 : COLORS.GRAY.G4};
			.scratch {
				text-decoration: line-through;
			}
		}
		.price-composition {
			display: flex;
			gap: 0.5rem;
			align-items: center;
			.save-booster-tag {
				font-family: ${fonts.HALYARD.TEXT};
				font-size: 0.625rem;
				font-weight: 400;
				line-height: 0.75rem;
				letter-spacing: 0.0125rem;
				border-radius: 0.125rem;
				padding: 0 0.25rem 0.125rem;
				color: ${({ selected }) =>
					selected ? COLORS.TEXT.PURPS_3 : COLORS.BRAND_COLORS.WHITE};
				background-color: ${({ selected }) =>
					selected
						? COLORS.BRAND_COLORS.WHITE
						: COLORS.TEXT.OKAY_GREEN_3};
			}
			.price {
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
				color: ${({ selected, unavailable }) => {
					if (selected) return COLORS.BRAND_COLORS.PURPS;
					if (unavailable) return COLORS.GRAY.G4;
					return COLORS.GRAY.G2;
				}};
				@media (max-width: 768px) {
					${getFontDetailsByLabel(
						TYPE_LABELS.UI_LABEL_REGULAR_HEAVY,
					)};
				}
			}
		}
	}
`;

export const SingleFilter = styled.div`
	width: 100%;
	display: flex;
	gap: 0.375rem;
	padding: 1rem 1.25rem;
	flex-direction: column;
	background-color: ${COLORS.BACKGROUND.FADED_PALE};
	border-radius: 12px;

	@media (max-width: 768px) {
		padding: 1rem;
	}
	.label {
		color: ${COLORS.TEXT.PEACHY_ORANGE_3};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
	}
	.filter-name {
		color: ${COLORS.TEXT.PEACHY_ORANGE_3};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	}
`;
