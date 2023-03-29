import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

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

const TitleSelectScreen = ({ text }) => (
	<SelectScreenTitle className='select-screen-title'>
		<LSpan>{text.toLowerCase()}</LSpan>
	</SelectScreenTitle>
);

TitleSelectScreen.propTypes = {
	text: PropTypes.string,
};

export default TitleSelectScreen;
