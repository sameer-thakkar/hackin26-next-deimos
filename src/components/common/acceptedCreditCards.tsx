import React from 'react';

import { Icon } from '@headout/eevee';
import Amex from '@headout/onix/web/ui/payment/Amex';
import Cirrus from '@headout/onix/web/ui/payment/Cirrus';
import Diners from '@headout/onix/web/ui/payment/Diners';
import Discover from '@headout/onix/web/ui/payment/Discover';
import Maestro from '@headout/onix/web/ui/payment/Maestro';
import Mastercard from '@headout/onix/web/ui/payment/Mastercard';
import Visa from '@headout/onix/web/ui/payment/Visa';
import { css, cx } from '@headout/pixie/css';

const acceptedCardStyles = css({
	display: 'flex',
	gap: 'space.2',

	'& span:nth-last-child(2) svg': {
		height: '32px !important',
		maxHeight: 'unset !important',
	},
});

const AcceptedCreditCards = () => (
	<div className={cx('accepted-payment-methods', acceptedCardStyles)}>
		<Icon svg={Visa} width={40} />
		<Icon svg={Mastercard} />
		<Icon svg={Maestro} />
		<Icon svg={Cirrus} />
		<Icon svg={Amex} />
		<Icon svg={Discover} />
		<Icon svg={Diners} />
	</div>
);

export default AcceptedCreditCards;
