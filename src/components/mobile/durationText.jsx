import React from 'react';
import PropTypes from 'prop-types';

import { ClockCircleSvg } from 'Assets/svg/mobile/bookingPage';

import { getDuration } from 'Utils/tourUtils';

class DurationText extends React.PureComponent {
	static propTypes = {
		inventoryType: PropTypes.string,
		duration: PropTypes.string,
	};

	constructor(props) {
		super(props);
	}

	render() {
		const { duration, inventoryType } = this.props;
		if (!duration) return null;
		return (
			<div className='tour-info-text'>
				<ClockCircleSvg />
				<span className='info-text'>
					{getDuration(duration, inventoryType)}
				</span>
			</div>
		);
	}
}

export default DurationText;
