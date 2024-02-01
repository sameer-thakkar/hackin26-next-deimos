import React, { useCallback, useEffect, useState } from 'react';
import AdyenCheckout from '@adyen/adyen-web';

import Icon from '@headout/aer/src/atoms/Icon';
import Image from '@headout/aer/src/atoms/Image';
import Input from '@headout/aer/src/atoms/Input';
import Text from '@headout/aer/src/atoms/TextBlock';
import FormElement from '@headout/aer/src/molecules/FormElement';

import {
	customAdyenStyles,
	FieldRowWrapper,
	FieldWrapper,
	FormElementWrapper,
	FormWrapper,
	InputField,
	SecurityTextWrapper,
} from 'Components/common/paymentFields/styles';

import { trackPaymentFieldAdded } from 'Utils/analytics';
import {
	getAdyenPaymentFieldErrors,
	getBrandIcon,
	getDefaultPaymentFieldErrorLabel,
} from 'Utils/cardUtils';
import { isProductionEnvironment } from 'Utils/envUtils';
import { isNonEmptyObject } from 'Utils/gen';
import { getImgixUrl } from 'Utils/imageUtils';

import {
	ADYEN,
	CARD_BIN_LENGTH,
	HEADOUT_DOMAIN,
	SECURITY_COMPLIANCE_SVG,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import creditCVV from 'Static/svg/desktop/credit-cvv.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const initialErrorState = {
	[ADYEN.FIELD_TYPE.CARD_NUMBER]: null,
	[ADYEN.FIELD_TYPE.EXPIRY_DATE]: null,
	[ADYEN.FIELD_TYPE.CVV]: null,
};

const initialValidityState = {
	[ADYEN.FIELD_TYPE.CARD_NUMBER]: false,
	[ADYEN.FIELD_TYPE.EXPIRY_DATE]: false,
	[ADYEN.FIELD_TYPE.CVV]: false,
};

