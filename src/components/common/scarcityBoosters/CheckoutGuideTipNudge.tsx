import React from 'react';

import { css, cx } from '@headout/pixie/css';

import { CheckoutGuideTipNudgeBackground } from 'Assets/svg/scarcityBoosters';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { checkoutBoosterWrapperStyles } from './CheckoutTicketsLeftBooster';

//TODO: make a HOC for all Checkout Nudge components
const guideTipNudgeOverrideStyles = css({
	'&&': {
		color: 'core.grey.900',
		'& svg.background': {
			height: '[72px]',
			width: '[72px]',
			top: 0,
			right: '-space.6',
		},
		'@media (max-width: 768px)': {
			textStyle: 'para.regular',
			borderRadius: 'radius.0',
			width: '100vw',
			background:
				'linear-gradient(0deg, rgba(255, 242, 248, 0) 0%, #FFF2F8 100%)',
			'& svg': {
				right: '-space.20',
				bottom: 'space.2',
				top: 'auto',
			},
			marginTop: '0',
		},
	},
});

const CheckoutGuideTipNudge = () => {
	const intl = useIntlAdapter();

	return (
		<div
			className={cx(
				checkoutBoosterWrapperStyles,
				guideTipNudgeOverrideStyles,
			)}
		>
			<CheckoutGuideTipNudgeBackground className='background' />
			{intl.t('SCARCITY_BOOSTERS.FREE_GUIDED_TOUR.TIP_GUIDE_LATER')}
		</div>
	);
};

export default CheckoutGuideTipNudge;
