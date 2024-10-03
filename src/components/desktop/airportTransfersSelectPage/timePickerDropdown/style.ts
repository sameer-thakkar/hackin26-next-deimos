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

		::-webkit-scrollbar-track {
			background-color: ${COLORS.GRAY.G7};
		}

		::-webkit-scrollbar {
			width: 8px;
		}

		::-webkit-scrollbar-thumb {
			background-color: rgb(196, 196, 196);
			border-radius: 2px;
			box-shadow: ${COLORS.GRAY.G7} 2.5px 0px 0px inset,
				${COLORS.GRAY.G7} -1.5px 0px 0px inset;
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
