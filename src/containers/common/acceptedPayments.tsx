import React from 'react';

import { Box, Icon } from '@headout/eevee';
import Affirm from '@headout/onix/web/ui/payment/Affirm';
import Amex from '@headout/onix/web/ui/payment/Amex';
import ApplePay from '@headout/onix/web/ui/payment/ApplePay';
import Diners from '@headout/onix/web/ui/payment/Diners';
import Discover from '@headout/onix/web/ui/payment/Discover';
import GPay from '@headout/onix/web/ui/payment/GPay';
import IDeal from '@headout/onix/web/ui/payment/IDeal';
import Maestro from '@headout/onix/web/ui/payment/Maestro';
import Mastercard from '@headout/onix/web/ui/payment/Mastercard';
import Paypal from '@headout/onix/web/ui/payment/Paypal';
import Visa from '@headout/onix/web/ui/payment/Visa';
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

const PAYMENT_METHOD_DIM_WIDTH = 28;

const PaymentIcon = ({ children }: { children: React.ReactNode }) => {
	return (
		<Box
			height={18}
			width={PAYMENT_METHOD_DIM_WIDTH}
			border='0.8px solid #3C4043'
			borderRadius='radius.2'
			display='flex'
			justifyContent='center'
			alignItems='center'
			backgroundColor={'core.primary.white'}
		>
			{children}
		</Box>
	);
};
const ICON_LIST = {
	VISA: (
		<PaymentIcon>
			<Icon svg={Visa} width={24} />
		</PaymentIcon>
	),
	MASTERCARD: (
		<PaymentIcon>
			<Icon svg={Mastercard} height={16} />
		</PaymentIcon>
	),
	AMEX: <Icon svg={Amex} width={PAYMENT_METHOD_DIM_WIDTH} />,
	PAYPAL: <Icon svg={Paypal} width={PAYMENT_METHOD_DIM_WIDTH} />,
	MAESTROCARD: (
		<PaymentIcon>
			<Icon svg={Maestro} height={16} />
		</PaymentIcon>
	),
	APPLEPAY: <Icon svg={ApplePay} width={PAYMENT_METHOD_DIM_WIDTH} />,
	GPAY: <Icon svg={GPay} width={PAYMENT_METHOD_DIM_WIDTH} />,

	DISCOVER: <Icon svg={Discover} width={PAYMENT_METHOD_DIM_WIDTH} />,
	DINERS: (
		<PaymentIcon>
			<Icon svg={Diners} height={14} />
		</PaymentIcon>
	),
	IDEAL: (
		<PaymentIcon>
			<Icon svg={IDeal} height={16} />
		</PaymentIcon>
	),
	AFFIRM: (
		<PaymentIcon>
			<Icon svg={Affirm} height={14} />
		</PaymentIcon>
	),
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
