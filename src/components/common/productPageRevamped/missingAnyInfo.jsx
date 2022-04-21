import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { openChat } from 'Utils/chatUtils';
import PlatformUtils from 'Utils/platformUtils';
import LSpan from '../localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { BondSvgSvg, SadSvgSvg } from 'Assets/svg/product';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { useRouter } from 'next/router';

const Wrapper = styled.div`
	display: flex;
	align-items: center;
	margin-top: 4.4rem;
	padding-bottom: 2.8rem;
	border-bottom: 1px solid ${colors.GREY.E2};

	@media (max-width: 768px) {
		justify-content: space-between;
		border-bottom: 1px solid ${colors.GREY.E2};
	}
`;

const Title = styled.div`
	font-family: ${fonts.HALYARD.DISPLAY};
	color: ${colors.GREY['44']};
	letter-spacing: 0.06rem;
	margin-right: 2em;
	display: flex;
	align-items: center;

	svg {
		width: 3em;
		height: 3em;
		margin-right: 1em;
	}
	@media (max-width: 768px) {
		margin-right: 1rem;
	}
`;

const ActionItems = styled.div`
	display: flex;
	align-items: center;
	div {
		padding: 0.8rem 1.2rem;
		margin-right: 1.2em;
		text-align: center;
		cursor: pointer;
		background-color: ${colors.GREY.G7};
		border-radius: 0.4rem;
		span {
			margin: auto;
			font-size: 1.4rem;
			font-weight: ${fonts.FONT_WEIGHT.NORMAL};
			vertical-align: middle;
			text-align: center;

			color: ${colors.GREY['44']};
		}

		@media (max-width: 768px) {
			:last-of-type {
				margin-right: 0;
			}
			span {
				font-size: 1.2rem;
			}
		}
	}
`;

const HeaderChatButton = styled.a`
	border-radius: 0.4rem;
	background-color: ${colors.GREY.G7};

	text-decoration: none;
	padding: 0.8rem 1.2rem;
	margin-top: 9px;
	display: block;
	width: fit-content;
	text-align: center;
	span {
		text-transform: uppercase;
		margin: auto;
		font-size: 1.4rem;
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		vertical-align: middle;
		text-align: center;

		color: ${colors.GREY['44']};
	}
`;

function MissingAnyInfo({ onMissingInfoClick }) {
	const [yesClick, setYesClick] = React.useState(false);
	const [noClick, setNoClick] = React.useState(false);
	const {
		query: { lang = 'en' },
	} = useRouter();

	const onYesClick = () => {
		if (PlatformUtils.isDesktop()) {
			openChat();
		}
		setYesClick(true);
		onMissingInfoClick?.(true);
	};

	const onNoClick = () => {
		setNoClick(true);
		onMissingInfoClick?.(false);
	};

	if (noClick) {
		return (
			<Wrapper>
				<Title className=' green'>
					<BondSvgSvg />
					<span>{strings.PPMI_THANKS}</span>
				</Title>
			</Wrapper>
		);
	} else if (yesClick) {
		const chatHtml = (
			<HeaderChatButton onClick={openChat}>
				<LSpan>{strings.PPMI_CHAT}</LSpan>
			</HeaderChatButton>
		);
		return (
			<Wrapper>
				<Title>
					<SadSvgSvg />
					<span>
						{strings.PPMO_LET_US_KNOW}
						{PlatformUtils.isDesktop()
							? ` ${strings.PPMI_CHAT}.`
							: chatHtml}
					</span>
				</Title>
			</Wrapper>
		);
	}
	return (
		<Wrapper>
			<Title>
				<LSpan>{strings.PPMI_MISSING_ANY_INFO}</LSpan>
			</Title>
			<ActionItems>
				<div onClick={onYesClick}>
					<LSpan>{strings.YES}</LSpan>
				</div>
				<div onClick={onNoClick}>
					<LSpan>{strings.NO}</LSpan>
				</div>
			</ActionItems>
		</Wrapper>
	);
}

MissingAnyInfo.propTypes = {
	product: PropTypes.object.isRequired,
};

export default MissingAnyInfo;
