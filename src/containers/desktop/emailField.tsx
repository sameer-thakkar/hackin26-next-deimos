import React, { useEffect, useState } from 'react';

import Input from '@headout/aer/src/atoms/Input';
import ContainerItem from '@headout/aer/src/layout/ContainerItem';
import FormElement from '@headout/aer/src/molecules/FormElement';

import { trackCheckoutFieldAdded } from 'Utils/analytics';
import { getUserFieldQAMarkers } from 'Utils/bookingFlowUtils';
import { getZendeskInvalidCharacters } from 'Utils/validationUtils';

import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

const RANDOM_STR = 'disable-autocomplete';

export const EmailField = ({
	index,
	displayNameLabel,
	subText,
	value,
	uniqueIdForLabel,
	forceValidate,
	validateFunction,
	blurHandler,
	primaryGuestField,
	hasAutofilled,
}: {
	index: number;
	displayNameLabel: string;
	subText: string;
	value: string | null;
	uniqueIdForLabel: string;
	forceValidate: boolean;
	validateFunction: any;
	blurHandler: any;
	primaryGuestField: boolean;
	hasAutofilled: boolean;
}) => {
	const [emailState, setEmailState] = useState<string | null>(value);
	const [verifyEmailState, setVerifyEmailState] = useState<string | null>(
		value,
	);
	const [emailError, setEmailError] = useState<string | null>(null);
	const [verifyEmailError, setVerifyEmailError] = useState<string | null>(
		null,
	);

	const getErrorMessage = (inputValue: string) => {
		if (!inputValue) return '';
		const zendeskInvalidCharacters =
			getZendeskInvalidCharacters(inputValue);
		if (inputValue.length > 0 && zendeskInvalidCharacters)
			return `${strings.formatString(
				strings.CPUD_ERROR_EMAIL_INVALID_CHARACTERS,
				zendeskInvalidCharacters,
			)}`;
		else if (inputValue.length > 0) return strings.CPUD_ERROR_EMAIL;
		return null;
	};

	const verifyEmail = (inputValue: any) => {
		trackCheckoutFieldAdded({
			fieldName: 'Confirm Email',
			fieldValue: inputValue,
		});

		if (!validateFunction(inputValue)) {
			setVerifyEmailError(getErrorMessage(inputValue));
			blurHandler('', false);
		}
		if (
			emailState &&
			inputValue &&
			inputValue.toLowerCase() !== emailState.toLowerCase()
		) {
			setVerifyEmailError(strings.PMPCMN_VERIFY_EMAIL_ERROR);
			blurHandler('', false);
		}
		if (
			validateFunction(emailState) &&
			inputValue.toLowerCase() === emailState?.toLowerCase() &&
			validateFunction(inputValue)
		) {
			blurHandler(inputValue, false);
			setVerifyEmailError(null);
			setEmailError(null);
		}

		setVerifyEmailState(inputValue);
	};

	const setEmail = (inputValue: any) => {
		trackCheckoutFieldAdded({
			fieldName: displayNameLabel,
			fieldValue: inputValue,
		});

		if (!validateFunction(inputValue)) {
			setEmailError(getErrorMessage(inputValue));
			if (
				verifyEmailState &&
				inputValue.toLowerCase() === verifyEmailState.toLowerCase()
			)
				setVerifyEmailError(getErrorMessage(inputValue));
			blurHandler('', false);
		} else {
			setEmailError(null);
			if (
				verifyEmailState &&
				inputValue.toLowerCase() !== verifyEmailState.toLowerCase()
			) {
				setVerifyEmailError(strings.PMPCMN_VERIFY_EMAIL_ERROR);
				blurHandler('', false);
			} else if (
				verifyEmailState &&
				inputValue.toLowerCase() === verifyEmailState.toLowerCase()
			) {
				setVerifyEmailError(null);
				blurHandler(inputValue, false);
			}
		}

		setEmailState(inputValue);
	};

	useEffect(() => {
		if (forceValidate) {
			if (!emailError && !validateFunction(emailState)) {
				setEmailError(
					getErrorMessage(emailState as any) ||
						strings.CPUD_ERROR_EMAIL,
				);
			}
			if (!verifyEmailError && !validateFunction(verifyEmailState)) {
				setVerifyEmailError(
					getErrorMessage(verifyEmailState as any) ||
						strings.CPUD_ERROR_EMAIL,
				);
			} else if (
				verifyEmailState?.toLowerCase() !== emailState?.toLowerCase()
			) {
				setVerifyEmailError(strings.PMPCMN_VERIFY_EMAIL_ERROR);
			}
		}
	}, [forceValidate]);

	useEffect(() => {
		if (hasAutofilled) {
			setEmailState(value);
			setVerifyEmailState(value);
		}
	}, [hasAutofilled]);

	return (
		<React.Fragment key='email'>
			<ContainerItem
				style={{ width: `calc(50% - 12px)` }}
				tailwind={primaryGuestField ? 'mt-5' : 'mt-4'}
				key={index}
			>
				<FormElement
					size='full'
					title={displayNameLabel}
					subtitle={subText}
					error={emailError}
					forElement='primary-email'
					qaMarkers={getUserFieldQAMarkers(
						QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.EMAIL,
					)}
				>
					<Input
						key={index}
						className={`email-field ${
							emailError ? 'input-error' : ''
						}`}
						size='full'
						defaultValue={value}
						type='email'
						autoCapitalize='none'
						inputMode='email'
						tailwind={emailError ? 'border-rhapsody' : ''}
						autoComplete={RANDOM_STR}
						id={'primary-email'}
						handleBlur={setEmail}
						onPaste={(event: ClipboardEvent) =>
							event.preventDefault()
						}
						data-clarity-mask='True'
						ariaDescribedBy='primary-email-error'
						data-qa-marker={
							getUserFieldQAMarkers(
								QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.EMAIL,
							).inputBox
						}
					/>
				</FormElement>
			</ContainerItem>

			<ContainerItem
				style={{ width: `calc(50% - 12px)` }}
				tailwind={primaryGuestField ? 'mt-5' : 'mt-4'}
				key={`verify`}
			>
				<FormElement
					size='full'
					title={strings.PMPCMN_CONFIRM_EMAIL}
					subtitle={strings.CPUD_CONFIRM_EMAIL_HELPER_TEXT}
					error={verifyEmailError}
					forElement={`verify-${uniqueIdForLabel}`}
					qaMarkers={getUserFieldQAMarkers(
						QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.CONFIRM_EMAIL,
					)}
				>
					<Input
						key={index}
						className={`email-field ${
							verifyEmailError ? 'input-error' : ''
						}`}
						size='full'
						defaultValue={value}
						type='email'
						autoCapitalize='none'
						inputMode='email'
						tailwind={verifyEmailError ? 'border-rhapsody' : ''}
						id={`verify-${uniqueIdForLabel}`}
						handleBlur={verifyEmail}
						onPaste={(event: ClipboardEvent) =>
							event.preventDefault()
						}
						data-clarity-mask='True'
						autoComplete={RANDOM_STR}
						ariaDescribedBy={`verify-${uniqueIdForLabel}-error`}
						data-qa-marker={
							getUserFieldQAMarkers(
								QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS
									.CONFIRM_EMAIL,
							).inputBox
						}
					/>
				</FormElement>
			</ContainerItem>
		</React.Fragment>
	);
};
