/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const DropdownSelectorWrapper = styled.div`
	display: flex;
	align-items: center;
	margin-left: 12px;
	margin-right: 12px;
	border: 1px solid ${COLORS.GRAY.G6};
	background: ${COLORS.BRAND_COLORS.WHITE};
	border-radius: 8px;
	padding: 9px 12px;
	margin-top: 16px;

	.right-section {
	}

	.left-section {
		flex: 1;
		margin-right: 8px;

		.selector-heading {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			color: ${COLORS.GRAY.G3};
		}

		.selector-data {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			color: ${COLORS.GRAY.G2};
			margin-top: 2px;
			line-height: 20px;
			text-align: left;
			-webkit-line-clamp: 1;
			-webkit-box-orient: vertical;
			display: inline;
			overflow: hidden;
			display: -webkit-box;
		}
	}
`;
