import React, { CSSProperties } from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BoosterText = styled.div`
	position: absolute;
	top: 0.8rem;
	left: 0.8rem;
	display: flex;
	align-self: center;
	background: ${colors.WHITE};
	padding: 0.2rem 0.6rem 0.4rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	border-radius: 0.2em;
	color: ${colors.GREY['44']};
	z-index: 10;
`;

type Props = {
	boosterText?: string;
	style?: CSSProperties;
};

const L1Booster = ({ boosterText, style }: Props) => (
	<Conditional if={boosterText}>
		<BoosterText css={{ ...style }}>{boosterText}</BoosterText>
	</Conditional>
);

export default L1Booster;
