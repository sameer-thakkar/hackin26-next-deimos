import React from 'react';
import styled from 'styled-components';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';
import { WarningSvg } from 'Assets/svg/checkout/WarningSvg';
import { InfoIcon } from 'Assets/svg/infoIcon';

import { trackEvent } from 'Utils/analytics';
import { isServer } from 'Utils/envUtils';
import PlatformUtils from 'Utils/platformUtils';
import { UNKNOWN } from 'Utils/resolveResponse';

import colors from 'Static/typography/colors';

import LSpan from './localizedTags/localizedSpan';

const defaultTimeout = 8000; // ms
// const animationDuration = 300; // ms

let toast: any = null;

const ToastNotification = styled.div`
	display: flex;
	align-items: center;
	position: fixed;
	top: -50px;
	left: 50%;
	z-index: 99999;
	pointer-events: none;
	transition: all 300ms ease;
	transform: translate(-50%, 0);
	border-radius: 1.2rem;
	background: #fff;
	padding: 1.6rem 2.4rem !important;
	text-align: center;

	&.confirmation {
		width: 100%;
		opacity: 0;
		background: ${colors.CONFIRMATION_GREEN};
		border-radius: 0;
		padding: 15px 0;
		top: 54px;
		transform: translate(-50%, 0);
		transition: opacity 350ms linear;

		&.show {
			opacity: 0.9;
			transform: translate(-50%, 0);
		}

		&.hide {
			opacity: 0;
			transform: translate(-50%, 0);
		}
	}

	&.show {
		transform: translate(-50%, 108px);
	}

	&.hide {
		transform: translate(-50%, -108px);
	}

	&.success {
		background: ${colors.SUCCESS_GREEN};
	}

	&.error {
		background: #ffe6e6;

		span {
			color: #444444;
		}
	}

	&.info {
		background: #bababa;
	}

	&.warning {
		background: ${colors.FADED_PALE};

		span {
			color: ${colors.GREY_DS.G2};
		}
	}

	.warning-icon {
		margin-right: 1rem;
	}

	.close-icon {
		margin-left: 2rem;
		cursor: pointer;
		pointer-events: all;
	}

	span {
		white-space: pre-wrap;
		color: #fff;
	}

	@media (max-width: 768px) {
		width: calc(100% - 4.8rem);
	}
`;

type ToastProps = {
	style?: any | boolean;
};

type ToastState = any;

/* React Notification Component */
/* eslint-disable react/no-multi-comp */
class Toast extends React.Component<ToastProps, ToastState> {
	state = { className: '', text: '', type: '' };

	// @ts-expect-error TS(7006): Parameter 'text' implicitly has an 'any' type.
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
				{type === 'warning' && <InfoIcon className='warning-icon' />}
				<LSpan>{text}</LSpan>
				{(type === 'error' || type === 'warning') &&
					PlatformUtils.isDesktop() && (
						<CloseIcon className='close-icon' onClick={this.hide} />
					)}
			</ToastNotification>
		);
	}
}

/* Public functions */

const sendAnalyticsEvent = (err: any) => {
	const { message, code } = err;
	trackEvent({
		eventName: 'Error Viewed',
		'Error Code': code,
		'Error Message': message,
	});
};

/* Show Animated Toast Message */
// @ts-expect-error TS(7006): Parameter 'text' implicitly has an 'any' type.
const show = (text, type, timeout = defaultTimeout, trackProps = {}) => {
	if (isServer()) return;
	// Render Component with Props.
	if (toast) {
		if (type === 'error') {
			trackEvent({
				eventName: 'Error Viewed',
				'Error Message': text,
				...trackProps,
			});
		} else if (type === 'warning') {
			trackEvent({
				eventName: 'Warning Viewed',
				'Warn Message': text,
				...trackProps,
			});
		}
		toast.displayToast(text, type, timeout);
	}
};

const showNetworkError = (err: any) => {
	if (isServer() || !err) return;
	// Send Analytics Events in case of API Failure
	sendAnalyticsEvent(err);
	if (err?.status && (err.localisedMessage || err.message))
		show(err.localisedMessage || err.message, 'error');
	if (!(err.message || err.localisedMessage)) show(UNKNOWN, 'error');
};

const showConfirmation = (msg: any, timeout: any) => {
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
