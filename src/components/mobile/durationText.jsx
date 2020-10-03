import React from 'react';
import PropTypes from 'prop-types';

import { getDuration } from 'Utils/variantUtils';
import { DurationIconSvg } from 'Assets/svg/mobile/bookingPage';

class DurationText extends React.PureComponent {
	static propTypes = {
		inventoryType: PropTypes.string.isRequired,
		duration: PropTypes.string.isRequired,
	};

	constructor(props) {
		super(props);
	}

	render() {
		const { duration, inventoryType } = this.props;
		if (!duration) return null;
		return (
			<div className='tour-info-text'>
				<DurationIconSvg />
				<span className='info-text'>
					{getDuration(duration, inventoryType)}
				</span>
			</div>
		);
	}
}

export default DurationText;
