/* Node Dependencies */
import React, { Component } from 'react';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import { Image } from '@headout/aer';

/* Components/Containers */
import EmbedSVG from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import Modal from 'Components/core/common/modal';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import DiscountedFuturesWorking from 'Components/common/discountedFuturesWorking';
import DiscountedFuturesPitch from 'Components/common/discountedFuturesPitch';
import CollapsibleQuestionAnswer from 'Components/common/collapsibleQuestionAnswer';
import LH2 from 'Components/core/common/localizedTags/localizedHeading2';

/* Constants */
import { strings } from 'Constants/strings';
import {
	DISCOUNTED_FUTURE_IMAGES_SECTION,
	DISCOUNTED_FUTURES_COLORS,
	DISCOUNTED_FUTURES_GIFS,
	DISCOUNTED_FUTURES_WORKING_STEPS,
} from 'Constants/constants';

/* Utilities */
import StateUtils from 'Utils/stateUtils';
import ImageUtils from 'Utils/imageUtils';
import { openChat } from 'Utils/chatUtils';

/* SVGs */
import ProductPageSvg from 'Static/svg/product-page.svg';
import FeedPageSvg from 'Static/svg/feed-page.svg';

/* Actions */
import { closeDiscountedFuturesModal } from 'Actions/discountedFutures';
import PlatformUtils from 'Utils/platformUtils';
import Conditional from 'Components/core/common/conditional';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import ProductUtils from 'Utils/productUtils';

class DiscountedFuturesModal extends Component {
	onOutsideClick = () => {
		this.props.closeDiscountedFuturesModal();
	};

	renderDiscountedFuturesWorking = () =>
		Object.entries(
			strings.DISCOUNTED_FUTURE.HOW_IT_WORKS.INFORMATION,
		).map(([key, { HEADING, SUB_TEXT }]) => {
			const {product, booking} = this.props;
			let infoSubText = SUB_TEXT;
			const expiryDate = ProductUtils.getVariantRelatedExpiryDate({product, booking});
			if(key === Object.keys(DISCOUNTED_FUTURES_WORKING_STEPS)[1]){
				infoSubText = strings.formatString(infoSubText, expiryDate)
			}
			return(
				<DiscountedFuturesWorking
					key={key}
					infoKey={DISCOUNTED_FUTURES_WORKING_STEPS[key]}
					infoHeading={HEADING}
					infoSubText={infoSubText}
				/>
			)
		});

	renderDiscountedFuturesPitch = () =>
		Object.entries(
			strings.DISCOUNTED_FUTURE.PITCH,
		).map(([key, { HEADING, SUB_TEXT }]) => {
			const {product, booking} = this.props;
			let infoSubText = SUB_TEXT;
			const expiryDate = ProductUtils.getVariantRelatedExpiryDate({product, booking});
			if(key === Object.keys(strings.DISCOUNTED_FUTURE.PITCH)[0]){
				infoSubText = strings.formatString(infoSubText, expiryDate)
			}
			return(
				<DiscountedFuturesPitch
					key={key}
					pitchColor={DISCOUNTED_FUTURES_COLORS[key]}
					gifUrl={DISCOUNTED_FUTURES_GIFS[key]}
					infoHeading={HEADING}
					infoSubText={infoSubText}
				/>
			)
		});

	renderDiscountedFuturesImagesSection = () =>
		Object.entries(DISCOUNTED_FUTURE_IMAGES_SECTION).map(
			([key, imageUrl]) => (
				<div className='discounted-future-images' key={key}>
					<Image
						src={ImageUtils.getImgixUrl({
							url: imageUrl,
						})}
						key={key}
					/>
				</div>
			),
		);

	renderFAQSection = (data, isBulletPoint) =>
		Object.entries(
			data,
		).map(([key, { QUESTION, ANSWER }]) => (
			<CollapsibleQuestionAnswer
				key={key}
				isDesktop={true}
				question={QUESTION}
				answer={ANSWER}
				index={key}
				isBulletPoint={isBulletPoint}
			/>
		));

	handleCTA = () => {
		const {
			product: { id },
			params: { lang },
		} = this.props;
		const { protocol, hostname } = window.location;
		window.location = `${protocol}//${hostname}${getBookingFlowUrl({
			productId: id,
			lang,
		})}?isDiscountedFutures=1`;
	};

	render() {
		const { modalStatus, showCTA, product, booking} = this.props;
		const expiryDate = ProductUtils.getVariantRelatedExpiryDate({product, booking});
		return (
			<div
				className='discounted-future-wrapper-modal'
				onClick={this.onOutsideClick}
			>
				<Modal
					open={modalStatus}
					containerClassName={'right-end-modal'}
					contentClassName={
						PlatformUtils.isDesktop() ? 'fixed-width' : 'full-width'
					}
				>
					<div className='discounted-futures-container-modal'>
						<div
							className='close-button'
							onClick={this.onOutsideClick}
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
								{strings.formatString(strings.DISCOUNTED_FUTURE.INFO_SUBHEADING, expiryDate)}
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
									{this.renderFAQSection(strings.DISCOUNTED_FUTURE.FAQ_QUESTIONS.PARAGRAPH, false)}
									{this.renderFAQSection(strings.DISCOUNTED_FUTURE.FAQ_QUESTIONS.BULLETS_POINT,true)}
								</div>
							</div>
							<div
								className={`chat-section ${
									showCTA ? 'upwards-container' : ''
								}`}
							>
								<LSpan className='heading'>
									{strings.DISCOUNTED_FUTURE.HAVE_QUESTION}
								</LSpan>
								<div className='chat-button' onClick={openChat}>
									<LSpan className='chat-text'>
										{strings.DISCOUNTED_FUTURE.CHAT_US}
									</LSpan>
								</div>
							</div>
							<Conditional
								if={!PlatformUtils.isDesktop() && showCTA}
							>
								<div
									className='reserve-later-container'
									onClick={this.handleCTA}
								>
									<LSpan>
										{strings.DISCOUNTED_FUTURE.CTA_TEXT}
									</LSpan>
								</div>
							</Conditional>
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
	modalStatus: PropTypes.bool,
	closeDiscountedFuturesModal: PropTypes.func,
	product: PropTypes.object.isRequired,
	params: PropTypes.object.isRequired,
	showCTA: PropTypes.bool,
	booking: PropTypes.object
};

const mapStateToProps = (state, ownProps) => ({
	host: StateUtils.getHost(state),
	location: ownProps.router,
	modalStatus: StateUtils.getDiscountedFutureModalStatus(state),
	showCTA: StateUtils.showDiscountedFuturesCTA(state),
	params: ownProps.router.query,
	product: StateUtils.getProduct(state, ownProps.router.query.id),
	booking: StateUtils.getBooking(state, ownProps.router.query.id),
});

const mapDispatchToProps = {
	closeDiscountedFuturesModal,
};

const DiscountedFuturesModalElem = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(DiscountedFuturesModal),
);

export default DiscountedFuturesModalElem;
