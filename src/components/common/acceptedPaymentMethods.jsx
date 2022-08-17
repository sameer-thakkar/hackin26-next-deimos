import React from 'react';
import {
	AmexSvg,
	ApplePaySvg,
	GooglePaySvg,
	CirrusSvg,
	DinersSvg,
	DiscoverSvg,
	MaestroSvg,
	MastercardSvg,
	VisaSvg,
} from 'Assets/svg/checkout';
import { IDealSvg } from 'Assets/svg/payment';

const AcceptedPaymentMethods = () => (
	<div className='accepted-payment-methods'>
		<VisaSvg />
		<MastercardSvg />
		<CirrusSvg />
		<MaestroSvg />
		<AmexSvg />
		<IDealSvg />
		<DiscoverSvg />
		<DinersSvg />
		<ApplePaySvg />
		<GooglePaySvg />
	</div>
);

export default AcceptedPaymentMethods;
