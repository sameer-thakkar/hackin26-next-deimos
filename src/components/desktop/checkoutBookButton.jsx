import React from 'react';
import PropTypes from 'prop-types';
import { BOOKING_STATUS } from 'Constants/constants';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class CheckoutBookButton extends React.Component {
	static propTypes = {
		bookButtonLockStatus: PropTypes.bool.isRequired,
		className: PropTypes.string,
		bookingStatus: PropTypes.string.isRequired,
		onBookNowClick: PropTypes.func.isRequired,
	};

	state = {
		isBookNowClicked: false,
	};

	componentDidUpdate(prevProps) {
		const { bookingStatus } = this.props;
		//Re-enable the Book Button if Error Comes
		if (
			bookingStatus === BOOKING_STATUS.ERROR &&
			bookingStatus !== prevProps.bookingStatus
		) {
			this.setState({
				isBookNowClicked: false,
			});
		}
	}

	onBookNowClick = () => {
		const { isBookNowClicked } = this.state;
		if (!isBookNowClicked || !this.checkIfAlreadyMadeSuccessfulBooking()) {
			this.setState(
				{
					isBookNowClicked: true,
				},
				() => {
					this.props.onBookNowClick();
				},
			);
		}
	};

	getLockSvg = () => (
		/* eslint-disable max-len */
		<svg viewBox='0 0 486.7 486.7'>
			<path
				d='M403.9 196.6h-9.5v-44.4c0-82.1-65.2-150.7-146.6-152.1 -2.2 0-6.7 0-8.9 0C157.5 1.5 92.3 70.1 92.3 152.2v44.4h-9.5c-14.6 0-26.5 15.1-26.5 33.7v222.6c0 18.6 11.9 33.8 26.5 33.8h321c14.6 0 26.5-15.2 26.5-33.8V230.3C430.4 211.6 418.5 196.6 403.9 196.6zM273.4 341.4v67.3c0 7.7-6.4 14.2-14.2 14.2H227.5c-7.7 0-14.2-6.5-14.2-14.2v-67.3c-7.5-7.4-11.8-17.5-11.8-28.8 0-21.3 16.5-39.7 37.5-40.5 2.2-0.1 6.7-0.1 8.9 0 21 0.8 37.5 19.2 37.5 40.5C285.3 323.8 280.9 334 273.4 341.4zM331.9 196.6h-84.1 -8.9 -84.1v-44.4c0-48.9 39.7-89.3 88.5-89.3 48.8 0 88.5 40.4 88.5 89.3V196.6z'
				fill='#FFF'
			/>
		</svg>
	);
	/* eslint-disable max-len */

	getOnRequestBookButton() {
		return (
			<div className={`${this.props.className} hero-button disabled`}>
				<div>
					<LSpan>{strings.CPCB_ON_REQUEST}</LSpan>
				</div>
			</div>
		);
	}

	getPendingBookButton() {
		return (
			<div className={`${this.props.className} hero-button processing`}>
				<div>
					<LSpan>{strings.CMN_PROCESSING}</LSpan>
				</div>
			</div>
		);
	}

	getDefaultBookButton() {
		return (
			<div
				className={`${this.props.className} hero-button`}
				onClick={this.onBookNowClick}
			>
				<div className='book-now-wrapper'>
					{this.getLockSvg()}
					<LSpan>{strings.CPCB_COMPLETE_MY_BOOKING}</LSpan>
				</div>
			</div>
		);
	}

	checkIfAlreadyMadeSuccessfulBooking = () => {
		const { bookingStatus, bookButtonLockStatus } = this.props;
		return (
			bookingStatus === BOOKING_STATUS.SUCCESSFUL && bookButtonLockStatus
		);
	};

	render() {
		switch (this.props.bookingStatus) {
			case BOOKING_STATUS.ON_REQUEST: {
				return this.getOnRequestBookButton();
			}
			case BOOKING_STATUS.PENDING: {
				return this.getPendingBookButton();
			}
			default:
				return this.getDefaultBookButton();
		}
	}
}

export default CheckoutBookButton;
