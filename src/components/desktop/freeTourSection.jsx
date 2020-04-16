import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';
import { getBaseUrl } from 'Utils/urlUtils';
import Gen from 'Utils/gen';
import EmbedSVG from '../core/common/embedSVG';
import { strings } from 'Constants/strings';
import Analytics from 'Utils/analytics';
import giftWrapperSVG from 'Static/svg/giftWrapper';
import { CITIES } from 'Constants/constants';

const FreeTourInfoWrapper = styled.div`
	margin-top: 2em;
`;

const FreeTourContainer = styled.div`
	width: 34em;
	margin: auto;
	background-color: #ffffff;
	box-shadow: 0 0 1em 0 rgba(0, 0, 0, 0.2);
	position: relative;
	margin-bottom: 2em;
`;

const FreeTourHeading = styled.span`
	font-size: 1.5em;
	color: #fff;
	font-family: Graphik;
	line-height: 1.33;
	font-weight: 500;
	margin-left: 1.5em;
`;

const FreeTourHeadingWrapper = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	flex: 1.2;
`;

const FreeTourContent = styled.div`
	display: flex;
	flex: 1;
	justify-content: center;
	align-items: center;
	flex-direction: column;
	margin: 1.5em;
`;

const FreeTourInformation = styled.span`
	font-size: 1.4em;
	color: #545454;
	font-family: Avenir;
	line-height: 1.33;
	font-weight: normal;
	letter-spacing: normal;
`;

const ImageTextWrapper = styled.div`
	height: 11em;
	display: flex;
	flex: 1;
	justify-content: center;
	align-items: center;
	background-size: cover;
	width: 100%;
	overflow: hidden;
	background: #373c66;
`;

const ImageWrapper = styled.div`
	display: flex;
	flex: 1;
	justify-content: center;
	align-items: center;
`;

const FreeTourButtonContainer = styled.div`
	display: flex;
	flex: 1;
	width: 100%;
	margin: 2em 0;
	padding: 1em 0;
	justify-content: center;
	align-items: center;
	border: 1px solid #373c66;
	cursor: pointer;
`;

const FreeTourButtonText = styled.span`
	font-size: 1.8em;
	color: #373c66;
	font-family: Graphik;
	line-height: 1.33;
	font-weight: 500;
`;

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
			<FreeTourInfoWrapper>
				<FreeTourContainer>
					<ImageTextWrapper>
						<FreeTourHeadingWrapper>
							<FreeTourHeading className='block'>
								{heading}
							</FreeTourHeading>
						</FreeTourHeadingWrapper>
						<ImageWrapper>
							<EmbedSVG
								className='gift-wrapper'
								path={giftWrapperSVG}
								symbolID='gift-wrapper'
							/>
						</ImageWrapper>
					</ImageTextWrapper>
					<FreeTourContent>
						<FreeTourInformation className='block'>
							{information}
						</FreeTourInformation>
						<Link
							className='biLink'
							target='_blank'
							href={freeTourLink}
						>
							<a className='biLink'>
								<FreeTourButtonContainer>
									<FreeTourButtonText className='block'>
										{actionText}
									</FreeTourButtonText>
								</FreeTourButtonContainer>
							</a>
						</Link>
					</FreeTourContent>
				</FreeTourContainer>
			</FreeTourInfoWrapper>
		);
	}
}

export default FreeTourSection;
