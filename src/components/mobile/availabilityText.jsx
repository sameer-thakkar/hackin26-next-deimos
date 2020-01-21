import React from 'react';
import PropTypes from 'prop-types';
import Conditional from 'Components/core/common/conditional';

import EmbedSVG from 'Components/core/common/embedSVG';
/* Comp */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';

class AvailabilityText extends React.PureComponent {
	static propTypes = {
		availability: PropTypes.string.isRequired,
		remaining: PropTypes.number.isRequired,
		isSeatmapFlow: PropTypes.bool,
	};

	constructor(props) {
		super(props);
		this.bookingPageSvg = require('../../../static/svg/mobile/booking-page.svg');
	}

	render() {
		const { availability, remaining, isSeatmapFlow } = this.props;
		if (availability === 'LIMITED' && remaining < 10 && remaining > 0) {
			return (
				<div className='availability-wrapper tour-info-text'>
					<EmbedSVG path={this.bookingPageSvg} symbolID='bolt-icon' />
					<LSpan className='availability info-text'>
						<Conditional if={isSeatmapFlow}>
							{strings.VPVI_SELLING_FAST}
						</Conditional>
						<Conditional if={!isSeatmapFlow}>
							{remaining === 1
								? strings.VPVI_SEAT_LEFT
								: strings.formatString(
										strings.VPVI_SEATS_LEFT,
										remaining,
								  )}
						</Conditional>
					</LSpan>
				</div>
			);
		}
		return null;
	}
}

export default AvailabilityText;
