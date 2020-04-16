import React from 'react';
import PropTypes from 'prop-types';
import Form from 'Components/mobile/helpPage/helpPageForm';
import getHelpPageComponent from 'Containers/common/helpPage';
import LiveChat from 'Components/mobile/liveChat';
import { HELP_PAGE } from 'Constants/constants';
import CloseSvg from 'Static/svg/desktop/close.svg';
import Link from 'next/link';

class HelpPageMobile extends React.Component {
	static propTypes = {
		error: PropTypes.object,
		submitButtonText: PropTypes.func,
		helperLineText: PropTypes.string,
		handleBlur: PropTypes.func,
		handleSubmit: PropTypes.func,
		bookingIdExists: PropTypes.bool,
		bookingId: PropTypes.string,
		handleRadioClick: PropTypes.func,
		handleHelperLineClick: PropTypes.func,
		userValidated: PropTypes.bool,
		selectedFlow: PropTypes.string,
		errorMessage: PropTypes.string,
		email: PropTypes.string,
		handleInputChange: PropTypes.func,
		children: PropTypes.node,
	};

	constructor(props) {
		super(props);
		this.state = {
			userNeedsHelp: false,
			showForm: true,
			showAlert: true,
		};
	}

	hideForm = () => this.setState({ showForm: false });

	closeAlert = e => {
		e.preventDefault();
		this.setState({ showAlert: false });
	};

	handleHappyToHelpClick = () => {
		const { userNeedsHelp } = this.state;
		if (!userNeedsHelp) this.setState({ userNeedsHelp: true });
	};

	render() {
		const {
			error,
			submitButtonText,
			helperLineText,
			handleBlur,
			handleSubmit,
			bookingIdExists,
			bookingId,
			handleRadioClick,
			handleHelperLineClick,
			userValidated,
			selectedFlow,
			errorMessage,
			email,
			handleInputChange,
			children,
		} = this.props;
		const { userNeedsHelp, showForm, showAlert } = this.state;
		return (
			<>
				{showAlert && (
					<a
						href={HELP_PAGE.ALERT.LINK}
						target='_blank'
						rel='noopener noreferrer'
						className='help-page-alert-link'
					>
						<div className='help-page-alert'>
							<div>
								<span role='img' aria-label='alert'>
									⚠️
								</span>{' '}
								<b>{HELP_PAGE.ALERT.KEY_TEXT}</b>
								<br />
								{HELP_PAGE.ALERT.DESCRIPTION}
							</div>
							<img
								src={CloseSvg}
								alt='close'
								onClick={this.closeAlert}
							/>
						</div>
					</a>
				)}
				{showForm && (
					<Form
						error={error}
						submitButtonText={submitButtonText}
						helperLineText={helperLineText}
						handleSubmit={handleSubmit}
						bookingIdExists={bookingIdExists}
						handleHelperLineClick={handleHelperLineClick}
						userValidated={userValidated}
						handleRadioClick={e => handleRadioClick(e)}
						selectedFlow={selectedFlow}
						userNeedsHelp={userNeedsHelp}
						errorMessage={errorMessage}
						email={email}
						bookingId={bookingId}
						handleInputChange={(value, component) =>
							handleInputChange(value, component)
						}
						handleBlur={component => handleBlur(component)}
						handleHappyToHelpClick={this.handleHappyToHelpClick}
					/>
				)}
				<LiveChat isHelpPage={true} hideForm={this.hideForm} />
				{children}
			</>
		);
	}
}

const HelpPage = getHelpPageComponent(HelpPageMobile);

export default HelpPage;
