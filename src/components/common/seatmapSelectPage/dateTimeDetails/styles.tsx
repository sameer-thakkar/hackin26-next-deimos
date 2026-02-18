/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const DateTimeWrapper = styled.div<{
	openDateTimeDrawerOnClick?: boolean;
}>`
	white-space: nowrap;
	display: flex;
	align-items: center;
	justify-content: ${({ openDateTimeDrawerOnClick }) =>
		openDateTimeDrawerOnClick ? 'center' : 'flex-start'};
	svg {
		margin-right: 0.375rem;
	}
	${({ openDateTimeDrawerOnClick }) =>
		getFontDetailsByLabel(
			openDateTimeDrawerOnClick
				? TYPE_LABELS.SUBHEADING_REGULAR
				: TYPE_LABELS.UI_LABEL_REGULAR,
		)}
	color: ${({ openDateTimeDrawerOnClick }) =>
		openDateTimeDrawerOnClick ? colors.GREY_DS.G3 : colors.GREY_DS.G4};
	.date-time-separator {
		margin: 0 0.375rem;
		color: ${({ openDateTimeDrawerOnClick }) =>
			openDateTimeDrawerOnClick ? colors.GREY_DS.G3 : colors.GREY_DS.G4};
	}
	span {
		display: flex;
		align-items: center;
		svg {
			margin-left: 0.25rem;
		}
	}
`;
