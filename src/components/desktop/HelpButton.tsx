import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { Button, Icon } from '@headout/eevee';
import Help from '@headout/onix/web/ui/stroke/Help';
import { css } from '@headout/pixie/css';

import { trackEvent, trackHelpInitiated } from 'Utils/analytics';
import { isWhitelabel } from 'Utils/hostUtils';
import { getCurrentLanguageCode, getHost } from 'Utils/stateUtils';
import {
	doesCurrentRouteIncludeString,
	getScreenName,
	isHomePageUrl,
} from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { SUPPORT_EVENT_SOURCE } from 'Constants/analytics';

const helpIconStylesOverride = css({
	'& svg': {
		marginBottom: 'space.2',
	},
});

const HelpButton = ({
	transparentBar = false,
}: {
	transparentBar?: boolean;
}) => {
	const intl = useIntlAdapter();
	const router = useRouter();
	const { host, paramLang } = useSelector(state => ({
		host: getHost(state),
		paramLang: getCurrentLanguageCode(state),
	}));

	const isConfirmationPage = doesCurrentRouteIncludeString('/confirmation', {
		pathname: router.pathname,
		query: router.query,
	});

	const isAppTicketsPage = doesCurrentRouteIncludeString('/apps', {
		pathname: router.pathname,
		query: router.query,
	});

	const isTransparentHeader =
		transparentBar && isHomePageUrl(router.pathname);
	const isDarkPurpleBg = isAppTicketsPage;

	const isWhiteLabelConfirmationPage =
		isWhitelabel({ host }) && isConfirmationPage;

	const onHelpClick = useCallback(() => {
		trackHelpInitiated(
			SUPPORT_EVENT_SOURCE.HEADER,
			getScreenName(router.pathname),
		);
		trackEvent({
			eventName: 'Help Navbar Button Clicked',
		});
	}, [router.pathname]);

	return (
		<Button
			as='anchor'
			href={
				isWhiteLabelConfirmationPage
					? 'https://www.headout.com/help'
					: `${
							paramLang && paramLang !== 'en'
								? `/${paramLang}`
								: ''
					  }/help/`
			}
			target='_blank'
			rel='noreferrer'
			data-qa-marker='help-button'
			onClick={onHelpClick}
			primaryText={intl.t('CMN_CONTACT.help')}
			icon={
				<Icon
					svg={Help}
					height={14}
					width={16}
					className={helpIconStylesOverride}
				/>
			}
			iconPosition='leading'
			width='fit-content'
			btnType='transparent'
			variant={
				isTransparentHeader || isDarkPurpleBg ? 'tertiary' : 'primary'
			}
			size='small'
		/>
	);
};

export default HelpButton;
