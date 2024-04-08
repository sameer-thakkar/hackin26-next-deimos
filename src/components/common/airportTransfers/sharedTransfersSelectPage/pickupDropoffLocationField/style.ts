import styled, { css, keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { DropdownContainer } from 'Components/desktop/airportTransfersSelectPage/locationPicker/style';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const FieldWrapper = styled.div<{
	$type: 'first' | 'second';
}>`
	order: ${({ $type }) => ($type === 'first' ? 0 : 2)};

	@media (max-width: 768px) {
		.slideup-popup-content-wrapper {
			padding-bottom: 1rem !important;
			overflow-y: hidden !important;
			transition: all 250ms cubic-bezier(0.7, 0, 0.3, 1) !important;
			z-index: 5;

			.popup-header {
				border-bottom: 1px solid ${COLORS.GRAY.G6};
				padding: 1.6rem 2.4rem;
				align-items: center;

				svg {
					width: 1.6rem;
					height: 1.6rem;

					path {
						stroke: ${COLORS.GRAY.G2};
					}
				}

				p {
					font-size: 1.8rem;
				}
			}

			.scroll {
				height: calc(100% - 4.2rem);
				overflow-y: auto;
			}
		}
	}
`;

const bounceRight = keyframes`
  0% {opacity: 0; transform: translateY(-8px)}
  20%{opacity: 1; transform:translateY(0px)}
  80%{opacity: 1; transform:translateY(0px)}
  100%{opacity: 0; transform:translateY(8px)} 
  `;

export const FieldContainer = styled.div<{
	$clickable?: boolean;
	$type: 'first' | 'second';
	$showNoBorderOnMobile?: boolean;
}>`
	position: relative;
	height: 100%;
	min-height: 7.2rem;

	padding: 1.6rem 2rem 1.6rem 2rem;
	padding-left: ${({ $type }) => ($type === 'first' ? '2rem' : '3.6rem')};
	padding-right: ${({ $type }) => ($type === 'second' ? '2rem' : '3.2rem')};

	display: grid;
	grid-template-columns: auto 1fr auto;
	grid-template-rows: auto auto;
	grid-auto-flow: column;
	grid-column-gap: 1.2rem;
	row-gap: 0.2rem;
	align-items: center;

	${({ $clickable }) =>
		$clickable &&
		css`
			&:hover {
				cursor: pointer;
			}
		`};

	.field-icon {
		grid-row: span 2;

		svg {
			width: 1.8rem;
			height: 1.8rem;

			&.location-field-icon path {
				fill: ${COLORS.GRAY.G2};
			}
		}

		&.highlighted svg:not(.airplane-outline) path {
			fill: ${COLORS.BRAND_COLORS.PURPS};
		}

		&.highlighted svg.airplane-outline path {
			stroke: ${COLORS.BRAND_COLORS.PURPS};
		}
	}

	.dropdown-icon {
		grid-row: span 2;
	}

	.chevron {
		margin-top: 0.2rem;
		width: 1.6rem;
		height: 1.6rem;
	}

	.dropdown-open {
		svg:not(.chevron) path {
			fill: ${COLORS.GRAY.G2};
		}

		&.chevron {
			transform: rotate(180deg);
		}
	}

	.field-value {
		text-overflow: ellipsis;
		white-space: nowrap;
		overflow: hidden;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		line-height: 1.2;
		font-size: 1.7rem;
	}

	${DropdownContainer} {
		box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1),
			0px 0px 1px 0px rgba(0, 0, 0, 0.1);
		border-radius: 1rem;
		top: calc(100% + 1.2rem);
		border: none;
		padding: 1.2rem 0;
	}

	@media (max-width: 768px) {
		grid-column-gap: 0.8rem;
		padding: 1.2rem;
		border-radius: 0.6rem;
		border: 1px solid ${COLORS.GRAY.G6};

		min-height: 6.6rem;

		${({ $showNoBorderOnMobile }) =>
			$showNoBorderOnMobile &&
			css`
				min-height: 6.8rem;
				border: none;
				padding: 1.6rem;
			`};

		.field-value {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			font-size: 1.5rem;
			line-height: 1.2;
		}

		.chevron {
			rotate: -90deg;
			width: 1.4rem;
			height: 1.4rem;
			margin-right: 0.8rem;
		}

		.animate-chevron {
			transition: transform 300ms cubic-bezier(0.3, 1, 0.7, 1);
			animation-name: ${bounceRight};
			animation-duration: 1.5s;
			animation-iteration-count: infinite;
			animation-timing-function: cubic-bezier(0.6, 0, 0.4, 1.5);
		}

		.dropdown-open {
			&.chevron {
				transform: rotate(-90deg);
			}
		}

		.field-icon svg {
			width: 1.6rem;
			height: 1.6rem;
		}
	}
`;

export const StyledLabel = styled.div<{
	$hasValue?: boolean;
}>`
	color: ${COLORS.GRAY.G3};

	user-select: none;

	${({ $hasValue }) =>
		$hasValue
			? css`
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			  `
			: css`
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
					font-size: 1.7rem;
					grid-row: span 2;
			  `};

	@media (max-width: 768px) {
		${({ $hasValue }) =>
			$hasValue
				? css`
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
				  `
				: css`
						color: ${COLORS.GRAY.G3};
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
						font-size: 1.5rem;
				  `};
	} ;
`;

export const unavailableStyles = css`
	display: flex;
	align-items: center;
	gap: 0.4rem;

	font-family: ${fonts.HALYARD.TEXT};
	font-size: 1.2rem;
	font-style: normal;
	font-weight: 300;
	line-height: 1.2rem; /* 100% */
	color: ${COLORS.TEXT.PEACHY_ORANGE_3};

	svg {
		width: 1.2rem;
		height: 1.2rem;
	}
	svg path {
		fill: none !important;
	}
`;

export const DropdownListItem = styled.div<{
	$isSelected: boolean;
	$isUnavailable?: boolean;
}>`
	&:not(:last-child) {
		margin-bottom: 1.2rem;
	}

	display: grid;
	grid-template-columns: auto 1fr;
	grid-template-rows: auto auto;
	grid-column-gap: 0.8rem;
	grid-row-gap: 0.4rem;
	align-items: center;

	padding: 0.8rem 1.6rem;

	.option-icon {
		grid-row: span 2;
		border-radius: 0.6rem;

		padding: 0.8rem;
		background-color: ${({ $isSelected, $isUnavailable }) =>
			$isSelected && !$isUnavailable
				? COLORS.BACKGROUND.FLOATING_PURPS
				: COLORS.GRAY.G8};
		display: flex;
		align-items: center;
	}

	svg {
		path {
			fill: ${COLORS.GRAY.G4};
		}
		width: 2.4rem;
		height: 2.4rem;
	}

	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		font-size: 1.7rem;
		color: ${({ $isSelected }) =>
			$isSelected ? COLORS.TEXT.PURPS_3 : COLORS.GRAY.G2};
	}

	.subtext .price {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		font-size: 1.4rem;
		color: ${COLORS.GRAY.G3};
	}

	.subtext {
		font-family: ${fonts.HALYARD.TEXT};
		color: ${COLORS.GRAY.G4A};
		font-size: 1.2rem;
		font-weight: 400;
		line-height: 1.2rem; /* 120% */
		display: flex;
		align-items: baseline;
		gap: 0.4rem;
	}

	&:hover {
		background: ${({ $isUnavailable: $isUnAvailable }) =>
			!$isUnAvailable && COLORS.GRAY.G8};

		cursor: ${({ $isUnavailable: $isUnAvailable }) =>
			$isUnAvailable ? 'not-allowed' : 'pointer'};

		.option-icon {
			${({ $isSelected, $isUnavailable: $isUnAvailable }) =>
				$isSelected && !$isUnAvailable
					? `background-color: ${COLORS.BACKGROUND.FLOATING_PURPS}`
					: css`
							background-color: ${$isUnAvailable
								? COLORS.GRAY.G8
								: COLORS.GRAY.G7};
					  `};
		}
	}

	${({ $isSelected, $isUnavailable }) =>
		$isSelected &&
		!$isUnavailable &&
		css`
			background: ${COLORS.BACKGROUND.FLOATING_PURPS};
			svg path {
				fill: ${COLORS.BRAND_COLORS.PURPS} !important;
			}

			:hover {
				background: ${COLORS.BACKGROUND.FLOATING_PURPS};
			}

			@media (max-width: 768px) {
				background: none;
			}
		`};

	${({ $isSelected, $isUnavailable }) =>
		$isSelected &&
		$isUnavailable &&
		css`
			background-color: ${COLORS.GRAY.G8};

			.option-icon,
			&:hover .option-icon {
				background-color: ${COLORS.GRAY.G7};
			}
		`};

	.unavailable {
		${unavailableStyles};
	}

	${({ $isUnavailable }) =>
		$isUnavailable &&
		css`
			.title {
				color: ${COLORS.GRAY.G3};
			}
			.subtext .price {
				color: ${COLORS.GRAY.G4};
			}
			.subtext .scratch-price {
				color: ${COLORS.GRAY.G4};
			}

			.option-icon {
				svg path {
					fill: ${COLORS.GRAY.G5};
				}
			}
		`};

	@media (max-width: 768px) {
		grid-template-columns: auto 1fr auto;
		grid-row-gap: 0.2rem;
		grid-auto-flow: column;

		border-bottom: 1px solid ${COLORS.GRAY.G6};
		padding: 2rem 0;

		margin-bottom: 0 !important;

		.radio {
			grid-row: span 2;
			width: 2rem;
			height: 2rem;

			&.disabled circle {
				fill: ${COLORS.GRAY.G7};
				stroke: ${COLORS.GRAY.G6};
			}

			${({ $isUnavailable, $isSelected }) =>
				$isUnavailable &&
				$isSelected &&
				'filter:  opacity(0.4) grayscale(1);'};
		}

		.title {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		}

		.subtext {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}

		&:hover {
			background-color: initial;

			.option-icon {
				background-color: ${({ $isSelected }) =>
					$isSelected && COLORS.PURPS_LEVEL[10]};
			}
		}

		.option-icon {
			svg {
				width: 2.2rem;
				height: 2.2rem;
			}

			${({ $isSelected, $isUnavailable }) =>
				$isSelected &&
				!$isUnavailable &&
				`background-color: ${COLORS.PURPS_LEVEL[10]}`};
		}
	}
`;

export const StyledDropdownContainer = styled(DropdownContainer)`
	transition: opacity 300ms cubic-bezier(0.3, 1, 0.7, 1);
	opacity: 0;
`;
