import React, { useEffect } from 'react';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import { css as pixieCSS, cx } from '@headout/pixie/css';

import { trackEvent } from 'Utils/analytics';
import type { TSupportedPaymentMethods } from 'Utils/mappedProps';
import { getPaymentMethodInfo } from 'Utils/paymentUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import type { TPaymentMethod } from 'Constants/constants';
import { PAYMENT_METHOD } from 'Constants/constants';

import colors from 'Static/typography/colors';

import EmbedScript from './embedScript';

const AffirmPromotionalMessagesWrapper = styled.div<{
	$isMobile?: boolean;
}>`
	.affirm-modal-trigger {
		${({ $isMobile }) =>
			$isMobile
				? 'font-size: 12px; line-height: 20px;'
				: 'font-size: 14px; line-height: 16px;'};
		font-weight: 300;
		color: ${colors.BEACH};
		text-decoration: underline;
		cursor: pointer;
	}
`;

interface AffirmPromotionalMessagesProps {
	amount: number;
	affirmPublicKey: string;
	affirmScript: string;
	isMobile?: boolean;
	supportedPaymentMethods?: TSupportedPaymentMethods;
}

interface AffirmUI {
	ready?: (callback: () => void) => void;
	refresh?: () => void;
}

interface AffirmEvents {
	on: (eventName: string, callback: () => void) => void;
}

type TAffirm = {
	ui: AffirmUI;
	events: AffirmEvents;
};

const affirmPromotionalMessageId = 'affirm-promotional-message';
export const AffirmPromotionalMessages: React.FC<
	AffirmPromotionalMessagesProps
