import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { isServer } from 'Utils/envUtils';
import LSpan from './localizedTags/localizedSpan';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { WarningSvg, CloseIcon } from 'Assets/svg/checkout';
import { UNKNOWN } from 'Utils/resolveResponse';

const defaultTimeout = 8000; // ms
// const animationDuration = 300; // ms

let toast = null;

const ToastNotification = styled.div`
	display: flex;
	align-items: center;

	.warning-icon {
		margin-right: 1.2rem;
	}

	.close-icon {
		margin-left: 2rem;
		cursor: pointer;
		pointer-events: all;
	}

	span {
		white-space: pre-wrap;
	}
`;

/* React Notification Component */
/* eslint-disable react/no-multi-comp */
class Toast extends React.Component {
	state = { className: '', text: '', type: '' };

	displayToast = (text, type, timeout = defaultTimeout) => {
		this.setState({ text, type });
		setTimeout(this.show, 100); // wait 100ms after the component is called to animate toast.
		setTimeout(this.hide, timeout);
	};

	hide = () => {
		this.setState({ className: 'hide' });
	};

	show = () => {
		this.setState({ className: 'show' });
	};

	render() {
		const { text, type, className } = this.state;
		return (
			<ToastNotification
				className={`toast-notification ${type} ${className}`}
				id='toast'
			>
				{type === 'error' && PlatformUtils.isDesktop() && (
					<WarningSvg className='warning-icon' />
				)}
				<LSpan>{text}</LSpan>
				{type === 'error' && PlatformUtils.isDesktop() && (
					<CloseIcon className='close-icon' onClick={this.hide} />
				)}
			</ToastNotification>
		);
	}
}

Toast.propTypes = {
	style: PropTypes.oneOfType([PropTypes.object, PropTypes.bool]),
};

/* Public functions */

const sendAnalyticsEvent = err => {
	const { message, code } = err;
	trackEvent({
		eventName: 'Error Viewed',
		'Error Code': code,
		'Error Message': message,
	});
};

/* Show Animated Toast Message */
const show = (text, type, timeout = defaultTimeout) => {
	if (isServer()) return;
	// Render Component with Props.
	if (toast) {
		if (type === 'error') {
			trackEvent({
				eventName: 'Error Viewed',
				'Error Message': text,
			});
		}
		toast.displayToast(text, type, timeout);
	}
};

const showNetworkError = err => {
	if (isServer() || !err) return;
	// Send Analytics Events in case of API Failure
	sendAnalyticsEvent(err);
	if (err.status && (err.localisedMessage || err.message))
		show(err.localisedMessage || err.message, 'error');
	if (!(err.message || err.localisedMessage)) show(UNKNOWN, 'error');
};

const showConfirmation = (msg, timeout) => {
	if (isServer() || !msg) return;
	show(msg, 'confirmation', timeout);
};

/* Export notification container */
// eslint-disable-next-line react/display-name
export default function ToastFunc() {
	return <Toast ref={node => (toast = node)} />;
}

/* Export notification functions */
export const notify = { show, showNetworkError, showConfirmation };
/* eslint-enable react/no-multi-comp */
