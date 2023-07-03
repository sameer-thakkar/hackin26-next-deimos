import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const DateTimeWrapper = styled.div<{
	openDateTimeDrawerOnClick?: boolean;
}>`
	white-space: nowrap;
	display: flex;
	gap: 0.6rem;
	align-items: center;
	${({ openDateTimeDrawerOnClick }) =>
		getFontDetailsByLabel(
			openDateTimeDrawerOnClick
				? TYPE_LABELS.SUBHEADING_REGULAR
				: TYPE_LABELS.UI_LABEL_REGULAR,
		)}
	color: ${({ openDateTimeDrawerOnClick }) =>
		openDateTimeDrawerOnClick ? COLORS.GRAY.G3 : COLORS.GRAY.G4};
	.date-time-separator {
		width: 0.3rem;
		height: 0.3rem;
		border-radius: 50%;
		background-color: ${({ openDateTimeDrawerOnClick }) =>
			openDateTimeDrawerOnClick ? COLORS.GRAY.G3 : COLORS.GRAY.G4};
	}
	span {
		display: flex;
		gap: 0.4rem;
		align-items: center;
	}
`;
