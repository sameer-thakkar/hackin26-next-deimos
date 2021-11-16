import React from 'react';
import PropTypes from 'prop-types';
import { Container, ContainerItem, TextBlock as Text } from '@headout/aer';
import {
	getCustomPaymentFieldLabel,
	getPaymentMethodDisplayName,
	getPaymentOptions,
} from 'Utils/paymentUtils';
import { strings } from 'Constants/strings';
import SelectionDropdown from 'Components/desktop/selectionDropdown';
import AcceptedPaymentMethods from 'Components/common/acceptedPaymentMethods';
import Conditional from 'Components/common/conditional';
import { PAYMENT_METHOD_ICONS } from 'Constants/constants';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PaymentMethodSelection = ({
	selectedPaymentMethod,
	paymentMethodsInfo,
	onChange,
	setFieldValue,
	customFieldValues,
	forceValidate,
	sendPaymentOptionSelectionEvent,
	trackPaymentDetailsAdded,
}) => {
	const customFields = paymentMethodsInfo.find(
		({ paymentMethod }) => paymentMethod === selectedPaymentMethod,
	)?.customFields;

	React.useEffect(() => {
		const jsCustomFields = customFields?.toJS?.();
		const jsCustomFieldValues = customFieldValues?.toJS?.();
		const areAllFieldsSet =
			jsCustomFields?.length > 0 &&
			jsCustomFields?.every(
				({ id }) => jsCustomFieldValues?.[selectedPaymentMethod]?.[id],
			);
		if (areAllFieldsSet)
			trackPaymentDetailsAdded({ paymentMethod: selectedPaymentMethod });
	}, [
		customFieldValues,
		customFields,
		selectedPaymentMethod,
		trackPaymentDetailsAdded,
	]);

	let customFieldsSection;
	if (customFields?.length > 0) {
		customFieldsSection = customFields?.map(({ label, id, options }) => {
			const onFieldValueChange = value => {
				setFieldValue(selectedPaymentMethod, id, value);
			};
			const selectedFieldValue =
				customFieldValues?.get(selectedPaymentMethod)?.get(id) || '';
			return (
				<Container direction='col' tailwind='w-1/2 mt-4' key={id}>
					<Text
						tailwind='block'
						color={colors.GREY_DS.G2}
						typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
					>
						{label}
					</Text>
					<ContainerItem tailwind='relative mt-1'>
						<SelectionDropdown
							className='payment-custom-field'
							selectedValue={selectedFieldValue}
							selectedLabel={getCustomPaymentFieldLabel(
								options,
								selectedFieldValue,
							)}
							onChange={onFieldValueChange}
							options={options}
							forceValidate={forceValidate}
							sendPaymentOptionSelectionEvent={
								sendPaymentOptionSelectionEvent
							}
						/>
					</ContainerItem>
				</Container>
			);
		});
	}
	return (
		<Container direction='col' tailwind='mt-4'>
			<Text
				color={colors.GREY['44']}
				typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
				className='block'
			>
				{strings.CHECKOUT_PAGE.SELECT_PAYMENT_OPTION}
			</Text>
			<Container tailwind='mt-1'>
				<ContainerItem width='1/2' tailwind='relative'>
					<SelectionDropdown
						className='payment-method-selection'
						selectedValue={selectedPaymentMethod}
						selectedLabel={getPaymentMethodDisplayName(
							paymentMethodsInfo,
							selectedPaymentMethod,
						)}
						SelectedIcon={
							PAYMENT_METHOD_ICONS[selectedPaymentMethod]
						}
						onChange={onChange}
						options={getPaymentOptions(paymentMethodsInfo)}
						forceValidate={forceValidate}
						sendPaymentOptionSelectionEvent={
							sendPaymentOptionSelectionEvent
						}
					/>
				</ContainerItem>
				<ContainerItem width='1/2' tailwind='pl-1.5 items-center'>
					<AcceptedPaymentMethods />
				</ContainerItem>
			</Container>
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
	customFieldValues: PropTypes.object,
	forceValidate: PropTypes.bool,
};

export default PaymentMethodSelection;
