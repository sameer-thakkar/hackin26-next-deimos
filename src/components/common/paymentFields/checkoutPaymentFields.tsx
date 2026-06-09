import { useCallback, useEffect, useRef, useState } from 'react';

import Icon from '@headout/aer/src/atoms/Icon';
import Image from '@headout/aer/src/atoms/Image';
import Input from '@headout/aer/src/atoms/Input';
import Text from '@headout/aer/src/atoms/TextBlock';
import FormElement from '@headout/aer/src/molecules/FormElement';

import { FloatingTextField } from 'Containers/common/fields/floatingTextField';
import { UserFieldsLayout as PaymentFieldLayout } from 'Containers/mobile/customFields.style';

import type { CheckoutProps } from 'Components/common/paymentFields/interface';
import {
	CHECKOUT_ANALYTICS_FIELD_NAME,
	CheckoutFieldType,
} from 'Components/common/paymentFields/interface';
import {
	customCheckoutStyles,
	ExpiryAndCVVContainer,
	FieldRowWrapperColumnLayout,
	FieldWrapper,
	floatingLabelStyles,
	FormElementWrapperWithCustomWidth,
	FormInputsContainerStyles,
	FormWrapper,
	InputField,
	SecurityTextWrapper,
	SecurityWrapper,
} from 'Components/common/paymentFields/styles';
import { useCardCurrencyCharge } from 'Components/desktop/bookingItineraryCard/hooks/useCardCurrencyCharge';

import { ErrorIcon } from 'Assets/svg/checkout/error';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent, trackPaymentFieldAdded } from 'Utils/analytics';
import {
	getBrandIcon,
	getDefaultPaymentFieldErrorLabel,
} from 'Utils/cardUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { error } from 'Utils/logUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setCardBin } from 'Actions/booking';

import {
	ANALYTICS_PROPERTIES,
	SELECTED_PAYMENT_TIME_OPTIONS,
} from 'Constants/analytics';
import {
	BLANK_PLACEHOLDER,
	CARD_NUMBER_PLACEHOLDER,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	SECURITY_COMPLIANCE_SVG,
} from 'Constants/constants';

import creditCVV from 'Static/svg/desktop/credit-cvv.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { CvvTooltip } from '../paymentMethods/cvvTooltip';

import { useFetchAndUpdateBreakupStore } from './hooks/useFetchAndUpdateBreakupStore';
import { useCardPaymentFieldErrorTracking } from './hooks/usePaymentFieldErrorTracking';
import { useIsSaveCardSupportedForBrand } from './saveCardCheckbox/hook/useIsSaveCardSupported';
import { SaveCardCheckbox } from './saveCardCheckbox/saveCardCheckbox';
import { FloatingPaymentField } from './floatingPaymentField';

// Declare Frames globally
declare global {
	interface Window {
		Frames: any;
	}
}

