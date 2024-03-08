import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import Image from '@headout/aer/src/atoms/Image';
import Input from '@headout/aer/src/atoms/Input';
import Text from '@headout/aer/src/atoms/TextBlock';
import FormElement from '@headout/aer/src/molecules/FormElement';

import AcceptedCreditCards from 'Components/common/acceptedCreditCards';
import Conditional from 'Components/common/conditional';

import { trackPaymentFieldAdded } from 'Utils/analytics';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { identifyCardProvider, isValidCardNo } from 'Utils/paymentUtils';
import { formatErrorMessage } from 'Utils/validationUtils';

import {
	CARD_NUMBER_PLACEHOLDER,
	SECURITY_COMPLIANCE_SVG,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import amex from 'Static/svg/desktop/amex.svg';
import creditCVV from 'Static/svg/desktop/credit-cvv.svg';
import creditFront from 'Static/svg/desktop/credit-front.svg';
import diners from 'Static/svg/desktop/diners.svg';
import discover from 'Static/svg/desktop/discover.svg';
import mastercard from 'Static/svg/desktop/mastercard.svg';
import visa from 'Static/svg/desktop/visa.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import PaymentCardComponentBase from '../common/paymentCardComponent';

const FieldWrapper = styled.div<{ $width?: string }>`
	width: ${props => props.$width || '100%'};
	padding-right: 24px;
	position: relative;
`;

const Container = styled.div`
	display: flex;
	flex-direction: row;
`;

const FormContainer = styled(Container)`
	flex-direction: column;
	margin-top: 32px;
`;

const FormContainerItem = styled(Container)<{ $error: boolean }>`
	margin-bottom: ${({ $error }) => ($error ? '20px' : 0)};
`;

const CardGenericDetail = styled(Container)`
	flex-direction: column;
	width: 100%;
`;

const CardDetails = styled(Container)<{ $error: boolean }>`
	align-items: flex-end;
	margin-top: 40px;
	margin-bottom: ${({ $error }) => ($error ? '20px' : 0)};
`;

const CardDetailsColumnLayout = styled(CardDetails)<{ $error: boolean }>`
	flex-direction: column;
	align-items: flex-start;
	gap: ${({ $error }) => ($error ? '6rem' : '4rem')};
`;

const CardDetailsItem = styled(Container)`
	width: 50%;
`;

const CardDetailsCustomWidth = styled(Container)`
	width: 62%;
`;

const CardSensitiveDetail = styled(Container)`
	width: 100%;
	align-items: flex-end;
`;

const CardTypeItem = styled(Container)`
	margin-top: 32px;
`;

class PaymentCardComponentElements extends PaymentCardComponentBase {
	icon = creditFront;

	componentDidMount(): void {
		getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.RESTRUCTURED_PAY_VIA_CARD_FIELDS,
			this.props.hsid,
			true,
		);
	}

	setPaymentCardIcon(number: any) {
		const cardProvider = identifyCardProvider(number);
		if (cardProvider === 'visa') {
			this.icon = visa;
		} else if (cardProvider === 'mastercard') {
			this.icon = mastercard;
		} else if (cardProvider === 'diners') {
			this.icon = diners;
		} else if (cardProvider === 'amex') {
			this.icon = amex;
		} else if (cardProvider === 'discover') {
			this.icon = discover;
		} else {
			this.icon = creditFront;
		}
	}

	validateCardHolderName = () => {
		const { cardHolderName } = this.props.paymentCard;

		if (cardHolderName?.length < 1 && !this.props.forceValidate) {
			(this as any).cardHolderError = null;
			this.forceUpdate();
			return;
		}

		(this as any).cardHolderError =
			cardHolderName?.length < 1
				? formatErrorMessage(strings.CARD_HOLDER_NAME_ERROR)
				: null;

		if (!(this as any).cardHolderError) {
			trackPaymentFieldAdded({
				fieldName: 'Card Holder Name',
				paymentType: 'CARD',
				paymentGateway: this.props.paymentGateway,
				paymentGatewayType: this.props.paymentGatewayType,
			});
		}

		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	validateCardNo = () => {
		const { cardNumber } = this.props.paymentCard;

		if (cardNumber?.length < 1 && !this.props.forceValidate) {
			(this as any).cardError = null;
			this.forceUpdate();
			return;
		}

		(this as any).cardError = !isValidCardNo(cardNumber)
			? strings.CPUD_ENTER_VALID_CARD
			: null;

		if (!(this as any).cardError) {
			trackPaymentFieldAdded({
				fieldName: 'Card Number',
				paymentType: 'CARD',
				paymentGateway: this.props.paymentGateway,
				paymentGatewayType: this.props.paymentGatewayType,
			});
		}

		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	validateCardCVV = () => {
		const { cvv } = this.props.paymentCard;
		if (cvv?.length < 1 && !this.props.forceValidate) {
			(this as any).cardCVVError = null;
			this.forceUpdate();
			return;
		}

		(this as any).cardCVVError =
			cvv?.length < 3 ? strings.CPUD_MIN_CVV_ERROR : null;

		if (!(this as any).cardCVVError) {
			trackPaymentFieldAdded({
				fieldName: 'CVV',
				paymentType: 'CARD',
				paymentGateway: this.props.paymentGateway,
				paymentGatewayType: this.props.paymentGatewayType,
			});
		}

		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	validateCardExpiry = () => {
		const { month, year } = this.props.paymentCard;
		const d = new Date();
		const currentYear = d.getFullYear();
		const customCurrentYear = Number(currentYear.toString().substr(-2));
		const customMonth = d.getMonth() + 1;
		if (
			month?.length < 1 &&
			year?.length < 1 &&
			!this.props.forceValidate
		) {
			(this as any).cardExpiryError = null;
			this.forceUpdate();
			return;
		}

		// Valid Current Year
		if (
			Number(month) < 1 ||
			Number(month) > 12 ||
			Number(year) < customCurrentYear ||
			(Number(month) < customMonth && Number(year) === customCurrentYear)
		) {
			(this as any).cardExpiryError = strings.CPUD_EXPIRED_CARD_ERROR;
		} else {
			(this as any).cardExpiryError = null;
		}

		if (!(this as any).cardExpiryError) {
			trackPaymentFieldAdded({
				fieldName: 'Expiry',
				paymentType: 'CARD',
				paymentGateway: this.props.paymentGateway,
				paymentGatewayType: this.props.paymentGatewayType,
			});
		}

		if (!this.props.forceValidate) {
			this.forceUpdate();
		}
	};

	render() {
		const {
			paymentCard,
			supportedPaymentMethods = [],
			forceValidate,
			hsid,
		} = this.props;
		const { cardHolderName, cvv } = paymentCard;

		if (forceValidate) {
			this.validateCardHolderName();
			this.validateCardNo();
			this.validateCardCVV();
			this.validateCardExpiry();
		}

		const expiryText = this.getExpiryText();
		const restructuredPayViaCardExperiment = getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.RESTRUCTURED_PAY_VIA_CARD_FIELDS,
			hsid,
			true,
		);

		if (
			restructuredPayViaCardExperiment ===
			VARIANTS.SHOW_RESTRUCTURED_CARD_FIELD
		) {
			return (
				<>
					<FormContainer>
						<FormContainerItem $error={(this as any).cardError}>
							<FormElement
								size='full'
								title={strings.PMP_CARD_NUMBER.title}
								error={(this as any).cardError}
								noSubtitle
							>
								<CardGenericDetail>
									<Container>
										<FieldWrapper $width='62%'>
											<Input
												placeholder={
													CARD_NUMBER_PLACEHOLDER
												}
												size='full'
												id='credit-card-number'
												className='card-number-field'
												handleBlur={this.validateCardNo}
												handleChange={
													this.handleCardNumberChange
												}
												value={this.getCardNumberText()}
												maxLength={19}
												icon={this.icon}
												tailwind={`fs-block ${
													(this as any).cardError
														? 'border-rhapsody focus:border-rhapsody'
														: ''
												}`}
												autoComplete='cc-number'
												data-clarity-mask='True'
											/>
										</FieldWrapper>
									</Container>
								</CardGenericDetail>
							</FormElement>
						</FormContainerItem>

						<CardDetailsColumnLayout
							$error={
								(this as any).cardHolderError ||
								(this as any).cardExpiryError ||
								(this as any).cardCVVError
							}
						>
							<CardDetailsCustomWidth>
								<CardSensitiveDetail>
									<FieldWrapper>
										<FormElement
											size='full'
											title={
												strings.PMP_CARD_EXPIRY.title
											}
											error={
												(this as any).cardExpiryError
											}
											noSubtitle
										>
											<Input
												placeholder={
													strings.PMP_CARD_EXPIRY.hint
												}
												size='full'
												label={
													strings.PMP_CARD_EXPIRY
														.title
												}
												maxLength={5}
												id='credit-card-expiry'
												className='card-expiry-field'
												value={expiryText}
												tailwind={`fs-block ${
													(this as any)
														.cardExpiryError
														? 'border-rhapsody'
														: ''
												}`}
												handleChange={
													this.onExpiryChange
												}
												handleBlur={
													this.validateCardExpiry
												}
												autoComplete='cc-exp'
												data-clarity-mask='True'
											/>
										</FormElement>
									</FieldWrapper>

									<FieldWrapper>
										<FormElement
											size='full'
											title={strings.PMP_CARD_CVV.title}
											error={(this as any).cardCVVError}
											noSubtitle
										>
											<Input
												placeholder=''
												size='full'
												id='credit-card-cvv'
												className='card-cvv-field'
												label={
													strings.PMP_CARD_CVV.title
												}
												handleChange={this.onCVVChange}
												value={cvv}
												handleBlur={
													this.validateCardCVV
												}
												maxLength={4}
												tailwind={`fs-block ${
													(this as any).cardCVVError
														? 'border-rhapsody'
														: ''
												}`}
												icon={creditCVV}
												autoComplete='cc-csc'
												data-clarity-mask='True'
											/>
										</FormElement>
									</FieldWrapper>
								</CardSensitiveDetail>
							</CardDetailsCustomWidth>
							<CardDetailsCustomWidth>
								<FormElement
									size='full'
									title={strings.PMP_HOLDER_NAME.title}
									error={(this as any).cardHolderError}
									noSubtitle
								>
									<CardGenericDetail>
										<Container>
											<FieldWrapper>
												<Input
													size='full'
													id='credit-card-name'
													handleChange={
														this
															.onCardHolderNameChange
													}
													value={cardHolderName}
													placeholder={cardHolderName}
													handleBlur={
														this
															.validateCardHolderName
													}
													tailwind={`fs-block ${
														(this as any)
															.cardHolderError
															? 'border-rhapsody'
															: ''
													}`}
													autoComplete='cc-name'
													noSubtitle
													data-clarity-mask='True'
												/>
											</FieldWrapper>
										</Container>
									</CardGenericDetail>
								</FormElement>
							</CardDetailsCustomWidth>
						</CardDetailsColumnLayout>

						<Conditional if={supportedPaymentMethods.length <= 1}>
							<CardTypeItem>
								<AcceptedCreditCards />
							</CardTypeItem>
						</Conditional>

						<CardTypeItem data-manas='true'>
							<Text
								className={'block'}
								typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
								color={colors.GREY['44']}
							>
								{strings.PMPCMN_CARD_SECURE_TEXT}
							</Text>
						</CardTypeItem>
					</FormContainer>

					<Container>
						<Image
							fit='contain'
							style={{ width: 250 }}
							tailwind='mt-2'
							alt='security compliance SVG'
							src={getImgixUrl({
								url: SECURITY_COMPLIANCE_SVG,
								height: 16,
								quality: 70,
							})}
						/>
					</Container>
				</>
			);
		}

		return (
			<>
				<FormContainer>
					<FormContainerItem $error={(this as any).cardHolderError}>
						<FormElement
							size='full'
							title={strings.PMP_HOLDER_NAME.title}
							error={(this as any).cardHolderError}
							noSubtitle
						>
							<CardGenericDetail>
								<Container>
									<FieldWrapper $width='50%'>
										<Input
											size='full'
											id='credit-card-name'
											handleChange={
												this.onCardHolderNameChange
											}
											value={cardHolderName}
											placeholder={cardHolderName}
											handleBlur={
												this.validateCardHolderName
											}
											tailwind={`fs-block ${
												(this as any).cardHolderError
													? 'border-rhapsody'
													: ''
											}`}
											autoComplete='cc-name'
											noSubtitle
											data-clarity-mask='True'
										/>
									</FieldWrapper>
								</Container>
							</CardGenericDetail>
						</FormElement>
					</FormContainerItem>

					<CardDetails
						$error={
							(this as any).cardError ||
							(this as any).cardExpiryError ||
							(this as any).cardCVVError
						}
					>
						<CardDetailsItem>
							<FormElement
								size='full'
								title={strings.PMP_CARD_NUMBER.title}
								error={(this as any).cardError}
								noSubtitle
							>
								<CardGenericDetail>
									<Container>
										<FieldWrapper>
											<Input
												placeholder={
													CARD_NUMBER_PLACEHOLDER
												}
												size='full'
												id='credit-card-number'
												className='card-number-field'
												handleBlur={this.validateCardNo}
												handleChange={
													this.handleCardNumberChange
												}
												value={this.getCardNumberText()}
												maxLength={19}
												icon={this.icon}
												tailwind={`fs-block ${
													(this as any).cardError
														? 'border-rhapsody focus:border-rhapsody'
														: ''
												}`}
												autoComplete='cc-number'
												data-clarity-mask='True'
											/>
										</FieldWrapper>
									</Container>
								</CardGenericDetail>
							</FormElement>
						</CardDetailsItem>

						<CardDetailsItem>
							<CardSensitiveDetail>
								<FieldWrapper>
									<FormElement
										size='full'
										title={strings.PMP_CARD_EXPIRY.title}
										error={(this as any).cardExpiryError}
										noSubtitle
									>
										<Input
											placeholder={
												strings.PMP_CARD_EXPIRY.hint
											}
											size='full'
											label={
												strings.PMP_CARD_EXPIRY.title
											}
											maxLength={5}
											id='credit-card-expiry'
											className='card-expiry-field'
											value={expiryText}
											tailwind={`fs-block ${
												(this as any).cardExpiryError
													? 'border-rhapsody'
													: ''
											}`}
											handleChange={this.onExpiryChange}
											handleBlur={this.validateCardExpiry}
											autoComplete='cc-exp'
											data-clarity-mask='True'
										/>
									</FormElement>
								</FieldWrapper>

								<FieldWrapper>
									<FormElement
										size='full'
										title={strings.PMP_CARD_CVV.title}
										error={(this as any).cardCVVError}
										noSubtitle
									>
										<Input
											placeholder=''
											size='full'
											id='credit-card-cvv'
											className='card-cvv-field'
											label={strings.PMP_CARD_CVV.title}
											handleChange={this.onCVVChange}
											value={cvv}
											handleBlur={this.validateCardCVV}
											maxLength={4}
											tailwind={`fs-block ${
												(this as any).cardCVVError
													? 'border-rhapsody'
													: ''
											}`}
											icon={creditCVV}
											autoComplete='cc-csc'
											data-clarity-mask='True'
										/>
									</FormElement>
								</FieldWrapper>
							</CardSensitiveDetail>
						</CardDetailsItem>
					</CardDetails>

					<Conditional if={supportedPaymentMethods.length <= 1}>
						<CardTypeItem>
							<AcceptedCreditCards />
						</CardTypeItem>
					</Conditional>

					<CardTypeItem data-manas='true'>
						<Text
							className={'block'}
							typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
							color={colors.GREY['44']}
						>
							{strings.PMPCMN_CARD_SECURE_TEXT}
						</Text>
					</CardTypeItem>
				</FormContainer>

				<Container>
					<Image
						fit='contain'
						style={{ width: 250 }}
						tailwind='mt-2'
						alt='security compliance SVG'
						src={getImgixUrl({
							url: SECURITY_COMPLIANCE_SVG,
							height: 16,
							quality: 70,
						})}
					/>
				</Container>
			</>
		);
	}
}

const connectPaymentCardComponent = connect(
	mapStateToProps,
	mapDispatchToProps,
);

const createTermsOfUsePage = (comp: any) => connectPaymentCardComponent(comp);

const PaymentCardComponent = withRouter(
	createTermsOfUsePage(PaymentCardComponentElements),
);

export default PaymentCardComponent;
