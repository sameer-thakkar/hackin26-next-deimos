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

const AcceptedCreditCards = () => (
	<div className='accepted-payment-methods'>
		<VisaSvg />
		<MastercardSvg />
		<CirrusSvg />
		<MaestroSvg />
		<AmexSvg />
		<DiscoverSvg />
		<DinersSvg />
	</div>
);

export default AcceptedCreditCards;
