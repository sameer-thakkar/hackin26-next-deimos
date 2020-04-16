import React from 'react';
import PropTypes from 'prop-types';
import { Container } from '@headout/aer';
import Form from 'Components/desktop/helpPage/helpPageForm';
import getHelpPageComponent from 'Containers/common/helpPage';
import LiveChat from 'Components/desktop/liveChat';
import { HELP_PAGE } from 'Constants/constants';
import closeSvg from 'Static/svg/desktop/close.svg';

class HelpPageDesktop extends React.Component {
	static propTypes = {
		error: PropTypes.object.isRequired,
		submitButtonText: PropTypes.string.isRequired,
		helperLineText: PropTypes.string.isRequired,
		handleBlur: PropTypes.func.isRequired,
		handleSubmit: PropTypes.func.isRequired,
		bookingIdExists: PropTypes.bool.isRequired,
		bookingId: PropTypes.string.isRequired,
		handleRadioClick: PropTypes.func.isRequired,
		handleHelperLineClick: PropTypes.func.isRequired,
		userValidated: PropTypes.bool.isRequired,
		selectedFlow: PropTypes.string.isRequired,
		errorMessage: PropTypes.string.isRequired,
		email: PropTypes.string.isRequired,
		handleInputChange: PropTypes.func.isRequired,
		children: PropTypes.node.isRequired,
	};
	constructor(props) {
		super(props);
		this.state = {
			showForm: true,
			showAlert: true,
		};
	}
	hideForm = () => this.setState({ showForm: false });

	closeAlert = e => {
		e.preventDefault();
		this.setState({ showAlert: false });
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
		const { showForm, showAlert } = this.state;
		return (
			<>
				<Container
					weight='normal'
					direction='col'
					maxWidth={1248}
					minWidth={1048}
					tailwind='py-2.5 pt-6.5 ml-auto mr-auto w-full'
				>
					{showAlert && (
						<a
							href={HELP_PAGE.ALERT.LINK}
							target='_blank'
							rel='noopener noreferrer'
						>
							<div className='help-page-alert'>
								<span role='img' aria-label='alert'>
									⚠️
								</span>{' '}
								<b>{HELP_PAGE.ALERT.KEY_TEXT}</b>{' '}
								{HELP_PAGE.ALERT.DESCRIPTION}
								<img
									src={closeSvg}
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
							errorMessage={errorMessage}
							email={email}
							bookingId={bookingId}
							handleInputChange={(val, component) =>
								handleInputChange(val, component)
							}
							handleBlur={component => handleBlur(component)}
						/>
					)}
					<LiveChat isHelpPage={true} hideForm={this.hideForm} />
					{children}
				</Container>
			</>
		);
	}
}

const HelpPage = getHelpPageComponent(HelpPageDesktop);

export default HelpPage;
