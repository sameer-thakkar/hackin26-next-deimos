import React from 'react';
import embedScript from '../common/embedScript';
import EnvUtils from 'Utils/envUtils';

class FeefoReviewsCarousel extends React.PureComponent {
	componentDidMount() {
		if (!document.getElementById('feefoServiceReviewsCarouselLib')) {
			embedScript({
				id: 'feefoServiceReviewsCarouselLib',
				scriptAsync: true,
				scriptSrc: 'https://api.feefo.com/api/javascript/headout',
			});
		}
	}

	componentWillUnmount() {
		if (document.getElementById('feefoServiceReviewsCarouselLib')) {
			document.body.removeChild(
				document.getElementById('feefoServiceReviewsCarouselLib'),
			);
		}
	}

	render() {
		if (EnvUtils.isServer()) {
			return null;
		}
		return (
			<div
				id='feefo-service-review-carousel-widgetId'
				className='feefo-service-carousel feefo-review-carousel-widget-service'
			/>
		);
	}
}

export default FeefoReviewsCarousel;
