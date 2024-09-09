import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from '../common/localizedTags/localizedSpan';

const SelectScreenTitle = styled.div`
	margin: 0 0 0.625rem;
	color: ${colors.GREY_DS.G2};

	&:first-letter {
		text-transform: capitalize;
	}

	&.select-screen-title span {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

type Props = {
	text: string;
};

const TitleSelectScreen = ({ text }: Props) => (
	<SelectScreenTitle className='select-screen-title'>
		<LSpan>{text.toLowerCase()}</LSpan>
	</SelectScreenTitle>
);

export default TitleSelectScreen;
