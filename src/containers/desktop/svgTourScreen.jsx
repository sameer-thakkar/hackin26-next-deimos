import React from 'react';
import PropTypes, { string } from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import exitIntentDetector from 'ouibounce';

import { getBooking, getHost, getPricing, getProduct } from 'Utils/stateUtils';
import {
	getExitIntentPopupProps,
	getOnMouseExitBehaviourConfig,
} from 'Utils/exitIntentExperimentUtils';
import ImageModal from 'Components/desktop/imageModal';
import TitleSelectScreen from 'Components/desktop/titleSelectScreen';
import TimeSelectorWrapper from './timeSelectorWrapper';
import DateSelector from './dateSelector';
import SvgTourWrapper from './svgTourWrapper';
import { PAGE_TYPE } from 'Constants/constants';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import { trackPageView } from 'Utils/analytics';
import { strings } from 'Constants/strings';

class SvgTourScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		host: PropTypes.string,
	};

	state = {
		isExitIntentPopupOpen: false,
	};

	componentDidMount = () => {
		trackPageView({
			pageType: PAGE_TYPE.TOURS,
		});
		exitIntentDetector(false, getOnMouseExitBehaviourConfig(this));
	};

	render() {
		const { id } = this.props;

		return (
			<div className={`desktop-booking-flow-entry-wrapper pad-top`}>
				<BookingFlowHeader />
				<div className='desktop-svg-select-screen-page-container'>
					<div className='desktop-svg-select-screen-page-wrapper'>
						<div className='date-time-wrapper'>
							<div className='date-time-content'>
								<div className='wrap-with-title date-wrap'>
									<TitleSelectScreen
										text={strings.SCREEN_TITLE.DATE}
									/>
									<DateSelector />
								</div>
								<div className='wrap-with-title time-wrap'>
									<TitleSelectScreen
										text={strings.SCREEN_TITLE.SHOWTIME}
									/>
									<TimeSelectorWrapper id={id} />
								</div>
							</div>
						</div>
						<div className='preference-wrapper'>
							<div className='wrap-with-title tour-wrap'>
								<TitleSelectScreen
									text={strings.SCREEN_TITLE.PREFERENCE}
								/>
								<SvgTourWrapper />
							</div>
						</div>
					</div>

					<ImageModal {...getExitIntentPopupProps(this)} />
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.router.query.id,
	pricing: getPricing(state, ownProps.router.query.id),
	product: getProduct(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
	host: getHost(state),
});

const SvgTourPage = withRouter(connect(mapStateToProps, null)(SvgTourScreen));

export default SvgTourPage;
