/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import fonts from 'Static/typography/fonts';

import { DropdownContainer } from '../locationPicker/style';

export const TimePickerDropdownContainer = styled(DropdownContainer)`
	left: 50%;
	width: 51%;

	overflow: hidden;

	padding: 0;

	.scroll-wrap {
		max-height: 11.875rem;
		padding: 0.625rem 0;

		overflow-y: auto;

		&::-webkit-scrollbar-track {
			background-color: ${COLORS.GRAY.G6};
		}
		::-webkit-scrollbar {
			width: 0.75rem;
		}
		::-webkit-scrollbar-thumb {
			background-color: ${COLORS.GRAY.G5};
			border-radius: 0.1875rem;
			width: 0.5rem;
			box-shadow: inset 0.1563rem 0 0 ${COLORS.GRAY.G6},
				inset -0.0625rem 0 0 ${COLORS.GRAY.G6}; /* This effectively centers the thumb */
		}
	}
`;

export const TimeListItem = styled.div`
	padding: 0.625rem 0.625rem 0.625rem 1rem;
	color: ${COLORS.GRAY.G2};
	font-family: ${fonts.HALYARD.TEXT};
	font-size: 0.9375rem;
	font-style: normal;
	font-weight: 500;
	line-height: 1.25rem;

	cursor: pointer;

	:hover {
		background-color: ${COLORS.GRAY.G8};
	}
`;
