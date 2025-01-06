/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import fonts from 'Static/typography/fonts';

export const TimePickerDropdownContainer = styled.div`
	overflow: hidden;

	padding: 0;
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

		&:focus-visible {
			outline: none;
		}
	}

	&:focus-visible {
		outline-offset: -2.5px;
		border-radius: 0.5rem;
	}
`;
