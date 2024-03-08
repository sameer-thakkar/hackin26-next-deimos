import {
	MutableRefObject,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useSelector } from 'react-redux';
import AdyenCheckout from '@adyen/adyen-web';

import Icon from '@headout/aer/src/atoms/Icon';
import Image from '@headout/aer/src/atoms/Image';
import Input from '@headout/aer/src/atoms/Input';
import Text from '@headout/aer/src/atoms/TextBlock';
import FormElement from '@headout/aer/src/molecules/FormElement';

import {
	customAdyenStyles,
	FieldRowWrapper,
	FieldRowWrapperColumnLayout,
	FieldWrapper,
	FormElementWrapper,
	FormElementWrapperWithCustomWidth,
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
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { isNonEmptyObject } from 'Utils/gen';
import { getImgixUrl } from 'Utils/imageUtils';
import { getSandboxID } from 'Utils/stateUtils';

import {
	ADYEN,
	CARD_BIN_LENGTH,
	HEADOUT_DOMAIN,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	SECURITY_COMPLIANCE_SVG,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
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
	paymentGateway,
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
	const hsid = useSelector(getSandboxID);
	const encryptedCardNumberTrackedRef = useRef(false);
	const encryptedSecurityCodeTrackedRef = useRef(false);
	const encryptedExpiryDateTrackedRef = useRef(false);

	const { cardHolderName } = paymentCard;

	const onFieldFocus = ({ fieldType, focus }: any) => {
		switchActiveField(focus ? fieldType : null);
	};

	const validateCardHolderName = useCallback(() => {
		const hasCardHolderNameError = cardHolderName?.length < 1;

		if (hasCardHolderNameError && !forceValidate) {
			setCardHolderNameError(null);
		} else {
			if (!hasCardHolderNameError && !forceValidate) {
				trackPaymentFieldAdded({
					fieldName: 'Card Holder Name',
					paymentType: 'CARD',
					paymentGateway,
					paymentGatewayType: PAYMENT_GATEWAY_TYPE.ADYEN,
				});
			}

			setCardHolderNameError(
				hasCardHolderNameError ? strings.CARD_HOLDER_NAME_ERROR : null,
			);
		}
	}, [cardHolderName?.length, forceValidate, paymentGateway]);

	const trackEncryptedFieldState = ({
		errors,
		valid,
		field,
		trackingRef,
	}: {
		errors: any;
		valid: any;
		field: 'encryptedCardNumber' | 'encryptedSecurityCode';
		trackingRef: MutableRefObject<boolean>;
	}) => {
		const hasNonErroredFieldState =
			field in errors && errors[field] === null;
		const hasValidFieldValue = valid[field];

		if (
			hasNonErroredFieldState &&
			hasValidFieldValue &&
			!trackingRef.current
		) {
			trackPaymentFieldAdded({
				fieldName: ADYEN.ANALYTICS_FIELD_NAME[field],
				paymentType: 'CARD',
				paymentGateway,
				paymentGatewayType: PAYMENT_GATEWAY_TYPE.ADYEN,
			});
			trackingRef.current = true;
		}

		if (!hasValidFieldValue) {
			trackingRef.current = false;
		}
	};

	const trackExpiryState = ({
		errors,
		valid,
	}: {
		errors: any;
		valid: any;
	}) => {
		const hasNonErroredExpiryState =
			ADYEN.FIELD_TYPE.EXPIRY_DATE in errors &&
			errors[ADYEN.FIELD_TYPE.EXPIRY_DATE] === null;

		const hasValidExpiryValue =
			valid.encryptedExpiryMonth && valid.encryptedExpiryYear;

		if (
			hasNonErroredExpiryState &&
			hasValidExpiryValue &&
			!encryptedExpiryDateTrackedRef.current
		) {
			trackPaymentFieldAdded({
				fieldName: ADYEN.ANALYTICS_FIELD_NAME.encryptedExpiryDate,
				paymentType: PAYMENT_METHOD.CARD,
				paymentGateway,
				paymentGatewayType: PAYMENT_GATEWAY_TYPE.ADYEN,
			});
			encryptedExpiryDateTrackedRef.current = true;
		}

		if (!hasValidExpiryValue) {
			encryptedExpiryDateTrackedRef.current = false;
		}
	};

	const handleChange = ({ errors, valid, isValid }: any) => {
		const isIsValidObjectAvailable = isNonEmptyObject(valid);
		setAdyenFieldErrors({
			...adyenFieldErrors,
			...getAdyenPaymentFieldErrors(errors),
		});
		if (isIsValidObjectAvailable) {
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

		// track encrypted fields
		if (isNonEmptyObject(errors) && isIsValidObjectAvailable) {
			trackEncryptedFieldState({
				errors,
				valid,
				field: 'encryptedCardNumber',
				trackingRef: encryptedCardNumberTrackedRef,
			});

			trackEncryptedFieldState({
				errors,
				valid,
				field: 'encryptedSecurityCode',
				trackingRef: encryptedSecurityCodeTrackedRef,
			});

			trackExpiryState({ errors, valid });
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

	const paymentFieldsErrorState = useMemo(
		() =>
			Object.keys(adyenFieldErrors).some(
				fieldName =>
					fieldName !== ADYEN.FIELD_TYPE.CARD_NUMBER &&
					!!adyenFieldErrors[fieldName],
			),
		[adyenFieldErrors],
	);

	const restructuredPayViaCardExperiment = useMemo(
		() =>
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.RESTRUCTURED_PAY_VIA_CARD_FIELDS,
				hsid,
				true,
			),
		[hsid],
	);

	const customFormWrapperWidth = !isMobile ? '62%' : null;

	if (
		restructuredPayViaCardExperiment ===
		VARIANTS.SHOW_RESTRUCTURED_CARD_FIELD
	) {
		return (
			<div id='adyen-payment-fields-wrapper'>
				<FormWrapper>
					<FormElementWrapperWithCustomWidth
						$errored={
							!!adyenFieldErrors[ADYEN.FIELD_TYPE.CARD_NUMBER]
						}
						$customWidth={customFormWrapperWidth}
					>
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
										className='w-full'
									/>
									<Icon
										height={2}
										src={getBrandIcon(brand)}
									/>
								</InputField>
							</FieldWrapper>
						</FormElement>
					</FormElementWrapperWithCustomWidth>

					<FieldRowWrapperColumnLayout
						$errored={
							paymentFieldsErrorState || !!cardHolderNameError
						}
					>
						<FormElementWrapperWithCustomWidth
							$customWidth={customFormWrapperWidth}
						>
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
											data-cse={
												ADYEN.FIELD_TYPE.EXPIRY_DATE
											}
										/>
									</InputField>
								</FormElement>
							</FieldWrapper>

							<FieldWrapper>
								<FormElement
									size='full'
									title={strings.PMP_CARD_CVV.title}
									error={
										adyenFieldErrors[ADYEN.FIELD_TYPE.CVV]
									}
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
											!!adyenFieldErrors[
												ADYEN.FIELD_TYPE.CVV
											]
										}
										id='credit-card-cvv'
										aria-describedby='credit-card-cvv-error'
									>
										<span data-cse={ADYEN.FIELD_TYPE.CVV} />
										<Icon height={2} src={creditCVV} />
									</InputField>
								</FormElement>
							</FieldWrapper>
						</FormElementWrapperWithCustomWidth>
						<FormElementWrapperWithCustomWidth
							$customWidth={customFormWrapperWidth}
						>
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
								<FieldWrapper>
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
											cardHolderNameError
												? 'border-rhapsody'
												: ''
										}`}
										ariaDescribedBy='credit-card-name-error'
									/>
								</FieldWrapper>
							</FormElement>
						</FormElementWrapperWithCustomWidth>
					</FieldRowWrapperColumnLayout>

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
	}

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
