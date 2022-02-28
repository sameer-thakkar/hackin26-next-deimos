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

const CancellationRibbon = styled.div`
	position: absolute;
	top: 0.8rem;
	left: 0.8rem;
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
	z-index: 10;
`;

const FreeCancellationRibbon = ({
	hasFreeCancellation,
	isProductPage = false,
}) => (
	<Conditional if={hasFreeCancellation}>
		<CancellationRibbon isProductPage={isProductPage}>
			{strings.PPD_FREE_CANCEL}
		</CancellationRibbon>
	</Conditional>
);

FreeCancellationRibbon.propTypes = {
	hasFreeCancellation: PropTypes.bool,
};

export default FreeCancellationRibbon;
