/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const FormWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1rem;

	@media (max-width: 768px) {
		margin-top: 0.5rem;
	}
`;

export const FormInputsContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	gap: '1.5rem',
});

export const FormElementWrapper = styled.div<{
	$errored?: boolean;
	$halfWidth?: boolean;
}>`
	display: flex;
	margin-bottom: ${({ $errored }) => ($errored ? '1.25rem' : '0')};
	width: ${({ $halfWidth }) => ($halfWidth ? '50%' : '100%')};
	align-items: flex-end;

	@media (max-width: 768px) {
		margin-top: 1.5rem;
	}
`;

export const FormElementWrapperWithCustomWidth = styled(FormElementWrapper)<{
	$customWidth: string | null;
}>`
	width: ${({ $customWidth }) => $customWidth ?? '100%'};
`;

export const FieldRowWrapper = styled.div<{
	$errored?: boolean;
}>`
	display: flex;
	margin-bottom: ${({ $errored }) => ($errored ? '1.25rem' : '0')};

	@media (max-width: 768px) {
		display: block;
		margin-top: 0;

		& ${FormElementWrapper}:first-of-type {
			margin-bottom: ${({ $errored }) => ($errored ? '1.25rem' : '0')};
		}

		& ${FormElementWrapper}:last-of-type {
			margin-top: ${({ $errored }) => ($errored ? '2.75rem' : '1.5rem')};
		}
	}
`;

export const FieldRowWrapperColumnLayout = styled(FieldRowWrapper)<{
	$errored?: boolean;
}>`
	display: flex;
	flex-direction: column;
	gap: ${({ $errored }) => ($errored ? '2.75rem' : '1.5rem')};
`;

export const FieldWrapper = styled.div<{
	$halfWidth?: boolean;
}>`
	width: ${({ $halfWidth }) => ($halfWidth ? '50%' : '100%')};
	padding-right: 1.5rem;

	input {
		::placeholder {
			color: ${colors.GREY_DS.G3} !important;
		}

		// iframe fields are unable to use custom fonts, matching this field with the iframe fields
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
			Helvetica, Arial, sans-serif !important;
		font-size: 14px;
		font-weight: 400;
		letter-spacing: 0.4px;
		line-height: 20px;
		// Overrides default browser autofill behaviour
		box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0),
			inset 0 0 0 100px rgba(255, 255, 255, 1);
	}

	@media (max-width: 768px) {
		padding-right: 0;

		&:nth-child(2) {
			padding-left: 0.75rem;
		}
	}
`;

export const InputField = styled.div<{
	$active?: boolean;
	$invalid?: boolean;
}>`
	border: 1px solid
		${({ $active, $invalid }: any) =>
			$invalid
				? colors.DARK_PINK
				: $active
				? colors.GREY_DS.G2
				: colors.GREY_DS.G6};
	border-radius: 4px;
	height: 54px;
	padding: 0 16px;
	display: flex;
	align-items: center;
	justify-content: space-between;

	div,
	span {
		height: 100%;
		z-index: 1;
	}
`;

export const SecurityTextWrapper = styled.div`
	margin-top: 2rem;

	@media (max-width: 768px) {
		margin-top: 1.75rem;
	}
`;

export const customAdyenStyles = {
	base: {
		color: `${colors.GREY_DS.G2} !important`,
		fontSize: '14px',
		fontSmoothing: 'antialiased',
		fontFamily:
			'-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
		fontWeight: '300',
		letterSpacing: '0.4px',
		fontFeatureSettings: "'SS04' 1",
		lineHeight: '20px',
		backgroundClip: 'text',
		boxShadow:
			'inset 0 0 0 1px rgba(255, 255, 255, 0), inset 0 0 0 100px rgba(255, 255, 255,1)',
	},
	placeholder: {
		color: colors.GREY_DS.G3,
	},
};

export const customCheckoutStyles = {
	base: {
		color: `${colors.GREY_DS.G2} !important`,
		fontSize: '14px',
		fontSmoothing: 'antialiased',
		fontFamily:
			'-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
		fontWeight: '300',
		letterSpacing: '0.4px',
		fontFeatureSettings: "'SS04' 1",
		lineHeight: '20px',
		boxShadow:
			'inset 0 0 0 1px rgba(255, 255, 255, 0), inset 0 0 0 100px rgba(255, 255, 255,1)',
		backgroundClip: 'text',
	},
	placeholder: {
		base: {
			color: colors.GREY_DS.G3,
		},
	},
	autofill: {
		backgroundColor: 'white',
	},
};

export const floatingLabelStyles = {
	base: {
		color: `${colors.GREY_DS.G2} !important`,
		boxShadow:
			'inset 0 0 0 1px rgba(255, 255, 255, 0), inset 0 0 0 100px rgba(255, 255, 255,1)',
		caretColor: colors.PURPS_DARK,
		padding: '28px 12px 8px',
		paddingRight: '40px',
		backgroundColor: colors.WHITE,
		fontFamily: fonts.HALYARD.TEXT,
		fontSize: '17px',
		fontWeight: '400',
		fontStyle: 'normal',
		fontFeatureSettings: "'SS04' 1",
		lineHeight: '20px',
		letterSpacing: '0',
		outline: 'none',
		backgroundClip: 'text',
	},
	placeholder: {
		base: {
			color: 'transparent',
		},
	},
	autofill: {
		backgroundColor: 'white',
	},
};

export const ExpiryAndCVVContainer = styled.div`
	display: flex;
	gap: 12px;
`;

export const SecurityWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 12px;

	& > div:first-child {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY_DS.G2};
	}
`;
