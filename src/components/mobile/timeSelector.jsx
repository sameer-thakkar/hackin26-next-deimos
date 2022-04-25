import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { getLocationObjectFromRouter, getTimeFromUrl } from 'Utils/urlUtils';
import { formatTime, getHumanReadableTime } from 'Utils/dateUtils';
import { notify } from '../common/notify';
import { strings } from 'Constants/strings';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const StyledTimeButton = styled.div`
	padding: 0.8rem;
	border-radius: 0.4rem;
	margin-right: 1rem;
	border: 1px solid ${colors.GREY_DS.G6};
	height: 3.2rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};

	&.selected {
		background-color: ${colors.PURPS};
		color: ${colors.WHITE};
		border-color: ${colors.PURPS};
	}
`;

const TimeButton = ({ selected, time, onClick }) => (
	<StyledTimeButton
		className={selected ? 'selected' : ''}
		onClick={() => onClick(time, false)}
	>
		{formatTime(time)}
	</StyledTimeButton>
);

TimeButton.propTypes = {
	selected: PropTypes.bool,
	time: PropTypes.string,
	onClick: PropTypes.func,
};

class TimeSelector extends React.Component {
	static propTypes = {
		onTimeSlotChange: PropTypes.func,
		location: PropTypes.object,
		timeSlots: PropTypes.object,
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
				this.onTimeSlotChange(timeFromUrl, false);
			} else {
				const humanReadableTime = getHumanReadableTime(timeFromUrl);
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
				timeSlots.length >= 1 ? timeSlots?.[0] : filteredTime;
			this.onTimeSlotChange(selectedTime, true);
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

	onTimeSlotChange = (time, defaultSelection) => {
		this.props.onTimeSlotChange(time, defaultSelection);
	};

	getTimeBubbles(times) {
		const selectedTimeSlot = this.props.filteredTime;

		return times.map((time, index) => {
			return (
				<div
					key={index}
					className='time-bubble-wrapper'
					ref={node => (this.timeBubbles[time] = node)}
				>
					<TimeButton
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
