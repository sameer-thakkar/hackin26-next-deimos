import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

import EmailMagnifyingGlass, {
	ArrowVector,
} from 'Assets/svg/emailMagnifyingGlass';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import fetchWrapper from 'Utils/fetchWrapper';
import { getCurrentCity, getCurrentLanguageCode } from 'Utils/stateUtils';
import { checkEmail } from 'Utils/validationUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import EmailInputField from './emailInputField';
import { arrowIllustration, emailIllustration, sectionStyles } from './styles';

let typeEventHasFiredOnce = false;
const EmailSubscriptionBanner = ({ index }: { index: number }) => {
	const languageCode = useSelector(state => getCurrentLanguageCode(state));
	const { displayName } = useSelector(state => getCurrentCity(state));
	const styles = sectionStyles();

	const sectionRef = useRef<HTMLDivElement | null>(null);
	const isOnScreen = useOnScreen({
		ref: sectionRef,
		options: {
			threshold: 0.5,
		},
	});
	useEffect(() => {
		if (isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.VERTICAL_LIST_INSERT_VIEWED,
				[ANALYTICS_PROPERTIES.SECTION]: 'Email subscription',
				[ANALYTICS_PROPERTIES.RANKING]: index
					? Math.floor(index / 4)
					: '',
				[ANALYTICS_PROPERTIES.INSERT_TYPE]: 'Emails',
			});
		}
	}, [isOnScreen, index]);
	const trackOnEnterEmail = () => {
		if (typeEventHasFiredOnce) return;
		trackEvent({
			eventName: ANALYTICS_EVENTS.EMAIL_ENTERED,
		});
		typeEventHasFiredOnce = true;
	};
	const trackOnSubmitEmail = (email: string) => {
		if (!email) return;
		trackEvent({
			eventName: ANALYTICS_EVENTS.EMAIL_SAVED,
			[ANALYTICS_PROPERTIES.EMAIL]: email,
			[ANALYTICS_PROPERTIES.LANGUAGE]: 'en',
			[ANALYTICS_PROPERTIES.CITY]: displayName,
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: 'TOFU',
			[ANALYTICS_PROPERTIES.MILESTONE]: 2,
		});
	};
	const subscribeEmail = async (email: string) => {
		try {
			const getTimezoneOffset = () => {
				function z(n: number) {
					return (n < 10 ? '0' : '') + n;
				}
				let offset = new Date().getTimezoneOffset();
				const sign = offset < 0 ? '+' : '-';
				offset = Math.abs(offset);
				return sign + z((offset / 60) | 0) + z(offset % 60);
			};
			const date = new Date();
			const userTimezoneOffset = date.getTimezoneOffset() * 60000;
			const d = new Date(date.getTime() - userTimezoneOffset);
			const currentTime =
				d.toISOString().split('.')[0] + getTimezoneOffset();

			const postData = {
				email: email,
				eventTime: currentTime,
				position: 'Email Subscription Banner',
				url: window.location.href,
				cityName: displayName,
				languageCode: languageCode,
				eventName: 'Blog Subscribe',
			};

			const response = await fetch(
				'https://vivillion.netlify.app/api/ho/webengage',
				{
					method: 'POST',
					body: JSON.stringify(postData),
				},
			);
			const { status } = await response.json();
			if (status === 'success') trackOnSubmitEmail(email);
			else throw new Error(strings.ERROR_SUBSCRIBING_TO_THE_NEWSLETTER);
			return;
		} catch (error) {
			throw new Error(strings.ERROR_SUBSCRIBING_TO_THE_NEWSLETTER);
		}
	};
	return (
		<div ref={sectionRef} className={styles.container}>
			<EmailMagnifyingGlass className={emailIllustration} />
			<ArrowVector className={arrowIllustration} />
			<div className={styles.title}>
				{strings.formatString(
					strings.SIGN_UP_FOR_THE_LATEST,
					displayName,
				)}
			</div>
			<div className={styles.description}>
				{strings.TRAVEL_TIPS_TO_YOUR_INBOX}
			</div>
			<div className={styles.inputContainer}>
				<EmailInputField
					placeholder='Enter your email'
					onChange={trackOnEnterEmail}
					successMessage={
						strings.EMAIL_HAS_BEEN_SUBMITTED_SUCCESSFULLY
					}
					fetchFunction={subscribeEmail}
					validate={value =>
						checkEmail(value) ? '' : strings.ENTER_A_VALID_EMAIL_ID
					}
				/>
			</div>
		</div>
	);
};

export default EmailSubscriptionBanner;
