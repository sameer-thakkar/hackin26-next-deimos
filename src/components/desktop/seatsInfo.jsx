import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../core/common/embedSVG';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

const SeatsInfo = ({ seats }) => {
	const tourListPageSVG = require('../../../static/svg/product.svg');
	return (
		<div className='seats-info'>
			<div className='seat-details-header sub-header'>
				<LSpan>{strings.VPSM_YOUR_SEATS}</LSpan>
				<div className='tool-tip-info' title={strings.VPSM_ISI}>
					<EmbedSvg path={tourListPageSVG} symbolID='info' />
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
