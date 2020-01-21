import React from 'react';
import PropTypes from 'prop-types';

import EmbedSVG from 'Components/core/common/embedSVG';
import { isFlexiProductByInventoryType } from 'Utils/bookingFlowUtils';

class FlexiNotifierText extends React.PureComponent {
	static propTypes = {
		inventoryType: PropTypes.string.isRequired,
	};

	constructor(props) {
		super(props);
		this.bookingPageSvg = require('../../../static/svg/mobile/booking-page.svg');
	}

	render() {
		const { inventoryType } = this.props;
		if (isFlexiProductByInventoryType(inventoryType)) {
			return (
				<div className='tour-info-text'>
					<EmbedSVG path={this.bookingPageSvg} symbolID='info-icon' />
					<span className='info-text'>
						Your tickets grant entry anytime within working hours
					</span>
				</div>
			);
		}
		return null;
	}
}

export default FlexiNotifierText;
