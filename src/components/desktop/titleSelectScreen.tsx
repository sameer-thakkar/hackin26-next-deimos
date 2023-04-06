import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from '../common/localizedTags/localizedSpan';

const SelectScreenTitle = styled.div`
	margin: 0 0 1em;
	color: ${colors.GREY_DS.G2};
	text-transform: capitalize;

	&.select-screen-title span {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

type Props = {
    text?: string;
};

const TitleSelectScreen = ({ text }: Props) => (
	<SelectScreenTitle className='select-screen-title'>
{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
		<LSpan>{text.toLowerCase()}</LSpan>
	</SelectScreenTitle>
);

export default TitleSelectScreen;
