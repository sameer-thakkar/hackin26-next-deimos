import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import exitIntentDetector from 'ouibounce';
import StateUtils from 'Utils/stateUtils';
import ExitIntentExpUtils from 'Utils/exitIntentExperimentUtils';
import ImageModal from 'Components/desktop/imageModal';
import TitleSelectScreen from 'Components/desktop/titleSelectScreen';
import TimeSelectorWrapper from './timeSelectorWrapper';
import DateSelector from './dateSelector';
import SvgVariantWrapper from './svgVariantWrapper';
import { PAGE_TYPE } from 'Constants/constants';
import CheckoutHeader from './headerBookingFlow';
import { trackPageView } from 'Utils/analytics';

class SvgVariantScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
	};

	state = {
		isExitIntentPopupOpen: false,
	};

	componentDidMount = () => {
		trackPageView({
			pageType: PAGE_TYPE.VARIANT,
		});
		exitIntentDetector(
			false,
			ExitIntentExpUtils.getOnMouseExitBehaviourConfig(this),
		);
	};

	render() {
		return (
			<div className={`desktop-booking-flow-entry-wrapper pad-top`}>
				<CheckoutHeader />
				<div className='desktop-svg-select-screen-page-container'>
					<div className='desktop-svg-select-screen-page-wrapper'>
						<div className='date-time-wrapper'>
							<div className='date-time-content'>
								<div className='wrap-with-title date-wrap'>
									<TitleSelectScreen text='Date' />
									<DateSelector />
								</div>
								<div className='wrap-with-title time-wrap'>
									<TitleSelectScreen text='Showtime' />
									<TimeSelectorWrapper id={this.props.id} />
								</div>
							</div>
						</div>
						<div className='preference-wrapper'>
							<div className='wrap-with-title variant-wrap'>
								<TitleSelectScreen text='Preference' />
								<SvgVariantWrapper />
							</div>
						</div>
					</div>
					<ImageModal
						{...ExitIntentExpUtils.getExitIntentPopupProps(this)}
					/>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.router.query.id,
	pricing: StateUtils.getPricing(state, ownProps.router.query.id),
	product: StateUtils.getProduct(state, ownProps.router.query.id),
	booking: StateUtils.getBooking(state, ownProps.router.query.id),
	host: StateUtils.getHost(state),
});

const SvgVariantScreenPage = withRouter(
	connect(mapStateToProps, null)(SvgVariantScreen),
);

export default SvgVariantScreenPage;
