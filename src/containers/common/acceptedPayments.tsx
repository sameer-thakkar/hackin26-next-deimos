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
		{ key: 'VISA', icon: <Icon iconName='VisaCard' /> },
		{ key: 'MASTERCARD', icon: <Icon iconName='MastercardCard' /> },
		{ key: 'AMEX', icon: <Icon iconName='Amex' /> },
		{ key: 'PAYPAL', icon: <Icon iconName='PaypalCard' /> },
		{ key: 'MAESTROCARD', icon: <Icon iconName='MaestroCard' /> },
		{ key: 'APPLEPAY', icon: <Icon iconName='ApplePay' /> },
		{ key: 'GPAY', icon: <Icon iconName='GPay' /> },
		{ key: 'DISCOVER', icon: <Icon iconName='Discover' /> },
		{ key: 'DINERS', icon: <Icon iconName='DinersCard' /> },
		{ key: 'FPX', icon: <Icon iconName='FpxCard' /> },
		{ key: 'REVOLUT', icon: <Icon iconName='RevolutCardDark' /> },
		{
			key: 'IDEAL',
			icon: <Icon iconName='IDeal' />,
			className: idealGridItem,
		},
	];

const AcceptedMethods = () => {
	return (
		<div className={grid}>
			{ICON_LIST.map(({ key, icon, className }) => (
				<div key={key} className={className ?? gridItem}>
					{icon}
				</div>
			))}
		</div>
	);
};

export default AcceptedMethods;
