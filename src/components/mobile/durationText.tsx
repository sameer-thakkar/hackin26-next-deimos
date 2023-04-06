import React from 'react';

import { ClockCircleSvg } from 'Assets/svg/mobile/bookingPage';

import { getDuration } from 'Utils/tourUtils';

type Props = {
    inventoryType?: string;
    duration?: string;
};

class DurationText extends React.PureComponent<Props> {

	constructor(props: Props) {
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
