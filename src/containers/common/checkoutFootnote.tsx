import React, { useId } from 'react';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Checkbox } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import TermsSection from 'Containers/common/termsSection';

import Conditional from 'Components/common/conditional';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { isWhatsAppUser } from 'Utils/gen';
import { getDomainConfig, getUserGeoLocation } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { CREDITS_TERMS_AND_CONDITIONS_LINK } from 'Constants/constants';

const ContainerItem = styled.div`
	display: flex;
`;

const checkoutFootnoteContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	gap: '10px',
	marginTop: '36px',
	paddingTop: '24px',
	borderTop: '1px solid #ebebeb',
});

const checkboxTextContentStyles = css({
	textStyle: 'ui.label.small.heavy',
	color: 'semantic.text.grey.2',
});

type CheckoutFootnoteProps = {
	host?: string;
	checkboxState?: boolean;
	onCheckboxToggle?: (...args: any[]) => any;
	productTags?: any[];
	bookButtonText?: string;
};

const CheckoutFootnote = ({
	host,
	checkboxState,
	onCheckboxToggle,
	productTags,
}: CheckoutFootnoteProps) => {
	const intl = useIntlAdapter();
	const domainConfig = useAppSelector(getDomainConfig);
	const userCountryCode = useAppSelector(getUserGeoLocation)?.userCountryCode;
	const showUserSubscriptionCheckbox =
		domainConfig?.userSubscriptionBox?.show;
	const showTermsSection = domainConfig?.termsOfUsage?.show;
	const route = useRouter();
	let position = ANALYTICS_EVENTS.OFFER_OPT_OUT_POSITION.CHECKOUT_FORM;
	if (route.pathname.includes('/payment')) {
		position = ANALYTICS_EVENTS.OFFER_OPT_OUT_POSITION.PAY_NOW_PAGE;
	} else if (route.pathname.includes('/payment/retry')) {
		position = ANALYTICS_EVENTS.OFFER_OPT_OUT_POSITION.RETRY_PAGE;
	}

	const onCheckboxToggleHander = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.OFFER_OPT_OUT,
			Toggle: !checkboxState,
			Position: position,
		});

		onCheckboxToggle?.();
	};

	const checkBoxId = useId();

	return (
		<div className={checkoutFootnoteContainerStyles}>
			<Conditional if={showUserSubscriptionCheckbox}>
				<Checkbox
					customLabel={
						<p className={checkboxTextContentStyles}>
							{isWhatsAppUser(userCountryCode)
								? intl.t(
										'CHECKOUT_PAGE.UNSUB_CHECKBOX_TEXT.WHATSAPP',
								  )
								: intl.t(
										'CHECKOUT_PAGE.UNSUB_CHECKBOX_TEXT.DEFAULT',
								  )}
						</p>
					}
					onCheckedChange={onCheckboxToggleHander}
					id={checkBoxId}
					size='small'
					variant='unstyled'
					hasCheckAnimation={false}
					defaultChecked={checkboxState ? 'yes' : 'no'}
					css={{
						'#checkbox-box': {
							height: '1.25rem',
							width: '1.25rem',
						},
						justifyContent: 'flex-start',
					}}
				/>
			</Conditional>

			<Conditional if={showTermsSection}>
				<ContainerItem>
					<TermsSection
						host={host}
						productTags={productTags}
						headoutCreditsTermsLink={
							CREDITS_TERMS_AND_CONDITIONS_LINK
						}
					/>
				</ContainerItem>
			</Conditional>
		</div>
	);
};

export default CheckoutFootnote;
