import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import { checkEmail } from 'Utils/validationUtils';
import { updateUserAttributes } from 'Actions/user';
import { strings } from 'Constants/strings';
import { EmailBoxSvg, RightTickGreenSvg } from 'Assets/svg/alert';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import Conditional from 'Components/common/conditional';
import { WANDERFEST } from 'Constants/constants';
import Link from 'next/link';

const Wrapper = styled.div`
	border-radius: 0.8rem;
	border: 1px solid ${colors.GREY_DS.G6};
	padding: 2.4em 2em 2em;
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
`;

const LeftContainer = styled.div`
	.email-svg {
		width: 5.2rem;
		height: 5.2rem;
	}
`;

const RightContainer = styled.div`
	margin-left: 1rem;
`;

const InfoHeader = styled.div`
	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		color: ${colors.GREY_DS.G3};
	}
`;

const InfoContent = styled.div`
	margin-top: 0.8rem;

	span {
		font-size: 1.4rem !important;
		line-height: 2rem !important;
		color: ${colors.GREY_DS.G3};
	}
`;

const EmailContainer = styled.div`
	text-align: center;
	margin-top: 2rem;
	color: ${colors.WHITE};

	input {
		height: 4.4rem;
		color: ${colors.CHARCOAL};
		width: 100%;
		padding: 1.2rem;
		border: solid 1px ${colors.GREY_DS.G6};
		border-radius: 0.4rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

		&:focus {
			outline: none;
		}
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
	border-radius: 0.4rem;
	text-align: center;
	margin-top: 1.2rem;
	color: ${colors.WHITE};
	text-transform: capitalize;
	pointer-events: all;
	cursor: pointer;
	padding: 1.1rem 0 1.3rem;
	background: ${colors.PURPS};

	.alert-button-text {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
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
			height: 10rem;
			width: 10rem;
			margin: 0.4rem auto 2.8rem;
		}
	}

	.success-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G3};
	}

	.success-text {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		margin: 0.4rem auto;
		color: ${colors.GREY_DS.G3};
	}
`;

export const WanderfestLinkWrapper = ({
	children,
	isWanderfestDropProduct,
}) => {
	if (isWanderfestDropProduct) {
		return (
			<Link href={WANDERFEST.LANDING_PAGE_URL}>
				<a>{children}</a>
			</Link>
		);
	}
	return children;
};

const CryEmojiContainer = styled.div`
	width: 5.2rem;
	height: 5.2rem;
	border-radius: 100%;
	background-color: #f0f0f0;
	justify-content: center;
	align-items: center;
	display: flex;
	font-size: 2rem;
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
	isWanderfestDropProduct,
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
			setTransistioning(true);
		} else if (checkEmail(email)) {
			setEmail(email);
			setHasShake(false);
			setTransistioning(true);
			sendData(email);
		} else {
			setHasShake(true);
			setTimeout(() => {
				setHasShake(false);
			}, 1000);
		}
	};

	return (
		<Wrapper>
			<AlertContainer hide={transitioning}>
				<AlertTextContainer>
					<LeftContainer>
						{isWanderfestDropProduct ? (
							<CryEmojiContainer>😭</CryEmojiContainer>
						) : (
							<EmailBoxSvg className='email-svg' />
						)}
					</LeftContainer>
					<RightContainer>
						<InfoHeader>
							<span className='block'>{alertHeader}</span>
						</InfoHeader>
						<InfoContent>
							<span className='block'>{alertContent}</span>
						</InfoContent>
					</RightContainer>
				</AlertTextContainer>
				<Conditional if={!user && !isWanderfestDropProduct}>
					<EmailContainer shake={hasShake}>
						<input
							type='text'
							placeholder={inputPlaceholder}
							onChange={onEmailInputChange}
						/>
					</EmailContainer>
				</Conditional>
				<WanderfestLinkWrapper
					isWanderfestDropProduct={isWanderfestDropProduct}
				>
					<AlertButton onClick={handleClick}>
						<span className='alert-button-text'>
							{buttonText.toLowerCase()}
						</span>
					</AlertButton>
				</WanderfestLinkWrapper>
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
	isWanderfestDropProduct: PropTypes.bool,
};

export default SideBarAlert;
