import React from 'react';
import PropTypes from 'prop-types';

import EmbedSVG from '../common/embedSVG';
import { INVENTORY_TYPE } from 'Constants/constants';
import { getOpenCloseTime } from 'Utils/variantUtils';
import LSpan from '../common/localizedTags/localizedSpan';

class OpenCloseTime extends React.PureComponent {
	static propTypes = {
		inventoryType: PropTypes.string.isRequired,
		startTime: PropTypes.string,
		endTime: PropTypes.string,
		timezoneSuffix: PropTypes.string,
	};

	constructor(props) {
		super(props);
		this.bookingPageSvg = require('Static/svg/mobile/booking-page.svg');
	}

	render() {
		const {
			startTime,
			endTime,
			inventoryType,
			timezoneSuffix,
		} = this.props;
		if (inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION)
			return null;
		return (
			<div className='tour-info-text'>
				<EmbedSVG path={this.bookingPageSvg} symbolID='time-icon' />
				<span className='info-text'>
					{getOpenCloseTime(startTime, endTime, inventoryType)}
					<LSpan className='time-zone'>{timezoneSuffix}</LSpan>
				</span>
			</div>
		);
	}
}

export default OpenCloseTime;
