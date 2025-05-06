/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';
import { css } from '@headout/pixie/css';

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
export const dropdownTriggerStyles = (isError?: boolean) =>
	css({
		fontFamily: 'font.family.hd',
		fontWeight: 'font.weight.500',
		fontSize: 'font.size.15',
		lineHeight: 'lh.20',
		letterSpacing: 'ls.6',
		width: '25rem',
		height: '3.25rem',
		padding: '0.875rem 1rem',
		border: `0.0625rem solid`,
		borderColor: isError ? 'core.warningred.400' : 'core.grey.300',
		borderRadius: 'radius.8',
		display: 'flex',
		marginRight: '-0.0625rem',
		alignItems: 'center',
		justifyContent: 'space-between',
		cursor: 'pointer',
		position: 'relative',

		_hover: {
			boxShadow: '0 0.1875rem 0.25rem #f3f3f3',
		},
	});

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
	gap: 16px;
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

	&:hover {
		&:focus-visible {
			outline: none !important;
		}
	}

	&:focus-visible {
		border-radius: 0.5rem;
		outline-offset: -0.25rem;
	}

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

export const ErrorState = styled.div`
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	transform: translateY(-100%);
	padding-bottom: 0.5rem;
	color: ${colors.WARNING_RED_1};
	display: flex;
	align-items: center;
	gap: 0.25rem;
	.error-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	}
`;
