import React from 'react';

import {
	getNameFromUserFields,
	getUserEmailFromUserFields,
} from 'Utils/bookingUtils';
import { nextDateFormatted } from 'Utils/dateUtils';

import embedScript from './embedScript';

type Props = {
	booking?: any;
	product?: any;
	pricing?: any;
};

class GoogleMerchantSurvey extends React.PureComponent<Props> {
	constructor(props: Props) {
		super(props);
		const { booking, product } = this.props;
		const { city, id } = product;
		const { userFields, bookingResponse } = booking;
		(this as any).countryCode = city?.country?.code;
		(this as any).email = getUserEmailFromUserFields({ userFields });
		(this as any).name = getNameFromUserFields({ userFields });
		(this as any).orderRef = bookingResponse?.id;
		(this as any).productId = id.toString();
		(this as any).feedbackDate = nextDateFormatted(
			bookingResponse?.inventoryLocalDate,
			'YYYY-MM-DD',
		);
	}

	componentDidMount() {
		(window as any).renderOptIn = () => {
			(window as any).gapi.load('surveyoptin', () => {
				(window as any).gapi.surveyoptin.render({
					// REQUIRED
					merchant_id: 105557439,
					order_id: (this as any).orderRef,
					email: (this as any).email,
					delivery_country: (this as any).countryCode,
					estimated_delivery_date: (this as any).feedbackDate,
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
