import React from 'react';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import exitIntentDetector from 'ouibounce';
import EmbedSVG from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';
import { HEADOUT_FROM_HOME } from 'Constants/constants';
import FeedPageSvg from 'Static/svg/feed-page.svg';
import LinkWrapper from 'Components/core/common/linkWrapper';
import LH3 from 'Components/core/common/localizedTags/localizedHeading3';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import LocalStore from 'Utils/localStoreUtils';
import Modal from 'Components/core/common/modal';
import LazyImage from 'Components/core/common/lazyImage';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import { isNonBookingFlowPage } from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import StateUtils from 'Utils/stateUtils';

class HeadoutFromHome extends React.Component {
	state = {
		isOpen: false,
		popupShown: false,
	};

	componentDidMount() {
		const { location, host } = this.props;
		const { asPath } = location;
		const isNonBookingPage = isNonBookingFlowPage(location);
		const isNonHeadoutWhitelabelHost = isNonHeadoutWhitelabel({ host });
		const popupWasClosed = LocalStore.read(
			HEADOUT_FROM_HOME.LOCAL_STORE_KEY,
		);
		const isBuyCreditsPage = asPath.includes('buy-gift-credits');
		if (
			isNonBookingPage &&
			!isNonHeadoutWhitelabelHost &&
			!isBuyCreditsPage &&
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
		(this.timer = setTimeout(this.showPopup, HEADOUT_FROM_HOME.WAIT_TIME));

	initializeExitIntentDetector = () => {
		if (PlatformUtils.isDesktop()) {
			exitIntentDetector(false, this.getExitIntentConfig());
		}
	};

	showPopup = () => {
		const { isOpen, popupShown } = this.state;
		const popupWasClosed = LocalStore.read(
			HEADOUT_FROM_HOME.LOCAL_STORE_KEY,
		);
		if (!isOpen && !popupShown && !popupWasClosed) {
			this.setState({ isOpen: true });
			this.setState({ popupShown: true });
		}
	};
	handleCTAClick = () => {
		this.triggerClose();
		window.open(HEADOUT_FROM_HOME.LINK, '_blank');
	};

	triggerClose = () => {
		LocalStore.write(HEADOUT_FROM_HOME.LOCAL_STORE_KEY, true);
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
					<div className='headout-from-home-popup'>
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
								url={HEADOUT_FROM_HOME.IMAGE}
								width={580}
								height={387}
							/>
						</div>
						<div className='headout-from-home-text'>
							<LH3>{strings.HEADOUT_FROM_HOME.TITLE}</LH3>
							<LSpan>{strings.HEADOUT_FROM_HOME.DESC}</LSpan>
						</div>
						<button
							className='headout-from-home-button'
							onClick={this.handleCTAClick}
						>
							<LSpan>{strings.HEADOUT_FROM_HOME.CTA}</LSpan>
						</button>
					</div>
				</Modal>
			</div>
		);
	}
}

HeadoutFromHome.propTypes = {
	location: PropTypes.object.isRequired,
	host: PropTypes.string.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	host: StateUtils.getHost(state),
	location: ownProps.router,
});

const HeadoutFromHomePopup = withRouter(
	connect(mapStateToProps)(HeadoutFromHome),
);

export default HeadoutFromHomePopup;