const AdyenPaymentFields = ({
	lang,
	paymentCard,
	onCardHolderNameChange,
	changeEncryptedCardDetails,
	setCardValidity,
	onCardFirst6Change,
	onCardLast4Change,
	forceValidate,
	clientKey,
	isMobile,
}: any) => {
	const [activeField, switchActiveField] = useState(null);
	const [brand, setBrand] = useState('');
	const [cardHolderNameError, setCardHolderNameError] = useState(null);
	const [adyenFieldErrors, setAdyenFieldErrors] = useState(initialErrorState);
	const [validityInfo, setValidityInfo] = useState(initialValidityState);

	const { cardHolderName } = paymentCard;

	const onFieldFocus = ({ fieldType, focus }: any) => {
		switchActiveField(focus ? fieldType : null);
	};

	const validateCardHolderName = useCallback(() => {
		if (cardHolderName?.length < 1 && !forceValidate) {
			setCardHolderNameError(null);
		} else {
			trackPaymentFieldAdded({
				fieldName: 'Card Holder Name',
				paymentType: 'CARD',
			});
			setCardHolderNameError(
				cardHolderName?.length < 1
					? strings.CARD_HOLDER_NAME_ERROR
					: null,
			);
		}
	}, [cardHolderName?.length, forceValidate]);

	const handleChange = ({ errors, valid, isValid }: any) => {
		setAdyenFieldErrors({
			...adyenFieldErrors,
			...getAdyenPaymentFieldErrors(errors),
		});
		if (isNonEmptyObject(valid)) {
			const {
				encryptedExpiryMonth,
				encryptedExpiryYear,
				...otherFields
			} = valid;
			setValidityInfo({
				...otherFields,
				[ADYEN.FIELD_TYPE.EXPIRY_DATE]:
					encryptedExpiryMonth && encryptedExpiryYear,
			});
		}
		setCardValidity(isValid);
	};

	const onBrandIdentification = ({ brand }: any) => setBrand(brand);

	const storeBinValue = ({ binValue }: any) => {
		if (binValue.length === CARD_BIN_LENGTH) {
			onCardFirst6Change(binValue);
		}
	};

	const storeFieldValue = ({
		valid,
		encryptedFieldName,
		endDigits,
		blob,
	}: any) => {
		if (!valid) return;

		if (blob) {
			changeEncryptedCardDetails({
				encryptedFieldName,
				encryptedFieldValue: blob,
			});
		}

		if (
			encryptedFieldName === ADYEN.FIELD_TYPE.CARD_NUMBER &&
			!!endDigits
		) {
			onCardLast4Change(endDigits);
		}
	};

	useEffect(() => {
		const locale = (ADYEN.SUPPORTED_LOCALES[lang as keyof Object] ||
			ADYEN.SUPPORTED_LOCALES['en']) as unknown as string;

		const configuration = {
			locale,
			environment:
				isProductionEnvironment() ||
				process.env.NEXT_PUBLIC_BASE_URL?.includes(HEADOUT_DOMAIN)
					? 'live'
					: 'test',
			clientKey,
			translations: {
				[locale as any]: ADYEN.PLACEHOLDER_LABELS,
			},
		};
		const customCardConfiguration = {
			styles: customAdyenStyles,
			onChange: handleChange,
			onFocus: onFieldFocus,
			onBrand: onBrandIdentification,
			onBinValue: storeBinValue,
			onFieldValid: storeFieldValue,
		};
		const mountFields = async () => {
			const checkout = await AdyenCheckout(configuration);
			checkout
				?.create('securedfields', customCardConfiguration)
				?.mount('#adyen-payment-fields-wrapper');
		};
		mountFields();
	}, [lang]);

	useEffect(() => {
		const getFieldErrorLabel = (fieldType: string) =>
			!validityInfo?.[fieldType]
				? adyenFieldErrors?.[fieldType] ||
				  getDefaultPaymentFieldErrorLabel(fieldType)
				: null;

		if (forceValidate) {
			validateCardHolderName();
			setAdyenFieldErrors({
				[ADYEN.FIELD_TYPE.CARD_NUMBER]: getFieldErrorLabel(
					ADYEN.FIELD_TYPE.CARD_NUMBER,
				),
				[ADYEN.FIELD_TYPE.EXPIRY_DATE]: getFieldErrorLabel(
					ADYEN.FIELD_TYPE.EXPIRY_DATE,
				),
				[ADYEN.FIELD_TYPE.CVV]: getFieldErrorLabel(
					ADYEN.FIELD_TYPE.CVV,
				),
			});
		}
	}, [validityInfo, forceValidate, validateCardHolderName]);

	return (
		<div id='adyen-payment-fields-wrapper'>
			<FormWrapper>
				<FormElementWrapper $errored={!!cardHolderNameError}>
					<FormElement
						size='full'
						title={strings.PMP_HOLDER_NAME.title}
						error={cardHolderNameError}
						noSubtitle
						tailwind={`relative ${
							cardHolderNameError ? 'input-error' : ''
						}`}
						forElement='credit-card-name'
					>
						<FieldWrapper $halfWidth={!isMobile}>
							<Input
								size='full'
								id='credit-card-name'
								handleChange={onCardHolderNameChange}
								value={cardHolderName}
								placeholder={cardHolderName}
								handleBlur={validateCardHolderName}
								autoComplete='cc-name'
								noSubtitle
								data-clarity-mask='True'
								tailwind={`fs-block ${
									cardHolderNameError ? 'border-rhapsody' : ''
								}`}
								ariaDescribedBy='credit-card-name-error'
							/>
						</FieldWrapper>
					</FormElement>
				</FormElementWrapper>

				<FieldRowWrapper
					$errored={Object.values(adyenFieldErrors).some(
						error => !!error,
					)}
				>
					<FormElementWrapper $halfWidth={!isMobile}>
						<FormElement
							size='full'
							title={strings.PMP_CARD_NUMBER.title}
							error={
								adyenFieldErrors[ADYEN.FIELD_TYPE.CARD_NUMBER]
							}
							tailwind={`relative ${
								adyenFieldErrors[ADYEN.FIELD_TYPE.CARD_NUMBER]
									? 'input-error'
									: ''
							}`}
							noSubtitle
							forElement='credit-card-number'
						>
							<FieldWrapper>
								<InputField
									$active={
										activeField ===
										ADYEN.FIELD_TYPE.CARD_NUMBER
									}
									$invalid={
										!!adyenFieldErrors[
											ADYEN.FIELD_TYPE.CARD_NUMBER
										]
									}
									id='credit-card-number'
									aria-describedby='credit-card-number-error'
								>
									<span
										data-cse={ADYEN.FIELD_TYPE.CARD_NUMBER}
									/>
									<Icon
										height={2}
										src={getBrandIcon(brand)}
									/>
								</InputField>
							</FieldWrapper>
						</FormElement>
					</FormElementWrapper>

					<FormElementWrapper $halfWidth={!isMobile}>
						<FieldWrapper>
							<FormElement
								size='full'
								title={strings.PMP_CARD_EXPIRY.title}
								error={
									adyenFieldErrors[
										ADYEN.FIELD_TYPE.EXPIRY_DATE
									]
								}
								tailwind={`relative ${
									adyenFieldErrors[
										ADYEN.FIELD_TYPE.EXPIRY_DATE
									]
										? 'input-error'
										: ''
								}`}
								noSubtitle
								forElement='credit-card-expiry'
							>
								<InputField
									$active={
										activeField ===
										ADYEN.FIELD_TYPE.EXPIRY_DATE
									}
									$invalid={
										!!adyenFieldErrors[
											ADYEN.FIELD_TYPE.EXPIRY_DATE
										]
									}
									id='credit-card-expiry'
									aria-describedby='credit-card-expiry-error'
								>
									<span
										data-cse={ADYEN.FIELD_TYPE.EXPIRY_DATE}
									/>
								</InputField>
							</FormElement>
						</FieldWrapper>

						<FieldWrapper>
							<FormElement
								size='full'
								title={strings.PMP_CARD_CVV.title}
								error={adyenFieldErrors[ADYEN.FIELD_TYPE.CVV]}
								tailwind={`relative ${
									adyenFieldErrors[ADYEN.FIELD_TYPE.CVV]
										? 'input-error'
										: ''
								}`}
								noSubtitle
								forElement='credit-card-cvv'
							>
								<InputField
									$active={
										activeField === ADYEN.FIELD_TYPE.CVV
									}
									$invalid={
										!!adyenFieldErrors[ADYEN.FIELD_TYPE.CVV]
									}
									id='credit-card-cvv'
									aria-describedby='credit-card-cvv-error'
								>
									<span data-cse={ADYEN.FIELD_TYPE.CVV} />
									<Icon height={2} src={creditCVV} />
								</InputField>
							</FormElement>
						</FieldWrapper>
					</FormElementWrapper>
				</FieldRowWrapper>

				<SecurityTextWrapper>
					<Text
						className={'block'}
						typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
						color={colors.GREY['44']}
					>
						{strings.PMPCMN_CARD_SECURE_TEXT}
					</Text>
				</SecurityTextWrapper>
			</FormWrapper>

			<div>
				<Image
					fit='contain'
					style={{ width: 250 }}
					tailwind='mt-2'
					src={getImgixUrl({
						url: SECURITY_COMPLIANCE_SVG,
						height: 16,
						quality: 70,
					})}
					alt={strings.PBTI_DESC_1}
				/>
			</div>
		</div>
	);
};

export default AdyenPaymentFields;
