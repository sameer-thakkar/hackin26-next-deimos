import React from 'react';
import PropTypes from 'prop-types';
import EnvUtils from 'Utils/envUtils';
import LSpan from './localizedTags/localizedSpan';
import { trackEvent } from 'Utils/analytics';

const defaultTimeout = 8000; // ms
// const animationDuration = 300; // ms

let toast = null;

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
			<div
				className={`toast-notification ${type} ${className}`}
				id='toast'
			>
				<LSpan>{text}</LSpan>
			</div>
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
	if (EnvUtils.isServer()) return;
	// Render Component with Props.
	if (toast) {
		toast.displayToast(text, type, timeout);
	}
};

const showNetworkError = err => {
	if (EnvUtils.isServer() || !err) return;
	// Send Analytics Events in case of API Failure
	sendAnalyticsEvent(err);
	if (err.status) show(err.message, 'error');
};

const showConfirmation = (msg, timeout) => {
	if (EnvUtils.isServer() || !msg) return;
	show(msg, 'confirmation', timeout);
};

/* Export notification container */
// eslint-disable-next-line react/display-name
export default function () {
	return <Toast ref={node => (toast = node)} />;
}

/* Export notification functions */
export const notify = { show, showNetworkError, showConfirmation };
/* eslint-enable react/no-multi-comp */
