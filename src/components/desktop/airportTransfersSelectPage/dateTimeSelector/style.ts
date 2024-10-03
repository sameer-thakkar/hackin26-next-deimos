/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

export const DateTimeSelectorContainer = styled.div<{
	$isFocused: boolean;
}>`
	display: flex;
	align-items: center;

	border: 1px solid ${COLORS.GRAY.G6};

	border-radius: 8px;
	background: ${COLORS.BRAND_COLORS.WHITE};

	:focus-within {
		border: 1px solid ${COLORS.PURPS.LIGHT_TONE_1};
		box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
	}
	position: relative;
	padding: 2px 2px 2px 0;

	@media (max-width: 1300px) {
		width: 100%;
	}

	${({ $isFocused }) =>
		$isFocused &&
		css`
			border: 1px solid ${COLORS.PURPS.LIGHT_TONE_1} !important;

			box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
		`};

	.field {
		flex: 1;
		padding: 0.875rem 0.75rem 0.875rem 0.875rem;

		&:first-child {
			padding-right: 0.625rem;
		}

		&:not(:first-child) {
			padding-left: 0.75rem;
		}
		height: 100%;
	}
`;
