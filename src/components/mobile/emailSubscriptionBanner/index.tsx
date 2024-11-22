import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

import EmailMagnifyingGlass, {
	ArrowVector,
} from 'Assets/svg/emailMagnifyingGlass';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getCurrentCity } from 'Utils/stateUtils';
import { checkEmail } from 'Utils/validationUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import EmailInputField from './emailInputField';
import { arrowIllustration, emailIllustration, sectionStyles } from './styles';

let typeEventHasFiredOnce = false;
const EmailSubscriptionBanner = ({ index }: { index: number }) => {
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
					fetchFunction={async (email: string) => {
						const delay = (ms: number) =>
							new Promise(resolve => setTimeout(resolve, ms));

						try {
							await delay(1000);
							trackOnSubmitEmail(email);

							return;
						} catch (error) {
							// eslint-disable-next-line no-console
							console.error(
								strings.ERROR_SUBSCRIBING_TO_THE_NEWSLETTER,
								error,
							);
							throw error;
						}
					}}
					validate={value =>
						checkEmail(value) ? '' : strings.ENTER_A_VALID_EMAIL_ID
					}
				/>
			</div>
		</div>
	);
};

export default EmailSubscriptionBanner;
