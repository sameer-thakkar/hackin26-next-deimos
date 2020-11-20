import React from 'react';
import Header from 'Components/common/helpPage/helpPageHeader';
import Search from 'Components/common/helpPage/helpPageSearch';
import Listicles from 'Components/common/helpPage/helpPageListicles';
import HelpStrip from 'Components/common/helpPage/helpPageHelpStrip';
import { HELP_PAGE, PAGE_TYPE } from 'Constants/constants';
import { checkEmail } from 'Utils/validationUtils';
import { openChatWithCustomVariables } from 'Utils/chatUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { trackEvent, trackPageView } from 'Utils/analytics';
import { strings } from 'Constants/strings';

const getHelpPageComponent = ComponentToRender => {
	return class extends React.Component {
		constructor(props) {
			super(props);
			this.initialState = {
				email: '',
				bookingId: '',
				error: {
					email: false,
				},
				bookingIdExists: true,
				userValidated: false,
				selectedFlow: '',
				errorMessage: '',
			};
			this.state = this.initialState;
		}

		componentDidMount() {
			trackPageView({
				pageType: PAGE_TYPE.HELP,
			});
		}

		getSubmitButtonText = () => {
			const { bookingIdExists, selectedFlow, userValidated } = this.state;
			if (
				selectedFlow === HELP_PAGE.BOOKING_FLOW.RESEND ||
				!bookingIdExists
			)
				return `Resend tickets`;
			if (userValidated) return `Start Chat`;
			return `Get help`;
		};

		getHelperLineText = () => {
			const { bookingIdExists, userValidated } = this.state;
			if (!bookingIdExists) return `I have a booking ID`;
			else if (bookingIdExists && !userValidated)
				return `I don't have a booking ID`;
			return `Start again`;
		};

		handleHelperLineClick = () => {
			const { userValidated } = this.state;
			return userValidated
				? this.resetStateToInitial()
				: this.setState({
						bookingIdExists: !this.state.bookingIdExists,
						errorMessage: '',
				  });
		};

		handleInputChange = (value, component) => {
			switch (component) {
				case HELP_PAGE.INPUT.EMAIL:
					this.setState({ email: value });
					break;
				case HELP_PAGE.INPUT.BOOKINGID:
					this.setState({ bookingId: value });
					break;
				default:
					return;
			}
		};

		sendTicketToUser = () => {
			//Resend tickets to user
			const { email } = this.state;
			const customVariables = [
				{ name: 'email', value: email },
				{ name: 'action', value: HELP_PAGE.BOOKING_FLOW.RESEND },
			];

			//Open chat
			this.openChatWithCustomVariables(customVariables);
			this.resetStateToInitial();
			return null;
		};

		sendStartChatEvents = () => {
			const { selectedFlow } = this.state;
			trackEvent({
				eventName: 'Help Reason Selected',
				'Help Reason Selected':
					selectedFlow || HELP_PAGE.BOOKING_FLOW.RESEND,
			});
			trackEvent({
				eventName: 'Chat Started',
			});
		};
		openChatWithCustomVariables = customVariables => {
			//Open chat
			openChatWithCustomVariables(customVariables);
			this.sendStartChatEvents();
			this.resetStateToInitial();
		};

		sendErrorViewedEvent = errorMessage => {
			trackEvent({
				eventName: 'Error Viewed',
				pageUrl: window && window.location.href,
				'Error Code': '',
				'Error Message': errorMessage,
			});
		};

		showError = errorMessage => {
			this.setState(
				{
					errorMessage,
				},
				() => this.sendErrorViewedEvent(errorMessage),
			);
		};

		sendHelpButtonClickedEvent = () => {
			trackEvent({
				eventName: 'Help Button Clicked',
			});
		};

		handleSubmit = async () => {
			const {
				error,
				userValidated,
				selectedFlow,
				bookingIdExists,
				email,
				bookingId,
			} = this.state;

			if (!userValidated) {
				if (error.email || !email) {
					this.showError(`Please enter a correct email`);
					return null;
				}
				if (!bookingIdExists) {
					this.sendTicketToUser();
					return null;
				}
				if (!bookingId) {
					this.showError(`Please enter a booking ID`);
					return null;
				}
				const options = {
					method: 'HEAD',
				};

				const response = await fetch(
					`${getApiBaseUrl()}/api/v5/booking/${bookingId}?emailId=${email}`,
					options,
				);

				const resCode = response.status;

				if (resCode === 404 || resCode === 422 || resCode === 400) {
					this.showError(
						`That email and booking ID combination didn't work. Try again.`,
					);
					return null;
				}
				if (resCode === 200) {
					this.sendHelpButtonClickedEvent();
					this.setState({ userValidated: true, errorMessage: '' });
				}
				return null;
			}
			if (!selectedFlow && userValidated) {
				this.showError(strings.PLEASE_SELECT);
				return null;
			}
			if (selectedFlow === HELP_PAGE.BOOKING_FLOW.RESEND) {
				this.sendTicketToUser();
			}
			const customVariables = [
				{ name: 'email', value: email },
				{ name: 'bookingId', value: bookingId },
				{ name: 'action', value: selectedFlow },
			];
			//Initialise Chat Bot With Email, Password and Selected flow
			this.openChatWithCustomVariables(customVariables);
			return null;
		};

		handleRadioClick = value => {
			this.setState({ selectedFlow: value, errorMessage: '' });
		};

		resetStateToInitial = () => {
			this.setState(this.initialState);
		};

		handleBlur = component => {
			const { email, bookingId } = this.state;
			switch (component) {
				case HELP_PAGE.INPUT.EMAIL: {
					if (checkEmail(email) || !email) {
						this.setState({
							...this.state,
							errorMessage: '',
							error: {
								email: false,
							},
						});
					} else {
						this.setState({
							...this.state,
							error: {
								email: true,
							},
						});
						this.showError(`Please enter a correct email`);
					}
					break;
				}
				case HELP_PAGE.INPUT.BOOKINGID: {
					if (bookingId) {
						this.setState({
							errorMessage: ``,
						});
					} else {
						this.showError(`Please enter a Booking ID`);
					}
					break;
				}
				default:
					break;
			}
		};

		render() {
			const {
				bookingIdExists,
				userValidated,
				selectedFlow,
				errorMessage,
				email,
				userNeedsHelp,
				bookingId,
			} = this.state;

			return (
				<>
					<HelmetUtilities isNoIndex={isNoIndex()} />
					<Header />
					<ComponentToRender
						error={this.state.error}
						submitButtonText={this.getSubmitButtonText()}
						helperLineText={this.getHelperLineText()}
						handleSubmit={this.handleSubmit}
						bookingIdExists={bookingIdExists}
						handleHelperLineClick={this.handleHelperLineClick}
						userValidated={userValidated}
						handleRadioClick={e => this.handleRadioClick(e)}
						selectedFlow={selectedFlow}
						errorMessage={errorMessage}
						email={email}
						bookingId={bookingId}
						handleInputChange={(val, component) =>
							this.handleInputChange(val, component)
						}
						handleBlur={component => this.handleBlur(component)}
						userNeedsHelp={userNeedsHelp}
					>
						<Search />
						<Listicles data={HELP_PAGE.LISTICLES} />
						<HelpStrip />
					</ComponentToRender>
				</>
			);
		}
	};
};

const isNoIndex = () => false;

getHelpPageComponent.isNoIndex = isNoIndex;

export default getHelpPageComponent;
