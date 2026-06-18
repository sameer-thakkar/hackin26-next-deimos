import React from 'react';

import { Icon } from '@headout/eevee';
import { css } from '@headout/pixie/css';

const grid = css({
	display: 'grid',
	gridTemplateColumns: 'repeat(7, 35px)',
});

const gridItem = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	width: 28,
	height: 28,
});

const idealGridItem = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	width: 48,
	height: 28,
	gridColumn: 'span 2',
});

const ICON_LIST: { key: string; icon: React.ReactNode; className?: string }[] =
	[
		{ key: 'VISA', icon: <Icon iconName='VisaCard' ariaLabel='Visa' /> },
		{
			key: 'MASTERCARD',
			icon: <Icon iconName='MastercardCard' ariaLabel='Mastercard' />,
		},
		{
			key: 'AMEX',
			icon: <Icon iconName='Amex' ariaLabel='American Express' />,
		},
		{
			key: 'PAYPAL',
			icon: <Icon iconName='PaypalCard' ariaLabel='PayPal' />,
		},
		{
			key: 'MAESTROCARD',
			icon: <Icon iconName='MaestroCard' ariaLabel='Maestro' />,
		},
		{
			key: 'APPLEPAY',
			icon: <Icon iconName='ApplePay' ariaLabel='Apple Pay' />,
		},
		{
			key: 'GPAY',
			icon: <Icon iconName='GPay' ariaLabel='Google Pay' />,
		},
		{
			key: 'DISCOVER',
			icon: <Icon iconName='Discover' ariaLabel='Discover' />,
		},
		{
			key: 'DINERS',
			icon: <Icon iconName='DinersCard' ariaLabel='Diners Club' />,
		},
		{ key: 'FPX', icon: <Icon iconName='FpxCard' ariaLabel='FPX' /> },
		{
			key: 'REVOLUT',
			icon: <Icon iconName='RevolutCardDark' ariaLabel='Revolut' />,
		},
		{
			key: 'IDEAL',
			icon: <Icon iconName='IDeal' ariaLabel='iDEAL' />,
			className: idealGridItem,
		},
	];

const AcceptedMethods = () => {
	return (
		<div
			className={grid}
			role='group'
			aria-label='Accepted payment methods'
		>
			{ICON_LIST.map(({ key, icon, className }) => (
				<div key={key} className={className ?? gridItem}>
					{icon}
				</div>
			))}
		</div>
	);
};

export default AcceptedMethods;
