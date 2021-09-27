import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { checkEmail } from 'Utils/validationUtils';
import { updateUserAttributes } from 'Actions/user';
import { strings } from 'Constants/strings';
import { EmailBoxSvg, RightTickGreenSvg } from 'Assets/svg/alert';
import colors from 'Static/typography/colors';
import Conditional from 'Components/common/conditional';

const Wrapper = styled.div`
	box-shadow: 0 1px 8px rgba(0, 0, 0, 0.18);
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
	display: grid;
	grid-template: 'title title' 'icon body' / min-content auto;
	grid-gap: 0.8rem 1.2rem;
`;

const SvgContainer = styled.div`
	grid-area: icon;
	align-self: center;

	.email-svg {
		width: 3.2rem;
		height: 3.2rem;
	}
`;

const InfoHeader = styled.div`
	grid-area: title;

	span {
		font-size: 1.8rem;
		line-height: 2.4rem;
		font-weight: 500;
	}
`;

const InfoContent = styled.div`
	grid-area: body;

	span {
		font-size: 1.4rem;
		color: ${colors.GREY['88']};
	}
`;

const EmailContainer = styled.div`
	border-radius: 0.2rem;
	text-align: center;
	margin-top: 2rem;
	color: ${colors.WHITE};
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
	border-radius: 0.2rem;
	text-align: center;
	margin-top: 2rem;
	color: ${colors.WHITE};
	text-transform: uppercase;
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

	.success-heading {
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
	user,
}) => {
	const [email, setEmail] = React.useState('');
	const [hasShake, setHasShake] = React.useState(false);
	const [transitioning, setTransistioning] = React.useState(false);

	const onEmailInputChange = e => {
		setEmail(e.target.value);
		setHasShake(false);
	};

	const sendAnalyticsEvent = ({ alertEmail }) => {
		// Note: Alert email is different from user identify email
		updateUserAttributes({ alertEmail });
	};

	const sendData = email => {
		sendAlertData({
			email,
			tourId,
			cityName: currentCityCode,
			alertType,
		});
		sendAnalyticsEvent({ alertEmail: email });
	};

	const handleClick = () => {
		if (user) {
			const { email: userEmail } = user;
			sendData(userEmail);
		} else if (checkEmail(email)) {
			setEmail(email);
			setHasShake(false);
			setTransistioning(true);
			sendData(email);
		} else {
			setHasShake(true);
		}
	};

	return (
		<Wrapper>
			<AlertContainer hide={transitioning}>
				<AlertTextContainer>
					<SvgContainer>
						<EmailBoxSvg className='email-svg' />
					</SvgContainer>
					<InfoHeader>
						<span className='block'>{alertHeader}</span>
					</InfoHeader>
					<InfoContent>
						<span className='block'>{alertContent}</span>
					</InfoContent>
				</AlertTextContainer>
				<Conditional if={!user}>
					<EmailContainer shake={hasShake}>
						<input
							type='text'
							placeholder={inputPlaceholder}
							onChange={onEmailInputChange}
						/>
					</EmailContainer>
				</Conditional>
				<AlertButton
					onClick={handleClick}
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
	tourId: PropTypes.number,
	imageSvgSymbol: PropTypes.string,
	alertHeader: PropTypes.string,
	alertContent: PropTypes.string,
	buttonText: PropTypes.string,
	buttonColor: PropTypes.string,
	sendAlertData: PropTypes.func,
	alertType: PropTypes.string,
	currentCityCode: PropTypes.string,
};

export default SideBarAlert;
