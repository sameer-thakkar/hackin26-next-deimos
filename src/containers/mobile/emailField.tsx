import { useEffect, useState } from 'react';

import Input from '@headout/aer/src/atoms/Input';

import { FloatingTextField } from 'Containers/common/fields/floatingTextField';

import Conditional from 'Components/common/conditional';

import { ErrorIcon } from 'Assets/svg/checkout/error';

import { trackCheckoutFieldAdded } from 'Utils/analytics';
import { getUserFieldQAMarkers } from 'Utils/bookingFlowUtils';
import { getZendeskInvalidCharacters } from 'Utils/validationUtils';

import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

import { EmailContainer } from './customFields.style';
import { StyledValidatedEmail } from './styledValidatedEmail';

const RANDOM_STR = 'disable-autocomplete';

export const EmailField = ({
	displayNameLabel,
	index,
	value,
	forceValidate,
	validateFunction,
	blurHandler,
	hasAutofilled,
}: {
	displayNameLabel: string;
	index: number;
	value: string;
	forceValidate: boolean;
	validateFunction: any;
	blurHandler: any;
	hasAutofilled: boolean;
}) => {
	const [emailState, setEmailState] = useState<string | null>(value);
	const [emailError, setEmailError] = useState<string | null>(null);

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

	const setEmail = (inputValue: any) => {
		trackCheckoutFieldAdded({
			fieldName: displayNameLabel,
			fieldValue: inputValue,
		});

		if (!validateFunction(inputValue)) {
			setEmailError(getErrorMessage(inputValue));
			blurHandler('', false);
		} else {
			setEmailError(null);
			blurHandler(inputValue, false);
		}

		setEmailState(inputValue);
	};

	useEffect(() => {
		if (forceValidate) {
			if (!emailError && !validateFunction(emailState)) {
				setEmailError(
					getErrorMessage(emailState as string) ||
						strings.CPUD_ERROR_EMAIL,
				);
			}
		}
	}, [forceValidate]);

	useEffect(() => {
		if (hasAutofilled) {
			setEmailState(value);
		}
	}, [hasAutofilled]);

	return (
		<EmailContainer>
			<FloatingTextField
				title={displayNameLabel}
				error={emailError ?? null}
				icon={(emailError as any) && <ErrorIcon />}
				key={index}
				value={value}
				qaMarkers={getUserFieldQAMarkers(
					QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.EMAIL,
				)}
			>
				<Input
					handleBlur={setEmail}
					autoComplete={RANDOM_STR}
					defaultValue={value}
					id='primary-email'
					ariaDescribedBy='primary-email-error'
					required
					unStyled
					type='email'
					autoCapitalize='none'
					inputMode='email'
					data-qa-marker='email-input'
				/>
			</FloatingTextField>
			<Conditional if={!emailError && value}>
				<StyledValidatedEmail emailValue={value} />
			</Conditional>
		</EmailContainer>
	);
};
