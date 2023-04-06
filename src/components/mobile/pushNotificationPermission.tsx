import React from 'react';

import { NotificationSvg } from 'Assets/svg/product';

type Props = {
    onClick?: (...args: any[]) => any;
};

const PushNotificationPermission = ({ onClick }: Props) => {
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

export default PushNotificationPermission;
