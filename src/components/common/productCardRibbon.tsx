import React from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

import LSpan from './localizedTags/localizedSpan';

const StyledRibbon = styled.div`
	padding: 0.3333em 0.66666em;
	background: ${colors.WHITE};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	font-family: ${fonts.GRAPHIK};
	color: ${colors.GREY['44']};

	box-shadow: 0 4px 6px rgba(0, 0, 0, 0.08);
	display: grid;
	grid-template-columns: auto auto;
	grid-column-gap: 0.5em;
	align-items: center;
	border-radius: 0.2em;
	font-size: 1.2em;
	font-weight: 500;
	line-height: 1.166666em;

	.generic-ribbon-icon {
		height: 1.1em;
		width: 1.1em;
	}
`;

type Props = {
    string?: string;
    icon?: React.ReactElement;
};

// @ts-expect-error TS(2322): Type 'boolean' is not assignable to type 'ReactEle... Remove this comment to see the full error message
const FloatingRibbon = ({ string, icon = false }: Props) => (
	<StyledRibbon>

		<Conditional if={icon}>{icon}</Conditional>
		<LSpan className='block'>{string}</LSpan>
	</StyledRibbon>
);

export default FloatingRibbon;
