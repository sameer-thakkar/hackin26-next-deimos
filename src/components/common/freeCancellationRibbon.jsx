import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import Conditional from 'Components/core/common/conditional';

const FreeCancellationRibbon = ({ hasFreeCancellation }) => (
	<Conditional if={hasFreeCancellation}>
		<div className='ribbon-label-cancellation'>
			{strings.PPD_FREE_CANCEL}
		</div>
	</Conditional>
);

FreeCancellationRibbon.propTypes = {
	hasFreeCancellation: PropTypes.bool.isRequired,
};

export default FreeCancellationRibbon;
