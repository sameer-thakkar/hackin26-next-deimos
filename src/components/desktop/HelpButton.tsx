import React from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { Button, Icon } from '@headout/eevee';
import Help from '@headout/onix/web/ui/stroke/Help';
import { css } from '@headout/pixie/css';

import { trackEvent } from 'Utils/analytics';
import { isWhitelabel } from 'Utils/hostUtils';
import {
	getCurrentLanguageCode,
	getDomainConfig,
	getHost,
} from 'Utils/stateUtils';
import { doesCurrentRouteIncludeString, isHomePageUrl } from 'Utils/urlUtils';

import { strings } from 'Constants/strings';

const helpIconStylesOverride = css({
	'& svg': {
		marginBottom: 'space.2',
	},
});

const HelpButton: React.FC = () => {
	const router = useRouter();
	const { host, paramLang, domainConfig } = useSelector(state => ({
		host: getHost(state),
		paramLang: getCurrentLanguageCode(state),
		domainConfig: getDomainConfig(state),
	}));

	const isConfirmationPage = doesCurrentRouteIncludeString('/confirmation', {
		pathname: router.pathname,
		query: router.query,
	});

	const isAppTicketsPage = doesCurrentRouteIncludeString('/apps', {
		pathname: router.pathname,
		query: router.query,
	});

	const transparentBar = domainConfig?.['showTransparentBar'];
	const isTransparentHeader =
		transparentBar && isHomePageUrl(router.pathname);
	const isDarkPurpleBg = isAppTicketsPage;

	const isWhiteLabelConfirmationPage =
		isWhitelabel({ host }) && isConfirmationPage;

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
			onClick={() =>
				trackEvent({
					eventName: 'Help Navbar Button Clicked',
				})
			}
			primaryText={strings.CMN_CONTACT.help}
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
