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
});

const ICON_DIM = 32;

const AcceptedCreditCards = () => (
	<div className={cx('accepted-payment-methods', acceptedCardStyles)}>
		<Icon svg={Visa} width={ICON_DIM} />
		<Icon svg={Mastercard} width={ICON_DIM} />
		<Icon svg={Maestro} width={ICON_DIM} />
		<Icon svg={Cirrus} width={ICON_DIM} />
		<Icon svg={Amex} width={ICON_DIM} />
		<Icon svg={Discover} width={ICON_DIM} />
		<Icon svg={Diners} width={ICON_DIM} />
	</div>
);

export default AcceptedCreditCards;
