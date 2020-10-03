import React from 'react';
import PropTypes from 'prop-types';
import Conditional from '../common/conditional';

/* Comp */
import LSpan from '../common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';
import { BoltIconSvg } from 'Assets/svg/mobile/bookingPage';

class AvailabilityText extends React.PureComponent {
	static propTypes = {
		availability: PropTypes.string.isRequired,
		remaining: PropTypes.number.isRequired,
		isSeatmapFlow: PropTypes.bool,
	};

	constructor(props) {
		super(props);
	}

	render() {
		const { availability, remaining, isSeatmapFlow } = this.props;
		if (availability === 'LIMITED' && remaining < 10 && remaining > 0) {
			return (
				<div className='availability-wrapper tour-info-text'>
					<BoltIconSvg />
					<LSpan className='availability info-text'>
						<Conditional if={isSeatmapFlow}>
							{strings.VPVI_SELLING_FAST}
						</Conditional>
						<Conditional if={!isSeatmapFlow}>
							{remaining === 1
								? strings.VPVI_TICKET_LEFT
								: strings.formatString(
										strings.VPVI_TICKETS_LEFT,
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
