import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import NonExperienceSummaryCard from './nonExperienceSummaryCard';
import BookingFlowHeader from '../desktop/headerBookingFlow';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import { Image } from '@headout/aer';
import { getImgixUrl } from 'Utils/imageUtils';
import Conditional from 'Components/common/conditional';
import PlatformUtils from 'Utils/platformUtils';
import { getGifteeEmailFromUserFields } from 'Utils/bookingUtils';
import InformationalBanner from 'Components/common/informationalBanner';
import {
	DISCOUNTED_FUTURES_CONFIRMATION_WORKING_STEPS,
	INFORMATION_BANNER_TYPE,
} from 'Constants/constants';
import DiscountedFuturesWorking from 'Components/common/discountedFuturesWorking';
import LP from 'Components/common/localizedTags/localizedParagraph';

const renderDiscountedFuturesWorking = () =>
	Object.entries(
		strings.DISCOUNTED_FUTURE.CONFIRMATION_PAGE.PITCH,
	).map(([key, { HEADING }]) => (
		<DiscountedFuturesWorking
			key={key}
			infoKey={DISCOUNTED_FUTURES_CONFIRMATION_WORKING_STEPS[key]}
			infoHeading={HEADING}
		/>
	));

const NonExperienceConfirmationPage = ({
	productTags,
	isSelfCreditProduct,
	isGiftCreditProduct,
	isDiscountedFutureProduct,
	booking,
	isConfirmationStage,
	user,
	product,
}) => {
	const { bookingResponse, userFields } = booking;
	const { id: bookingId } = bookingResponse;
	const gifteeEmail = getGifteeEmailFromUserFields({
		userFields,
	});
	let headingText = strings.FUTURE_DISCOUNTS.CONFIRMATION_PAGE.HEADING;
	let subText = strings.FUTURE_DISCOUNTS.CONFIRMATION_PAGE.SUB_HEADING;
	if (isSelfCreditProduct) {
		headingText = strings.SELF_CREDIT_SECTION.CONFIRMATION_PAGE.HEADING;
		subText = strings.SELF_CREDIT_SECTION.CONFIRMATION_PAGE.SUB_HEADING;
	} else if (isGiftCreditProduct) {
		headingText = strings.GIFT_CREDIT_SECTION.CONFIRMATION_PAGE.HEADING;
		subText = strings.formatString(
			strings.GIFT_CREDIT_SECTION.CONFIRMATION_PAGE.SUB_HEADING,
			gifteeEmail,
		);
	}

	return (
		<>
			<Conditional if={PlatformUtils.isDesktop()}>
				<BookingFlowHeader
					isConfirmationStage={isConfirmationStage}
					booking={booking}
					productTags={productTags}
					isSelfCreditProduct={isSelfCreditProduct}
					isGiftCreditProduct={isGiftCreditProduct}
				/>
			</Conditional>
			<div className='non-experience-screen-container'>
				<div className='tick-svg-container'>
					<Image
						src={getImgixUrl({
							url:
								'https://cdn-s3.headout.com/assets/gif/tick-icon.gif',
						})}
					/>
				</div>
				<div className='order-number-container'>
					<span className='order-number'>{`${strings.CNFCM_RESERVATION}: ${bookingId}`}</span>
				</div>
				<div className='heading-text-container'>
					<LH1 className='heading-text'>{headingText}</LH1>
				</div>
				<Conditional if={!isDiscountedFutureProduct}>
					<div className='sub-text-container'>
						<span className='sub-text'>{subText}</span>
					</div>
				</Conditional>
				<Conditional if={isDiscountedFutureProduct}>
					<InformationalBanner
						type={
							INFORMATION_BANNER_TYPE.DISCOUNTED_FUTURES_CONFIRMATION
						}
						booking={booking}
						product={product}
					/>
					<div className='working-container'>
						<LP className='heading'>
							{
								strings.DISCOUNTED_FUTURE.CONFIRMATION_PAGE
									.NEXT_STEPS
							}
						</LP>
						{renderDiscountedFuturesWorking()}
					</div>
				</Conditional>

				<div className='experience-summary-container'>
					<NonExperienceSummaryCard
						user={user}
						bookingId={bookingId}
						productTags={productTags}
						isSelfCreditProduct={isSelfCreditProduct}
						isGiftCreditProduct={isGiftCreditProduct}
						isDiscountedFutureProduct={isDiscountedFutureProduct}
					/>
				</div>
			</div>
		</>
	);
};

NonExperienceConfirmationPage.propTypes = {
	booking: PropTypes.object,
	productTags: PropTypes.array,
	isSelfCreditProduct: PropTypes.bool,
	isGiftCreditProduct: PropTypes.bool,
	isConfirmationStage: PropTypes.bool,
	isDiscountedFutureProduct: PropTypes.bool,
	user: PropTypes.object,
};

export default NonExperienceConfirmationPage;
