/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const ChevronContainer = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	border-radius: 50%;

	svg {
		height: 1.25rem;
		width: 1.25rem;
		transform: rotate(180deg);
		path {
			stroke: ${COLORS.BRAND_COLORS.WHITE};
		}
	}
`;

export const HeaderWrapper = styled.div`
	position: relative;
	top: 0;
	display: flex;
	justify-content: space-between;
	height: 4.25rem;
	padding: 1.125rem 0;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	box-shadow: none;
	z-index: 2;
	min-height: auto;

	@media (max-width: 768px) {
		height: 2.375rem;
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

		padding: 0.75rem 0.625rem;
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
	}
`;

export const HeaderContent = styled.div`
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
			color: ${COLORS.GRAY.G2};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			margin-left: 0.25rem;

			&:hover,
			&.selected {
				background: ${COLORS.GRAY.G8};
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
