import React from 'react';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import exitIntentDetector from 'ouibounce';
import EmbedSVG from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';
import {
	PURCHASE_AND_GIFT_CREDITS_IMAGES,
	BUY_HEADOUT_POPUP,
} from 'Constants/constants';
import FeedPageSvg from 'Static/svg/feed-page.svg';
import LH3 from 'Components/core/common/localizedTags/localizedHeading3';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import LocalStore from 'Utils/localStoreUtils';
import Modal from 'Components/core/common/modal';
import LazyImage from 'Components/core/common/lazyImage';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import { isNonBookingFlowPage } from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import StateUtils from 'Utils/stateUtils';

class BuyHeadoutCredits extends React.Component {
	state = {
		isOpen: false,
		popupShown: false,
	};

	componentDidMount() {
		const { location, host } = this.props;
		const { pathname } = location;
		const isNonBookingPage = isNonBookingFlowPage(location);
		const isNonHeadoutWhitelabelHost = isNonHeadoutWhitelabel({ host });
		const popupWasClosed = LocalStore.read(
			BUY_HEADOUT_POPUP.LOCAL_STORE_KEY,
		);
		const isHomePageOrCitiesPage =
			pathname === '/cities/[city]' ||
			pathname === '/[lang]/cities/[city]' ||
			pathname === '/' ||
			pathname === '/[lang]';
		if (
			isNonBookingPage &&
			!isNonHeadoutWhitelabelHost &&
			isHomePageOrCitiesPage &&
			!popupWasClosed
		) {
			this.startTimer();
			this.initializeExitIntentDetector();
		}
	}

	componentDidUpdate(prevProps) {
		const { isOpen } = this.state;
		const {
			location: { asPath },
		} = this.props;
		const {
			location: { asPath: prevAsPath },
		} = prevProps;
		if (isOpen && asPath !== prevAsPath) {
			this.triggerClose();
		}
	}

	componentWillUnmount() {
		clearTimeout(this.timer);
	}

	onOutsideClick = e => {
		if (String(e.target.className).trim() === 'core-modal-container') {
			this.triggerClose();
		}
	};

	getExitIntentConfig = () => ({
		callback: this.showPopup,
		timer: 5000,
		aggressive: true,
	});

	startTimer = () =>
		(this.timer = setTimeout(this.showPopup, BUY_HEADOUT_POPUP.WAIT_TIME));

	initializeExitIntentDetector = () => {
		if (PlatformUtils.isDesktop()) {
			exitIntentDetector(false, this.getExitIntentConfig());
		}
	};

	showPopup = () => {
		const { isOpen, popupShown } = this.state;
		const popupWasClosed = LocalStore.read(
			BUY_HEADOUT_POPUP.LOCAL_STORE_KEY,
		);
		if (!isOpen && !popupShown && !popupWasClosed) {
			this.setState({ isOpen: true });
			this.setState({ popupShown: true });
		}
	};
	handleCTAClick = () => {
		this.triggerClose();
		window.open(BUY_HEADOUT_POPUP.LINK, '_blank');
	};

	triggerClose = () => {
		LocalStore.write(BUY_HEADOUT_POPUP.LOCAL_STORE_KEY, true);
		this.setState({
			isOpen: false,
		});
	};

	render() {
		const { isOpen } = this.state;
		if (!isOpen) return null;
		return (
			<div
				className='headout-from-home-wrapper'
				onClick={this.onOutsideClick}
			>
				<Modal open={isOpen}>
					<div className='headout-from-home-popup fit-content-height'>
						<div
							className='close-button'
							onClick={this.triggerClose}
						>
							<EmbedSVG
								path={FeedPageSvg}
								symbolID={'cancel-icon'}
							/>
						</div>
						<div className='headout-from-home-image'>
							<LazyImage
								alt='headout-from-home'
								url={
									PURCHASE_AND_GIFT_CREDITS_IMAGES.BUY_CREDITS
								}
								width={580}
								height={387}
							/>
						</div>
						<div className='headout-from-home-text'>
							<LH3>
								{
									strings.PURCHASE_AND_GIFT_CREDITS.BANNER
										.HEADING
								}
							</LH3>
							<LSpan>
								{
									strings.PURCHASE_AND_GIFT_CREDITS.BANNER
										.SUB_TEXT
								}
							</LSpan>
						</div>
						<button
							className='headout-from-home-button'
							onClick={this.handleCTAClick}
						>
							<LSpan>
								{strings.PURCHASE_AND_GIFT_CREDITS.BANNER.CTA}
							</LSpan>
						</button>
					</div>
				</Modal>
			</div>
		);
	}
}

BuyHeadoutCredits.propTypes = {
	location: PropTypes.object.isRequired,
	host: PropTypes.string.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	host: StateUtils.getHost(state),
	location: ownProps.router,
});

const BuyHeadoutCreditsPopup = withRouter(
	connect(mapStateToProps)(BuyHeadoutCredits),
);

export default BuyHeadoutCreditsPopup;
