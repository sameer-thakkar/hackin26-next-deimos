import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { getBaseUrl } from 'Utils/urlUtils';
import EmbedSVG from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';
import Gen from 'Utils/gen';
import Analytics from 'Utils/analytics';
import giftWrapperSVG from 'Static/svg/giftWrapper';
import { CITIES } from 'Constants/constants';

class FreeTourSection extends React.Component {
	static propTypes = {
		freeTourInfo: PropTypes.object.isRequired,
		currentCity: PropTypes.object.isRequired,
		orderId: PropTypes.number.isRequired,
	};

	componentDidMount() {
		const {
			freeTourInfo: { id, code },
			orderId,
		} = this.props;
		Analytics.trackEvent({
			eventName: 'FreeTour Section Viewed',
			FTCouponCode: code,
			FTTourGroupId: id,
			orderId,
		});
	}

	render() {
		const {
			currentCity: { displayName, cityCode },
			freeTourInfo,
		} = this.props;
		const { id, biLink, discount, currency } = freeTourInfo;
		const isCurrentCityDubai = cityCode === CITIES.DUBAI;
		const heading = isCurrentCityDubai
			? strings.FREE_SIM_CONTENT.HEADING
			: strings.formatString(
					strings.FREE_TOUR_CONTENT.HEADING,
					Gen.formatPrice(discount, currency),
			  );
		const information = isCurrentCityDubai
			? strings.FREE_SIM_CONTENT.INFORMATION
			: strings.formatString(
					strings.FREE_TOUR_CONTENT.INFORMATION,
					displayName,
					Gen.formatPrice(discount, currency),
					displayName,
			  );
		const actionText = strings.FREE_TOUR_CONTENT.CTA;
		const freeTourLink = `${getBaseUrl()}/tour/${id}?bi=${biLink}`;
		return (
			<div className='free-tour-wrapper-mobile'>
				<div className='title'>
					<div className='left'>
						<span>{heading}</span>
					</div>
					<div className='right'>
						<EmbedSVG
							path={giftWrapperSVG}
							symbolID='gift-wrapper-mobile'
						/>
					</div>
				</div>
				<div className='center-text'>
					<LSpan>{information}</LSpan>
				</div>
				<Link
					className='actionable-button'
					href={freeTourLink}
					rel='noopener noreferrer'
					target='_blank'
				>
					<a className='actionable-button'>
						<LSpan>{actionText}</LSpan>
					</a>
				</Link>
			</div>
		);
	}
}

export default FreeTourSection;
