/* eslint-disable @next/next/no-img-element */
import React from 'react';
import styled from 'styled-components';
import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

import { strings } from 'Constants/strings';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { WhatsappSvg } from 'Assets/svg/whatsapp';
import { EmailSvg } from 'Assets/svg/email';
import { ChatSvg } from 'Assets/svg/mobile/chat';
import { CallUsSvg } from 'Assets/svg/mobile/callUs';

const HelpStripWrapper = styled.div`
	display: flex;
	justify-content: space-between;
	padding: 5rem 0;
	margin-top: 8.89rem;
	align-items: center;
	position: relative;

	.need-help-btn-wrapper {
		display: grid;
		grid-template-columns: repeat(3, 19.34rem);
		grid-column-gap: 20px;
		position: relative;

		a {
			height: 5.55rem;
			border-radius: 4px;
			border: solid 1px ${colors.GREY.EB};
			background-color: ${colors.WHITE};
			display: flex;
			flex-direction: row;
			justify-content: center;
			align-items: center;
			place-items: center;
			font-family: ${fonts.GRAPHIK};
			font-size: 1.56rem;
			line-height: 1.29;
			color: ${colors.CHARCOAL};
			cursor: pointer;
			text-transform: uppercase;
		}

		span {
			margin-left: 0.8rem;
		}
	}

	.help-popup-wrapper {
		position: absolute;
		display: grid;
		bottom: calc(100% - 20px);
		right: 0;
		background-color: ${colors.WHITE};
		z-index: 1;
		padding: 2em 3em;
		width: max-content;
		grid-row-gap: 2em;
		box-shadow: 0 3px 6px 0 rgba(0, 0, 0, 0.08);

		h2 {
			display: none;
		}

		.pop-up-cancel-cta {
			position: absolute;
			filter: invert(1);
			top: 1.67rem;
			right: 1.67rem;
			cursor: pointer;

			img {
				width: 1rem;
				height: 1rem;
			}
		}

		a {
			display: inherit;
			place-items: center;
			grid-template-columns: 3rem auto;
			grid-column-gap: 2rem;

			&:first-of-type {
				padding-top: 2rem;
			}
		}
	}

	@media (max-width: 768px) {
		margin-top: 0;
		padding: 2.8rem 0 1.6rem;
		border-top: 1px solid ${colors.GREY.DA};
		flex-direction: column;

		.need-help-btn-wrapper {
			margin-top: 1.5rem;
			grid-template-columns: unset;
			grid-row-gap: 1.5rem;
			place-items: center;
			min-width: 18rem;

			a {
				width: 100%;
				text-decoration: none;
				display: flex;
				flex-direction: row;
				justify-content: center;
				align-items: center;
			}

			span {
				margin-left: 0.8rem;
			}
		}

		.help-popup-wrapper {
			position: fixed;
			grid-template-rows: repeat(7, 7em);
			place-items: center;
			grid-row-gap: 0rem;
			border-radius: 1px;
			grid-template-columns: max-content;
			box-shadow: none;
			border: none;
			width: 90vw;
			left: 2rem;
			height: 80vh;
			top: 2rem;
			background: ${colors.WHITE};
			padding-top: 3rem;

			h2 {
				display: block;
				font-size: 20px;
			}

			.pop-up-cancel-cta {
				position: absolute;
				filter: invert(1);
				top: 2rem;
				right: 3rem;
				cursor: pointer;

				img {
					width: 1.5rem;
					height: 1.5rem;
				}
			}

			a {
				width: 100%;
				height: 60%;
				display: inherit;
				place-items: center;
				border-radius: 1px;
				border: solid 0.5px ${colors.GREY.EB};
				padding: 0 1rem;
				text-decoration: none;
				color: ${colors.GREY_DS.G2};

				&:first-of-type {
					padding-top: 0rem;
				}

				img {
					width: 100%;
				}
			}
		}
	}
`;

const HelpStrip = () => {
	const [isSidePopupActive, setSidePopupState] = React.useState(false);

	const sendAnalyticsEvent = type =>
		trackEvent({
			eventName: 'Support Options Clicked On Help Page',
			Type: type,
		});

	const onCallUsClick = () => {
		setSidePopupState(true);
		sendAnalyticsEvent('call support');
	};

	return (
		<HelpStripWrapper>
			<LH2>{strings.HELP_PAGE.STILL_NEED_HELP}</LH2>
			<div className='need-help-btn-wrapper'>
				{!PlatformUtils.isDesktop() && (
					<a
						target='_blank'
						href='https://wa.me/18592512464?text='
						onClick={() => sendAnalyticsEvent('whatsapp')}
						rel='noreferrer'
					>
						<WhatsappSvg />
						<span>{strings.CMN_CONTACT.whatsapp}</span>
					</a>
				)}
				<a
					href='mailto:support@headout.com'
					onClick={() => sendAnalyticsEvent('email support')}
				>
					<EmailSvg />
					<span>{strings.CMN_CONTACT.emailUs}</span>
				</a>
				<a
					href='https://secure.livechatinc.com/licence/8339531/v2/open_chat.cgi?groups=2'
					target='_blank'
					rel='noopener noreferrer'
					onClick={() => sendAnalyticsEvent('chat support')}
				>
					<ChatSvg />
					<span>{strings.CMN_CONTACT.chat}</span>
				</a>
				<a onClick={onCallUsClick}>
					<CallUsSvg />
					<span>{strings.CMN_CONTACT.callUs}</span>
				</a>
			</div>
			<Conditional if={isSidePopupActive}>
				<div className='help-popup-wrapper'>
					<div
						className='pop-up-cancel-cta'
						onClick={() => setSidePopupState(false)}
					>
						<img
							alt='cancel'
							src='https://cdn-imgix-open.headout.com/Home%20Page/noun-cancel-1580467@3x.png'
						/>
					</div>
					<LH2>{strings.CMN_CONTACT.callOurHelpline}</LH2>
					<a href='tel:+1 347 897 0100'>
						<img
							alt='flag-usa'
							src='https://cdn-imgix-open.headout.com/Home%20Page/ea-96390-badabde-0-fcca-95-c-181-f-4-c-40-fe@3x.png'
						/>
						<span>+1 347 897 0100</span>
					</a>
					<a href='tel:+44 117 325 5305'>
						<img
							alt='flag-uk'
							src='https://cdn-imgix-open.headout.com/Home%20Page/1280-px-flag-of-the-united-kingdom-svg@3x.png'
						/>
						<span>+44 117 325 5305</span>
					</a>
					<a href='tel:+971 8 000 321171'>
						<img
							alt='flag-uae'
							src='https://cdn-imgix-open.headout.com/Home%20Page/uae.png'
						/>
						<span>+971 8 000 321171</span>
					</a>
					<a href='tel:+61 3 7066 3969'>
						<img
							alt='flag-aus'
							src='https://cdn-imgix-open.headout.com/Home%20Page/aus.png?auto=compress&w=255&fit=min'
						/>
						<span>+61 3 7066 3969</span>
					</a>
					<a href='tel:+34518890338'>
						<img
							alt='flag-es'
							src='https://cdn-imgix-open.headout.com/Home%20Page/spain.png'
						/>
						<span>+34518890338</span>
					</a>
					<a href='tel:+33644632370'>
						<img
							alt='flag-fr'
							src='https://cdn-imgix-open.headout.com/Home%20Page/france.png'
						/>
						<span>+33644632370</span>
					</a>
				</div>
			</Conditional>
		</HelpStripWrapper>
	);
};

export default HelpStrip;
