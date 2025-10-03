import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch } from 'react-redux';

import { Box } from '@headout/eevee';
import { Form } from '@headout/eevee/form';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { PromoCode } from 'Components/mobile/promoCode';

import PlatformUtils from 'Utils/platformUtils';

import { applyPromoCode, setPromoCode } from 'Actions/booking';

import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

import { CustomPickupLocationForm } from './components/CustomPickupLocationForm';
import { FormValidationWrapper } from './components/FormValidationWrapper';
import { FormSectionHeading } from './components/heading';
import { PrimaryCustomerForm } from './components/PrimaryCustomerForm';
import { SecondaryCustomerForms } from './components/SecondaryCustomerForms';
import { clearSessionStorage } from './utils/storage';
import { useCustomFieldsData } from './hooks';
import { styles } from './styles';

// Form data interface
interface FormData {
	userFields: Record<string, Record<string, any>>;
	[key: string]: any;
}

const NewCustomFields = ({
	addExtraMargin = false,
}: {
	addExtraMargin?: boolean;
}) => {
	const dispatch = useDispatch();
	const { booking, pricing, id } = useBookingState();
	const { schema } = useCustomFieldsData();

	// Clear session storage when booking is completed
	useEffect(() => {
		if (
			booking?.bookingStatus === 'CONFIRMED' ||
			booking?.bookingStatus === 'SUCCESS'
		) {
			clearSessionStorage(id as string);
		}
	}, [booking?.bookingStatus, id]);

	const hasRemainingCustomerFields = useMemo(() => {
		if (!schema || Object.keys(schema).length === 0) {
			return false;
		}

		// Check if there are secondary passengers (beyond index 0)
		const secondarySchemas = Object.entries(schema).filter(
			([paxIndex]) => Number(paxIndex) > 0,
		);

		return secondarySchemas.length > 0;
	}, [schema]);

	const isMobile = !PlatformUtils.isDesktop();

	// Promo code handlers
	const handlePromoCodeInputChange = useCallback(
		(e: any) => {
			let value = null;
			if (typeof e === 'string') {
				value = e.toUpperCase();
			} else {
				value = e.target.value.toUpperCase();
			}
			dispatch(
				setPromoCode({
					id,
					promoCode: value,
				}),
			);
		},
		[dispatch, id],
	);

	const handlePromoCodeApply = useCallback(() => {
		dispatch(applyPromoCode({ id }));
	}, [dispatch, id]);

	return (
		<Box
			className={
				isMobile
					? css({
							marginTop: '20px',
					  })
					: ''
			}
		>
			<Conditional if={!isMobile}>
				<RenderOneOf
					positionalConditions={[Boolean(hasRemainingCustomerFields)]}
				>
					<FormSectionHeading
						title={strings.CPUD_ENTER_DETAILS}
						subtitle={strings.USER_FIELDS.SUB_HEADING_REMAINING}
						addExtraMargin={addExtraMargin}
						qaMarker={QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.TITLE}
						isMobile={isMobile}
					/>

					<FormSectionHeading
						title={strings.LEAD_GUEST_DETAILS}
						subtitle={strings.USER_FIELDS.SUB_HEADING_PRIMARY}
						addExtraMargin={addExtraMargin}
						qaMarker={QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.TITLE}
						isMobile={isMobile}
					/>
				</RenderOneOf>
			</Conditional>

			<Box
				className={
					isMobile ? styles.formWrapperMobile : styles.formWrapper
				}
			>
				<Form<FormData>
					onSubmit={() => {}}
					options={{
						mode: booking?.customFieldValidationError
							? 'onChange'
							: 'onBlur',
						reValidateMode: 'onChange',
						shouldFocusError: true,
						criteriaMode: 'firstError',
						shouldUseNativeValidation: false,
					}}
				>
					<FormValidationWrapper schema={schema}>
						<Box>
							<PrimaryCustomerForm
								schema={schema}
								showTitle={
									hasRemainingCustomerFields || isMobile
								}
								hasRemainingCustomerFields={
									hasRemainingCustomerFields
								}
								booking={booking}
							/>
						</Box>
						<Box>
							<SecondaryCustomerForms
								schema={schema}
								booking={booking}
								pricing={pricing}
							/>
						</Box>
						<Box>
							<CustomPickupLocationForm
								booking={booking}
								pricing={pricing}
							/>
						</Box>
					</FormValidationWrapper>
				</Form>
			</Box>
			<Conditional if={isMobile}>
				<Box
					marginTop='space.8'
					paddingX='space.16'
					className={css({
						borderBottom: '6px solid rgb(248, 248, 248)',
						paddingBottom: 'space.4',
					})}
				>
					<PromoCode
						id={id}
						onPromoCodeApply={handlePromoCodeApply}
						onPromoCodeInputChange={handlePromoCodeInputChange}
						isCombo={false}
					/>
				</Box>
			</Conditional>
		</Box>
	);
};

export default NewCustomFields;
