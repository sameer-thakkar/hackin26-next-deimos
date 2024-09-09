import React from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { EmailIconSvg } from 'Assets/svg/signIn';

import { trackEvent } from 'Utils/analytics';

import { openLoginModal } from 'Actions/user';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const EmailButton = styled.div`
	&.email-login-button {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0.875rem 0.625rem;
		background: ${colors.WHITE};
		cursor: pointer;
		border-radius: 0.375rem;
		transition: all 0.2s ease-in-out 0;
		border: 1px solid ${colors.GREY_DS.G6};
		column-gap: 0.5rem;

		svg {
			width: 1rem;
			height: 1rem;
		}

		span {
			color: ${colors.GREY_DS.G2} !important;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}
	}
`;

type Props = {
	openModal?: (...args: any[]) => any;
};

const EmailLoginButtonElements = ({ openModal }: Props) => {
	const onClick = () => {
		openModal?.();
		trackEvent({
			eventName: ANALYTICS_EVENTS.SIGN_IN_STEP_1,
		});
	};
	return (
		<EmailButton
			onClick={onClick}
			className='login-button email-login-button'
			aria-label={strings.CNF_CONTINUE.TITLE.EMAIL}
			role='button'
		>
			<EmailIconSvg className='email-svg' />
			<LSpan>{strings.CNF_CONTINUE.TITLE.EMAIL}</LSpan>
		</EmailButton>
	);
};

const mapDispatchToProps = {
	openModal: openLoginModal,
};

const EmailLoginButton = connect(
	null,
	mapDispatchToProps,
)(EmailLoginButtonElements);

export default EmailLoginButton;
