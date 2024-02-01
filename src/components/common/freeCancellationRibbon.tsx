import React from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const CancellationRibbon = styled.div<{ isProductPage?: boolean }>`
	display: flex;
	align-self: center;
	background: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};

	${({ isProductPage }) =>
		isProductPage
			? `
		padding: 0.6rem 0.8rem;
	`
			: `
		padding: 0.2rem 0.6rem 0.4rem;
	`}
	border-radius: 0.2em;
	color: ${colors.GREY['44']};
`;

type Props = {
	hasFreeCancellation?: boolean;
	isProductPage?: boolean;
};

const FreeCancellationRibbon = ({
	hasFreeCancellation,
	isProductPage = false,
}: Props) => (
	<Conditional if={hasFreeCancellation}>
		<CancellationRibbon isProductPage={isProductPage}>
			{strings.PPD_FREE_CANCEL}
		</CancellationRibbon>
	</Conditional>
);

export default FreeCancellationRibbon;
