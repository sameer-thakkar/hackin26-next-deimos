'use client';

import React from 'react';

import type { IToastProps } from '@headout/eevee';
import { Icon, showToast } from '@headout/eevee';
import AlertTriangle from '@headout/onix/web/ui/stroke/AlertTriangle';
import InfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import { css } from '@headout/pixie/css';

import { trackEvent } from 'Utils/analytics';
import { isServer } from 'Utils/envUtils';
import PlatformUtils from 'Utils/platformUtils';
import { intlAdapter } from 'I18n/intlAdapter';
import { loadMessages, normalizeBundledLangKey } from 'I18n/loadMessages';

import { DEFAULT_LANG } from 'Constants/constants';

const defaultTimeout = 8000; // ms

/** Resolves intl for generic client-side toast errors outside React. */
const getClientIntlForUnknownError = async () => {
	if (typeof document === 'undefined') {
		const messages = await loadMessages({ lang: DEFAULT_LANG });
		return intlAdapter({ messages: messages as any });
	}

	const messages = await loadMessages({
		lang: normalizeBundledLangKey(document.documentElement.lang),
	});
	return intlAdapter({ messages: messages as any });
};

export type TToastType =
	| 'error'
	| 'warning'
	| 'info'
	| 'confirmation'
	| 'success';

const toastBackgroundColor = {
	error: 'semantic.surface.light.error.2',
	warning: 'semantic.surface.light.warning',
	info: 'semantic.surface.light.white',
	confirmation: 'colors.core.okaygreen.600',
	success: 'semantic.surface.light.success.1',
};

const sendAnalyticsEvent = (err: any) => {
	const { message, code } = err;
	trackEvent({
		eventName: 'Error Viewed',
		'Error Code': code,
		'Error Message': message,
	});
};

const getToastIcon = (type: TToastType) => {
	switch (type) {
		case 'error':
			return (
				<Icon
					svg={AlertTriangle}
					className={css({
						color: 'semantic.icon.error',
					})}
				/>
			);
		case 'warning':
		case 'info':
			return <Icon svg={InfoCircle} />;
		default:
			return undefined;
	}
};

const show = ({
	text,
	type,
	timeout = defaultTimeout,
	trackProps = {},
	position = 'top',
}: {
	text: string;
	type: TToastType;
	timeout?: number;
	trackProps?: Record<string, any>;
	position?: IToastProps['direction'];
}) => {
	if (isServer()) return;

	if (type === 'error') {
		trackEvent({
			eventName: 'Error Viewed',
			'Error Message': text,
			...trackProps,
		});
	} else if (type === 'warning') {
		trackEvent({
			eventName: 'Warning Viewed',
			'Warn Message': text,
			...trackProps,
		});
	}

	const isMobile = !PlatformUtils.isDesktop();

	showToast({
		content: text,
		size: isMobile ? 'small' : 'large',
		autoClose: true,
		direction: position,
		showCloseButton: true,
		icon: getToastIcon(type),
		backgroundColor: toastBackgroundColor[type],
		duration: timeout,
	});
};

const showNetworkError = (err: any) => {
	if (isServer() || !err) return;

	sendAnalyticsEvent(err); // Send Analytics Events in case of API Failure
	if (err?.status && (err.localisedMessage || err.message))
		show({ text: err.localisedMessage || err.message, type: 'error' });
	if (!(err.message || err.localisedMessage)) {
		void getClientIntlForUnknownError().then(intl =>
			show({
				text: intl.t('UNKNOWN_ERROR'),
				type: 'error',
			}),
		);
	}
};

const showConfirmation = ({
	text,
	timeout = defaultTimeout,
	position,
}: {
	text: string;
	timeout?: number;
	position?: IToastProps['direction'];
}) => {
	if (isServer() || !text) return;
	show({ text, type: 'confirmation', timeout, position });
};

export const notify = {
	show,
	showNetworkError,
	showConfirmation,
};
