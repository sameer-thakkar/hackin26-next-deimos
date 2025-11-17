import { memo, useCallback, useEffect, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Input } from '@headout/eevee';
import { FormField } from '@headout/eevee/form';

import { useTrackErrorEvent } from 'Containers/common/fields/useTrackErrorEvent';

import { strings } from 'Constants/strings';

import type { UserField } from '../types';

interface ConfirmEmailFieldProps {
	fieldData: UserField;
	paxIndex: number;
	emailFieldKey: string;
	booking: any;
}

export const ConfirmEmailField = memo<ConfirmEmailFieldProps>(
	({ fieldData, paxIndex, emailFieldKey, booking }) => {
		const values = useWatch();
		const { trigger, getValues } = useFormContext();
		const [hasBeenValidated, setHasBeenValidated] = useState(false);

		// Watch for changes in the original email field and trigger validation on confirm email
		const originalEmailValue =
			values?.userFields?.[paxIndex]?.[emailFieldKey];

		const triggerConfirmEmail = useCallback(() => {
			trigger(`userFields.${paxIndex}.confirmEmail`);
		}, [trigger, paxIndex]);

		useEffect(() => {
			// Only trigger validation if the confirm email field has been validated before
			// and there's a value in the original email field
			if (hasBeenValidated && originalEmailValue) {
				triggerConfirmEmail();
			}
		}, [originalEmailValue, hasBeenValidated, triggerConfirmEmail]);

		// Memoize the onBlur handler
		const handleBlur = useCallback(() => {
			if (!hasBeenValidated) {
				setHasBeenValidated(true);
			}
		}, [hasBeenValidated]);

		const handleChange = useCallback(() => {
			if (hasBeenValidated) {
				triggerConfirmEmail();
			}
		}, [hasBeenValidated, triggerConfirmEmail]);

		return (
			<FormField
				name={`userFields.${paxIndex}.confirmEmail`}
				fieldId='CONFIRM_EMAIL'
				label={strings.PMPCMN_CONFIRM_EMAIL}
				required={fieldData.required}
				description={strings.CPUD_CONFIRM_EMAIL_HELPER_TEXT}
				validationRules={{
					validate: {
						checkRequired: (value: any) => {
							if (
								fieldData.required &&
								booking?.customFieldValidationError &&
								(!value || value.trim().length === 0)
							) {
								return strings.ERROR_IS_REQUIRED;
							}
							return true;
						},
						checkEmail: (value: any) => {
							if (!value || value.trim().length === 0) {
								return true;
							}

							const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

							if (!emailRegex.test(value)) {
								return strings.CPUD_ERROR_EMAIL;
							}

							const originalEmail =
								values?.userFields?.[paxIndex]?.[emailFieldKey];

							if (
								originalEmail &&
								value.toLowerCase() !==
									originalEmail.toLowerCase()
							) {
								return strings.PMPCMN_VERIFY_EMAIL_ERROR;
							}

							return true;
						},
					},
				}}
			>
				{({
					field,
					fieldId,
					isRequired,
					error,
				}: {
					field: any;
					fieldId: string;
					isRequired: boolean;
					error: string | undefined;
				}) => {
					return (
						<ConfirmEmailInput
							error={error}
							value={getValues(
								`userFields.${paxIndex}.confirmEmail`,
							)}
						>
							<Input
								id={fieldId}
								{...field}
								type='email'
								autoComplete='new-password'
								autoCapitalize='none'
								inputMode='email'
								aria-invalid={!!error}
								inputSize='large'
								aria-required={isRequired}
								aria-describedby={error ? error : undefined}
								error={error}
								disablePaste
								onBlur={(e: any) => {
									field.onBlur(e);
									handleBlur();
								}}
								onChange={(e: any) => {
									field.onChange(e);
									handleChange();
								}}
								data-qa-marker={'confirm-email-input-box'}
							/>
						</ConfirmEmailInput>
					);
				}}
			</FormField>
		);
	},
);

const ConfirmEmailInput = memo<{
	children: React.ReactNode;
	error?: string;
	value: string;
}>(({ children, error, value }) => {
	useTrackErrorEvent({
		error,
		title: strings.PMPCMN_CONFIRM_EMAIL,
		value,
	});
	return children;
});

ConfirmEmailField.displayName = 'ConfirmEmailField';
