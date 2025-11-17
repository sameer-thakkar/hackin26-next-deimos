import type { MutableRefObject } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import AdyenCheckout from '@adyen/adyen-web';

import Icon from '@headout/aer/src/atoms/Icon';
import Image from '@headout/aer/src/atoms/Image';
import Input from '@headout/aer/src/atoms/Input';
import Text from '@headout/aer/src/atoms/TextBlock';
import FormElement from '@headout/aer/src/molecules/FormElement';

import { FloatingTextField } from 'Containers/common/fields/floatingTextField';
import { UserFieldsLayout as PaymentFieldLayout } from 'Containers/mobile/customFields.style';

import Conditional from 'Components/common/conditional';
import {
	customAdyenStyles,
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
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useCardCurrencyCharge } from 'Components/desktop/bookingItineraryCard/hooks/useCardCurrencyCharge';

import { ErrorIcon } from 'Assets/svg/checkout/error';

import { trackEvent, trackPaymentFieldAdded } from 'Utils/analytics';
import {
	getAdyenPaymentFieldErrors,
	getBrandIcon,
	getDefaultPaymentFieldErrorLabel,
} from 'Utils/cardUtils';
import {
	dispatchEvent,
	subscribeEvent,
	unSubscribeEvent,
} from 'Utils/eventUtils';
import { isNonEmptyObject } from 'Utils/gen';
import { getImgixUrl } from 'Utils/imageUtils';
import { getAdyenEnv } from 'Utils/paymentUtils';

import { setBookingBrowserInfo, setCardBin } from 'Actions/booking';

