import React, { useCallback, useEffect, useState } from 'react';
import AdyenCheckout from '@adyen/adyen-web';
import styled from 'styled-components';

import {
	FormElement,
	Icon,
	Image,
	Input,
	TextBlock as Text,
} from '@headout/aer';

import { trackPaymentFieldAdded } from 'Utils/analytics';
import {
	getAdyenPaymentFieldErrors,
	getBrandIcon,
	getDefaultAdyenErrorLabel,
} from 'Utils/cardUtils';
import { isProductionEnvironment } from 'Utils/envUtils';
import { isNonEmptyObject } from 'Utils/gen';
import { getImgixUrl } from 'Utils/imageUtils';

import {
	ADYEN,
	CARD_BIN_LENGTH,
	CARD_NUMBER_PLACEHOLDER,
	SECURITY_COMPLIANCE_SVG,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import creditCVV from 'Static/svg/desktop/credit-cvv.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const FormWrapper = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 3.2rem;

	@media (max-width: 768px) {
		margin-top: 0.8rem;
	}
`;

const FormElementWrapper = styled.div<{
	$errored?: boolean;
	$halfWidth?: boolean;
}>`
	display: flex;
	margin-bottom: ${({ $errored }) => ($errored ? '2rem' : '0')};
	width: ${({ $halfWidth }) => ($halfWidth ? '50%' : '100%')};
	align-items: flex-end;

	@media (max-width: 768px) {
		margin-top: 2.4rem;
	}
`;

const FieldRowWrapper = styled.div<{ $errored?: boolean }>`
	display: flex;
	margin-top: 3.2rem;
	margin-bottom: ${({ $errored }) => ($errored ? '2rem' : '0')};

	@media (max-width: 768px) {
		display: block;
		margin-top: 0;

		& ${FormElementWrapper}:first-of-type {
			margin-bottom: ${({ $errored }) => ($errored ? '2rem' : '0')};
		}

		& ${FormElementWrapper}:last-of-type {
			margin-top: ${({ $errored }) => ($errored ? '4.4rem' : '2.4rem')};
		}
	}
`;

const FieldWrapper = styled.div<{
	$halfWidth?: boolean;
}>`
	width: ${({ $halfWidth }) => ($halfWidth ? '50%' : '100%')};
	padding-right: 24px;

	input {
		// iframe fields are unable to use custom fonts, matching this field with the iframe fields
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
			Helvetica, Arial, sans-serif !important;
		font-size: 14px;
		font-weight: 400;
		letter-spacing: 0.4px;
		line-height: 20px;
	}

	@media (max-width: 768px) {
		padding-right: 0;

		&:nth-child(2) {
			padding-left: 1.2rem;
		}
	}
`;

const AdyenInputFieldWrapper = styled.div<{
	$active?: boolean;
	$invalid?: boolean;
}>`
	border: 1px solid
		${({ $active, $invalid }: any) =>
			$invalid
				? colors.PINK
				: $active
				? colors.GREY_DS.G2
				: colors.GREY_DS.G6};
	border-radius: 4px;
	height: 54px;
	padding: 0 16px;
	display: flex;
	align-items: center;
	justify-content: space-between;

	span {
		height: 100%;
		z-index: 1;
	}
`;

const SecurityTextWrapper = styled.div`
	margin-top: 3.2rem;

	@media (max-width: 768px) {
		margin-top: 2.8rem;
	}
`;

const adyenStyles = {
	base: {
		color: `${colors.GREY_DS.G2} !important`,
		fontSize: '14px',
		fontSmoothing: 'antialiased',
		fontFamily:
			'-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
		fontWeight: '300',
		letterSpacing: '0.4px',
		fontFeatureSettings: "'SS04' 1",
		lineHeight: '20px',
	},
	placeholder: {
		color: colors.GREY_DS.G5,
	},
};

const placeholderLabels = {
	'creditCard.numberField.placeholder': CARD_NUMBER_PLACEHOLDER,
	'creditCard.cvcField.placeholder.4digits': '',
	'creditCard.cvcField.placeholder.3digits': '',
};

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
	changeEncryptedCardValidity,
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
		changeEncryptedCardValidity(isValid);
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
			environment: isProductionEnvironment() ? 'live' : 'test',
			clientKey,
			translations: {
				[locale as any]: placeholderLabels,
			},
		};
		const customCardConfiguration = {
			styles: adyenStyles,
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
				  getDefaultAdyenErrorLabel(fieldType)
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
						tailwind='relative'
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
							tailwind='relative'
							noSubtitle
						>
							<FieldWrapper>
								<AdyenInputFieldWrapper
									$active={
										activeField ===
										ADYEN.FIELD_TYPE.CARD_NUMBER
									}
									$invalid={
										!!adyenFieldErrors[
											ADYEN.FIELD_TYPE.CARD_NUMBER
										]
									}
								>
									<span
										data-cse={ADYEN.FIELD_TYPE.CARD_NUMBER}
									/>
									<Icon
										height={2}
										src={getBrandIcon(brand)}
									/>
								</AdyenInputFieldWrapper>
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
								tailwind='relative'
								noSubtitle
							>
								<AdyenInputFieldWrapper
									$active={
										activeField ===
										ADYEN.FIELD_TYPE.EXPIRY_DATE
									}
									$invalid={
										!!adyenFieldErrors[
											ADYEN.FIELD_TYPE.EXPIRY_DATE
										]
									}
								>
									<span
										data-cse={ADYEN.FIELD_TYPE.EXPIRY_DATE}
									/>
								</AdyenInputFieldWrapper>
							</FormElement>
						</FieldWrapper>

						<FieldWrapper>
							<FormElement
								size='full'
								title={strings.PMP_CARD_CVV.title}
								error={adyenFieldErrors[ADYEN.FIELD_TYPE.CVV]}
								tailwind='relative'
								noSubtitle
							>
								<AdyenInputFieldWrapper
									$active={
										activeField === ADYEN.FIELD_TYPE.CVV
									}
									$invalid={
										!!adyenFieldErrors[ADYEN.FIELD_TYPE.CVV]
									}
								>
									<span data-cse={ADYEN.FIELD_TYPE.CVV} />
									<Icon height={2} src={creditCVV} />
								</AdyenInputFieldWrapper>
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
