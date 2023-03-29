import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { EmailIconSvg } from 'Assets/svg/signIn';

import { openLoginModal } from 'Actions/user';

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

const EmailLoginButtonElements = ({ openModal }) => (
	<EmailButton
		onClick={openModal}
		className='login-button email-login-button'
	>
		<EmailIconSvg className='email-svg' />
		<LSpan>{strings.CNF_CONTINUE.TITLE.EMAIL}</LSpan>
	</EmailButton>
);

EmailLoginButtonElements.propTypes = {
	openModal: PropTypes.func,
};

const mapDispatchToProps = {
	openModal: openLoginModal,
};

const EmailLoginButton = connect(
	null,
	mapDispatchToProps,
)(EmailLoginButtonElements);

export default EmailLoginButton;
