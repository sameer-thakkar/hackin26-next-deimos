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
import { IDealSvg, PayPalSvg } from 'Assets/svg/payment';

const AcceptedCreditCards = () => (
	<div className='accepted-payment-methods'>
		<VisaSvg />
		<MastercardSvg />
		<CirrusSvg />
		<MaestroSvg />
		<AmexSvg />
		<IDealSvg />
		<DiscoverSvg />
		<DinersSvg />
		{/*<ApplePaySvg />*/}
		{/*<GooglePaySvg />*/}
		{/*<PayPalSvg />*/}
	</div>
);

export default AcceptedCreditCards;
