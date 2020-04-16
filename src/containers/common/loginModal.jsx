import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Modal from 'Components/core/common/modal';
import LoginWrapper from 'Components/common/loginWrapper';
import { strings } from 'Constants/strings';
import LH2 from 'Components/core/common/localizedTags/localizedHeading2';
import EmailLoginBox from 'Containers/common/emailLoginBox';
import LoginEmailSent from 'Components/common/loginEmailSent';
import EmbedSVG from 'Components/core/common/embedSVG';
import AlertSvg from 'Static/svg/alert.svg';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import PlatformUtils from 'Utils/platformUtils';
import Conditional from 'Components/core/common/conditional';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { closeLoginModal } from 'Actions/user';
import StateUtils from 'Utils/stateUtils';

class LoginModal extends React.Component {
	state = {
		email: '',
		isMobile: !PlatformUtils.isDesktop(),
	};

	componentDidUpdate(prevProps) {
		const { isOpen, location } = this.props;
		if (isOpen && location.pathname !== prevProps.location.pathname) {
			this.triggerClose();
		}
	}

	onOutsideClick = e => {
		if (String(e.target.className).trim() === 'core-modal-container') {
			this.triggerClose();
		}
	};

	onSend = email => this.setState({ email });

	getLoginModalContent = user =>
		this.state.isMobile ? (
			<EmailLoginBox onSend={this.onSend} />
		) : (
			<>
				<LH2 className='login-modal-title'>
					{strings.LOGIN_MODAL.TITLE}
				</LH2>
				<LP className='login-modal-subtitle'>
					{strings.LOGIN_MODAL.SUBTITLE}
				</LP>
				<LoginWrapper user={user} hideEmailButton={true} />
				<LP className='login-modal-divider'>{strings.OR}</LP>
				<EmailLoginBox onSend={this.onSend} />
			</>
		);

	triggerClose = () => {
		this.setState({ email: '' }, this.props.onClose);
	};

	render() {
		const { isOpen, user } = this.props;
		if (!isOpen || user) {
			return null;
		}
		const { email, isMobile } = this.state;
		return (
			<div
				className={`login-modal-wrapper ${
					isMobile ? 'expanded-modal' : ''
				}`}
				onClick={this.onOutsideClick}
			>
				<Modal open={isOpen}>
					<div className='login-modal'>
						<div
							className='login-modal-exit'
							onClick={this.triggerClose}
						>
							<EmbedSVG path={AlertSvg} symbolID='close' />
						</div>
						{email ? (
							<>
								<LoginEmailSent email={email} />
								<Conditional if={isMobile}>
									<button
										className='continue-browsing'
										onClick={this.triggerClose}
									>
										<LSpan>
											{
												strings.LOGIN_MODAL
													.CONTINUE_BROWSING
											}
										</LSpan>
									</button>
								</Conditional>
							</>
						) : (
							this.getLoginModalContent()
						)}
					</div>
				</Modal>
			</div>
		);
	}
}

LoginModal.propTypes = {
	onClose: PropTypes.func.isRequired,
	isOpen: PropTypes.bool,
	user: PropTypes.object,
	location: PropTypes.object.isRequired,
};

const mapStateToProps = state => ({
	isOpen: StateUtils.isLoginModalOpen(state),
	user: StateUtils.getUser(state),
});

const mapDispatchToProps = {
	onClose: closeLoginModal,
};

export default connect(mapStateToProps, mapDispatchToProps)(LoginModal);
