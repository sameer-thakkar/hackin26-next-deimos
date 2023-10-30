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
		max-height: 19rem;
		padding: 1rem 0;

		overflow-y: auto;

		&::-webkit-scrollbar-track {
			background-color: ${COLORS.GRAY.G6};
		}
		::-webkit-scrollbar {
			width: 1.2rem;
		}
		::-webkit-scrollbar-thumb {
			background-color: ${COLORS.GRAY.G5};
			border-radius: 0.3rem;
			width: 0.8rem;
			box-shadow: inset 0.25rem 0 0 ${COLORS.GRAY.G6},
				inset -0.1rem 0 0 ${COLORS.GRAY.G6}; /* This effectively centers the thumb */
		}
	}
`;

export const TimeListItem = styled.div`
	padding: 1rem 1rem 1rem 1.6rem;
	color: ${COLORS.GRAY.G2};
	font-family: ${fonts.HALYARD.TEXT};
	font-size: 1.5rem;
	font-style: normal;
	font-weight: 500;
	line-height: 2rem;

	cursor: pointer;

	:hover {
		background-color: ${COLORS.GRAY.G8};
	}
`;
