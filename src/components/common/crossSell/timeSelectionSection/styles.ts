/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { convertPixelToRem } from 'Utils/gen';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SingleTimeSelectionWrapper = styled.div`
	margin-left: ${convertPixelToRem(12)}rem;
	margin-right: ${convertPixelToRem(12)}rem;

	.only-available {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${COLORS.TEXT.PEACHY_ORANGE_3};
	}

	.time-slot {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		color: ${COLORS.TEXT.PEACHY_ORANGE_3};
	}

	.single-time-slot-cntr {
		padding: ${convertPixelToRem(9)}rem ${convertPixelToRem(12)}rem;
		margin: 0;
		margin-top: ${convertPixelToRem(16)}rem;
	}

	.single-time-slot-operating-hrs {
		padding: ${convertPixelToRem(9)}rem ${convertPixelToRem(12)}rem;
	}
`;

export const SingleTimeListStrip = styled.div`
	margin-top: 16px;
`;

export const TimeListStrip = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	padding: ${convertPixelToRem(12)}rem ${convertPixelToRem(16)}rem;
	cursor: default;
	background-color: ${colors.FADED_PALE};

	.single-time-slot-text {
		color: ${colors.PEACHY_ORANGE};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		margin-bottom: 1px;
	}

	.min-clock {
		margin-right: ${convertPixelToRem(4)}rem;

		path {
			stroke: ${colors.PEACHY_ORANGE};
		}
	}
`;
export const TimeSelectionDropdownWrapper = styled.div``;
