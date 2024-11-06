/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const BottomBarWrapper = styled.div<{
	$isEntering: boolean;
}>`
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	z-index: 1001;
	padding: 12px 16px 16px;
	transition: all 0.2s ease-in;
	transform: translateY(100%);
	box-shadow: ${({ $isEntering }) =>
		$isEntering ? '0px -2px 12px 0px #0000001a' : 'none'};

	.total-price-text {
		text-decoration: line-through;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	.select-sheet-bottom-bar-wrapper {
		display: flex;
		justify-content: space-between;
		align-items: center;

		.price-block {
			.from-text {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
				color: ${COLORS.GRAY.G3};
			}

			.price-text {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				color: ${COLORS.GRAY.G2};
			}
		}

		.select-cta {
			min-width: 158px;
		}
	}

	.pax-sheet-bottom-bar-wrapper {
		.total-payable {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: 1rem;

			.total-payable-text,
			.price-text {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				color: ${COLORS.GRAY.G2};
			}
		}
	}

	${({ $isEntering }) =>
		$isEntering
			? css`
					transition: all 0.2s ease-in-out;
					transform: translateY(0);
			  `
			: ''};
`;
