'use client';
import { type CSSProperties, useLayoutEffect } from 'react';
import Script from 'next/script';

import { Text } from '@headout/eevee';

import {
	TRUSTPILOT_BUSINESS_UNIT_ID,
	TRUSTPILOT_TEMPLATE_ID,
} from 'Containers/common/TrustpilotWidget/constants';
import {
	trustpilotWidgetContainerStyles,
	trustpilotWidgetContentStyles,
} from 'Containers/common/TrustpilotWidget/styles';
import type { TTrustpilotWidgetProps } from 'Containers/common/TrustpilotWidget/types';
import { getTrustPilotWidgetLanguageLocale } from 'Containers/common/TrustpilotWidget/utils';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { DEFAULT_LANG } from 'Constants/constants';

const TrustpilotWidget = ({
	height = '150px',
	lang = DEFAULT_LANG,
	isDesktop = true,
	subText,
	theme = 'light',
}: TTrustpilotWidgetProps) => {
	const intl = useIntlAdapter();
	const resolvedSubText =
		subText ?? intl.t('TRUSTPILOT_WIDGET_CAPTION_DESKTOP');
	useLayoutEffect(() => {
		if ((window as any).Trustpilot) {
			// Reinitialize Trustpilot widget on client-side navigation
			(window as any).Trustpilot?.loadFromElement(
				document.querySelector('.trustpilot-widget'),
			);
		}
	}, []);

	const trustpilotWidgetDynamicStyles = {
		'--trustpilot-widget-height': height,
	} as CSSProperties;

	const subTextColor =
		theme === 'dark' ? 'semantic.text.white' : 'semantic.text.grey.3';

	return (
		<>
			<Script
				src='//widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js'
				async
			/>
			<div className={trustpilotWidgetContainerStyles}>
				<div
					className={trustpilotWidgetContentStyles}
					style={trustpilotWidgetDynamicStyles}
				>
					<div
						className='trustpilot-widget'
						data-locale={getTrustPilotWidgetLanguageLocale(lang)}
						data-template-id={TRUSTPILOT_TEMPLATE_ID}
						data-businessunit-id={TRUSTPILOT_BUSINESS_UNIT_ID}
						data-style-height={height}
						data-style-width='100%'
						data-theme={theme}
					></div>
				</div>
				<Conditional if={!!resolvedSubText}>
					<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
						<Text textStyle='para.medium' color={subTextColor}>
							{resolvedSubText}
						</Text>
						<Text textStyle='para.small' color={subTextColor}>
							{resolvedSubText}
						</Text>
					</RenderOneOf>
				</Conditional>
			</div>
		</>
	);
};

export default TrustpilotWidget;
