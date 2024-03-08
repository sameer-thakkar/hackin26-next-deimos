import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import Icon from '@headout/aer/src/atoms/Icon';
import Image from '@headout/aer/src/atoms/Image';
import Input from '@headout/aer/src/atoms/Input';
import Text from '@headout/aer/src/atoms/TextBlock';
import FormElement from '@headout/aer/src/molecules/FormElement';

import {
	CHECKOUT_ANALYTICS_FIELD_NAME,
	CheckoutFieldType,
	CheckoutProps,
} from 'Components/common/paymentFields/interface';
import {
	customCheckoutStyles,
	FieldRowWrapper,
	FieldRowWrapperColumnLayout,
	FieldWrapper,
	FormElementWrapper,
	FormElementWrapperWithCustomWidth,
	FormWrapper,
	InputField,
	SecurityTextWrapper,
} from 'Components/common/paymentFields/styles';

import { trackEvent, trackPaymentFieldAdded } from 'Utils/analytics';
import {
	getBrandIcon,
	getDefaultPaymentFieldErrorLabel,
} from 'Utils/cardUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { error } from 'Utils/logUtils';
import { getSandboxID } from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CARD_NUMBER_PLACEHOLDER,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	SECURITY_COMPLIANCE_SVG,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import creditCVV from 'Static/svg/desktop/credit-cvv.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const CheckoutPaymentFields = ({
	paymentCard,
	onCardHolderNameChange,
	setCardValidity,
	setCheckoutPaymentFieldValidities,
	forceValidate,
	publicKey,
	paymentGateway,
	isMobile,
}: CheckoutProps) => {
	const [activeField, switchActiveField] = useState(null);
	const [brand, setBrand] = useState('');
	const [cardHolderNameError, setCardHolderNameError] = useState(null);
	const [isCardNumberValid, setCardNumberValidity] = useState(false);
	const [isExpiryValid, setExpiryValidity] = useState(false);
	const [isCVVValid, setCVVValidity] = useState(false);
	const [isCardNumberFieldEmpty, setCardNumberEmptyState] = useState(true);
	const [isExpiryFieldEmpty, setExpiryEmptyState] = useState(true);
	const [isCVVFieldEmpty, setCVVEmptyState] = useState(true);
	const [cardNumberFieldError, setCardNumberFieldError] = useState('');
	const [expiryFieldError, setExpiryFieldError] = useState('');
	const [cvvFieldError, setCVVFieldError] = useState('');
	const hsid = useSelector(getSandboxID);

	const { cardHolderName } = paymentCard;

	const getValidityState = (fieldType: CheckoutFieldType) => {
		switch (fieldType) {
			case CheckoutFieldType.CARD_NUMBER:
				return isCardNumberValid;
			case CheckoutFieldType.EXPIRY_DATE:
				return isExpiryValid;
			case CheckoutFieldType.CVV:
				return isCVVValid;
			default:
				return false;
		}
	};

	const getValiditySetter = (fieldType: CheckoutFieldType) => {
		switch (fieldType) {
			case CheckoutFieldType.CARD_NUMBER:
				return setCardNumberValidity;
			case CheckoutFieldType.EXPIRY_DATE:
				return setExpiryValidity;
			case CheckoutFieldType.CVV:
				return setCVVValidity;
			default:
				return () => {};
		}
	};

	const checkIfFieldEmpty = (fieldType: CheckoutFieldType) => {
		switch (fieldType) {
			case CheckoutFieldType.CARD_NUMBER:
				return isCardNumberFieldEmpty;
			case CheckoutFieldType.EXPIRY_DATE:
				return isExpiryFieldEmpty;
			case CheckoutFieldType.CVV:
				return isCVVFieldEmpty;
			default:
				return true;
		}
	};

	const getEmptyStateSetter = (fieldType: CheckoutFieldType) => {
		switch (fieldType) {
			case CheckoutFieldType.CARD_NUMBER:
				return setCardNumberEmptyState;
			case CheckoutFieldType.EXPIRY_DATE:
				return setExpiryEmptyState;
			case CheckoutFieldType.CVV:
				return setCVVEmptyState;
			default:
				return () => {};
		}
	};

	const getErrorFieldSetter = (fieldType: CheckoutFieldType) => {
		switch (fieldType) {
			case CheckoutFieldType.CARD_NUMBER:
				return setCardNumberFieldError;
			case CheckoutFieldType.EXPIRY_DATE:
				return setExpiryFieldError;
			case CheckoutFieldType.CVV:
				return setCVVFieldError;
			default:
				return () => {};
		}
	};

	const trackEncryptedFieldState = (
		element: typeof CheckoutFieldType[keyof typeof CheckoutFieldType],
	) =>
		trackPaymentFieldAdded({
			fieldName: CHECKOUT_ANALYTICS_FIELD_NAME[element],
			paymentType: 'CARD',
			paymentGateway,
			paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
		});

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
					paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
				});
			}

			setCardHolderNameError(
				hasCardHolderNameError ? strings.CARD_HOLDER_NAME_ERROR : null,
			);
		}
	}, [cardHolderName?.length, forceValidate, paymentGateway]);

	const onFrameActivation = ({ element }: any) => {
		trackEvent({
			eventName: 'Payment Field Iframe Loaded',
			[ANALYTICS_PROPERTIES.FIELD_NAME]: element,
			[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: PAYMENT_METHOD.CARD,
			[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]:
				PAYMENT_GATEWAY_TYPE.CHECKOUT,
		});
	};

	const onFieldFocus = ({ element }: any) => {
		switchActiveField(element);
	};

	const onFieldBlur = ({ element }: any) => {
		if (element === activeField) switchActiveField(null);

		if (!getValidityState(element) && !checkIfFieldEmpty(element)) {
			const setFieldError = getErrorFieldSetter(element);
			setFieldError(getDefaultPaymentFieldErrorLabel(element));
		}
	};

	const onBrandIdentification = ({ paymentMethod }: any) =>
		setBrand(paymentMethod);

	const onFieldValidationChange = ({ element, isValid, isEmpty }: any) => {
		const setValidityInfo = getValiditySetter(element);
		setValidityInfo(isValid);
		const setEmptyState = getEmptyStateSetter(element);
		setEmptyState(isEmpty);
		let error = null;
		if (!isValid && !isEmpty && element !== activeField) {
			error = getDefaultPaymentFieldErrorLabel(element);
		}
		const setFieldError = getErrorFieldSetter(element);
		setFieldError(error);

		if (isValid && !isEmpty && !error) {
			trackEncryptedFieldState(element);
		}
	};

	useEffect(() => {
		setCardValidity(isCardNumberValid && isExpiryValid && isCVVValid);
		setCheckoutPaymentFieldValidities({
			[CheckoutFieldType.CARD_NUMBER]: isCardNumberValid,
			[CheckoutFieldType.EXPIRY_DATE]: isExpiryValid,
			[CheckoutFieldType.CVV]: isCVVValid,
		});
	}, [isCVVValid, isCardNumberValid, isExpiryValid]);

	useEffect(() => {
		// @ts-expect-error TS(2304): Cannot find name 'Frames'
		if (!window?.Frames) return;

		try {
			const configuration = {
				publicKey,
				debug: false,
				localization: {
					cardNumberPlaceholder: CARD_NUMBER_PLACEHOLDER,
					expiryMonthPlaceholder: 'MM',
					expiryYearPlaceholder: 'YY',
					cvvPlaceholder: ' ',
				},
				style: customCheckoutStyles,
				// @ts-expect-error TS(2304): Cannot find name 'Frames'
				[window.Frames?.Events?.FRAME_ACTIVATED]: onFrameActivation,
				// @ts-expect-error TS(2304): Cannot find name 'Frames'
				[window.Frames?.Events?.FRAME_BLUR]: onFieldBlur,
				// @ts-expect-error TS(2304): Cannot find name 'Frames'
				[window.Frames?.Events?.FRAME_FOCUS]: onFieldFocus,
				// @ts-expect-error TS(2304): Cannot find name 'Frames'
				[window.Frames?.Events?.PAYMENT_METHOD_CHANGED]:
					onBrandIdentification,
				// @ts-expect-error TS(2304): Cannot find name 'Frames'
				[window.Frames?.Events?.FRAME_VALIDATION_CHANGED]:
					onFieldValidationChange,
			};
			// @ts-expect-error TS(2304): Cannot find name 'Frames'
			window.Frames?.init(configuration);
		} catch (e) {
			error(e);
		}
		// @ts-expect-error TS(2304): Cannot find name 'Frames'
	}, [publicKey, window?.Frames]);

	useEffect(() => {
		const getFieldErrorLabel = (fieldType: CheckoutFieldType) =>
			!getValidityState(fieldType)
				? getDefaultPaymentFieldErrorLabel(fieldType)
				: '';

		if (forceValidate) {
			validateCardHolderName();
			setCardNumberFieldError(
				getFieldErrorLabel(CheckoutFieldType.CARD_NUMBER),
			);
			setExpiryFieldError(
				getFieldErrorLabel(CheckoutFieldType.EXPIRY_DATE),
			);
			setCVVFieldError(getFieldErrorLabel(CheckoutFieldType.CVV));
		}
	}, [forceValidate, validateCardHolderName]);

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
			<>
				<FormWrapper>
					<FormElementWrapperWithCustomWidth
						$errored={!!cardNumberFieldError}
						$customWidth={customFormWrapperWidth}
					>
						<FormElement
							size='full'
							title={strings.PMP_CARD_NUMBER.title}
							error={cardNumberFieldError}
							noSubtitle
							tailwind={`relative ${
								cardNumberFieldError ? 'input-error' : ''
							}`}
						>
							<FieldWrapper>
								<InputField
									$active={
										activeField ===
										CheckoutFieldType.CARD_NUMBER
									}
									$invalid={!!cardNumberFieldError}
								>
									<div
										className={`${CheckoutFieldType.CARD_NUMBER}-frame w-full`}
									></div>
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
							!!(
								expiryFieldError ||
								cvvFieldError ||
								cardHolderNameError
							)
						}
					>
						<FormElementWrapperWithCustomWidth
							$customWidth={customFormWrapperWidth}
						>
							<FieldWrapper>
								<FormElement
									size='full'
									title={strings.PMP_CARD_EXPIRY.title}
									error={expiryFieldError}
									tailwind={`relative ${
										expiryFieldError ? 'input-error' : ''
									}`}
									noSubtitle
								>
									<InputField
										$active={
											activeField ===
											CheckoutFieldType.EXPIRY_DATE
										}
										$invalid={!!expiryFieldError}
									>
										<div
											className={`${CheckoutFieldType.EXPIRY_DATE}-frame`}
										></div>
									</InputField>
								</FormElement>
							</FieldWrapper>

							<FieldWrapper>
								<FormElement
									size='full'
									title={strings.PMP_CARD_CVV.title}
									error={cvvFieldError}
									tailwind={`relative ${
										cvvFieldError ? 'input-error' : ''
									}`}
									noSubtitle
								>
									<InputField
										$active={
											activeField ===
											CheckoutFieldType.CVV
										}
										$invalid={!!cvvFieldError}
									>
										<div
											className={`${CheckoutFieldType.CVV}-frame`}
										></div>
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
			</>
		);
	}

	return (
		<>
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
					$errored={
						!!(
							cardNumberFieldError ||
							expiryFieldError ||
							cvvFieldError
						)
					}
				>
					<FormElementWrapper $halfWidth={!isMobile}>
						<FormElement
							size='full'
							title={strings.PMP_CARD_NUMBER.title}
							error={cardNumberFieldError}
							noSubtitle
							tailwind={`relative ${
								cardNumberFieldError ? 'input-error' : ''
							}`}
						>
							<FieldWrapper>
								<InputField
									$active={
										activeField ===
										CheckoutFieldType.CARD_NUMBER
									}
									$invalid={!!cardNumberFieldError}
								>
									<div
										className={`${CheckoutFieldType.CARD_NUMBER}-frame`}
									></div>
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
								error={expiryFieldError}
								tailwind={`relative ${
									expiryFieldError ? 'input-error' : ''
								}`}
								noSubtitle
							>
								<InputField
									$active={
										activeField ===
										CheckoutFieldType.EXPIRY_DATE
									}
									$invalid={!!expiryFieldError}
								>
									<div
										className={`${CheckoutFieldType.EXPIRY_DATE}-frame`}
									></div>
								</InputField>
							</FormElement>
						</FieldWrapper>

						<FieldWrapper>
							<FormElement
								size='full'
								title={strings.PMP_CARD_CVV.title}
								error={cvvFieldError}
								tailwind={`relative ${
									cvvFieldError ? 'input-error' : ''
								}`}
								noSubtitle
							>
								<InputField
									$active={
										activeField === CheckoutFieldType.CVV
									}
									$invalid={!!cvvFieldError}
								>
									<div
										className={`${CheckoutFieldType.CVV}-frame`}
									></div>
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
		</>
	);
};

export default CheckoutPaymentFields;
