import React from 'react';
import PropTypes from 'prop-types';
import { CALENDAR } from 'Constants/constants';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';
import { buildCalendarUrl } from 'Utils/buildCalendarUrl';
import {
	AppleIconSvg,
	CrossIconSvg,
	GoogleIconSvg,
} from 'Assets/svg/shareItems';

class AddToCalendar extends React.Component {
	constructor(props, context) {
		super(props, context);
		this.state = {
			isIE: false,
		};
	}
	componentDidMount() {
		this.setState({
			isIE: this.isIE(),
		});
	}
	isIE = () =>
		typeof window !== 'undefined' &&
		window.navigator.msSaveOrOpenBlob &&
		window.Blob;
	addToCalendar(type, props) {
		const { event } = props;
		buildCalendarUrl(event, type, this.state.isIE).then(calendarUrl => {
			if (this.state.isIE) {
				const blob = new Blob([calendarUrl], { type: 'text/calendar' });
				window.navigator.msSaveOrOpenBlob(blob, 'download.ics');
			} else {
				window.open(calendarUrl, '_blank');
			}
		});
	}
	render() {
		return (
			<div className='add-to-calendar-wrapper'>
				<div className='title-section'>
					<LSpan>{strings.CNF_ADD_TO_CALENDER}</LSpan>
					<CrossIconSvg
						onClick={this.props.onClose}
						className='dots-one'
					/>
				</div>
				<div className='content-section'>
					<div className='items'>
						<div
							className='one-item'
							onClick={() =>
								this.addToCalendar(CALENDAR.GOOGLE, this.props)
							}
						>
							<GoogleIconSvg className='dots-one' />
							<LSpan>{strings.CNF_ADD_TO_GOOGLE_CALENDER}</LSpan>
						</div>
						<div
							className='one-item'
							onClick={() =>
								this.addToCalendar(CALENDAR.ICAL, this.props)
							}
						>
							<AppleIconSvg className='dots-one' />
							<LSpan>{strings.CNF_ADD_TO_I_CALENDER}</LSpan>
						</div>
						{/* <div className='one-item' onClick={() => this.addToCalendar(CALENDAR.OUTLOOK)}>
							<EmbedSvg path={this.svg} className='dots-one' symbolID='outlook-icon' />
							<span>Add to Outlook Calendar</span>
						</div> */}
					</div>
				</div>
			</div>
		);
	}
}

AddToCalendar.propTypes = {
	orderDetails: PropTypes.object,
	onClose: PropTypes.func.isRequired,
	event: PropTypes.object.isRequired,
};

export default AddToCalendar;
