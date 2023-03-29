import React from 'react';
import PropTypes from 'prop-types';

import { InfoSvg } from 'Assets/svg/product';

import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

const SeatsInfo = ({ seats }) => {
	return (
		<div className='seats-info'>
			<div className='seat-details-header sub-header'>
				<LSpan>{strings.VPSM_YOUR_SEATS}</LSpan>
				<div className='tool-tip-info' title={strings.VPSM_ISI}>
					<InfoSvg />
				</div>
			</div>
			<div>
				<span>{seats}</span>
			</div>
		</div>
	);
};

SeatsInfo.propTypes = {
	seats: PropTypes.string,
};

export default SeatsInfo;
