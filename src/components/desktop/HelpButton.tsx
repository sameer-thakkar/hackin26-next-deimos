import React, { useCallback } from 'react';
import { useRouter } from 'next/router';

import { Box, Icon, Text } from '@headout/eevee';
import { sva } from '@headout/pixie/css';

import { useAppSelector } from 'Hooks/useAppSelector';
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

const helpButtonStyles = sva({
	slots: ['container', 'iconWrapper', 'label'],
	base: {
		container: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 'space.6',
			borderRadius: 'radius.6',
			padding: 'space.12',
			height: '[40px]',
			textDecoration: 'none',
			color: 'inherit',
			_hover: {
				backgroundColor: 'core.grey.100',
			},
			_active: {
				backgroundColor: 'core.grey.100',
			},
			_focusVisible: {
				outline: '[2px solid]',
				outlineColor: 'semantic.cta.primary',
				outlineOffset: 'space.2',
			},
		},
		iconWrapper: {
			display: 'flex',
			alignItems: 'center',
			paddingTop: 'space.2',
		},
		label: {
			textStyle: 'ui.label.medium.heavy',
		},
	},
	variants: {
		isTransparentHeader: {
			true: {
				container: {
					color: 'semantic.cta.white',
					_hover: {
						backgroundColor: 'core.black.a10',
					},
					_active: {
						backgroundColor: 'core.black.a10',
					},
					_focusVisible: {
						outlineColor: 'semantic.cta.white',
					},
				},
			},
		},
	},
});

const HelpButton = ({
	transparentBar = false,
}: {
	transparentBar?: boolean;
}) => {
	const intl = useIntlAdapter();
	const router = useRouter();
	const { host, paramLang } = useAppSelector(state => ({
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
		(transparentBar && isHomePageUrl(router.pathname)) || isAppTicketsPage;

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

	const styles = helpButtonStyles({ isTransparentHeader });

	return (
		<a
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
			className={styles.container}
		>
			<Box as='span' className={styles.iconWrapper}>
				<Icon iconName='Help' height={16} width={16} />
			</Box>
			<Text className={styles.label}>{intl.t('CMN_CONTACT.help')}</Text>
		</a>
	);
};

export default HelpButton;
