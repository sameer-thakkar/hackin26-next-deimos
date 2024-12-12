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

import RenderOneOf from 'Components/common/renderOneOf';

import { DEFAULT_LANG } from 'Constants/constants';
import { strings } from 'Constants/strings';

const TrustpilotWidget = ({
	height = '150px',
	lang = DEFAULT_LANG,
	isDesktop = true,
	subText = strings.TRUSTPILOT_WIDGET_CAPTION_DESKTOP,
}: TTrustpilotWidgetProps) => {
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
					></div>
				</div>
				<RenderOneOf positionalConditions={[isDesktop, !isDesktop]}>
					<Text
						textStyle='Semantics/Para/Medium'
						color='semantic.text.grey.3'
					>
						{subText}
					</Text>
					<Text
						textStyle='Semantics/Para/Small'
						color='semantic.text.grey.3'
					>
						{subText}
					</Text>
				</RenderOneOf>
			</div>
		</>
	);
};

export default TrustpilotWidget;
