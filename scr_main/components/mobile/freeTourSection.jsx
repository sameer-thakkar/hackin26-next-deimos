import React from 'react';
import { Link } from 'react-router';
import PropTypes from 'prop-types';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import UrlUtils from 'Utils/urlUtils';
import EmbedSVG from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';
import Gen from 'Utils/gen';
import Analytics from 'Utils/analytics';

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
		this.giftWrapperSVG = require('static/svg/giftWrapper.svg');
		Analytics.trackEvent({
			eventName: 'FreeTour Section Viewed',
			FTCouponCode: code,
			FTTourGroupId: id,
			orderId,
		});
	}

	render() {
		const {
			currentCity: { displayName },
			freeTourInfo,
		} = this.props;
		const { id, biLink, discount, currency } = freeTourInfo;
		const heading = strings.formatString(
			strings.FREE_TOUR_CONTENT.CNF_HEADING,
			Gen.formatPrice(discount, currency),
		);
		const information = strings.formatString(
			strings.FREE_TOUR_CONTENT.CNF_INFORMATION,
			displayName,
			Gen.formatPrice(discount, currency),
			displayName,
		);
		const actionText = strings.FREE_TOUR_CONTENT.CNF_CTA;
		const freeLinkUrl = `${UrlUtils.getBaseUrl()}/tour/${id}?bi=${biLink}`;
		return (
			<div className='free-tour-wrapper-mobile'>
				<div className='title'>
					<div className='left'>
						<span>{heading}</span>
					</div>
					<div className='right'>
						<EmbedSVG
							path={this.giftWrapperSVG}
							symbolID='gift-wrapper-mobile'
						/>
					</div>
				</div>
				<div className='center-text'>
					<LSpan>{information}</LSpan>
				</div>
				<Link
					className='actionable-button'
					to={freeLinkUrl}
					rel='noopener noreferrer'
					target='_blank'
				>
					<LSpan>{actionText}</LSpan>
				</Link>
			</div>
		);
	}
}

export default FreeTourSection;
