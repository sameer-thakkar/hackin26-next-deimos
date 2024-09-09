/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import { FieldsWrapper } from '../field/style';

export const DateTimeSelectorContainer = styled(FieldsWrapper)<{
	$isFocused: boolean;
}>`
	position: relative;
	padding: 0;

	gap: 0 !important;

	height: 3.625rem;

	width: 18.4375rem;
	@media (max-width: 1300px) {
		width: 100%;
	}

	${({ $isFocused }) =>
		$isFocused &&
		`
		border: 1px solid ${COLORS.PURPS.LIGHT_TONE_1} !important;

		box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);`};

	.field {
		:first-of-type {
			flex-grow: 1;
		}
		padding: 0.75rem;
	}
`;
