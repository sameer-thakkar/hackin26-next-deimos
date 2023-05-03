import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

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
		padding: 1.4rem 1rem;
		background: ${colors.WHITE};
		cursor: pointer;
		border-radius: 0.6rem;
		transition: all 0.2s ease-in-out 0;
		border: 1px solid ${colors.GREY_DS.G6};
		column-gap: 0.8rem;

		svg {
			width: 1.6rem;
			height: 1.6rem;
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
