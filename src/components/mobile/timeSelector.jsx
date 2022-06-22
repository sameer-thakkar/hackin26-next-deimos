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

	${({ useBroadwayFlowStyling, isDesktop }) =>
		useBroadwayFlowStyling
			? `
	width:100%;
	color:#444444;
	border:0 none;
	cursor:pointer;
	padding:0;
	height:3.4rem;
	${
		isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)
	};
	`
			: `${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};`}
	&.selected {
		background-color: ${({ useBroadwayFlowStyling }) =>
			useBroadwayFlowStyling ? '#F3E9FF' : colors.PURPS};
		color: ${({ useBroadwayFlowStyling }) =>
			useBroadwayFlowStyling ? '#8000ff' : colors.WHITE};
		border-color: ${({ useBroadwayFlowStyling }) =>
			useBroadwayFlowStyling ? '#8000ff' : colors.PURPS};
	}
`;
const TimeSelectorWrapper = styled.div`
	${({ useBroadwayFlowStyling, isDesktop }) =>
		useBroadwayFlowStyling
			? isDesktop
				? 'padding: 0 0 2.8rem;'
				: 'padding: 0 2.8rem 2.8rem;'
			: ''}
`;
const TimeListWrapper = styled.div`
	display: flex;
	${({ useBroadwayFlowStyling }) =>
		useBroadwayFlowStyling
			? `
	height:auto !important;
	flex-wrap: wrap !important;
	border:0 none !important;
	`
			: ``}
`;

const TimeButton = ({
	selected,
	time,
	onClick,
	useBroadwayFlowStyling,
	isDesktop,
}) => (
	<StyledTimeButton
		className={selected ? 'selected' : ''}
		onClick={() => onClick(time, false)}
		useBroadwayFlowStyling={useBroadwayFlowStyling}
		isDesktop={isDesktop}
	>
		{formatTime(time)}
	</StyledTimeButton>
);

const TimeBubbleWrapper = styled.div`
	${({ useBroadwayFlowStyling, selected }) =>
		useBroadwayFlowStyling
			? `
	display: flex;
	align-items:center;
	width:18rem;
	height: 6.2rem;
	padding:1.2rem 0 0 1.6rem;
	border:1px solid #e2e2e2;
	border-radius:0.6rem;
	margin-bottom:1rem;
	margin-right: 2.4rem;
	${selected ? 'background-color:#F3E9FF; border-color: #F3E9FF' : ''}
	`
			: ``}
`;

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
		filteredTime: PropTypes.string,
		useBroadwayFlowStyling: PropTypes.bool,
		isDesktop: PropTypes.bool,
	};

	constructor(props, context) {
		super(props, context);
		this.state = {};
		this.timeBubbles = {};
	}

	componentDidMount() {
		const { filteredTime } = this.props;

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
		const { id, broadwayClick } = this.props;
		this.props.onTimeSlotChange({ id, time, defaultSelection });
		if (broadwayClick) {
			const { handleDateSelection, nextStep } = broadwayClick;
			handleDateSelection(nextStep);
		}
	};

	getTimeBubbles(times) {
		const selectedTimeSlot = this.props.filteredTime;
		const { useBroadwayFlowStyling, isDesktop } = this.props;
		return times.map((time, index) => (
			<TimeBubbleWrapper
				key={index}
				className='time-bubble-wrapper'
				ref={node => (this.timeBubbles[time] = node)}
				useBroadwayFlowStyling={useBroadwayFlowStyling}
				selected={time === selectedTimeSlot}
			>
				<TimeButton
					selected={time === selectedTimeSlot}
					time={time}
					onClick={this.onTimeSlotChange}
					useBroadwayFlowStyling={useBroadwayFlowStyling}
					isDesktop={isDesktop}
				/>
			</TimeBubbleWrapper>
		));
	}

	render() {
		return (
			<TimeSelectorWrapper
				className='time-selector-wrapper'
				isDesktop={this.props.isDesktop}
				useBroadwayFlowStyling={this.props.useBroadwayFlowStyling}
			>
				<TimeListWrapper
					className='time-list-wrapper scrollable-list'
					isDesktop={this.props.isDesktop}
					useBroadwayFlowStyling={this.props.useBroadwayFlowStyling}
				>
					{this.props.useBroadwayFlowStyling ? null : (
						<div className='scroll-padding'>&nbsp;</div>
					)}
					{this.getTimeBubbles(this.props.timeSlots)}
					{this.props.useBroadwayFlowStyling ? null : (
						<div className='scroll-padding'>&nbsp;</div>
					)}
				</TimeListWrapper>
			</TimeSelectorWrapper>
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
