import { Fragment, memo } from 'react';
import { useWatch } from 'react-hook-form';

import { Box, Text } from '@headout/eevee';
import { FormField } from '@headout/eevee/form';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { getUserFieldSubText } from 'Utils/bookingUtils';
import PlatformUtils from 'Utils/platformUtils';

import { FIELD_DATA_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { styles } from '../styles';
import type { MultiUserSchema, UserField } from '../types';
import { getUserFieldLabel, isEmailField } from '../utils/fieldUtils';
import { createValidationRules } from '../utils/validation';

import { ConfirmEmailField } from './ConfirmEmailField';
import { FieldRenderer } from './fieldRenderer';

interface PrimaryCustomerFormProps {
	schema: MultiUserSchema;
	showTitle: boolean;
	booking: any;
	hasRemainingCustomerFields?: boolean;
}

export const PrimaryCustomerForm = memo<PrimaryCustomerFormProps>(
	({ schema, showTitle, booking, hasRemainingCustomerFields }) => {
		const PRIMARY_PAX_INDEX = 0;
		const userSchema = schema[PRIMARY_PAX_INDEX] || {};
		const fieldEntries = Object.entries(userSchema);

		const values = useWatch();

		const isMobile = !PlatformUtils.isDesktop();

		return (
			<Box
				paddingX={isMobile ? 'space.16' : 'space.0'}
				className={
					hasRemainingCustomerFields
						? css({
								borderBottom: '6px solid rgb(248, 248, 248)',
								paddingBottom: 'space.20',
						  })
						: ''
				}
			>
				<Conditional if={showTitle}>
					<Text
						marginY={'space.16'}
						as='h2'
						textStyle={'heading.regular'}
					>
						{isMobile ? strings.LEAD_GUEST : strings.PRIMARY_GUEST}
					</Text>
				</Conditional>

				<Box
					className={
						isMobile
							? css({
									display: 'flex',
									flexDirection: 'column',
									gap: '12px',
							  })
							: styles.formGrid
					}
				>
					{fieldEntries.map(([fieldKey, fieldData]) => {
						if (
							fieldData.dataType ===
							FIELD_DATA_TYPE.PICKUP_LOCATION
						) {
							return null;
						}

						const typedFieldData = fieldData as UserField & {
							defaultValue: string;
							type: string;
						};

						const isEmailFieldType = isEmailField(typedFieldData);

						const subText = getUserFieldSubText({
							name: typedFieldData.name,
							userCountryCode: values.countryCode,
							description: typedFieldData.description,
						});

						const label = getUserFieldLabel(typedFieldData);

						const validationRules = createValidationRules(
							typedFieldData,
							PRIMARY_PAX_INDEX,
							fieldKey,
							schema,
							booking,
						);

						return (
							<Fragment key={fieldKey}>
								<FormField
									name={`userFields.${PRIMARY_PAX_INDEX}.${fieldKey}`}
									fieldId={
										typedFieldData.id?.toString() ||
										fieldKey
									}
									label={isMobile ? '' : label}
									required={typedFieldData.required}
									description={isMobile ? '' : subText}
									validationRules={validationRules}
								>
									{({
										field,
										fieldId,
										isRequired,
										error,
									}: {
										field: any;
										fieldId: string;
										isRequired: boolean;
										error: string | undefined;
									}) => (
										<FieldRenderer
											fieldData={typedFieldData}
											field={field}
											hasError={!!error}
											fieldId={fieldId}
											isRequired={isRequired}
											paxIndex={PRIMARY_PAX_INDEX}
											error={error}
											subText={subText}
											label={label}
											description={subText}
										/>
									)}
								</FormField>
								{isEmailFieldType && !isMobile && (
									<ConfirmEmailField
										fieldData={typedFieldData}
										paxIndex={PRIMARY_PAX_INDEX}
										emailFieldKey={fieldKey}
										booking={booking}
									/>
								)}
							</Fragment>
						);
					})}
				</Box>
			</Box>
		);
	},
);

PrimaryCustomerForm.displayName = 'PrimaryCustomerForm';
