import React from 'react';
import PropTypes from 'prop-types';
import { Image } from '@headout/aer';
import styled from 'styled-components';
import { strings } from 'Constants/strings';
import NonExperienceSummaryCard from 'Containers/common/nonExperienceSummaryCard';
import LH1 from 'Components/common/localizedTags/localizedHeading1';
import { getImgixUrl } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';

const NonExperienceScreenContainer = styled.div`
	margin-top: ${PlatformUtils.isDesktop() ? '12.8rem' : '2.4rem'};
`;

const NonExperienceConfirmationPage = ({ productTags, booking, user }) => {
	const {
		bookingResponse: { id: itineraryId },
	} = booking;
	let headingText = strings.FUTURE_DISCOUNTS.CONFIRMATION_PAGE.HEADING;
	let subText = strings.FUTURE_DISCOUNTS.CONFIRMATION_PAGE.SUB_HEADING;

	return (
		<NonExperienceScreenContainer className='non-experience-screen-container'>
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
		</NonExperienceScreenContainer>
	);
};

NonExperienceConfirmationPage.propTypes = {
	booking: PropTypes.object,
	productTags: PropTypes.array,
	isConfirmationStage: PropTypes.bool,
	user: PropTypes.object,
};

export default NonExperienceConfirmationPage;
