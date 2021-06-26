import React from 'react';
import PropTypes from 'prop-types';
import { BOOKING_STATUS, TYPE_LABELS } from 'Constants/constants';
import { strings } from 'Constants/strings';
import {
	Button,
	Container,
	ContainerItem,
	Icon,
	TextBlock as Text,
} from '@headout/aer';
import lock from 'Static/svg/desktop/lock.svg';

class CheckoutBookButton extends React.Component {
	static propTypes = {
		bookButtonLockStatus: PropTypes.bool.isRequired,
		className: PropTypes.string,
		bookingStatus: PropTypes.string.isRequired,
		onBookNowClick: PropTypes.func.isRequired,
		bookButtonText: PropTypes.string,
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
		// if (!isBookNowClicked || !this.checkIfAlreadyMadeSuccessfulBooking()) {
		this.setState(
			{
				isBookNowClicked: true,
			},
			() => {
				this.props.onBookNowClick();
			},
		);
		// }
	};

	getOnRequestBookButtonText() {
		return strings.CPCB_ON_REQUEST;
	}

	getPendingBookButtonText() {
		return strings.CPCB_PENDING;
	}

	getDefaultBookButtonText() {
		return strings.CPCB_CONFIRM_N_PAY;
	}

	checkIfAlreadyMadeSuccessfulBooking = () => {
		const { bookingStatus, bookButtonLockStatus } = this.props;
		return (
			bookingStatus === BOOKING_STATUS.SUCCESSFUL && bookButtonLockStatus
		);
	};

	render() {
		const { bookingStatus, bookButtonText } = this.props;
		let bookingButtonText =
			bookButtonText || this.getDefaultBookButtonText();
		let isButtonDisabled = false;
		if (bookingStatus === BOOKING_STATUS.ON_REQUEST) {
			bookingButtonText = this.getOnRequestBookButtonText();
			isButtonDisabled = true;
		} else if (bookingStatus === BOOKING_STATUS.PENDING) {
			bookingButtonText = this.getPendingBookButtonText();
			isButtonDisabled = true;
		}

		return (
			<Button
				width='full'
				tailwind='mt-3 rounded-lg p-1.5'
				handleClick={this.onBookNowClick}
				// disabled={isButtonDisabled}
				id='checkout-book-button'
			>
				<Container justify='center' align='center'>
					<ContainerItem>
						<Icon src={lock} height={2} />
					</ContainerItem>
					<ContainerItem tailwind='ml-1'>
						<Text
							typeSetLabel={TYPE_LABELS.BUTTON_BIG}
							className='block'
							color='white'
							weight='bold'
						>
							{bookingButtonText}
						</Text>
					</ContainerItem>
				</Container>
			</Button>
		);
	}
}

export default CheckoutBookButton;