> = ({
	amount,
	affirmPublicKey,
	affirmScript,
	isMobile,
	supportedPaymentMethods,
}) => {
	const initializeAffirmUI = (affirm: TAffirm) => {
		affirm.ui.ready?.(() => {
			affirm.ui.refresh?.();

			/**
			 * We can only trigger a callback when users click on the close (cross) icon or clicks outside this modal.
			 * https://headout.slack.com/archives/C07NF37AFTJ/p1728900696447519
			 */
			affirm.events.on('prequal:close', () => {
				trackEvent({
					eventName:
						ANALYTICS_EVENTS.AFFIRM
							.AFFIRM_PAYMENT_METHOD_CTA_CLICKED,
					...trackAffirmPaymentStatusEventProps({
						supportedPaymentMethods,
						checkoutAmount: amount,
					}),
					[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Prequalify now',
				});
			});
		});
	};

	const updatePromotionalMessageAmount = (
		affirm: TAffirm,
		newAmount: number,
	) => {
		const promoElement = document.getElementById(
			'affirm-promotional-message',
		);
		if (promoElement) {
			promoElement.setAttribute(
				'data-amount',
				(newAmount * 100).toString(),
			);
			affirm.ui.refresh?.();
		}
	};

	useEffect(() => {
		if (!affirmPublicKey || !affirmScript) return;

		loadAffirmPromotionalMessagesScript(affirmPublicKey, affirmScript); // Load the Affirm promotional messages script

		const affirm = (window as any)?.affirm as TAffirm;
		if (affirm) {
			initializeAffirmUI(affirm); // Initialize and refresh the UI

			updatePromotionalMessageAmount(affirm, amount); // Update promotional message with the current amount
		}
	}, [amount, affirmPublicKey, affirmScript]);

	return (
		<AffirmPromotionalMessagesWrapper
			id={affirmPromotionalMessageId}
			data-qa-marker={affirmPromotionalMessageId}
			className={cx(
				'affirm-as-low-as',
				pixieCSS({
					textStyle: isMobile
						? 'Semantics/UI Label/Small'
						: 'Semantics/UI Label/Regular',
					color: 'semantic.text.grey.2',
				}),
			)}
			data-page-type='product'
			data-amount={`${amount * 100}`}
			data-learnmore-show='true'
			$isMobile={isMobile}
		/>
	);
};

const AFFIRM_PROMOTIONAL_MESSAGES_SCRIPT_ID = 'affirm-script';

const loadAffirmPromotionalMessagesScript = (
	affirmPublicKey: string,
	affirmScript: string,
) => {
	if (!document.getElementById(AFFIRM_PROMOTIONAL_MESSAGES_SCRIPT_ID)) {
		EmbedScript({
			id: AFFIRM_PROMOTIONAL_MESSAGES_SCRIPT_ID,
			scriptAsync: true,
			scriptAsString: `var _affirm_config = {public_api_key: "${affirmPublicKey}",script: "${affirmScript}",locale: "en_US",country_code: "USA"};
							(function(m,g,n,d,a,e,h,c){var b=m[n]||{},k=document.createElement(e),p=document.getElementsByTagName(e)[0],l=function(a,b,c){return function(){a[b]._.push([c,arguments])}};b[d]=l(b,d,"set");var f=b[d];b[a]={};b[a]._=[];f._=[];b._=[];b[a][h]=l(b,a,h);b[c]=function(){b._.push([h,arguments])};a=0;for(c="set add save post open empty reset on off trigger ready setProduct".split(" ");a<c.length;a++)f[c[a]]=l(b,d,c[a]);a=0;for(c=["get","token","url","items"];a<c.length;a++)f[c[a]]=function(){};k.async=!0;k.src=g[e];p.parentNode.insertBefore(k,p);delete g[e];f(g);m[n]=b})(window,_affirm_config,"affirm","checkout","ui","script","ready","jsReady");`,
		});
	}
};

export const AffirmDisabledMessage: React.FC = ({
	isMobile,
	amount,
}: {
	isMobile?: boolean;
	amount?: number;
}) => (
	<p
		className={pixieCSS({
			textStyle: isMobile
				? 'Semantics/UI Label/Small'
				: 'Semantics/UI Label/Regular',
			color: 'semantic.text.grey.2',
		})}
	>
		Available only for bookings above ${amount}
	</p>
);

export const affirmStatus = ({
	supportedPaymentMethods,
	checkoutAmount,
}: {
	supportedPaymentMethods?: TSupportedPaymentMethods;
	checkoutAmount?: number;
}) => {
	const {
		paymentGateway: isAffirmPaymentMethodAvailable,
		metadata,
		paymentGatewayType,
		paymentMethod,
	} = getPaymentMethodInfo({
		supportedPaymentMethods,
		paymentMethod: PAYMENT_METHOD.AFFIRM,
	}) ?? {};
	const { parameters } = metadata ?? {};
	const { minimumEligibleAmountUSD } = JSON.parse(parameters ?? '{}');

	const isAmountLessThenMinEligibilityAmount =
		checkoutAmount !== undefined &&
		minimumEligibleAmountUSD !== undefined &&
		checkoutAmount < +minimumEligibleAmountUSD;

	const findIndexOfPaymentMethod = supportedPaymentMethods?.findIndex(
		method => method.paymentMethod === PAYMENT_METHOD.AFFIRM,
	);

	return {
		isAffirmPaymentMethodAvailable: !!isAffirmPaymentMethodAvailable,
		isAmountLessThenMinEligibilityAmount,
		paymentGateway: isAffirmPaymentMethodAvailable,
		paymentGatewayType: paymentGatewayType,
		paymentType: paymentMethod,
		noOfPaymentOptions: supportedPaymentMethods?.length,
		ranking: findIndexOfPaymentMethod ? findIndexOfPaymentMethod + 1 : -1,
	};
};

export const trackAffirmPaymentStatusEventProps = ({
	supportedPaymentMethods,
	checkoutAmount,
}: {
	supportedPaymentMethods?: TSupportedPaymentMethods;
	checkoutAmount?: number;
}) => {
	const {
		isAmountLessThenMinEligibilityAmount,
		paymentType,
		paymentGateway,
		paymentGatewayType,
		noOfPaymentOptions,
		ranking: affirmPaymentRanking,
	} = affirmStatus({
		supportedPaymentMethods,
		checkoutAmount,
	});

	return {
		[ANALYTICS_PROPERTIES.NO_OF_PAYMENT_OPTIONS]: noOfPaymentOptions,
		[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY]: paymentGateway,
		[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]: paymentGatewayType,
		[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: paymentType,
		[ANALYTICS_PROPERTIES.RANKING]: affirmPaymentRanking,
		Status: isAmountLessThenMinEligibilityAmount ? 'Disabled' : 'Enabled',
		[ANALYTICS_PROPERTIES.CART_VALUE]: checkoutAmount,
	};
};

export const isAffirmPaymentSelectedAndIneligibleFn = ({
	paymentMethod,
	supportedPaymentMethods,
	checkoutAmount,
}: {
	paymentMethod: TPaymentMethod | null;
	supportedPaymentMethods?: TSupportedPaymentMethods;
	checkoutAmount?: number;
}) => {
	const { isAmountLessThenMinEligibilityAmount } = affirmStatus({
		supportedPaymentMethods,
		checkoutAmount,
	});

	const isDisabledAffirmMethodSelected =
		paymentMethod === PAYMENT_METHOD.AFFIRM &&
		isAmountLessThenMinEligibilityAmount;

	return isDisabledAffirmMethodSelected;
};
