import React from 'react';
import PropTypes from 'prop-types';
import {
	getNameFromUserFields,
	getUserEmailFromUserFields,
} from 'Utils/bookingUtils';
import { nextDateFormatted } from 'Utils/dateUtils';
import embedScript from './embedScript';

class GoogleMerchantSurvey extends React.PureComponent {
	static propTypes = {
		booking: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
	};

	constructor(props) {
		super(props);
		const { booking, product } = this.props;
		const { city, id } = product;
		const { userFields, bookingResponse } = booking;
		this.countryCode = city.get('country').get('code');
		this.email = getUserEmailFromUserFields({ userFields });
		this.name = getNameFromUserFields({ userFields });
		this.orderRef = bookingResponse.get('id');
		this.productId = id.toString();
		this.feedbackDate = nextDateFormatted(
			bookingResponse.get('inventoryLocalDate'),
			'YYYY-MM-DD',
		);
	}

	componentDidMount() {
		window.renderOptIn = () => {
			window.gapi.load('surveyoptin', () => {
				window.gapi.surveyoptin.render({
					// REQUIRED
					merchant_id: 105557439,
					order_id: this.orderRef,
					email: this.email,
					delivery_country: this.countryCode,
					estimated_delivery_date: this.feedbackDate,

					// OPTIONAL
					opt_in_style: 'CENTER_DIALOG',
				});
			});
		};
		if (!document.getElementById('googleMerchantSurveyLib')) {
			embedScript({
				id: 'googleMerchantSurveyLib',
				type: 'text/javascript',
				scriptAsync: true,
				scriptSrc:
					'https://apis.google.com/js/platform.js?onload=renderOptIn',
			});
		}
	}

	render() {
		return null;
	}
}

export default GoogleMerchantSurvey;
