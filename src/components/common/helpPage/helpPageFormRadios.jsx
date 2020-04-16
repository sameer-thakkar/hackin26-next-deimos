import React from 'react';
import PropTypes from 'prop-types';
import { HELP_PAGE } from 'Constants/constants';

export default class FormRadios extends React.PureComponent {
	isChecked = radio => radio === this.props.checkedRadio;
	render() {
		const { handleRadioClick } = this.props;
		return (
			<div className='help-page-radio-wrapper'>
				<div className='help-page-radio-row'>
					<div className='help-page-radio'>
						<div
							className={`circle ${
								this.isChecked(
									HELP_PAGE.BOOKING_FLOW.CHECK_STATUS,
								)
									? 'active'
									: ''
							}`}
							onClick={() =>
								handleRadioClick(
									HELP_PAGE.BOOKING_FLOW.CHECK_STATUS,
								)
							}
						/>
						<p
							className={`radio-input ${
								this.isChecked(
									HELP_PAGE.BOOKING_FLOW.CHECK_STATUS,
								)
									? 'active'
									: ''
							}`}
						>
							Check Status
						</p>
					</div>
					<div className='help-page-radio'>
						<div
							className={`circle ${
								this.isChecked(HELP_PAGE.BOOKING_FLOW.RESEND)
									? 'active'
									: ''
							}`}
							onClick={() =>
								handleRadioClick(HELP_PAGE.BOOKING_FLOW.RESEND)
							}
						/>
						<p
							className={`radio-input ${
								this.isChecked(HELP_PAGE.BOOKING_FLOW.RESEND)
									? 'active'
									: ''
							}`}
						>
							Resend Tickets
						</p>
					</div>
				</div>
				<div className='help-page-radio-row'>
					<div className='help-page-radio'>
						<div
							className={`circle ${
								this.isChecked(
									HELP_PAGE.BOOKING_FLOW.CANCEL_BOOKING,
								)
									? 'active'
									: ''
							}`}
							onClick={() =>
								handleRadioClick(
									HELP_PAGE.BOOKING_FLOW.CANCEL_BOOKING,
								)
							}
						/>
						<p
							className={`radio-input ${
								this.isChecked(
									HELP_PAGE.BOOKING_FLOW.CANCEL_BOOKING,
								)
									? 'active'
									: ''
							}`}
						>
							Cancel Tickets
						</p>
					</div>
					<div className='help-page-radio'>
						<div
							className={`circle ${
								this.isChecked(
									HELP_PAGE.BOOKING_FLOW.MODIFY_BOOKING,
								)
									? 'active'
									: ''
							}`}
							onClick={() =>
								handleRadioClick(
									HELP_PAGE.BOOKING_FLOW.MODIFY_BOOKING,
								)
							}
						/>
						<p
							className={`radio-input ${
								this.isChecked(
									HELP_PAGE.BOOKING_FLOW.MODIFY_BOOKING,
								)
									? 'active'
									: ''
							}`}
						>
							Modify Date/Time
						</p>
					</div>
				</div>
			</div>
		);
	}
}

FormRadios.propTypes = {
	handleRadioClick: PropTypes.func.isRequired,
	checkedRadio: PropTypes.string.isRequired,
};
