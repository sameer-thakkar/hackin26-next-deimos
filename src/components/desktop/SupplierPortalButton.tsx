import React, { useCallback } from 'react';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { JOIN_HEADOUT_LINK } from 'Constants/constants';

const SupplierPortalButton = ({
	isTransparentHeader = false,
}: {
	isTransparentHeader?: boolean;
}) => {
	const intl = useIntlAdapter();

	const onSupplierCtaClick = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.HEADER.SUPPLIER_PORTAL_CTA_CLICKED,
		});
	}, []);

	return (
		<Button
			className={css({ marginLeft: 'space.12' })}
			as='anchor'
			href={JOIN_HEADOUT_LINK}
			target='_blank'
			rel='noreferrer'
			size='small'
			btnType='white'
			variant={isTransparentHeader ? 'secondary' : 'primary'}
			width='fit-content'
			primaryText={intl.t('HEADER.SELL_ON_HEADOUT')}
			data-qa-marker='supplier-portal-button'
			onClick={onSupplierCtaClick}
		/>
	);
};

export default SupplierPortalButton;
