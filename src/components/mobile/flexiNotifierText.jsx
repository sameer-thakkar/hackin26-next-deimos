import React from 'react';
import PropTypes from 'prop-types';

import { isFlexiProductByInventoryType } from 'Utils/bookingFlowUtils';
import { InfoIconSvg } from 'Assets/svg/mobile/bookingPage';

class FlexiNotifierText extends React.PureComponent {
	static propTypes = {
		inventoryType: PropTypes.string.isRequired,
	};

	constructor(props) {
		super(props);
	}

	render() {
		const { inventoryType } = this.props;
		if (isFlexiProductByInventoryType(inventoryType)) {
			return (
				<div className='tour-info-text'>
					<InfoIconSvg />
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
