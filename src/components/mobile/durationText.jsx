import React from 'react';
import PropTypes from 'prop-types';

import EmbedSVG from 'Components/core/common/embedSVG';
import { getDuration } from 'Utils/variantUtils';

class DurationText extends React.PureComponent {
	static propTypes = {
		inventoryType: PropTypes.string.isRequired,
		duration: PropTypes.string.isRequired,
	};

	constructor(props) {
		super(props);
		this.bookingPageSvg = require('../../../static/svg/mobile/booking-page.svg');
	}

	render() {
		const { duration, inventoryType } = this.props;
		if (!duration) return null;
		return (
			<div className='tour-info-text'>
				<EmbedSVG path={this.bookingPageSvg} symbolID='duration-icon' />
				<span className='info-text'>
					{getDuration(duration, inventoryType)}
				</span>
			</div>
		);
	}
}

export default DurationText;
