/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const HeaderWrapper = styled.div<{
	$isDarkHeader?: boolean;
	$showHoHoExperimentV2?: boolean;
	$showHopOnHopOffRevampExperiment?: boolean;
	$disableStickyHeader?: boolean;
}>`
	position: ${({ $showHopOnHopOffRevampExperiment, $disableStickyHeader }) =>
		$showHopOnHopOffRevampExperiment || $disableStickyHeader
			? 'relative'
			: 'sticky'};
	top: ${({ $showHopOnHopOffRevampExperiment }) =>
		$showHopOnHopOffRevampExperiment ? 'unset' : 0};
	display: flex;
	justify-content: space-between;
	height: 4.25rem;
	padding: 1.125rem 0;
	background-color: ${({ $isDarkHeader }) =>
		$isDarkHeader ? `#150029` : COLORS.BRAND_COLORS.WHITE};
	box-shadow: ${({ $isDarkHeader }) =>
		$isDarkHeader ? `` : '0px 2px 8px 0px rgba(0, 0, 0, 0.1)'};
	z-index: 2;
	min-height: ${({ $disableStickyHeader }) =>
		$disableStickyHeader ? 'auto' : '3.5rem'};

	@media (max-width: 768px) {
		height: ${({ $disableStickyHeader }) =>
			$disableStickyHeader ? '2.375rem' : 'auto'};

		padding: 1.5rem 1rem 0;
		align-items: center;
		justify-content: start;

		.experience-name {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
			color: ${COLORS.GRAY.G2};
			width: 100%;
			white-space: nowrap;
			overflow-x: hidden;
			text-overflow: ellipsis;
			vertical-align: middle;
		}

		${({ $isDarkHeader, $showHoHoExperimentV2 }) =>
			!$isDarkHeader &&
			`
            padding: 0.75rem 1rem;
            ${ChevronContainer} {
                margin-right: 1.2813rem;
				height: 1rem;
				width: 1rem;
                svg {
                    path {
                        stroke: ${COLORS.GRAY.G2};
					}
				}
			}
			${
				$showHoHoExperimentV2 &&
				`
					border-bottom: 1px solid ${COLORS.GRAY.G6};
			`
			}

		`}
	}
`;

export const HeaderContent = styled.div<{ $isDarkHeader?: boolean }>`
	display: flex;
	justify-content: space-between;
	width: 75rem;
	margin: 0 auto;
	.header-left {
		.main-logo-wrapper {
			height: 2rem;

			img {
				filter: invert(100%) hue-rotate(196deg) saturate(7);
			}
			.powered-by-headout {
				filter: invert(50%) brightness(2);
			}
		}
	}

	.header-right {
		position: relative;
		display: flex;
		align-items: center;

		.elementText {
			padding: 0.5625rem 0.75rem 0.6875rem;
			color: ${({ $isDarkHeader }) =>
				$isDarkHeader ? COLORS.BRAND_COLORS.WHITE : COLORS.GRAY.G2};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			margin-left: 0.25rem;

			&:hover,
			&.selected {
				background: ${({ $isDarkHeader }) =>
					$isDarkHeader ? '#00000034' : COLORS.GRAY.G8};
				border-radius: 0.25rem;
			}
		}

		.currency-language-selector {
			top: 3.125rem;
			right: -6.375rem;
			left: auto;
			transform: none;
			cursor: pointer;
		}
	}
`;

export const ChevronContainer = styled.div<{
	$showHoHoExperimentV2?: boolean;
	$disableStickyHeader?: boolean;
}>`
	${({ $disableStickyHeader }) =>
		!$disableStickyHeader &&
		`
		height: 2rem;
		width: 2rem;
		background-color: ${COLORS.BRAND_COLORS.WHITE}4D;
	`}
	display: flex;
	justify-content: center;
	align-items: center;
	border-radius: 50%;

	svg {
		height: ${({ $disableStickyHeader }) =>
			$disableStickyHeader ? '1.25rem' : '1rem'};
		width: ${({ $disableStickyHeader }) =>
			$disableStickyHeader ? '1.25rem' : '1rem'};
		${({ $showHoHoExperimentV2, $disableStickyHeader }) =>
			$showHoHoExperimentV2 || $disableStickyHeader
				? `
			transform: rotate(180deg);
		`
				: ''}
		path {
			stroke: ${COLORS.BRAND_COLORS.WHITE};
		}
	}
`;
