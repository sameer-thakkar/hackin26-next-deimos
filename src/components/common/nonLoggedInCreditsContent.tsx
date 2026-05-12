import React, { useEffect, useState } from 'react';
import Image from 'next/legacy/image';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import EmailLoginBox from 'Containers/common/emailLoginBox';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	MANAGE_BOOKING_VIEW_CREDITS,
	SIGNED_OUT_USER_IMG_SRC,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LH2 from './localizedTags/localizedHeading2';
import LP from './localizedTags/localizedParagraph';
import Conditional from './conditional';
import LoginWrapper from './loginWrapper';

interface INonLoggedInContent {
	isDesktop: boolean;
	queryParams: { [key: string]: any };
}

const ContentWrapper = styled.div<{ $isDesktop: boolean }>`
	background-color: ${colors.WHITE};
	margin-top: 5rem;
	margin-bottom: 5rem;

	${props =>
		props.$isDesktop
			? ''
			: `margin-top: 3rem; 
                margin-right: 1.5rem; 
                margin-left: 1.5rem;
            `};

	.sub-container {
		display: flex;
		flex-direction: row;
		justify-content: space-around;

		${props =>
			props.$isDesktop
				? 'flex-direction: row;'
				: 'flex-direction: column'};

		.img-container {
			display: flex;
			justify-content: center;
			align-items: center;
			position: relative;

			.signed-out-image {
				width: 100%;
			}
		}

		.content-container {
			max-width: 384px;

			.login-modal-title {
				grid-area: title;
				color: ${colors.GREY_DS.G2};

				${props =>
					props.$isDesktop
						? ''
						: `margin-top: 3rem; 
                        	text-align: center;
                        `};

				${props =>
					getFontDetailsByLabel(
						props.$isDesktop
							? TYPE_LABELS.HEADING_LARGE
							: TYPE_LABELS.HEADING_REGULAR,
					)}
			}

			.login-modal-subtitle {
				grid-area: subtitle;
				margin-top: 0.5rem;
				margin-bottom: 1.5rem;
				color: ${colors.GREY['22']};
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};

				${props => (props.$isDesktop ? '' : `text-align: center;`)};

				.bold-email {
					font-weight: 500;
				}
			}

			.login-modal-divider {
				grid-area: divider;
				color: ${colors.GREY_DS.G3};
				display: flex;
				align-items: center;
				text-transform: uppercase;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
				${props =>
					props.$isDesktop ? 'margin: 2rem 0;' : `margin: 1rem 0;`};

				&::before,
				&::after {
					content: '';
					flex-grow: 1;
					background: ${colors.GREY_DS.G6};
					height: 1px;
				}

				&::before {
					margin: 0.125rem 0.3125rem 0 0;
				}

				&::after {
					margin: 0.125rem 0 0 0.3125rem;
				}
			}

			.login-button {
				border-radius: 0.5rem;
				cursor: pointer;
				border: 1px solid ${colors.GREY_DS.G6};
			}

			.email-login-input-field {
				#email-login-input-field {
					border-radius: 0.75rem;
				}
			}

			//apple button case for smaller screen
			.login-button:nth-child(2) {
				margin-bottom: 0;
			}
		}
	}
`;

export const NonLoggedInContent: React.FC<
	React.PropsWithChildren<INonLoggedInContent>
> = props => {
	const intl = useIntlAdapter();
	const { queryParams, isDesktop } = props;
	const { emailId = '', source = '' } = queryParams ?? {};
	const [hideEmailButton, setHideEmailButton] = useState<boolean>(true);

	useEffect(() => {
		const handleEmailButtonVisibility = (): void => {
			const windowWidth = window.innerWidth;
			const windowHeight = window.innerHeight;

			if (windowHeight < 800 && windowWidth < 400) {
				setHideEmailButton(false);
			}
		};

		handleEmailButtonVisibility();
		window?.addEventListener('resize', handleEmailButtonVisibility, {
			passive: true,
		});

		return (): void => {
			window?.removeEventListener('resize', handleEmailButtonVisibility);
		};
	}, []);

	const isManageBookingRedirection =
		emailId && source === MANAGE_BOOKING_VIEW_CREDITS;

	return (
		<ContentWrapper $isDesktop={isDesktop}>
			<div className='sub-container'>
				<div className='img-container'>
					<Image
						src={SIGNED_OUT_USER_IMG_SRC}
						alt='User image'
						className='signed-out-image'
						height={isDesktop ? 276 : 190}
						width={isDesktop ? 350 : 240}
						loading='eager'
					/>
				</div>
				<div className='content-container'>
					<LH2 className='login-modal-title'>
						{intl.t('CREDITS_PAGE_LOGIN_SECTION.ACCESS_CREDITS')}
					</LH2>
					{isManageBookingRedirection ? (
						<LP className='login-modal-subtitle'>
							<span>
								{intl.t(
									'CREDITS_PAGE_LOGIN_SECTION.CREDITS_SECURE_WITH_EMAIL',
								)}
							</span>
							<span className='bold-email'>{emailId}</span>
						</LP>
					) : (
						<LP className='login-modal-subtitle'>
							{intl.t(
								'CREDITS_PAGE_LOGIN_SECTION.CREDITS_SECURE',
							)}
						</LP>
					)}
					<LoginWrapper
						hideEmailButton={hideEmailButton}
						addDivider={hideEmailButton}
						showAppleLogin
						showGoogleLogin
						addDividerBeforeEmailLoginBtn={!hideEmailButton}
					/>
					<Conditional if={hideEmailButton}>
						<EmailLoginBox />
					</Conditional>
				</div>
			</div>
		</ContentWrapper>
	);
};
