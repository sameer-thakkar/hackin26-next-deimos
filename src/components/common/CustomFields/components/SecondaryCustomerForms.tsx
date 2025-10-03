import { Fragment, memo } from 'react';

import { Box, Text } from '@headout/eevee';
import { FormField } from '@headout/eevee/form';
import { css } from '@headout/pixie/css';

import { getGuestList, getPriceProfile } from 'Utils/bookingUtils';
import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

import { styles } from '../styles';
import type { MultiUserSchema, UserField } from '../types';
import { isEmailField } from '../utils/fieldUtils';
import { createValidationRules } from '../utils/validation';

import { ConfirmEmailField } from './ConfirmEmailField';
import { FieldRenderer } from './fieldRenderer';

interface SecondaryCustomerFormsProps {
	schema: MultiUserSchema;
	booking: any;
	pricing: any;
}

export const SecondaryCustomerForms = memo<SecondaryCustomerFormsProps>(
	({ schema, booking, pricing }) => {
		const { selectionMap, groupSize } = booking;
		const priceProfile = getPriceProfile(pricing, booking);
		const guestList = getGuestList({
			priceProfile,
			selectionMap,
			groupSize,
		});

		const secondarySchemas = Object.entries(schema).filter(
			([paxIndex]) => Number(paxIndex) > 0,
		);

		if (secondarySchemas.length === 0) {
			return null;
		}

		const isMobile = !PlatformUtils.isDesktop();

		return (
			<Box
				paddingX={isMobile ? 'space.16' : 'space.0'}
				marginTop={isMobile ? '' : 'space.32'}
			>
				{secondarySchemas.map(([paxIndex, userSchema], index) => (
					<Box
						key={paxIndex}
						className={css({
							borderBottom:
								index === secondarySchemas.length - 1
									? 'none'
									: '6px solid rgb(248, 248, 248)',
							paddingBottom:
								index === secondarySchemas.length - 1
									? '0'
									: 'space.20',
						})}
					>
						<Text
							as='h2'
							marginTop={isMobile ? 'space.16' : 'space.32'}
							marginBottom={'space.16'}
							textStyle={'heading.regular'}
						>
							{guestList[Number(paxIndex)] ||
								strings.formatString(
									strings.GUEST_NUMBER,
									Number(paxIndex),
								)}
						</Text>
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
							{Object.entries(userSchema).map(
								([fieldKey, fieldData]) => {
									const typedFieldData =
										fieldData as UserField & {
											defaultValue: string;
											type: string;
										};

									const isEmailFieldType =
										isEmailField(typedFieldData);

									const validationRules =
										createValidationRules(
											typedFieldData,
											Number(paxIndex),
											fieldKey,
											schema,
											booking,
										);

									return (
										<Fragment key={fieldKey}>
											<FormField
												name={`userFields.${paxIndex}.${fieldKey}`}
												fieldId={
													typedFieldData.id?.toString() ||
													fieldKey
												}
												label={
													isMobile
														? ''
														: typedFieldData.displayName
												}
												required={
													typedFieldData.required
												}
												description={
													isMobile
														? ''
														: typedFieldData.description
												}
												validationRules={
													validationRules
												}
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
														fieldData={
															typedFieldData
														}
														field={field}
														hasError={!!error}
														fieldId={fieldId}
														errorId={error}
														isRequired={isRequired}
														paxIndex={Number(
															paxIndex,
														)}
														error={error}
														label={
															typedFieldData.displayName
														}
														description={
															typedFieldData.description
														}
													/>
												)}
											</FormField>
											{isEmailFieldType && !isMobile && (
												<ConfirmEmailField
													fieldData={typedFieldData}
													paxIndex={Number(paxIndex)}
													emailFieldKey={fieldKey}
													booking={booking}
												/>
											)}
										</Fragment>
									);
								},
							)}
						</Box>
					</Box>
				))}
			</Box>
		);
	},
);

SecondaryCustomerForms.displayName = 'SecondaryCustomerForms';
