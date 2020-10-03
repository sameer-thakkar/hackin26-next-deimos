import React from 'react';
import PropTypes from 'prop-types';
import { NotificationSvg } from 'Assets/svg/product';

const PushNotificationPermission = ({ onClick }) => {
	return (
		<div className='push-notification-wrapper'>
			<div className='push-notification-container'>
				<div className='svg-notification-container'>
					<NotificationSvg />
				</div>
				<div className='push-notification-text-wrapper'>
					<div className='push-notification-text'>
						Allow push notifications to know about amazing discounts
						instantly
					</div>
					<div onClick={onClick} className='notify-me-button'>
						Yes, Notify me!
					</div>
				</div>
			</div>
		</div>
	);
};

PushNotificationPermission.propTypes = {
	onClick: PropTypes.func.isRequired,
};

export default PushNotificationPermission;
