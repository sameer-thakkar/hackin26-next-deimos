import React from 'react';
import PropTypes from 'prop-types';
import { Container, ContainerItem, TextBlock as Text } from '@headout/aer';
import {
	getCustomPaymentFieldLabel,
	getPaymentMethodDisplayName,
	getPaymentOptions,
} from 'Utils/paymentUtils';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import { PAYMENT_METHOD_ICONS } from 'Constants/constants';
import SelectionModal from 'Components/mobile/selectionModal';
import AcceptedPaymentMethods from 'Components/common/acceptedPaymentMethods';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PaymentMethodSelection = ({
	selectedPaymentMethod,
	paymentMethodsInfo,
	onChange,
	setFieldValue,
	forceValidate,
	customFieldValues,
	toggleBookButton,
}) => {
	const paymentOptions = getPaymentOptions(paymentMethodsInfo)?.map(
		({ value, label, Icon }) => ({
			selectionCode: value,
			selectionText: label,
			Icon,
		}),
	);

	const customFields = paymentMethodsInfo.find(
		({ paymentMethod }) => paymentMethod === selectedPaymentMethod,
	)?.customFields;

	let customFieldsSection;
	if (customFields?.length > 0) {
		customFieldsSection = customFields?.map(({ label, id, options }) => {
			const onFieldValueChange = value => {
				setFieldValue(selectedPaymentMethod, id, value);
			};
			const selectedFieldValue =
				customFieldValues?.get(selectedPaymentMethod)?.get(id) || '';
			const selectionList = options?.map(({ value, label }) => ({
				selectionCode: value,
				selectionText: label,
			}));
			return (
				<Container direction='col' tailwind='w-full mt-4' key={id}>
					<Text
						color={colors.GREY['44']}
						typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
						className='block'
					>
						{label}
					</Text>
					<ContainerItem tailwind='relative mt-2'>
						<SelectionModal
							className='payment-custom-field'
							selectedValue={selectedFieldValue}
							selectedLabel={getCustomPaymentFieldLabel(
								options,
								selectedFieldValue,
							)}
							onChange={onFieldValueChange}
							options={selectionList}
							forceValidate={forceValidate}
							toggleBookButton={toggleBookButton}
							heading={label}
						/>
					</ContainerItem>
				</Container>
			);
		});
	}

	return (
		<Container direction='col' tailwind='w-full mt-2'>
			<Text
				color={colors.GREY['44']}
				typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
				className='block'
			>
				{strings.CHECKOUT_PAGE.SELECT_PAYMENT_OPTION}
			</Text>
			<ContainerItem tailwind='relative mt-1'>
				<SelectionModal
					className='payment-method-selection'
					selectedValue={selectedPaymentMethod}
					selectedLabel={getPaymentMethodDisplayName(
						paymentMethodsInfo,
						selectedPaymentMethod,
					)}
					SelectedIcon={PAYMENT_METHOD_ICONS[selectedPaymentMethod]}
					onChange={onChange}
					options={paymentOptions}
					forceValidate={forceValidate}
					toggleBookButton={toggleBookButton}
					heading={strings.CPPD_PAY_SECURE}
				/>
			</ContainerItem>
			<ContainerItem tailwind='mt-1'>
				<AcceptedPaymentMethods />
			</ContainerItem>
			<Conditional if={customFieldsSection}>
				{customFieldsSection}
			</Conditional>
		</Container>
	);
};

PaymentMethodSelection.propTypes = {
	selectedPaymentMethod: PropTypes.string,
	paymentMethodsInfo: PropTypes.array,
	onChange: PropTypes.func,
	setFieldValue: PropTypes.func,
	toggleBookButton: PropTypes.func,
	customFieldValues: PropTypes.object,
	forceValidate: PropTypes.bool,
};

export default PaymentMethodSelection;
