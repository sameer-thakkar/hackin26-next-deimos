import React from 'react';
import styled from 'styled-components';
import HelpPageSearch from 'Components/common/helpPageSearch';
import Listicles from 'Components/common/listicles';
import HelpStrip from 'Components/common/helpPageHelpStrip';
import { HELP_PAGE, PAGE_TYPE } from 'Constants/constants';
import { checkEmail } from 'Utils/validationUtils';
import { openChatWithCustomVariables } from 'Utils/chatUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { trackEvent, trackPageView } from 'Utils/analytics';
import { strings } from 'Constants/strings';
import PlatformUtils from 'Utils/platformUtils';
import DesktopForm from 'Components/desktop/helpPageForm';
import MobileForm from 'Components/mobile/helpPageForm';
import HelpModal from 'Components/common/helpModal';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

const HelpPageWrapper = styled.div`
	padding: 2.4rem;

	h2 {
		font-weight: 600;
		font-size: 2.8rem;
		line-height: 3.2rem;
		font-family: ${fonts.GRAPHIK};
		letter-spacing: -0.0025em;
		color: ${colors.CHARCOAL};
		margin-top: 8px;
	}

	@media (min-width: 768px) {
		min-width: 100rem;
		max-width: 120rem;
		margin: 18rem auto 0;
		padding: 0;

		h2 {
			font-weight: 600;
			font-size: 3.56rem;
			line-height: 3.89rem;
		}
	}
`;

