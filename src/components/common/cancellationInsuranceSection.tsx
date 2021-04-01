// @ts-nocheck
/* Node modules */
import React from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';

/* Components/Containers */
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Checkbox from 'Components/common/checkbox';

/* Actions/Thunks */
import { setBookingUserFields, setBookingTourId } from 'Actions/booking';

/* Constants */
import { strings } from 'Constants/strings';
import { COOKIE } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

/* Utilities */
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { getCancellationInsuranceIdsMap } from 'Utils/variantUtils';
import { getBreakupByTourId, getCancellationInsuranceAmount, getCurrency } from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';
import { getCancellationDayAndTime, getDurationInHours } from 'Utils/dateUtils';
import { trackEvent } from 'Utils/analytics';

/* Typography */
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

/* Styled Components */
const CancellationInsuranceSectionWrapper = styled.div`
	display: flex;
	flex-direction: column;
	border: 1px solid ${colors.GREY['G7']};
	border-radius: 0.4em;
	${({ isMobile }) => (isMobile ? `margin: 1.6em` : 'margin-top: 1.6em')};
	
	.cancellation-insurance-text{
		font-size: 1.6em !important;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		color: ${colors.GREY['44']};
		line-height: 1em;
	}
`;

const SectionHeading = styled.div`
	padding: 1em 1.6em 0.5em 1.6em;
	background: ${colors.GREY['F8']};
	border-bottom: 1px solid ${colors.GREY['G7']};
	border-top-left-radius: 0.3em;
	border-top-right-radius: 0.3em;
	.text {
		font-size: 1.5em;
		font-family: ${fonts.GRAPHIK};
		font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
		color: ${colors.GREY['44']};
		line-height: 1.6em;
	}
`;

const CheckboxSection = styled.div`
	display: flex;
	justify-content: space-between;
	margin: 2em 1.6em;
	align-items: center;
	.checkbox-wrapper {
		margin-top: 0;
		justify-content: center;
		align-items: center;
		.checkbox{
			margin: 0 1em 0 0;
		}
	}
	.price {
		font-size: 1.6em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.BOLD};
		color: ${colors.GREY['44']};
		letter-spacing: 0.03125em;
		line-height: 1em;
	}
`;

interface Props {
	onVariantChange: any;
	pricing: object;
	booking: object;
	id: number;
	cookies: any;
	isMobile?: boolean;
	product: object;
}

const CancellationInsuranceSection = (props: Props) => {
	const { id, booking, pricing, onVariantChange, cookies, isMobile, product } = props;
	const { tourMap } = pricing;
	const { selectedTourId, selectedDate, selectedTime} = booking;
	const cancellationInsurancePOCCookie = cookies.get(
		COOKIE.CANCELLATION_INSURANCE_FEE,
	);
	const renderFlexibleCancellationRef = React.useRef();
	React.useEffect(() => {
		renderFlexibleCancellationRef.current = getABTestingVariant(
			EXPERIMENT_NAMES.CANCELLATION_INSURANCE_EXPERIMENT,
			cookies,
		) === 'SHOW' || cancellationInsurancePOCCookie
	}, [])
	const {
		originalTourId,
		cancellationInsuranceTourId,
	} = getCancellationInsuranceIdsMap(tourMap, selectedTourId);
	if(!(originalTourId && cancellationInsuranceTourId)) return null;
	let sectionHeader = strings.CANCELLATION_INSURANCE_SECTION.HEADING_WITHOUT_DATE;
	const { cancellationPolicy } = product;
	const selectedVariantCancellationPolicy =
		cancellationPolicy && cancellationPolicy.get(`${cancellationInsuranceTourId}`)
			? cancellationPolicy.get(`${cancellationInsuranceTourId}`)
			: null;
	if(selectedVariantCancellationPolicy){
		const {
			cancellableUpTo,
		} = selectedVariantCancellationPolicy;
		const durationInHours =
			cancellableUpTo !== null
				? getDurationInHours(cancellableUpTo)
				: undefined;
		if (durationInHours !== undefined) {
			const cancellationDateTime = getCancellationDayAndTime({
				selectedDate,
				selectedTime,
				durationInHours,
			});
			if (cancellationDateTime) {
				const { date, time, year, month } = cancellationDateTime;
				sectionHeader = strings.formatString(
					strings.CANCELLATION_INSURANCE_SECTION.HEADING,
					time,
					date,
					month,
					year,
				)
			}else {
				return null;
			}
		}
	}
	const [
		isCancellationInsuranceSelected,
		setIsCancellationInsuranceSelected,
	] = React.useState(String(selectedTourId)  === String(cancellationInsuranceTourId));
	const breakup = getBreakupByTourId(booking, cancellationInsuranceTourId);
	const onToggleInsuranceCheckout = () => {
		setIsCancellationInsuranceSelected(
			isCancellationInsuranceSelected => !isCancellationInsuranceSelected,
		);
	};
	const initialRender = React.useRef(true);
	React.useEffect(() => {
		if(initialRender.current){
			initialRender.current = false;
		}else {
			if (renderFlexibleCancellationRef.current) {
				onVariantChange({
					id,
					variantId: isCancellationInsuranceSelected
						? cancellationInsuranceTourId
						: originalTourId,
					pricing
				});
				trackEvent({
					eventName: 'FlexiCancellation',
					action: isCancellationInsuranceSelected ? 'Selected' : 'Unselected'
				})
			}
		}
	}, [isCancellationInsuranceSelected]);
	const currency = getCurrency(breakup);
	const cancellationInsurancePrice = currency && 	getCancellationInsuranceAmount(breakup) ? `+${formatPrice(
		getCancellationInsuranceAmount(breakup),
		currency,
	)}`: '';
	if (!renderFlexibleCancellationRef.current) return null;
	return (
		<CancellationInsuranceSectionWrapper isMobile={isMobile}>
			<SectionHeading>
				<LSpan className={'text'}>
					{sectionHeader}
				</LSpan>
			</SectionHeading>
			<CheckboxSection>
				<Checkbox
					text={strings.CANCELLATION_INSURANCE_SECTION.CHECKBOX}
					checked={isCancellationInsuranceSelected}
					onToggle={() => onToggleInsuranceCheckout()}
					className={'cancellation-insurance-text'}
				/>
				<LSpan className={'price'}>{cancellationInsurancePrice}</LSpan>
			</CheckboxSection>
		</CancellationInsuranceSectionWrapper>
	);
};

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps;
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const product = getProduct(state, id);
	return {
		id,
		booking,
		pricing,
		product
	};
};
const mapDispatchToProps = dispatch => ({
	onVariantChange({ id, variantId, pricing }) {
		dispatch(setBookingTourId({ id, tourId: Number(variantId) , preserveOtherQuery: true}));
		dispatch(setBookingUserFields({ id, pricing, tourId:Number(variantId) }));
	},
});

export default withCookies(
	connect(mapStateToProps, mapDispatchToProps)(CancellationInsuranceSection),
);
