import React from 'react';
import EnvUtils from 'Utils/envUtils';
import LoginWrapper from 'Components/common/loginWrapper';

if (!EnvUtils.isServer()) {
	require('Less/mobile/faster-checkout.less');
}

const FasterCheckout = () => (
	<div className='faster-checkout-wrapper'>
		<p className='sub-title'>Sign in for faster checkout</p>
		<div className='faster-checkout-container'>
			<div className='faster-checkout-text fs-14'>
				Manage bookings, use wallet balance & redeem cashback.
			</div>
			<LoginWrapper />
		</div>
	</div>
);

export default FasterCheckout;
