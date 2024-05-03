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
	width: 40rem;
	height: 5.05rem;
	padding: 1.4rem 1.6rem;
	border: 0.1rem solid ${COLORS.GRAY.G6};
	border-radius: 0.4rem;
	display: flex;
	margin-right: -0.1rem;
	align-items: center;
	justify-content: space-between;
	cursor: pointer;
	position: relative;
	&:hover {
		box-shadow: 0 0.3rem 0.4rem ${colors.GREY.F3};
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
	top: 5.8rem;
	background: ${COLORS.BRAND_COLORS.WHITE};
	padding: 1.2rem 0.8rem;
	width: 100%;
	max-height: 39.8rem;
	z-index: 100;
	box-shadow: 0 0.2rem 0.8rem 0 #0000001a, 0 0 0.1rem 0 #0000001a;
	border-radius: 0.8rem;
	overflow-y: scroll;
	::-webkit-scrollbar {
		width: 0.4rem;
		border-radius: 0.4rem;
	}
	::-webkit-scrollbar-track {
		background: ${COLORS.GRAY.G8};
		border-radius: 0.4rem;
	}
	::-webkit-scrollbar-thumb {
		background: ${COLORS.GRAY.G6};
		border-radius: 0.4rem;
	}
`;

export const LanguageSelectorList = styled.div`
	width: 100%;
	display: flex;
	flex-direction: column;
	@media (max-width: 768px) {
		gap: 1.2rem;
	}
	hr {
		border: none;
		height: 0.1rem;
		background-color: ${COLORS.GRAY.G6};
		@media (max-width: 768px) {
			display: none;
		}
	}
`;

export const LanguageSelectorListItem = styled.div<{
	selected?: boolean;
	unavailable?: boolean;
	showBorder?: boolean;
}>`
	width: 100%;
	min-height: 6.2rem;
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 1.2rem 0.8rem;
	background-color: ${({ selected }) => {
		if (selected) return COLORS.PURPS_LEVEL[10];
		return COLORS.BRAND_COLORS.WHITE;
	}};
	${({ showBorder }) =>
		showBorder &&
		`
		border-top: 1px solid ${COLORS.GRAY.G6};
		`};
	${({ selected }) =>
		selected &&
		`
		border-radius: 0.6rem;
		cursor: pointer;
		`};
	@media (max-width: 768px) {
		padding: 1.2rem;
		border-radius: 0.6rem;
		border: ${({ selected }) =>
			selected
				? `1px solid ${COLORS.PURPS_LEVEL[10]}`
				: `1px solid ${COLORS.GRAY.G6}`};
		background-color: ${({ selected, unavailable }) => {
			if (selected) return COLORS.PURPS_LEVEL[10];
			else if (unavailable) return COLORS.GRAY.G8;
			return COLORS.BRAND_COLORS.WHITE;
		}};
	}
	${({ selected, unavailable }) =>
		!unavailable &&
		!selected &&
		`
		cursor: pointer;
		&:hover {
			border-radius: 0.4rem;
			background-color: ${COLORS.GRAY.G8};
		}
	`}
	.left-group,
		.right-group {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		height: min-content;
	}
	.left-group {
		.language-name {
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
			align-items: end;
			gap: 0.4rem;
			span {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
				text-decoration: underline;
				color: ${COLORS.TEXT.PEACHY_ORANGE_3};
			}
		}
	}
	.right-group {
		align-items: end;
		gap: 0.4rem;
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
			gap: 0.8rem;
			align-items: center;
			.save-booster-tag {
				font-family: ${fonts.HALYARD.TEXT};
				font-size: 1rem;
				font-weight: 400;
				line-height: 1.2rem;
				letter-spacing: 0.02rem;
				border-radius: 0.2rem;
				padding: 0 0.4rem 0.2rem;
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

export const SingleLanguage = styled.div`
	width: 100%;
	display: flex;
	gap: 0.6rem;
	padding: 1.6rem 2rem;
	flex-direction: column;
	background-color: ${COLORS.BACKGROUND.FADED_PALE};
	@media (max-width: 768px) {
		padding: 1.6rem;
	}
	.label {
		color: ${COLORS.TEXT.PEACHY_ORANGE_3};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
	}
	.language-name {
		color: ${COLORS.TEXT.PEACHY_ORANGE_3};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	}
`;
