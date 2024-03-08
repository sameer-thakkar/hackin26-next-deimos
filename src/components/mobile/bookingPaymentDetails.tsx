import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import Image from '@headout/aer/src/atoms/Image';
import Input from '@headout/aer/src/atoms/Input';
import Text from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';
import ContainerItem from '@headout/aer/src/layout/ContainerItem';
import FormElement from '@headout/aer/src/molecules/FormElement';

import { CheckoutFieldType } from 'Components/common/paymentFields/interface';

import { trackPaymentFieldAdded } from 'Utils/analytics';
import { getDefaultPaymentFieldErrorLabel } from 'Utils/cardUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { identifyCardProvider, isValidCardNo } from 'Utils/paymentUtils';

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

const CVVFieldWrapper = styled.div`
	width: 50%;
	padding-left: 12px;
`;

class BookingPaymentDetailsElements extends PaymentCardComponentBase {
	icon = creditFront;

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

	componentDidMount(): void {
		getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.RESTRUCTURED_PAY_VIA_CARD_FIELDS,
			this.props.hsid,
			true,
		);
	}

	validateCardHolderName = () => {
		const { cardHolderName } = this.props.paymentCard;

		if (cardHolderName.length < 1 && !this.props.forceValidate) {
			(this as any).cardHolderError = null;
			this.forceUpdate();
			return;
		}

		(this as any).cardHolderError =
			cardHolderName.length < 1 ? strings.CARD_HOLDER_NAME_ERROR : null;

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

		if (cardNumber.length < 1 && !this.props.forceValidate) {
			(this as any).cardError = null;
			this.forceUpdate();
			return;
		}

		(this as any).cardError = !isValidCardNo(cardNumber)
			? getDefaultPaymentFieldErrorLabel(CheckoutFieldType.CARD_NUMBER)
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
		if (cvv.length < 1 && !this.props.forceValidate) {
			(this as any).cardCVVError = null;
			this.forceUpdate();
			return;
		}

		(this as any).cardCVVError =
			cvv.length < 3
				? getDefaultPaymentFieldErrorLabel(CheckoutFieldType.CVV)
				: null;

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
		const customMonth = d.getMonth();

		if (month.length < 1 && year.length < 1 && !this.props.forceValidate) {
			(this as any).cardExpiryError = null;
			this.forceUpdate();
			return;
		}

		// Valid Current Year
		if (
			Number(month) < 1 ||
			Number(month) > 12 ||
			Number(year) < customCurrentYear
		) {
			(this as any).cardExpiryError = getDefaultPaymentFieldErrorLabel(
				CheckoutFieldType.EXPIRY_DATE,
			);
		} else if (
			Number(month) < customMonth &&
			Number(year) === customCurrentYear
		) {
			(this as any).cardExpiryError = getDefaultPaymentFieldErrorLabel(
				CheckoutFieldType.EXPIRY_DATE,
			);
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
		const { paymentCard, forceValidate, hsid } = this.props;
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
					<Container tailwind='mt-4' direction='col'>
						<ContainerItem
							tailwind={(this as any).cardError ? 'mb-6' : 'mb-3'}
						>
							<FormElement
								size='full'
								title={strings.PMP_CARD_NUMBER.title}
								error={(this as any).cardError}
								noSubtitle
							>
								<Input
									className={`card-number-field ${
										(this as any).cardError
											? 'input-error'
											: ''
									}`}
									placeholder={CARD_NUMBER_PLACEHOLDER}
									size='full'
									id='credit-card-number'
									pattern='[0-9\s]{13,19}'
									type='tel'
									handleBlur={this.validateCardNo}
									handleChange={this.handleCardNumberChange}
									value={this.getCardNumberText()}
									maxLength={19}
									icon={this.icon}
									tailwind={`fs-block ${
										(this as any).cardError
											? 'border-rhapsody focus:border-rhapsody'
											: ''
									}`}
									autoComplete='cc-number'
								/>
							</FormElement>
						</ContainerItem>
						<ContainerItem
							tailwind={
								(this as any).cardExpiryError ||
								(this as any).cardCVVError
									? 'mb-5'
									: 'mb-1.5'
							}
						>
							<Container
								size='full'
								tailwind='w-full 2 mb-2 fs-block'
								align='end'
							>
								<ContainerItem width='1/2' tailwind='relative'>
									<FormElement
										size='full'
										title={strings.PMP_CARD_EXPIRY.title}
										error={(this as any).cardExpiryError}
										tailwind='relative-payment-card-component'
										noSubtitle
									>
										<Input
											className={`card-expiry-field ${
												(this as any).cardExpiryError
													? 'input-error'
													: ''
											}`}
											placeholder={
												strings.PMP_CARD_EXPIRY.hint
											}
											type='tel'
											size='full'
											label={
												strings.PMP_CARD_EXPIRY.title
											}
											maxLength={5}
											id='credit-card-expiry'
											value={expiryText}
											tailwind={`fs-block ${
												(this as any).cardExpiryError
													? 'border-rhapsody'
													: ''
											}`}
											handleChange={this.onExpiryChange}
											handleBlur={this.validateCardExpiry}
											autoComplete='cc-exp'
										/>
									</FormElement>
								</ContainerItem>

								<CVVFieldWrapper>
									<FormElement
										size='full'
										title={strings.PMP_CARD_CVV.title}
										error={(this as any).cardCVVError}
										noSubtitle
									>
										<Input
											className={`card-cvv-field ${
												(this as any).cardCVVError
													? 'input-error'
													: ''
											}`}
											placeholder=''
											size='full'
											type='tel'
											id='credit-card-cvv'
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
										/>
									</FormElement>
								</CVVFieldWrapper>
							</Container>
						</ContainerItem>
						<ContainerItem
							tailwind={
								(this as any).cardHolderError ? 'mb-6' : 'mb-3'
							}
						>
							<FormElement
								size='full'
								title={strings.PMP_HOLDER_NAME.title}
								error={(this as any).cardHolderError}
								noSubtitle
							>
								<Container tailwind='w-full' direction='col'>
									<ContainerItem>
										<Input
											className={
												(this as any).cardHolderError
													? 'input-error'
													: ''
											}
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
										/>
									</ContainerItem>
								</Container>
							</FormElement>
						</ContainerItem>

						<ContainerItem>
							<Text
								className={'block'}
								typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
								color={colors.GREY['44']}
							>
								{strings.PMPCMN_CARD_SECURE_TEXT}
							</Text>
						</ContainerItem>
					</Container>

					<Container>
						<Image
							fit='contain'
							style={{ width: 250 }}
							tailwind='mt-2'
							alt='security compliance SVG'
							src={getImgixUrl({
								url: SECURITY_COMPLIANCE_SVG,
								height: 16,
								quality: 50,
							})}
						/>
					</Container>
				</>
			);
		}

		return (
			<>
				<Container tailwind='mt-4' direction='col'>
					<ContainerItem
						tailwind={
							(this as any).cardHolderError ? 'mb-6' : 'mb-3'
						}
					>
						<FormElement
							size='full'
							title={strings.PMP_HOLDER_NAME.title}
							error={(this as any).cardHolderError}
							noSubtitle
						>
							<Container tailwind='w-full' direction='col'>
								<ContainerItem>
									<Input
										className={
											(this as any).cardHolderError
												? 'input-error'
												: ''
										}
										size='full'
										id='credit-card-name'
										handleChange={
											this.onCardHolderNameChange
										}
										value={cardHolderName}
										placeholder={cardHolderName}
										handleBlur={this.validateCardHolderName}
										tailwind={`fs-block ${
											(this as any).cardHolderError
												? 'border-rhapsody'
												: ''
										}`}
										autoComplete='cc-name'
										noSubtitle
									/>
								</ContainerItem>
							</Container>
						</FormElement>
					</ContainerItem>

					<ContainerItem
						tailwind={(this as any).cardError ? 'mb-6' : 'mb-3'}
					>
						<FormElement
							size='full'
							title={strings.PMP_CARD_NUMBER.title}
							error={(this as any).cardError}
							noSubtitle
						>
							<Input
								className={`card-number-field ${
									(this as any).cardError ? 'input-error' : ''
								}`}
								placeholder={CARD_NUMBER_PLACEHOLDER}
								size='full'
								id='credit-card-number'
								pattern='[0-9\s]{13,19}'
								type='tel'
								handleBlur={this.validateCardNo}
								handleChange={this.handleCardNumberChange}
								value={this.getCardNumberText()}
								maxLength={19}
								icon={this.icon}
								tailwind={`fs-block ${
									(this as any).cardError
										? 'border-rhapsody focus:border-rhapsody'
										: ''
								}`}
								autoComplete='cc-number'
							/>
						</FormElement>
					</ContainerItem>

					<ContainerItem
						tailwind={
							(this as any).cardExpiryError ||
							(this as any).cardCVVError
								? 'mb-5'
								: 'mb-1.5'
						}
					>
						<Container
							size='full'
							tailwind='w-full 2 mb-2 fs-block'
							align='end'
						>
							<ContainerItem width='1/2' tailwind='relative'>
								<FormElement
									size='full'
									title={strings.PMP_CARD_EXPIRY.title}
									error={(this as any).cardExpiryError}
									tailwind='relative-payment-card-component'
									noSubtitle
								>
									<Input
										className={`card-expiry-field ${
											(this as any).cardExpiryError
												? 'input-error'
												: ''
										}`}
										placeholder={
											strings.PMP_CARD_EXPIRY.hint
										}
										type='tel'
										size='full'
										label={strings.PMP_CARD_EXPIRY.title}
										maxLength={5}
										id='credit-card-expiry'
										value={expiryText}
										tailwind={`fs-block ${
											(this as any).cardExpiryError
												? 'border-rhapsody'
												: ''
										}`}
										handleChange={this.onExpiryChange}
										handleBlur={this.validateCardExpiry}
										autoComplete='cc-exp'
									/>
								</FormElement>
							</ContainerItem>

							<CVVFieldWrapper>
								<FormElement
									size='full'
									title={strings.PMP_CARD_CVV.title}
									error={(this as any).cardCVVError}
									noSubtitle
								>
									<Input
										className={`card-cvv-field ${
											(this as any).cardCVVError
												? 'input-error'
												: ''
										}`}
										placeholder=''
										size='full'
										type='tel'
										id='credit-card-cvv'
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
									/>
								</FormElement>
							</CVVFieldWrapper>
						</Container>
					</ContainerItem>

					<ContainerItem>
						<Text
							className={'block'}
							typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
							color={colors.GREY['44']}
						>
							{strings.PMPCMN_CARD_SECURE_TEXT}
						</Text>
					</ContainerItem>
				</Container>

				<Container>
					<Image
						fit='contain'
						style={{ width: 250 }}
						tailwind='mt-2'
						alt='security compliance SVG'
						src={getImgixUrl({
							url: SECURITY_COMPLIANCE_SVG,
							height: 16,
							quality: 50,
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

const BookingPaymentDetails = withRouter(
	createTermsOfUsePage(BookingPaymentDetailsElements),
);

export default BookingPaymentDetails;
