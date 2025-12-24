import React from 'react';

import { Icon } from '@headout/eevee';
import Amex from '@headout/onix/web/ui/payment/Amex';
import ApplePay from '@headout/onix/web/ui/payment/ApplePay';
import Diners from '@headout/onix/web/ui/payment/DinersCard';
import Discover from '@headout/onix/web/ui/payment/Discover';
import FpxCard from '@headout/onix/web/ui/payment/FpxCard';
import GPay from '@headout/onix/web/ui/payment/GPay';
import IDeal from '@headout/onix/web/ui/payment/IDealCard';
import Maestro from '@headout/onix/web/ui/payment/MaestroCard';
import Mastercard from '@headout/onix/web/ui/payment/MastercardCard';
import Paypal from '@headout/onix/web/ui/payment/PaypalCard';
import RevolutCardDark from '@headout/onix/web/ui/payment/RevolutCardDark';
import Visa from '@headout/onix/web/ui/payment/VisaCard';
import { css } from '@headout/pixie/css';

const grid = css({
	display: 'grid',
	gridTemplateColumns: 'repeat(6, 35px)',
});

const gridItem = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	width: 28,
	height: 28,
});

const ICON_LIST = {
	VISA: <Icon svg={Visa} />,
	MASTERCARD: <Icon svg={Mastercard} />,
	AMEX: <Icon svg={Amex} />,
	PAYPAL: <Icon svg={Paypal} />,
	MAESTROCARD: <Icon svg={Maestro} />,
	APPLEPAY: <Icon svg={ApplePay} />,
	GPAY: <Icon svg={GPay} />,
	DISCOVER: <Icon svg={Discover} />,
	DINERS: <Icon svg={Diners} />,
	IDEAL: <Icon svg={IDeal} />,
	FPX: <Icon svg={FpxCard} />,
	REVOLUT: <Icon svg={RevolutCardDark} />,
};

const AcceptedMethods = () => {
	return (
		<div className={grid}>
			{Object.entries(ICON_LIST).map(([iconName, icon]) => (
				<div key={iconName} className={gridItem}>
					{icon}
				</div>
			))}
		</div>
	);
};

export default AcceptedMethods;
