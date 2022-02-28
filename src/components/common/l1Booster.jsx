/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Constants */
import { strings } from 'Constants/strings';

/* Components */
import Conditional from 'Components/common/conditional';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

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

const L1Booster = ({ boosterText }) => (
	<Conditional if={boosterText}>
		<BoosterText>{boosterText}</BoosterText>
	</Conditional>
);

L1Booster.propTypes = {
	boosterText: PropTypes.string,
};

export default L1Booster;