import {
	ANALYTICS_PROPERTIES,
	SELECTED_PAYMENT_TIME_OPTIONS,
} from 'Constants/analytics';
import {
	ADYEN,
	CARD_BIN_LENGTH,
	customEvents,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	SECURITY_COMPLIANCE_SVG,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import creditCVV from 'Static/svg/desktop/credit-cvv.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { CvvTooltip } from '../paymentMethods/cvvTooltip';
import type { TGetBookingRequestReturn } from '../productMainCheckout';

import { useFetchAndUpdateBreakupStore } from './hooks/useFetchAndUpdateBreakupStore';
import { useCardPaymentFieldErrorTracking } from './hooks/usePaymentFieldErrorTracking';
import { ChallengeModal } from './challengeModal';
import { FloatingPaymentField } from './floatingPaymentField';
import type { TPaymentCard } from './interface';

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

type TAdyenPaymentFields = {
	lang?: string;
	paymentCard: TPaymentCard;
	paymentGateway: string;
	onCardHolderNameChange: (value: string) => void;
	changeEncryptedCardDetails: ({
		encryptedFieldName,
		encryptedFieldValue,
	}: {
		encryptedFieldName: string;
		encryptedFieldValue: string;
	}) => void;
	setCardValidity: (isValid: boolean) => void;
	onCardFirst6Change: (endDigits: string) => void;
	onCardLast4Change: (endDigits: string) => void;
	forceValidate: boolean;
	clientKey: string;
	isMobile?: boolean;
	/** @TODO :- Add proper return type here */
	getBookingRequest: () => TGetBookingRequestReturn;
	onPaymentCapture: () => void;
	isReserveNowPayLaterSelected?: boolean;
	shouldRedirectToRetryPage?: boolean;
	resetBookingResponseOnError?: boolean;
	isPayNowPaymentPage?: boolean;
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
	getBookingRequest,
	onPaymentCapture,
	isReserveNowPayLaterSelected,
	shouldRedirectToRetryPage,
	resetBookingResponseOnError,
	isPayNowPaymentPage = false,
}: TAdyenPaymentFields) => {
	const [activeField, switchActiveField] = useState(null);
	const [brand, setBrand] = useState('');
	const [cardHolderNameError, setCardHolderNameError] = useState(null);
	const [adyenFieldErrors, setAdyenFieldErrors] = useState(initialErrorState);
	const [validityInfo, setValidityInfo] = useState(initialValidityState);
	const [isCardNumberFieldEmpty, setCardNumberEmptyState] = useState(true);
	const [isExpiryFieldEmpty, setExpiryEmptyState] = useState(true);
	const [isCVVFieldEmpty, setCVVEmptyState] = useState(true);
	const encryptedCardNumberTrackedRef = useRef(false);
	const encryptedSecurityCodeTrackedRef = useRef(false);
	const encryptedExpiryDateTrackedRef = useRef(false);
	const [isChallengeModalOpen, setIsChallengeModalOpen] = useState(false);
	const { id, booking } = useBookingState();

	const isActiveCardNumberField =
		activeField === ADYEN.FIELD_TYPE.CARD_NUMBER;
	const isActiveExpiryField = activeField === ADYEN.FIELD_TYPE.EXPIRY_DATE;
	const isActiveCVVField = activeField === ADYEN.FIELD_TYPE.CVV;
	const customFormWrapperWidth = !isMobile ? '62%' : null;
	const dispatch = useDispatch();

	const { cardCurrencyChargeExperiment } = useCardCurrencyCharge({
		skipExperimentTracking: true,
	});

	const isUnderCardCurrencyChargeExperimentRef = useRef(
		!!cardCurrencyChargeExperiment,
	);

	const componentMountTimeRef = useRef<number>(performance.now());

	// Error tracking for all payment fields
	useCardPaymentFieldErrorTracking({
		cardNumberFieldError: adyenFieldErrors[ADYEN.FIELD_TYPE.CARD_NUMBER],
		expiryFieldError: adyenFieldErrors[ADYEN.FIELD_TYPE.EXPIRY_DATE],
		cvvFieldError: adyenFieldErrors[ADYEN.FIELD_TYPE.CVV],
		cardHolderNameError,
		cardHolderName: paymentCard.cardHolderName,
	});

	useEffect(() => {
		isUnderCardCurrencyChargeExperimentRef.current =
			!!cardCurrencyChargeExperiment;
	}, [cardCurrencyChargeExperiment]);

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
					selectedPaymentTime: isReserveNowPayLaterSelected
						? SELECTED_PAYMENT_TIME_OPTIONS.RNPL
						: SELECTED_PAYMENT_TIME_OPTIONS.PAY_NOW,
				});
			}

			setCardHolderNameError(
				// @ts-ignore-next-line. To be fixed by the code owner
				hasCardHolderNameError ? strings.CARD_HOLDER_NAME_ERROR : null,
			);
		}
	}, [
		cardHolderName?.length,
		forceValidate,
		isReserveNowPayLaterSelected,
		paymentGateway,
	]);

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
				selectedPaymentTime: isReserveNowPayLaterSelected
					? SELECTED_PAYMENT_TIME_OPTIONS.RNPL
					: SELECTED_PAYMENT_TIME_OPTIONS.PAY_NOW,
			});
			trackingRef.current = true;
		}

		if (!hasValidFieldValue) {
			trackingRef.current = false;
		}
	};

	const setIsFieldEmpty = (arg: any) => {
		const {
			encryptedCardNumber,
			encryptedExpiryMonth,
			encryptedExpiryYear,
			encryptedSecurityCode,
		} = arg.data.paymentMethod;
		const {
			encryptedExpiryDate,
			encryptedSecurityCode: encryptedSecurityCodeError,
		} = arg.errors;

		setCardNumberEmptyState(!encryptedCardNumber && !Error);
		setExpiryEmptyState(
			!encryptedExpiryMonth &&
				!encryptedExpiryYear &&
				!encryptedExpiryDate,
		);
		setCVVEmptyState(!encryptedSecurityCode && !encryptedSecurityCodeError);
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
				selectedPaymentTime: isReserveNowPayLaterSelected
					? SELECTED_PAYMENT_TIME_OPTIONS.RNPL
					: SELECTED_PAYMENT_TIME_OPTIONS.PAY_NOW,
			});
			encryptedExpiryDateTrackedRef.current = true;
		}

		if (!hasValidExpiryValue) {
			encryptedExpiryDateTrackedRef.current = false;
		}
	};

	const handleChange = (props: any) => {
		const { errors, valid, isValid, data } = props;
		if (!booking?.browserInfo) {
			dispatch(
				setBookingBrowserInfo({
					id,
					browserInfo: data?.browserInfo,
				}),
			);
		}
		const isIsValidObjectAvailable = isNonEmptyObject(valid);
		setIsFieldEmpty(props);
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

	const { fetchAndUpdateBreakupStore } = useFetchAndUpdateBreakupStore({
		skipFetchBreakup: isPayNowPaymentPage,
	});

	const storeBinValue = ({ binValue }: any) => {
		if (binValue.length === CARD_BIN_LENGTH) {
			onCardFirst6Change(binValue);
		}
		dispatch(setCardBin(binValue));
	};

	const storeFieldValue = ({
		valid,
		encryptedFieldName,
		endDigits,
		blob,
	}: {
		valid: boolean;
		encryptedFieldName: string;
		endDigits: string;
		blob: string;
	}) => {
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

		if (
			encryptedFieldName === ADYEN.FIELD_TYPE.CARD_NUMBER &&
			isUnderCardCurrencyChargeExperimentRef.current
		) {
			fetchAndUpdateBreakupStore();
		}
	};

	const onAdyenCardReady = () => {
		const loadTime = performance.now() - componentMountTimeRef.current;
		trackEvent({
			eventName: 'Payment Field Iframe Loaded',
			[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: PAYMENT_METHOD.CARD,
			[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]:
				PAYMENT_GATEWAY_TYPE.ADYEN,
			[ANALYTICS_PROPERTIES.LOAD_TIME]: loadTime,
		});
	};

	useEffect(() => {
		const callback = () => {
			setIsChallengeModalOpen(true);
		};
		subscribeEvent(customEvents.ADTEN_CHALLENGE_MODAL_OPEN, callback);

		return () =>
			unSubscribeEvent(customEvents.ADTEN_CHALLENGE_MODAL_OPEN, callback);
	}, []);

	useEffect(() => {
		const locale = (ADYEN.SUPPORTED_LOCALES[lang as keyof Object] ||
			ADYEN.SUPPORTED_LOCALES['en']) as unknown as string;

		const configuration = {
			locale,
			environment: getAdyenEnv(),
			clientKey,
			translations: {
				[locale as any]: isMobile
					? ADYEN.EMPTY_PLACEHOLDERS
					: ADYEN.PLACEHOLDER_LABELS,
			},
		};
		const customCardConfiguration = {
			styles: isMobile ? floatingLabelStyles : customAdyenStyles,
			onChange: handleChange,
			onFocus: onFieldFocus,
			onBrand: onBrandIdentification,
			onBinValue: storeBinValue,
			onFieldValid: storeFieldValue,
			onConfigSuccess: onAdyenCardReady,
			brands: ['mc', 'visa', 'amex', 'discover', 'diners', 'jcb', 'cup'],
		};
		const mountFields = async () => {
			const checkout = await AdyenCheckout(configuration);
			checkout
				?.create('securedfields', customCardConfiguration)
				?.mount('#adyen-payment-fields-wrapper');
		};
		mountFields();
	}, [lang]);

	const onCloseChallengeModal = () => {
		setIsChallengeModalOpen(false);
		dispatchEvent(customEvents.ADTEN_CHALLENGE_MODAL_CLOSE);
	};

	useEffect(() => {
		const getFieldErrorLabel = (fieldType: string) =>
			!validityInfo?.[fieldType]
				? adyenFieldErrors?.[fieldType] ||
				  getDefaultPaymentFieldErrorLabel(fieldType)
				: null;

		if (forceValidate) {
			validateCardHolderName();
			// @ts-ignore-next-line. To be fixed by the code owner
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

	if (isMobile) {
		const expiryLabel = `${strings.PMP_CARD_EXPIRY.title} (MM/YY)`;
		const cvvLabel = strings.PMP_CARD_CVV.title;
		const isColumnLayoutForExpiryAndCVV =
			expiryLabel.length > 16 || cvvLabel.length > 16;

		const expiryAndCVVField = (
			<>
				<FloatingPaymentField
					isActive={isActiveExpiryField}
					isEmpty={!isActiveExpiryField && isExpiryFieldEmpty}
					error={adyenFieldErrors[ADYEN.FIELD_TYPE.EXPIRY_DATE]}
					label={expiryLabel}
				>
					<div data-cse={ADYEN.FIELD_TYPE.EXPIRY_DATE} />
				</FloatingPaymentField>
				<FloatingPaymentField
					isActive={isActiveCVVField}
					isEmpty={!isActiveCVVField && isCVVFieldEmpty}
					error={adyenFieldErrors[ADYEN.FIELD_TYPE.CVV]}
					label={cvvLabel}
					showBrandIcon
					brand='hobrandcvv'
				>
					<div data-cse={ADYEN.FIELD_TYPE.CVV} />
				</FloatingPaymentField>
			</>
		);

		return (
			<>
				<PaymentFieldLayout id='adyen-payment-fields-wrapper'>
					<FloatingPaymentField
						isActive={isActiveCardNumberField}
						isEmpty={
							!isActiveCardNumberField && isCardNumberFieldEmpty
						}
						error={adyenFieldErrors[ADYEN.FIELD_TYPE.CARD_NUMBER]}
						label={strings.PMP_CARD_NUMBER.title}
						showBrandIcon
						brand={brand}
					>
						<div data-cse={ADYEN.FIELD_TYPE.CARD_NUMBER} />
					</FloatingPaymentField>
					{isColumnLayoutForExpiryAndCVV ? (
						expiryAndCVVField
					) : (
						<ExpiryAndCVVContainer>
							{expiryAndCVVField}
						</ExpiryAndCVVContainer>
					)}
					<FloatingTextField
						title={strings.PMP_HOLDER_NAME.title}
						error={cardHolderNameError}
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
					<SecurityWrapper>
						<div> {strings.PMPCMN_CARD_SECURE_TEXT}</div>
						<Image
							fit='contain'
							style={{ width: 250 }}
							src={getImgixUrl({
								url: SECURITY_COMPLIANCE_SVG,
								height: 16,
								quality: 70,
							})}
							alt={strings.PBTI_DESC_1}
						/>
					</SecurityWrapper>
				</PaymentFieldLayout>
				<Conditional if={isChallengeModalOpen}>
					<ChallengeModal
						onClose={onCloseChallengeModal}
						id={id}
						publicKey={clientKey}
						lang={lang}
						getBookingRequest={getBookingRequest}
						onPaymentCapture={onPaymentCapture}
						isMobile
						shouldRedirectToRetryPage={shouldRedirectToRetryPage}
						resetBookingResponseOnError={
							resetBookingResponseOnError
						}
					/>
				</Conditional>
			</>
		);
	}

	return (
		<div id='adyen-payment-fields-wrapper'>
			<FormWrapper>
				<div className={FormInputsContainerStyles}>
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
									title={<CvvTooltip />}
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
				</div>
			</FormWrapper>

			<div>
				<SecurityTextWrapper>
					<Text
						className={'block'}
						typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
						color={colors.GREY['44']}
					>
						{strings.PMPCMN_CARD_SECURE_TEXT}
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
					alt={strings.PBTI_DESC_1}
				/>
			</div>
			<Conditional if={isChallengeModalOpen}>
				<ChallengeModal
					onClose={onCloseChallengeModal}
					id={id}
					publicKey={clientKey}
					lang={lang}
					getBookingRequest={getBookingRequest}
					onPaymentCapture={onPaymentCapture}
					shouldRedirectToRetryPage={shouldRedirectToRetryPage}
					resetBookingResponseOnError={resetBookingResponseOnError}
				/>
			</Conditional>
		</div>
	);
};

export default AdyenPaymentFields;
