import React from 'react';
import PropTypes from 'prop-types';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { InfoSvg } from 'Assets/svg/product';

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
	seats: PropTypes.string.isRequired,
};

export default SeatsInfo;
