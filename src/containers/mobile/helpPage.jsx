import React from 'react';
import PropTypes from 'prop-types';
import Form from '../../components/mobile/helpPage/helpPageForm';
import getHelpPageComponent from '../common/helpPage';
import LiveChat from 'Components/mobile/liveChat';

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
		};
	}
	hideForm = () => this.setState({ showForm: false });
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
		const { userNeedsHelp, showForm } = this.state;
		return (
			<>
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
