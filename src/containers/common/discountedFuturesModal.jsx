/* Node Dependencies */
import React, { Component } from 'react';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import exitIntentDetector from 'ouibounce';
import { Image } from '@headout/aer';

/* Components/Containers */
import EmbedSVG from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import Modal from 'Components/core/common/modal';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import DiscountedFuturesWorking from 'Components/common/discountedFuturesWorking';
import DiscountedFuturesPitch from 'Components/common/discountedFuturesPitch';

/* Constants */
import { strings } from 'Constants/strings';
import {
	BUY_HEADOUT_POPUP,
	DISCOUNTED_FUTURE_IMAGES_SECTION,
	DISCOUNTED_FUTURES_COLORS,
	DISCOUNTED_FUTURES_GIFS,
	DISCOUNTED_FUTURES_WORKING_STEPS,
	PURCHASE_AND_GIFT_CREDITS_IMAGES,
} from 'Constants/constants';

/* Utilities */
import LocalStore from 'Utils/localStoreUtils';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import { isNonBookingFlowPage } from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import StateUtils from 'Utils/stateUtils';
import ImageUtils from 'Utils/imageUtils';

/* SVGs */
import ProductPageSvg from 'Static/svg/product-page.svg';
import FeedPageSvg from 'Static/svg/feed-page.svg';
import CollapsibleQuestionAnswer from 'Components/common/collapsibleQuestionAnswer';
import LH2 from 'Components/core/common/localizedTags/localizedHeading2';
import { openChat } from 'Utils/chatUtils';

class DiscountedFuturesModal extends Component {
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

	renderDiscountedFuturesWorking = () =>
		Object.entries(
			strings.DISCOUNTED_FUTURE.HOW_IT_WORKS.INFORMATION,
		).map(([key, { HEADING, SUB_TEXT }]) => (
			<DiscountedFuturesWorking
				infoKey={DISCOUNTED_FUTURES_WORKING_STEPS[key]}
				infoHeading={HEADING}
				infoSubText={SUB_TEXT}
			/>
		));

	renderDiscountedFuturesPitch = () =>
		Object.entries(
			strings.DISCOUNTED_FUTURE.PITCH,
		).map(([key, { HEADING, SUB_TEXT }]) => (
			<DiscountedFuturesPitch
				pitchColor={DISCOUNTED_FUTURES_COLORS[key]}
				gifUrl={DISCOUNTED_FUTURES_GIFS[key]}
				infoHeading={HEADING}
				infoSubText={SUB_TEXT}
			/>
		));

	renderDiscountedFuturesImagesSection = () =>
		Object.entries(DISCOUNTED_FUTURE_IMAGES_SECTION).map(
			([key, imageUrl]) => (
				<div className='discounted-future-images'>
					<Image
						src={ImageUtils.getImgixUrl({
							url: imageUrl,
						})}
						key={key}
					/>
				</div>
			),
		);

	renderFAQSection = () =>
		Object.entries(
			strings.DISCOUNTED_FUTURE.FAQ_QUESTIONS,
		).map(([key, { QUESTION, ANSWER }]) => (
			<CollapsibleQuestionAnswer
				isDesktop={true}
				question={QUESTION}
				answer={ANSWER}
				index={key}
			/>
		));

	render() {
		return (
			<div
				className='discounted-future-wrapper-modal'
				onClick={this.onOutsideClick}
			>
				<Modal
					open={true}
					containerClassName={'right-end-modal'}
					contentClassName={'fixed-width'}
				>
					<div className='discounted-futures-container-modal'>
						<div
							className='close-button'
							onClick={this.triggerClose}
						>
							<EmbedSVG
								path={FeedPageSvg}
								symbolID={'cancel-icon'}
							/>
						</div>
						<div className='futures-booking-card-container'>
							<EmbedSVG
								className='illustration-icon'
								path={ProductPageSvg}
								symbolID='illustration'
							/>
							<LP className='info-heading'>
								{strings.DISCOUNTED_FUTURE.INFO_HEADING}
							</LP>
							<LP className='info-sub-heading'>
								{strings.DISCOUNTED_FUTURE.INFO_SUBHEADING}
							</LP>
							<div className='discount-future-container'>
								{this.renderDiscountedFuturesPitch()}
							</div>
							<div className='discount-future-working-wrapper'>
								<LSpan className='heading'>
									{
										strings.DISCOUNTED_FUTURE.HOW_IT_WORKS
											.HEADING
									}
								</LSpan>
								{this.renderDiscountedFuturesWorking()}
							</div>
							<div className='discount-future-images-wrapper'>
								<LSpan className='heading'>
									{
										strings.DISCOUNTED_FUTURE.IMAGES_SECTION
											.HEADING
									}
								</LSpan>
								<div className='images-section'>
									{this.renderDiscountedFuturesImagesSection()}
								</div>
							</div>
							<div className='faq-section'>
								<LH2 className='faq-heading-text'>
									{strings.DISCOUNTED_FUTURE.FAQ}
								</LH2>
								<div className='faq-questions-section'>
									{this.renderFAQSection()}
								</div>
							</div>
							<div className='chat-section'>
								<LSpan className='heading'>
									{strings.DISCOUNTED_FUTURE.HAVE_QUESTION}
								</LSpan>
								<div className='chat-button' onClick={openChat}>
									<LSpan className='chat-text'>
										{strings.DISCOUNTED_FUTURE.CHAT_US}
									</LSpan>
								</div>
							</div>
						</div>
					</div>
				</Modal>
			</div>
		);
	}
}

DiscountedFuturesModal.propTypes = {
	location: PropTypes.object.isRequired,
	host: PropTypes.string.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	host: StateUtils.getHost(state),
	location: ownProps.router,
});

const DiscountedFuturesModalElem = withRouter(
	connect(mapStateToProps)(DiscountedFuturesModal),
);

export default DiscountedFuturesModalElem;