const HelpPage = () => {
	const [email, setEmail] = React.useState('');
	const [bookingId, setBookingId] = React.useState('');
	const [emailError, setEmailErrorStatus] = React.useState(false);
	const [bookingIdExists, setBookingIdStatus] = React.useState(true);
	const [userValidated, setUserValidationStatus] = React.useState(false);
	const [selectedFlow, setSelectedFlow] = React.useState('');
	const [errorMessage, setErrorMessage] = React.useState('');
	const [isModalOpen, toggleModal] = React.useState(false);

	React.useEffect(() => {
		trackPageView({
			pageType: PAGE_TYPE.HELP,
		});
	}, []);

	const getSubmitButtonText = () => {
		if (userValidated) return strings.HELP_PAGE.MANAGE;

		if (selectedFlow === HELP_PAGE.BOOKING_FLOW.RESEND || !bookingIdExists)
			return strings.HELP_PAGE.RESEND_TICKETS;

		return strings.HELP_PAGE.MANAGE_RESERVATION;
	};

	const getHelperLineText = () => {
		if (!bookingIdExists) return strings.HELP_PAGE.HAVE_BOOKING_ID;
		else if (bookingIdExists && !userValidated)
			return strings.HELP_PAGE.CANT_FIND;

		return strings.HELP_PAGE.START_OVER;
	};

	const handleDefaultHelperLineClick = () => {
		toggleModal(true);
		setErrorMessage('');
	};

	const handleHelperLineClick = () =>
		userValidated ? resetFlow(true) : handleDefaultHelperLineClick();

	const handleInputChange = (value, component) => {
		switch (component) {
			case HELP_PAGE.INPUT.EMAIL:
				setEmail(value);
				break;
			case HELP_PAGE.INPUT.BOOKINGID:
				setBookingId(value);
				break;
			default:
				return;
		}
	};

	const sendTicketToUser = () => {
		//Resend tickets to user
		const customVariables = [
			{ name: 'email', value: email },
			{ name: 'action', value: HELP_PAGE.BOOKING_FLOW.RESEND },
		];
		openCustomChat(customVariables);
		resetFlow();
		return null;
	};

	const sendStartChatEvents = () => {
		trackEvent({
			eventName: 'Help Reason Selected',
			'Help Reason Selected':
				selectedFlow || HELP_PAGE.BOOKING_FLOW.RESEND,
		});
		trackEvent({
			eventName: 'Chat Started',
		});
	};

	const openCustomChat = customVariables => {
		openChatWithCustomVariables(customVariables);
		sendStartChatEvents();
		resetFlow();
	};

	const sendErrorViewedEvent = errorMessage => {
		trackEvent({
			eventName: 'Error Viewed',
			pageUrl: window?.location.href,
			'Error Code': '',
			'Error Message': errorMessage,
		});
	};

	const showError = errorMessage => {
		setErrorMessage(errorMessage);
		sendErrorViewedEvent(errorMessage);
	};

	const sendHelpButtonClickedEvent = () => {
		trackEvent({
			eventName: 'Help Button Clicked',
			...(bookingId && { 'Booking ID': bookingId }),
		});
	};

	const handleSubmit = async () => {
		if (!userValidated) {
			if (!bookingIdExists) {
				sendTicketToUser();
				return null;
			}
			if (!bookingId) {
				showError(strings.HELP_PAGE.PLEASE_ENTER_BOOKING_ID);
				return null;
			}
			if (emailError || !email) {
				showError(strings.EMAIL_LOGIN.INPUT_ERROR);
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
				showError(
					`That email and booking ID combination didn't work. Try again.`,
				);
				return null;
			}
			if (resCode === 200) {
				sendHelpButtonClickedEvent();
				setUserValidationStatus(true);
				setErrorMessage('');
			}
			return null;
		}
		if (!selectedFlow && userValidated) {
			showError(strings.PLEASE_SELECT);
			return null;
		}
		if (selectedFlow === HELP_PAGE.BOOKING_FLOW.RESEND) {
			sendTicketToUser();
		}
		const customVariables = [
			{ name: 'email', value: email },
			{ name: 'bookingId', value: bookingId },
			{ name: 'action', value: selectedFlow },
		];
		//Initialise Chat Bot With Email, Password and Selected flow
		openCustomChat(customVariables);
		return null;
	};

	const handleRadioClick = value => {
		setSelectedFlow(value);
		setErrorMessage('');
	};

	const resetFlow = resetUser => {
		setEmail('');
		setBookingId('');
		setEmailErrorStatus(false);
		setBookingIdStatus(true);
		setSelectedFlow('');
		setErrorMessage('');
		if (resetUser) {
			setUserValidationStatus(false);
		}
	};

	const handleBlur = component => {
		switch (component) {
			case HELP_PAGE.INPUT.EMAIL: {
				if (checkEmail(email) || !email) {
					setErrorMessage('');
					setEmailErrorStatus(false);
				} else {
					setEmailErrorStatus(true);
					showError(strings.EMAIL_LOGIN.INPUT_ERROR);
				}
				break;
			}
			case HELP_PAGE.INPUT.BOOKINGID: {
				if (bookingId) {
					setErrorMessage('');
				} else {
					showError(strings.HELP_PAGE.PLEASE_ENTER_BOOKING_ID);
				}
				break;
			}
			default:
				break;
		}
	};

	const getCommonSection = () => (
		<>
			<LH2 className='mt-5'>{strings.FAQ}</LH2>
			<HelpPageSearch />
			<Listicles data={HELP_PAGE.LISTICLES} />
			<HelpStrip />
		</>
	);

	const getDesktopSection = () => (
		<DesktopForm
			emailError={emailError}
			submitButtonText={getSubmitButtonText()}
			helperLineText={getHelperLineText()}
			handleHelperLineClick={handleHelperLineClick}
			handleSubmit={handleSubmit}
			bookingIdExists={bookingIdExists}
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
	);

	const getMobileSection = () => (
		<MobileForm
			emailError={emailError}
			submitButtonText={getSubmitButtonText()}
			helperLineText={getHelperLineText()}
			handleHelperLineClick={handleHelperLineClick}
			handleSubmit={handleSubmit}
			bookingIdExists={bookingIdExists}
			userValidated={userValidated}
			handleRadioClick={e => handleRadioClick(e)}
			selectedFlow={selectedFlow}
			errorMessage={errorMessage}
			email={email}
			bookingId={bookingId}
			handleInputChange={(value, component) =>
				handleInputChange(value, component)
			}
			handleBlur={component => handleBlur(component)}
		/>
	);

	return (
		<>
			<HelpPageWrapper>
				<HelmetUtilities isNoIndex={isNoIndex()} />
				{PlatformUtils.isDesktop()
					? getDesktopSection()
					: getMobileSection()}
				{getCommonSection()}
			</HelpPageWrapper>
			<HelpModal
				isOpen={isModalOpen}
				onClose={() => toggleModal(false)}
			/>
		</>
	);
};

const isNoIndex = () => false;

HelpPage.isNoIndex = isNoIndex;

export default HelpPage;