const trackPaymentFieldLoad = ({
	element,
	loadTime,
}: {
	element: string;
	loadTime: number;
}) =>
	trackEvent({
		eventName: 'Payment Field Iframe Loaded',
		[ANALYTICS_PROPERTIES.FIELD_NAME]: element,
		[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: PAYMENT_METHOD.CARD,
		[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]:
			PAYMENT_GATEWAY_TYPE.CHECKOUT,
		[ANALYTICS_PROPERTIES.PAYMENT_SDK_TYPE]: 'Frames',
		[ANALYTICS_PROPERTIES.LOAD_TIME]: loadTime,
	});

const CheckoutPaymentFields = ({
	paymentCard,
	onCardHolderNameChange,
	setCardValidity,
	setCheckoutPaymentFieldValidities,
	forceValidate,
	publicKey,
	paymentGateway,
	isMobile,
	isReserveNowPayLaterSelected,
	onFieldFocusCb,
	resetCardDetails,
	disableSaveCardsCheckbox = false,
	isPayNowPaymentPage = false,
}: CheckoutProps) => {
	const intl = useIntlAdapter();
	const [activeField, switchActiveField] = useState(null);
	const activeFieldRef = useRef(null);
	const onFieldFocusCbRef = useRef(onFieldFocusCb);
	const [brand, setBrand] = useState('');
	const [cardHolderNameError, setCardHolderNameError] = useState<
		string | null
	>(null);
	const [isCardNumberValid, setCardNumberValidity] = useState(false);
	const [isExpiryValid, setExpiryValidity] = useState(false);
	const [isCVVValid, setCVVValidity] = useState(false);
	const [isCardNumberFieldEmpty, setCardNumberEmptyState] = useState(true);
	const [isExpiryFieldEmpty, setExpiryEmptyState] = useState(true);
	const [isCVVFieldEmpty, setCVVEmptyState] = useState(true);
	const [cardNumberFieldError, setCardNumberFieldError] = useState<
		string | null
	>('');
	const [expiryFieldError, setExpiryFieldError] = useState<string | null>('');
	const [cvvFieldError, setCVVFieldError] = useState<string | null>('');
	const isActiveCardNumberField =
		activeField === CheckoutFieldType.CARD_NUMBER;
	const isActiveExpiryField = activeField === CheckoutFieldType.EXPIRY_DATE;
	const isCVVFieldActive = activeField === CheckoutFieldType.CVV;
	const customFormWrapperWidth = !isMobile ? '62%' : null;
	const isSaveCardSupportedForBrand = useIsSaveCardSupportedForBrand(brand);
	const dispatch = useAppDispatch();
	const previousCardBinRef = useRef('');
	const cardBinFromStoreRef = useRef('');
	const isCardNumberValidRef = useRef(false);
	const cardBinFromStore = useAppSelector(
		state => state?.paymentCard?.cardBin,
	);

	// Track component mount time for load time measurement
	const componentMountTimeRef = useRef<number>(performance.now());

	const { cardHolderName, saveCardCheckboxState } = paymentCard;

	const { fetchAndUpdateBreakupStore } = useFetchAndUpdateBreakupStore({
		skipFetchBreakup: isPayNowPaymentPage,
	});
	const { cardCurrencyChargeExperiment } = useCardCurrencyCharge({
		skipExperimentTracking: true,
	});

	const isUnderCardCurrencyChargeExperimentRef = useRef<boolean>(
		!!cardCurrencyChargeExperiment,
	);

	const trackPaymentFieldLoadRef = useRef(trackPaymentFieldLoad);

	useEffect(() => {
		isUnderCardCurrencyChargeExperimentRef.current =
			!!cardCurrencyChargeExperiment;
	}, [cardCurrencyChargeExperiment]);

	// Error tracking for all payment fields
	useCardPaymentFieldErrorTracking({
		cardNumberFieldError,
		expiryFieldError,
		cvvFieldError,
		cardHolderNameError,
		cardHolderName: paymentCard.cardHolderName,
	});

	useEffect(() => {
		cardBinFromStoreRef.current = cardBinFromStore;
	}, [cardBinFromStore]);

	useEffect(() => {
		isCardNumberValidRef.current = isCardNumberValid;
	}, [isCardNumberValid]);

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
		element: (typeof CheckoutFieldType)[keyof typeof CheckoutFieldType],
	) =>
		trackPaymentFieldAdded({
			fieldName: CHECKOUT_ANALYTICS_FIELD_NAME[element],
			paymentType: 'CARD',
			paymentGateway,
			paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
			selectedPaymentTime: isReserveNowPayLaterSelected
				? SELECTED_PAYMENT_TIME_OPTIONS.RNPL
				: SELECTED_PAYMENT_TIME_OPTIONS.PAY_NOW,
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
					selectedPaymentTime: isReserveNowPayLaterSelected
						? SELECTED_PAYMENT_TIME_OPTIONS.RNPL
						: SELECTED_PAYMENT_TIME_OPTIONS.PAY_NOW,
				});
			}

			setCardHolderNameError(
				hasCardHolderNameError
					? intl.t('CARD_HOLDER_NAME_ERROR')
					: null,
			);
		}
	}, [cardHolderName?.length, forceValidate, paymentGateway, intl]);

	useEffect(() => {
		if (resetCardDetails) {
			setCardHolderNameError(null);
			onCardHolderNameChange('');
			setExpiryFieldError('');
			setCVVFieldError('');
			setCardNumberFieldError('');
			switchActiveField(null);
			activeFieldRef.current = null;
			setCardNumberEmptyState(true);
			setExpiryEmptyState(true);
			setCVVEmptyState(true);
			setCVVValidity(false);
			setExpiryValidity(false);
			setCardNumberValidity(false);

			// Reset the component mount time when resetting
			componentMountTimeRef.current = performance.now();
		}
	}, [resetCardDetails]);

	const onFrameActivation = ({ element }: any) => {
		const loadTime = performance.now() - componentMountTimeRef.current;
		trackPaymentFieldLoadRef.current({ element, loadTime });
	};

	const onFieldFocus = ({ element }: any) => {
		switchActiveField(element);
		activeFieldRef.current = element;

		onFieldFocusCbRef.current?.();
	};

	const onFieldBlur = ({ element }: any) => {
		// due to closure issue, we need to use a ref to store the active field
		if (element === activeFieldRef.current) {
			switchActiveField(null);
			activeFieldRef.current = null;
		}

		if (!getValidityState(element) && !checkIfFieldEmpty(element)) {
			const setFieldError = getErrorFieldSetter(element);
			setFieldError(getDefaultPaymentFieldErrorLabel(intl, element));
			return;
		}

		if (
			element === CheckoutFieldType.CARD_NUMBER &&
			isUnderCardCurrencyChargeExperimentRef.current
		) {
			if (
				isCardNumberValidRef.current &&
				!cardBinFromStoreRef.current &&
				previousCardBinRef.current
			) {
				dispatch(setCardBin(previousCardBinRef.current));
			}
			fetchAndUpdateBreakupStore();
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
			error = getDefaultPaymentFieldErrorLabel(intl, element);
		}
		const setFieldError = getErrorFieldSetter(element);
		setFieldError(error);

		if (isValid && !isEmpty && !error) {
			trackEncryptedFieldState(element);
		}

		if (
			element === CheckoutFieldType.CARD_NUMBER &&
			isEmpty &&
			isUnderCardCurrencyChargeExperimentRef.current
		) {
			dispatch(setCardBin(''));
		}
	};

	const onBinChange = ({ bin }: any) => {
		dispatch(setCardBin(bin));
		previousCardBinRef.current = bin;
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
		if (!window?.Frames) return;

		try {
			const configuration = {
				publicKey,
				debug: false,
				localization: {
					cardNumberPlaceholder: isMobile
						? BLANK_PLACEHOLDER
						: CARD_NUMBER_PLACEHOLDER,
					expiryMonthPlaceholder: isMobile ? BLANK_PLACEHOLDER : 'MM',
					expiryYearPlaceholder: isMobile ? BLANK_PLACEHOLDER : 'YY',
					cvvPlaceholder: BLANK_PLACEHOLDER,
				},
				style: isMobile ? floatingLabelStyles : customCheckoutStyles,
				[window.Frames?.Events?.FRAME_ACTIVATED]: onFrameActivation,
				[window.Frames?.Events?.FRAME_BLUR]: onFieldBlur,
				[window.Frames?.Events?.FRAME_FOCUS]: onFieldFocus,
				[window.Frames?.Events?.PAYMENT_METHOD_CHANGED]:
					onBrandIdentification,
				[window.Frames?.Events?.FRAME_VALIDATION_CHANGED]:
					onFieldValidationChange,
				[window.Frames?.Events?.CARD_BIN_CHANGED]: onBinChange,
			};
			window.Frames?.init(configuration);
		} catch (e) {
			error(e);
		}
	}, [publicKey, window?.Frames]);

	useEffect(() => {
		const getFieldErrorLabel = (fieldType: CheckoutFieldType) =>
			!getValidityState(fieldType)
				? getDefaultPaymentFieldErrorLabel(intl, fieldType)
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

	// Update the ref when the prop changes
	useEffect(() => {
		onFieldFocusCbRef.current = onFieldFocusCb;
	}, [onFieldFocusCb]);

	// Update the trackPaymentFieldLoadRef ref when the component unmounts
	useEffect(() => {
		trackPaymentFieldLoadRef.current = trackPaymentFieldLoad;

		return () => {
			trackPaymentFieldLoadRef.current = () => {};
		};
	}, [trackPaymentFieldLoad]);

	if (isMobile) {
		const expiryLabel = `${intl.t('PMP_CARD_EXPIRY.title')} (MM/YY)`;
		const cvvLabel = intl.t('PMP_CARD_CVV.title');
		const isColumnLayoutForExpiryAndCVV =
			expiryLabel.length > 16 || cvvLabel.length > 16;

		const expiryAndCVVField = (
			<>
				<FloatingPaymentField
					isEmpty={isExpiryFieldEmpty}
					isActive={isActiveExpiryField}
					error={expiryFieldError}
					label={expiryLabel}
				>
					<div className={`${CheckoutFieldType.EXPIRY_DATE}-frame`} />
				</FloatingPaymentField>
				<FloatingPaymentField
					isEmpty={isCVVFieldEmpty}
					isActive={isCVVFieldActive}
					error={cvvFieldError}
					label={cvvLabel}
					showBrandIcon
					brand='hobrandcvv'
				>
					<div className={`${CheckoutFieldType.CVV}-frame`} />
				</FloatingPaymentField>
			</>
		);

		return (
			<PaymentFieldLayout>
				<FloatingPaymentField
					isActive={isActiveCardNumberField}
					isEmpty={isCardNumberFieldEmpty}
					error={cardNumberFieldError}
					label={intl.t('PMP_CARD_NUMBER.title')}
					showBrandIcon
					brand={brand}
				>
					<div
						className={`${CheckoutFieldType.CARD_NUMBER}-frame`}
						data-qa-marker='card-number'
					/>
				</FloatingPaymentField>
				{isColumnLayoutForExpiryAndCVV ? (
					expiryAndCVVField
				) : (
					<ExpiryAndCVVContainer>
						{expiryAndCVVField}
					</ExpiryAndCVVContainer>
				)}
				<FloatingTextField
					title={intl.t('PMP_HOLDER_NAME.title')}
					error={cardHolderNameError}
					// @ts-ignore-next-line. To be fixed by the code owner
					icon={cardHolderNameError && <ErrorIcon />}
					value={cardHolderName}
				>
					<Input
						id='credit-card-name'
						handleChange={onCardHolderNameChange}
						value={cardHolderName}
						handleBlur={validateCardHolderName}
						autoComplete='cc-name'
						noSubtitle
						data-clarity-mask='True'
						unStyled
						required
					/>
				</FloatingTextField>

				<SaveCardCheckbox
					isChecked={saveCardCheckboxState}
					isMobile={isMobile}
					isCardNumberValid={
						isCardNumberValid &&
						isSaveCardSupportedForBrand &&
						!disableSaveCardsCheckbox
					}
				/>

				<SecurityComplianceWidgetForMobile />
			</PaymentFieldLayout>
		);
	}

	return (
		<>
			<FormWrapper>
				<div className={FormInputsContainerStyles}>
					<FormElementWrapperWithCustomWidth
						$errored={!!cardNumberFieldError}
						$customWidth={customFormWrapperWidth}
					>
						<FormElement
							size='full'
							title={intl.t('PMP_CARD_NUMBER.title')}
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
									title={intl.t('PMP_CARD_EXPIRY.title')}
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
									title={<CvvTooltip />}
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
								title={intl.t('PMP_HOLDER_NAME.title')}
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
				</div>

				<SaveCardCheckbox
					isChecked={saveCardCheckboxState}
					isCardNumberValid={
						isCardNumberValid &&
						isSaveCardSupportedForBrand &&
						!disableSaveCardsCheckbox
					}
				/>
			</FormWrapper>

			<SecurityComplianceWidgetForDesktop />
		</>
	);
};

export default CheckoutPaymentFields;

export const SecurityComplianceWidgetForDesktop = () => {
	const intl = useIntlAdapter();

	return (
		<div>
			<SecurityTextWrapper>
				<Text
					className={'block'}
					typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
					color={colors.GREY['44']}
				>
					{intl.t('PMPCMN_CARD_SECURE_TEXT')}
				</Text>
			</SecurityTextWrapper>
			<Image
				fit='contain'
				style={{ width: 250 }}
				tailwind='mt-2'
				src={getImgixUrl({
					url: SECURITY_COMPLIANCE_SVG,
					height: 16,
					quality: 70,
				})}
				alt={intl.t('PBTI_DESC_1')}
			/>
		</div>
	);
};

export const SecurityComplianceWidgetForMobile = () => {
	const intl = useIntlAdapter();

	return (
		<SecurityWrapper>
			<div> {intl.t('PMPCMN_CARD_SECURE_TEXT')}</div>
			<Image
				fit='contain'
				style={{ width: 250 }}
				src={getImgixUrl({
					url: SECURITY_COMPLIANCE_SVG,
					height: 16,
					quality: 70,
				})}
				alt={intl.t('PBTI_DESC_1')}
			/>
		</SecurityWrapper>
	);
};
