import type { ReactElement } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { useDelay } from 'Hooks/useDelay';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ErrorText = styled.div<{ $renderEl: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.WARNING_RED_1};
	transition: opacity 250ms ease-in;
	opacity: ${({ $renderEl }) => ($renderEl ? '1' : '0')};
`;

export const ErrorMessage = ({
	error,
	errorQAMarker,
}: {
	error?: string | ReactElement | null;
	errorQAMarker?: string;
}) => {
	const animate = useDelay(50);

	return (
		<ErrorText
			className='input-error' //this classname is used to scroll in case of form validation error
			data-qa-marker={errorQAMarker}
			$renderEl={animate}
		>
			{error}
		</ErrorText>
	);
};
