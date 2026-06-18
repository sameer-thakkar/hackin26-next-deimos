import React from 'react';
import Router, { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';
import { ViewSavedCard } from 'Components/common/profileSection/savedCardSection/viewSavedCard';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { convertibleFormatPrice } from 'Utils/currencyUtils';
import { isWhitelabel as isWhitelabelledHost } from 'Utils/hostUtils';
import { getRandomImage } from 'Utils/reviewUtils';
import { getDomainConfig, getHost } from 'Utils/stateUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { PAGE_TYPE, UserProfileTypes } from 'Constants/constants';

import colors from 'Static/typography/colors';

import LinkCTA from '../linkCTA';

import { DeleteAccountSection } from './deleteAccount/deleteAccountSection';
import { DESKTOP_DELETE_SAVED_CARD_MODAL_ID } from './savedCardSection/deleteSavedCard/desktopDeleteModal';

const HEADER_USER_MENU_ID = 'header-user-account-menu';

const HeaderUserBoxWrapper = styled.div`
	position: relative;
	margin-left: 12px;
	display: flex;
	align-items: center;
	border-width: 1px;
	border-style: solid;
	border-radius: 50%;
	border-color: ${colors.WHITE};

	.user-info-wrapper {
		height: 100%;
		cursor: pointer;
		display: flex;
		align-items: center;

		.user-image {
			width: 36px;
			height: 36px;
			border-radius: 50%;
			overflow: hidden;
			position: relative;

			svg,
			img {
				user-drag: none;
				width: 100%;
				height: 100%;
				object-fit: cover;
			}
		}
	}
	.user-popup {
		position: absolute;
		width: 20.8125rem;
		transform: scaleY(0);
		transform-origin: top;
		top: 3.75rem;
		right: 0;
		box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1),
			0px 2px 8px rgba(0, 0, 0, 0.1);
		border-radius: 0.5rem;
		transition: all 0.2s ease-in-out 0s;
		max-height: 0;
		overflow: hidden;
		z-index: 300;
		background-color: white;
		opacity: 0;
		pointer-events: none;

		&.hovered {
			z-index: 9999;
			top: 3.75rem;
			max-height: 37.5rem;
			transform: scaleY(1);
			opacity: 1;
			pointer-events: auto;
		}

		.divider {
			margin: 0 1.25rem;
			border: 0;
			border-bottom: 1px ${colors.GREY.E7} solid;
		}

		.user-details-wrapper {
			margin: 1.25rem;
			display: flex;

			.user-image {
				width: 3.125rem;
				height: 3.125rem;
				flex-shrink: 0;
				overflow: hidden;
				border-radius: 50%;
				position: relative;
				svg,
				img {
					width: 100%;
					height: 100%;
					object-fit: cover;
				}
			}

			.user-name-email-wrapper {
				display: flex;
				flex-direction: column;
				flex: 1;
				margin-left: 0.75rem;

				.user-name {
					width: 100%;
					margin-bottom: 0.375rem;
					span {
						font-weight: 500;
					}
				}

				.user-email {
					max-width: 14.44rem;
					overflow: hidden;
					text-overflow: ellipsis;
					color: ${colors.GREY['9A']};
				}
			}

			.user-image-large {
				cursor: pointer;
			}
		}

		.mt0 {
			margin-top: 0 !important;
		}

		.account-items {
			padding: 0.5rem 1.5rem 1.5rem 1.5rem;
			display: flex;
			flex-direction: column;
			gap: 1.5rem;

			.account-item {
				cursor: pointer;
				display: flex;
				align-items: center;
				text-decoration: none;

				&:hover {
					.label {
						color: ${colors.PURPS};
					}
				}

				.label {
					flex: 1;
					color: ${colors.CHARCOAL};
					text-align: left;

					span {
						font-size: 0.875rem;
					}
				}

				&.wallet-wrapper {
					cursor: auto;

					&:hover {
						.label {
							color: ${colors.PURPS};
						}
					}

					.wallet-amount {
						color: ${colors.PURPS};

						span {
							font-size: 0.875rem;
							font-weight: 500;
						}
					}

					a {
						display: contents;
					}
				}

				&.sign-out-wrapper {
					.label {
						color: ${colors.WARNING_RED_1};
						transition: all 0.2s ease-in-out 0s;
					}

					&:hover {
						.label {
							color: ${colors.WARNING_RED_800};
						}
					}
				}
			}
		}

		.extra-items-list {
			margin: 0 20px 25px;
		}
	}
`;

const CreditsWrapper = styled.div<{ $isWhitelabel: boolean }>`
	&:hover {
		// important is required as classnames are taking precedence over styled components
		.label {
			color: ${({ $isWhitelabel }) =>
				$isWhitelabel ? colors.CHARCOAL : colors.PURPS} !important;
		}
	}
`;

type HeaderUserBoxProps = {
	user?: any;
	onSignOut?: (...args: any[]) => any;
	currentPage?: string;
	checkoutFlow?: boolean;
	host?: string;
	loginConfig?: any;
	router: any;
	intl: TIntlAdapter;
};

type HeaderUserBoxState = any;

class HeaderUserBox extends React.Component<
	HeaderUserBoxProps,
	HeaderUserBoxState
> {
	state = {
		showUserInfo: false,
	};

	onSignOut = () => {
		const { currentPage, onSignOut } = this.props;
		if (
			currentPage === PAGE_TYPE.ACCOUNT ||
			currentPage === PAGE_TYPE.ORDER_STATUS
		) {
			this.setState({ showHover: true });
			Router.replace('/');
		}
		onSignOut?.();
	};

	handleUserInfoDropdown = () => {
		this.setState((prevState: HeaderUserBoxState) => ({
			showUserInfo: !prevState.showUserInfo,
		}));
		trackEvent({
			eventName: ANALYTICS_EVENTS.USER_PROFILE.ICON_CLICKED,
		});
	};

	handleClickOutside = () => {
		// If delete saved card modal is open, don't close the user info
		const deleteModalElement = document.getElementById(
			DESKTOP_DELETE_SAVED_CARD_MODAL_ID,
		);
		if (deleteModalElement) {
			return;
		}
		this.setState({ showUserInfo: false });
	};

	getUserImage = () => {
		const {
			user: { name, imageUrl },
		} = this.props;

		return (
			<div className='user-image'>
				{/*eslint-disable-next-line @next/next/no-img-element*/}
				<img alt={name} src={imageUrl ?? getRandomImage(name)} />
			</div>
		);
	};

	getUserCreditsSection = () => {
		const formattedWalletAmount = convertibleFormatPrice(this.props.user);
		const { intl } = this.props;

		return (
			<>
				<div className='label'>
					<LSpan>{intl.t('UPP_TABS.CREDITS')}</LSpan>
				</div>
				<div className='wallet-amount'>
					<span>{formattedWalletAmount}</span>
				</div>
			</>
		);
	};

	render() {
		const {
			user,
			intl,
			loginConfig: { showWrapper },
			router: {
				query: { lang },
			},
			host,
		} = this.props;
		const { name, email, userProfileType } = user;

		const langURLPrefix = lang && lang !== 'en' ? `/${lang}` : '';
		const isWhitelabel =
			isWhitelabelledHost({ host }) || (host ?? '').startsWith('book.');

		return (
			<HeaderUserBoxWrapper className='header-user-box-wrapper'>
				<Conditional if={showWrapper}>
					<div className='header-user-wrapper'>
						<button
							className='user-info-wrapper'
							onClick={this.handleUserInfoDropdown}
							aria-label='User profile'
							aria-expanded={this.state.showUserInfo}
							aria-controls={HEADER_USER_MENU_ID}
							type='button'
						>
							{this.getUserImage()}
						</button>
						<div
							id={HEADER_USER_MENU_ID}
							className={`user-popup ${
								this.state.showUserInfo ? 'hovered' : ''
							}`}
						>
							<div className='user-details-wrapper'>
								<div className='user-image-large'>
									{this.getUserImage()}
								</div>
								<div className='user-name-email-wrapper'>
									<div className='user-name'>
										<span>{name}</span>
									</div>
									<div className='user-email'>
										<span>{email}</span>
									</div>
								</div>
							</div>
							<div className={'account-items'}>
								<Conditional if={!isWhitelabel}>
									<a
										href={`${langURLPrefix}/profile/${'booking'}`}
										className='item-link account-item'
										rel='nofollow'
									>
										<div className='label'>
											<LSpan>
												{intl.t(
													'UPP_TABS.RESERVATIONS',
												)}
											</LSpan>
										</div>
									</a>
								</Conditional>

								<Conditional
									if={
										userProfileType !==
										UserProfileTypes.DISTRIBUTION_PARTNER
									}
								>
									<CreditsWrapper
										$isWhitelabel={isWhitelabel}
										className='account-item wallet-wrapper'
									>
										{isWhitelabel ? (
											<>{this.getUserCreditsSection()}</>
										) : (
											<a
												href={`${langURLPrefix}/profile/${'credits'}`}
												className={'item-link'}
												rel='nofollow'
											>
												{this.getUserCreditsSection()}
											</a>
										)}
									</CreditsWrapper>
								</Conditional>

								<div className='label'>
									<ViewSavedCard />
								</div>

								<div className='label'>
									<DeleteAccountSection />
								</div>

								<LinkCTA
									as='button'
									size='regular'
									text={intl.t('UPP_TABS.SIGN_OUT')}
									onClick={this.onSignOut}
									aria-label='Sign out'
									className='account-item sign-out-wrapper'
									linkType='destructive'
									underline={false}
									heavy={true}
								/>
							</div>
						</div>
					</div>
				</Conditional>
			</HeaderUserBoxWrapper>
		);
	}
}

const mapStateToProps = (state: any) => ({
	host: getHost(state),
	loginConfig: getDomainConfig(state)?.['login'] || {
		showGoogleLoginButton: true,
		showWrapper: true,
		showAppleLoginButton: true,
	},
});

const HeaderUserBoxWithIntl = (props: Omit<HeaderUserBoxProps, 'intl'>) => {
	const intl = useIntlAdapter();
	return <HeaderUserBox {...props} intl={intl} />;
};

const EnhancedHeaderUserBox = enhanceWithClickOutside(
	HeaderUserBoxWithIntl,
) as unknown as React.ComponentType<Omit<HeaderUserBoxProps, 'intl'>>;

const ConnectedHeaderUserBox = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	return <EnhancedHeaderUserBox {...ownProps} {...stateProps} />;
};

export default withRouter(ConnectedHeaderUserBox) as React.ComponentType<
	Omit<HeaderUserBoxProps, 'intl' | 'router'> & { router?: any }
>;
