import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { getLocationObjectFromRouter, getTimeFromUrl } from 'Utils/urlUtils';
import DateUtils from 'Utils/dateUtils';
import { notify } from '../common/notify';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';

const TimeBubble = ({ selected, time, onClick }) => (
	<div
		className={`time-bubble ${selected ? 'selected' : ''}`}
		onClick={() => onClick(time)}
	>
		{DateUtils.formatTime(time)}
	</div>
);

TimeBubble.propTypes = {
	selected: PropTypes.bool.isRequired,
	time: PropTypes.string.isRequired,
	onClick: PropTypes.func.isRequired,
};

class TimeSelector extends React.Component {
	static propTypes = {
		onTimeSlotChange: PropTypes.func.isRequired,
		location: PropTypes.object,
		timeSlots: PropTypes.object.isRequired,
		autoSelect: PropTypes.bool,
		filteredTime: PropTypes.string,
	};

	constructor(props, context) {
		super(props, context);
		this.state = {};
		this.timeBubbles = {};
	}

	componentDidMount() {
		const { location, filteredTime, timeSlots } = this.props;
		const timeFromUrl = getTimeFromUrl(location);

		if (timeFromUrl) {
			if (timeSlots.includes(timeFromUrl)) {
				this.onTimeSlotChange(timeFromUrl);
			} else {
				const humanReadableTime = DateUtils.getHumanReadableTime(
					timeFromUrl,
				);
				notify.show(
					strings.formatString(
						strings.VP_TICKET_UNAVAILABLE.withDate,
						humanReadableTime,
					),
					'info',
					3000,
				);
			}
		} else {
			const selectedTime =
				timeSlots.size >= 1 ? timeSlots.first() : filteredTime;
			this.onTimeSlotChange(selectedTime);
		}
		if (filteredTime && this.timeBubbles[filteredTime]) {
			this.timeBubbles[filteredTime].scrollIntoView();
		}
	}

	componentDidUpdate(prevProps) {
		const { filteredTime } = this.props;
		if (prevProps.filteredTime !== filteredTime) {
			if (filteredTime && this.timeBubbles[filteredTime]) {
				this.timeBubbles[filteredTime].scrollIntoView();
			}
		}
	}

	onTimeSlotChange = time => {
		this.props.onTimeSlotChange(time);
	};

	getTimeBubbles(times) {
		const selectedTimeSlot = this.props.filteredTime;

		return times.map((time, index) => {
			const isSelected = selectedTimeSlot
				? time === selectedTimeSlot
				: index === 0;
			return (
				<div
					key={index}
					className='time-bubble-wrapper'
					ref={node => (this.timeBubbles[time] = node)}
				>
					<div
						className={`time-radio ${isSelected ? 'selected' : ''}`}
					>
						<div className='time-radio-inside' />
					</div>
					<TimeBubble
						selected={
							selectedTimeSlot
								? time === selectedTimeSlot
								: index === 0
						}
						time={time}
						onClick={this.onTimeSlotChange}
					/>
				</div>
			);
		});
	}

	render() {
		return (
			<div className='time-selector-wrapper'>
				<div className='time-list-wrapper scrollable-list'>
					<div className='scroll-padding'>&nbsp;</div>
					<LSpan className='title'>{strings.VPTS_SHOW_TIME}</LSpan>
					{this.getTimeBubbles(this.props.timeSlots)}
					<div className='scroll-padding'>&nbsp;</div>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	location: getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	),
});

export default withRouter(connect(mapStateToProps)(TimeSelector));
