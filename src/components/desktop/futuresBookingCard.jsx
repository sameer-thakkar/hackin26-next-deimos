/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';

/* Components/Containers */
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import TourBasicPriceWrapper from 'Components/desktop/tourBasicPriceWrapper';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import FullWidthButton from 'Components/desktop/bookButton';
import EmbedSvg from 'Components/core/common/embedSVG';
import BestPriceGuaranteed from 'Components/desktop/bestPriceGuaranteed';
import DiscountedFuturesPitch from 'Components/common/discountedFuturesPitch';
import Conditional from 'Components/core/common/conditional';

/* Constants */
import { strings } from 'Constants/strings';
import {
	DISCOUNTED_FUTURES_COLORS,
	DISCOUNTED_FUTURES_GIFS,
} from 'Constants/constants';

/* SVG */
import ProductPageSvg from 'Static/svg/product-page.svg';

const renderDiscountedFuturesPitch = () =>
	Object.entries(
		strings.DISCOUNTED_FUTURE.PITCH,
	).map(([key, { HEADING, SUB_TEXT }]) => (
		<DiscountedFuturesPitch
			key={key}
			pitchColor={DISCOUNTED_FUTURES_COLORS[key]}
			gifUrl={DISCOUNTED_FUTURES_GIFS[key]}
			infoHeading={HEADING}
			infoSubText={SUB_TEXT}
		/>
	));

const renderDiscountedFuturesPitchPoints = () =>
	Object.entries(
		strings.DISCOUNTED_FUTURE.PITCH,
	).map(([key, { HEADING }]) => <li key={key}>{HEADING}</li>);

const FuturesBookingCard = ({
	product,
	onOpenDiscountedFuturesModal,
	handleDiscountedFuturesCTA,
	router,
}) => {
	const { listingPrice } = product;
	const {
		query: { lang },
	} = router;
	return (
		<div className={`futures-booking-card-container ${!listingPrice ? 'no-margin': ''}`}>
			<LP className='info-heading'>
				{strings.DISCOUNTED_FUTURE.HEADING}
			</LP>
			<ul className='info-sub-heading'>
				{renderDiscountedFuturesPitchPoints()}
			</ul>
			<div
				className='info-more-container'
				onClick={onOpenDiscountedFuturesModal}
			>
				<LSpan className='info-more'>
					{strings.DISCOUNTED_FUTURE.KNOW_MORE}
				</LSpan>
				<EmbedSvg
					className='right-icon'
					path={ProductPageSvg}
					symbolID='right-arrow'
				/>
			</div>
			<TourBasicPriceWrapper
				product={product}
				isDiscountedFutures={true}
			/>
			<FullWidthButton
				text={strings.DISCOUNTED_FUTURE.CTA_TEXT}
				onClick={handleDiscountedFuturesCTA}
				product={product}
				lang={lang}
			/>
			<BestPriceGuaranteed />
			<Conditional if={!listingPrice}>
				<div className='discount-future-container'>
					{renderDiscountedFuturesPitch()}
				</div>
			</Conditional>
		</div>
	);
};

FuturesBookingCard.propTypes = {
	product: PropTypes.object,
	onOpenDiscountedFuturesModal: PropTypes.func,
	handleDiscountedFuturesCTA: PropTypes.func,
};

export default withRouter(FuturesBookingCard);
