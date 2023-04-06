import React from 'react';

import {
	AmexSvg,
	CirrusSvg,
	DinersSvg,
	DiscoverSvg,
	MaestroSvg,
	MastercardSvg,
	VisaSvg,
} from 'Assets/svg/checkout';
import { IDealSvg } from 'Assets/svg/payment/IDealSvg';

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
