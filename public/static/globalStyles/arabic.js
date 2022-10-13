import { createGlobalStyle } from 'styled-components';

export const ArabicGlobalStyle = createGlobalStyle`
	* {
		font-family: 'Noto Sans Arabic', sans-serif !important;
		line-height: 160% !important;
		letter-spacing: normal !important;
	}

	.react-tel-input {
		direction: rtl !important;

		input.form-control {
			height: 58px !important;
		}
	}
	
	.promo-code-container {
		input {
			direction: rtl !important;
		}
	}

	.email-field, .card-number-field, .card-expiry-field, .card-cvv-field {
		direction: rtl !important;
	}
`;
