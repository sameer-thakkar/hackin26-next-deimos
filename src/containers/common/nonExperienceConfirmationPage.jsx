import React from 'react';
import PropTypes from 'prop-types';
import { Image } from '@headout/aer';
import { strings } from 'Constants/strings';
import NonExperienceSummaryCard from 'Containers/common/nonExperienceSummaryCard';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import { getImgixUrl } from 'Utils/imageUtils';
import Conditional from 'Components/common/conditional';
import PlatformUtils from 'Utils/platformUtils';

const NonExperienceConfirmationPage = ({
	productTags,
	booking,
	isConfirmationStage,
	user,
}) => {
	const {
		bookingResponse: { id: itineraryId },
	} = booking;
	let headingText = strings.FUTURE_DISCOUNTS.CONFIRMATION_PAGE.HEADING;
	let subText = strings.FUTURE_DISCOUNTS.CONFIRMATION_PAGE.SUB_HEADING;

	return (
		<>
			<Conditional if={PlatformUtils.isDesktop()}>
				<BookingFlowHeader
					isConfirmationStage={isConfirmationStage}
					booking={booking}
					productTags={productTags}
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
					<span className='order-number'>{`${strings.ITINERARY_ID}: ${itineraryId}`}</span>
				</div>
				<div className='heading-text-container'>
					<LH1 className='heading-text'>{headingText}</LH1>
				</div>
				<div className='sub-text-container'>
					<span className='sub-text'>{subText}</span>
				</div>
				<div className='experience-summary-container'>
					<NonExperienceSummaryCard
						user={user}
						productTags={productTags}
					/>
				</div>
			</div>
		</>
	);
};

NonExperienceConfirmationPage.propTypes = {
	booking: PropTypes.object,
	productTags: PropTypes.array,
	isConfirmationStage: PropTypes.bool,
	user: PropTypes.object,
};

export default NonExperienceConfirmationPage;
