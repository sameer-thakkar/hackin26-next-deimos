import React from 'react';
import PropTypes from 'prop-types';
import { BOOKING_STATUS } from 'Constants/constants';
import TYPE_LABELS from 'Static/typography/labels';
import { strings } from 'Constants/strings';
import {
	Button,
	Container,
	ContainerItem,
	Icon,
	TextBlock as Text,
} from '@headout/aer';
import lock from 'Static/svg/desktop/lock.svg';
import colors from 'Static/typography/colors';
import Conditional from 'Components/common/conditional';

class CheckoutBookButton extends React.Component {
	static propTypes = {
		bookButtonLockStatus: PropTypes.bool,
		className: PropTypes.string,
		bookingStatus: PropTypes.string,
		onBookNowClick: PropTypes.func,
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
		const { bookingStatus, bookButtonText, showLock } = this.props;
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
				tailwind='rounded-lg p-1.5'
				handleClick={this.onBookNowClick}
				id='checkout-book-button'
				bgcolor={colors.PURPS}
			>
				<Container justify='center' align='center'>
					<Conditional if={showLock}>
						<ContainerItem>
							<Icon src={lock} height={2} />
						</ContainerItem>
					</Conditional>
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
