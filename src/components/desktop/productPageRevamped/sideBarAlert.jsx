import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { checkEmail } from 'Utils/validationUtils';
import { read, write } from 'Utils/localStoreUtils';
import { updateUserAttributes } from 'Actions/user';

import { strings } from 'Constants/strings';
import { EmailBoxSvg, RightTickGreenSvg } from 'Assets/svg/alert';
import colors from 'Static/typography/colors';

const Wrapper = styled.div`
	box-shadow: 0px 1px 8px rgba(0, 0, 0, 0.18);
	border-radius: 0.3em;
	padding: 2em;
`;

const AlertContainer = styled.div`
	opacity: 1;
	transition: all 0.2s ease;

	${props =>
		props.hide &&
		`opacity: 0;
		height: 0;
		display: none;`}
`;

const AlertTextContainer = styled.div`
	display: flex;
	align-items: center;
`;

const LeftContainer = styled.div`
	.email-svg {
		width: 4.5em;
		height: 4.5em;
	}
`;

const RightContainer = styled.div`
	margin-left: 1.5em;
`;

const InfoHeader = styled.div`
	span {
		line-height: 2.4em;
		font-weight: 500;
	}
`;

const InfoContent = styled.div`
	span {
		font-size: 0.9em;
		color: ${colors.GREY['88']};
	}
`;

const EmailContainer = styled.div`
	border-radius: 0.3em;
	text-align: center;
	margin-top: 1em;
	color: ${colors.WHITE};
	height: 3.8em;
	line-height: 3.8em;

	input {
		color: ${colors.CHARCOAL};
		width: 100%;
		padding: 0.5em 1em;
		border: solid 1px ${colors.GREY.BA};
		border-radius: 0.2em;
		font-size: 1.5em;
	}

	${props => props.shake && `animation: shake 0.3s 1;`}

	@keyframes shake {
		12.5% {
			transform: translate(2em, 0);
		}
		37.5% {
			transform: translate(-2em, 0);
		}
		62.5% {
			transform: translate(2em, 0);
		}
		87.5% {
			transform: translate(-2em, 0);
		}
		100% {
			transform: translate(0, 0);
		}
	}
`;

const AlertButton = styled.div`
	border-radius: 0.3em;
	text-align: center;
	margin-top: 3em;
	color: ${colors.WHITE};
	text-transform: uppercase;
	height: 3.8em;
	line-height: 3.8em;
	pointer-events: all;
	cursor: pointer;

	.alert-button-text {
		font-size: 1.3em;
		font-weight: 500;
	}
`;

const SuccessContainer = styled.div`
	opacity: 1;

	&.hide {
		opacity: 0;
		height: 0;
		display: none;
	}

	display: flex;
	justify-content: center;
	align-items: center;
	flex-direction: column;

	.success-svg {
		> svg {
			height: 7em;
			width: 7em;
			margin-bottom: 1em;
		}
	}
	.sucess-heading {
		font-size: 1.3em;
	}

	.success-text {
		margin-top: 1em;
	}
`;

const SideBarAlert = ({
	tourId,
	inputPlaceholder,
	alertHeader,
	alertContent,
	buttonText,
	buttonColor,
	sendAlertData,
	alertType,
	currentCityCode,
}) => {
	const [email, setEmail] = React.useState('');
	const [hasShake, setHasShake] = React.useState(false);
	const [transitioning, setTransistioning] = React.useState(false);

	const key = React.useRef(tourId + alertType).current;

	const onEmailInputChange = e => {
		setEmail(e.target.value);
		setHasShake(false);
	};

	const hasAlreadySubscribed = () => read(key);

	const sendAnalyticsEvent = ({ alertEmail }) => {
		// Note: Alert email is different from user identify email
		updateUserAttributes({ alertEmail });
	};

	const sendData = () => {
		if (checkEmail(email)) {
			setEmail(email);
			setHasShake(false);
			setTransistioning(true);
			sendAlertData({
				email: email,
				tourId: tourId,
				cityName: currentCityCode,
				alertType: alertType,
			});
			sendAnalyticsEvent({ alertEmail: email });
			window.setTimeout(() => {
				write(key, true);
			}, 1000);
		} else {
			setHasShake(true);
		}
	};

	return hasAlreadySubscribed() ? null : (
		<Wrapper>
			<AlertContainer hide={transitioning}>
				<AlertTextContainer>
					<LeftContainer>
						<EmailBoxSvg className='email-svg' />
					</LeftContainer>
					<RightContainer>
						<InfoHeader>
							<span>{alertHeader}</span>
						</InfoHeader>
						<InfoContent>
							<span>{alertContent}</span>
						</InfoContent>
					</RightContainer>
				</AlertTextContainer>
				<EmailContainer shake={hasShake}>
					<input
						type='text'
						placeholder={inputPlaceholder}
						onChange={onEmailInputChange}
					/>
				</EmailContainer>
				<AlertButton
					onClick={sendData}
					style={{ backgroundColor: buttonColor }}
				>
					<span className='alert-button-text'>{buttonText}</span>
				</AlertButton>
			</AlertContainer>
			<SuccessContainer className={`${transitioning ? 'show' : 'hide'} `}>
				<div className='success-svg'>
					<RightTickGreenSvg />
				</div>
				<LSpan className='success-heading'>{strings.CMN_AWESOME}</LSpan>
				<LSpan className='success-text'>{strings.CMN_NOTIFY_YOU}</LSpan>
			</SuccessContainer>
		</Wrapper>
	);
};

SideBarAlert.propTypes = {
	tourId: PropTypes.number.isRequired,
	imageSvgSymbol: PropTypes.string.isRequired,
	alertHeader: PropTypes.string.isRequired,
	alertContent: PropTypes.string.isRequired,
	buttonText: PropTypes.string.isRequired,
	buttonColor: PropTypes.string.isRequired,
	sendAlertData: PropTypes.func.isRequired,
	alertType: PropTypes.string.isRequired,
	currentCityCode: PropTypes.string.isRequired,
};

export default SideBarAlert;
