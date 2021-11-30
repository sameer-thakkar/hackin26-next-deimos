import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';
import Router, { withRouter } from 'next/router';
import {
	PAGE_TYPE,
	PROFILE_PAGE_TAB,
	UserProfileTypes,
} from 'Constants/constants';
import { formatPrice } from 'Utils/gen';
import LSpan from './localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Conditional from './conditional';
import { getDomainConfig, getHost } from 'Utils/stateUtils';
import LinkWrapper from './linkWrapper';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';
import colors from 'Static/typography/colors';

const HeaderUserBoxWrapper = styled.div`
	position: relative;
	margin-left: 12px;
	display: flex;
	align-items: center;

	.user-info-wrapper {
		height: 100%;
		cursor: pointer;
		display: flex;
		align-items: center;

		.user-image {
			width: 40px;
			height: 40px;
			border-radius: 50%;
			overflow: hidden;

			svg,
			img {
				width: 100%;
				height: 100%;
				object-fit: cover;
			}
		}
	}
	.user-popup {
		position: absolute;
		width: 30em;
		transform: scaleY(0);
		transform-origin: top;
		top: 6em;
		right: 0;
		box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1),
			0px 2px 8px rgba(0, 0, 0, 0.1);
		border-radius: 0.8rem;
		transition: all 0.2s ease-in-out 0s;
		max-height: 0;
		overflow: hidden;
		z-index: 300;
		background-color: white;
		opacity: 0;
		pointer-events: none;

		&.hovered {
			z-index: 9999;
			top: 3.8em;
			max-height: 50em;
			transform: scaleY(1);
			opacity: 1;
			pointer-events: auto;
		}

		.divider {
			margin: 0 2em;
			border: 0;
			border-bottom: 1px ${colors.GREY.E7} solid;
		}

		.user-details-wrapper {
			margin: 2em;
			display: flex;
			.user-image {
				width: 5em;
				height: 5em;
				flex-shrink: 0;
				overflow: hidden;
				border-radius: 50%;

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
				margin-left: 1.2em;

				.user-name {
					width: 100%;
					margin-bottom: 0.6em;
					span {
						font-weight: 500;
					}
				}

				.user-email {
					width: 100%;

					span {
						color: ${colors.GREY['9A']};
					}
				}
			}

			.user-image-large {
				cursor: pointer;
			}
		}

		.account-items {
			margin: 1em 2em;

			.account-item {
				padding: 1em 0;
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
						font-size: 1.4rem;
					}
				}

				&.wallet-wrapper {
					cursor: auto;

					&:hover {
						.label {
							color: ${colors.CHARCOAL};
						}
					}

					.wallet-amount {
						color: ${colors.PURPS};

						span {
							font-size: 1.4em;
							font-weight: 500;
						}
					}

					a {
						display: contents;
					}
				}

				&.sign-out-wrapper {
					.label {
						color: ${colors.GREY['9A']};
						transition: all 0.2s ease-in-out 0s;
					}

					&:hover {
						.label {
							color: ${colors.PURPS};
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

class HeaderUserBox extends React.Component {
	static propTypes = {
		user: PropTypes.object,
		onSignOut: PropTypes.func,
		currentPage: PropTypes.string,
		wishlistCount: PropTypes.number,
		showWishlist: PropTypes.bool,
		host: PropTypes.string,
		loginConfig: PropTypes.object,
		checkoutFlow: PropTypes.bool,
	};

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
		onSignOut();
	};

	handleUserInfoDropdown = () => {
		this.setState({ showUserInfo: !this.state.showUserInfo });
	};

	handleClickOutside = () => {
		this.setState({ showUserInfo: false });
	};

	getDefaultUserImage = () => {
		const svgStyle = {
			background: '#556080',
		};
		return (
			<svg viewBox='0 0 448 448' style={svgStyle}>
				<path
					d='M380.6 421l-10.1-81c-1.5-12.2-9.9-22.5-21.6-26.4l-43.8-14.6c-4.1-1.4-8.5 0.7-10 4.7l-12.2-4.1c-6.5-2.2-10.9-8.3-10.9-15.2v-25.8l34.5-14.4C324.3 236.9 336 219.4 336 200v-8c13.3 0 24-10.7 24-24 0-7-3-13.3-7.8-17.7l4.7-44.2C362.8 49.4 318.4 0 261.4 0H160c-17.1 0-31.7 10.7-37.4 25.8 -23 6.4-39 28.8-36.1 53.8l8.4 71.5C90.7 155.4 88 161.4 88 168c0 13.3 10.7 24 24 24v8c0 19.4 11.7 36.9 29.5 44.3L176 258.7v25.8c0 6.9-4.4 13-10.9 15.2l-12.2 4.1c-1.5-4-5.9-6-10-4.7l-43.8 14.6c-11.7 3.9-20.1 14.2-21.6 26.4l-10.1 81C65.6 435.3 76.8 448 91.2 448h0.2 265.2 0.2C371.2 448 382.4 435.3 380.6 421z'
					fill='#FFD7A3'
				/>
				<path
					d='M136 24L136 24c-29.8 0-52.9 26-49.5 55.6L96 160h40l32-88L136 24z'
					fill='#EF8C56'
				/>
				<path
					d='M272 258h-96v26.5c0 5.7-3 10.9-7.8 13.7C235.2 309.7 272 258 272 258z'
					fill='#FDC88E'
				/>
				<path
					d='M325 152v-64L120 40l0 0c0-22.1 17.9-40 40-40h101.4c57 0 101.4 49.4 95.5 106.1L352 152 325 152z'
					fill='#FF9656'
				/>
				<path
					d='M289 323C273 335.9 249.8 344 224 344c-25.8 0-49-8.1-65.1-21C165.3 338.6 187.2 375.5 224 404 260.8 375.5 282.7 338.7 289 323z'
					fill='#FFC33D'
				/>
				<path
					d='M380.6 421l-10.1-81c-1.5-12.2-9.9-22.5-21.6-26.4l-43.8-14.6c-4.2-1.4-8.8 0.8-10.1 5C278.1 357.5 224 400 224 400s-54.1-42.5-71-96c-1.3-4.2-5.9-6.4-10.1-5l-43.8 14.6c-11.7 3.9-20.1 14.2-21.6 26.4l-10.1 81C65.6 435.3 76.8 448 91.2 448h265.6C371.2 448 382.4 435.3 380.6 421z'
					fill='#95B995'
				/>
				<path
					d='M336 144v-16c0-22.1-17.9-40-40-40H152c-22.1 0-40 17.9-40 40v16c-13.3 0-24 10.7-24 24 0 13.3 10.7 24 24 24v8c0 19.4 11.7 36.9 29.5 44.3l51.7 21.5c9.8 4.1 20.2 6.2 30.8 6.2l0 0c10.6 0 21-2.1 30.8-6.2l51.7-21.5C324.3 236.9 336 219.4 336 200v-8c13.3 0 24-10.7 24-24S349.3 144 336 144z'
					fill='#FFE1B2'
				/>
				<path
					d='M84.2 324.2c-3.6 4.5-5.9 9.9-6.7 15.8l-10.1 81C65.6 435.3 76.8 448 91.2 448H136v-52.1c0-7.7-2.8-15.1-7.8-21L84.2 324.2z'
					fill='#80A68B'
				/>
				<path
					d='M363.8 324.2c3.6 4.5 5.9 9.9 6.7 15.8l10.1 81C382.4 435.3 371.3 448 356.8 448H312v-52.1c0-7.7 2.8-15.1 7.8-21L363.8 324.2z'
					fill='#80A68B'
				/>
				<path
					d='M256 138v-65H128l5.2 19.7C120.6 99.4 112 112.7 112 128v16c-13.3 0-24 10.7-24 24s10.7 24 24 24v8c0 19.4 11.7 36.9 29.5 44.3l51.7 21.5c2.5 1.1 5.1 2 7.7 2.7 -22.8-16.7-38-31.3-47-40.9 -6.5-6.9-10-16.1-10-25.6v-94.9C160 114.3 207.1 132.1 256 138z'
					fill='#FFD7A3'
				/>
				<path
					d='M200 112V96c0 0 20.7 22.7 72 32V96l16 32 48-24 0 0c0-35.3-28.7-64-64-64H120C120 40 126.7 102 200 112z'
					fill='#FF9656'
				/>
				<path
					d='M120 40c0 0 6.7 62 80 72 -32.7-36-40-91.3-40-112C137.9 0 120 17.9 120 40z'
					fill='#EF8C56'
				/>
			</svg>
		);
	};

	getUserImage = () => {
		const {
			user: { name, imageUrl },
		} = this.props;
		return (
			<div className='user-image'>
				{imageUrl ? (
					<img alt={name} src={imageUrl} />
				) : (
					this.getDefaultUserImage()
				)}
			</div>
		);
	};

	render() {
		const {
			user,
			wishlistCount,
			showWishlist,
			loginConfig: { showWrapper },
			router: {
				query: { lang },
			},
		} = this.props;
		const {
			name,
			email,
			walletCredits,
			walletCurrency,
			userProfileType,
			affiliateDetails,
		} = user;
		const { markUpEnabled } = affiliateDetails ?? {};
		const formattedWalletAmount = formatPrice(
			walletCredits,
			walletCurrency,
		);

		const langURLPrefix = lang ? `/${lang}` : '';

		return (
			<HeaderUserBoxWrapper className='header-user-box-wrapper'>
				<Conditional if={showWrapper}>
					<div
						className='header-user-wrapper'
						onClick={this.handleUserInfoDropdown}
					>
						<div className='user-info-wrapper'>
							{this.getUserImage()}
						</div>
						<div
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
							<div className='account-items'>
								<Conditional
									if={
										markUpEnabled &&
										userProfileType ===
											UserProfileTypes.DISTRIBUTION_PARTNER
									}
								>
									<Link
										href={`${langURLPrefix}/profile/${PROFILE_PAGE_TAB.PRICE_MARKUP}`}
										prefetch={false}
									>
										<a
											className='item-link account-item'
											rel='nofollow'
										>
											<div className='label'>
												<LSpan>
													{
														strings.UPP_TABS
															.PRICE_MARKUP
													}
												</LSpan>
											</div>
										</a>
									</Link>
								</Conditional>
								<Link
									href={`${langURLPrefix}/profile/${PROFILE_PAGE_TAB.BOOKING}`}
									prefetch={false}
								>
									<a
										className='item-link account-item'
										rel='nofollow'
									>
										<div className='label'>
											<LSpan>
												{strings.UPP_TABS.RESERVATIONS}
											</LSpan>
										</div>
									</a>
								</Link>
								<Conditional
									if={
										userProfileType !==
										UserProfileTypes.DISTRIBUTION_PARTNER
									}
								>
									<div className='account-item wallet-wrapper'>
										<LinkWrapper
											href={`${
												lang ? '/[lang]' : ''
											}/profile/${
												PROFILE_PAGE_TAB.CREDITS
											}`}
											url={`${
												lang ? `/${lang}` : ''
											}/profile/${
												PROFILE_PAGE_TAB.CREDITS
											}`}
											noLinkCondition={!showWishlist}
											className={'item-link'}
										>
											<a
												className='item-link'
												rel='nofollow'
											>
												<div className='label'>
													<LSpan>
														{
															strings.UPP_TABS
																.CREDITS
														}
													</LSpan>
												</div>
												<div className='wallet-amount'>
													<span>
														{formattedWalletAmount}
													</span>
												</div>
											</a>
										</LinkWrapper>
									</div>
								</Conditional>
								<Conditional if={showWishlist}>
									<Link
										href={`${
											lang ? '/[lang]' : ''
										}/wishlists/user/[userId]`}
										as={`${
											lang ? `/${lang}` : ''
										}/wishlists/user/${user.get(
											'customerId',
										)}`}
									>
										<a
											className='item-link account-item'
											rel='nofollow'
										>
											<div className='label'>
												<span>
													{strings.UPP_TABS.WISHLISTS}{' '}
													({wishlistCount})
												</span>
											</div>
										</a>
									</Link>
								</Conditional>
								<div
									className='account-item sign-out-wrapper'
									onClick={this.onSignOut}
								>
									<div className='label'>
										<LSpan>
											{strings.UPP_TABS.SIGN_OUT}
										</LSpan>
									</div>
								</div>
							</div>
						</div>
					</div>
				</Conditional>
			</HeaderUserBoxWrapper>
		);
	}
}

const mapStateToProps = state => ({
	host: getHost(state),
	loginConfig: getDomainConfig(state, ['login']),
	showWishlist: getDomainConfig(state, ['showWishlist']),
});

export default withRouter(
	connect(mapStateToProps, null)(enhanceWithClickOutside(HeaderUserBox)),
);
