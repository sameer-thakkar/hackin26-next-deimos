import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import Router, { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Icon } from '@headout/eevee';
import CompassFilled from '@headout/onix/web/ui/fill/CompassFilled';
import GridFilled from '@headout/onix/web/ui/fill/GridFilled';
import UserFilled from '@headout/onix/web/ui/fill/UserFilled';
import Compass from '@headout/onix/web/ui/stroke/Compass';
import Grid from '@headout/onix/web/ui/stroke/Grid';
import User from '@headout/onix/web/ui/stroke/User';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { hideMobileStickyFooter } from 'Utils/bookingFlowUtils';
import { getRandomImage } from 'Utils/reviewUtils';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentPage,
	getDomainConfig,
	getHost,
	getUser,
} from 'Utils/stateUtils';
import { getWebPathString } from 'Utils/urlUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const StickyFooterWrapper = styled.div<{ isUserLoggedIn?: boolean }>`
	position: fixed;
	bottom: 0;
	width: 100%;
	background-color: #fff;
	z-index: 100;
	border-top: 1px solid #e2e2e2;
	display: flex;
	justify-content: space-around;
	align-items: center;
	height: 3.75rem;

	.tile {
		align-items: center;
		cursor: pointer;
		display: flex;
		flex-direction: column;
		font-size: 10px;
		justify-content: center;
		text-align: center;
		width: 33%;

		&:active {
			color: ${colors.GREY_DS.G3};
		}
	}

	&.lower-zindex {
		z-index: 10;
	}

	.icon {
		position: relative;
		font-size: 10px;
	}

	.footer-element-text {
		margin-top: 0.25rem;
		font-size: 10px;
		height: 1rem;
		.text {
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		}
	}

	.account-tab {
		.image-container {
			position: relative;
			display: flex;
			flex-direction: column;
			align-items: center;

			.user-image {
				width: 22px;
				height: 22px;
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

			.headout-pro-border {
				border-width: 2px;
				border-style: solid;
				border-color: rgba(241, 76, 255, 1);
			}
		}
	}

	.categories-tab {
		background-color: ${colors.WHITE};
		border: none;
	}

	.active-tab {
		.text {
			color: ${colors.GREY['22']};
		}
	}
`;

type StickyFooterElementsProps = {
	location?: any;
	host?: string;
	currentPage?: string;
	citiesMap?: any;
	currentCityCode?: string;
	setGTMData?: (...args: any[]) => any;
	gtm?: any;
	paramLang: string;
	user: any;
	showLoginWrapper?: boolean;
};

type StickyFooterElementsState = any;

class StickyFooterElements extends React.Component<
	StickyFooterElementsProps,
	StickyFooterElementsState
> {
	state = {
		hideFooter: false,
	};

	componentDidMount() {
		this.updateActiveTab();
		(this as any).initialInnerHeight = window.innerHeight;
		(this as any).initialInnerWidth = window.innerWidth;
		window.addEventListener('resize', this.toggleFooterVisiblity);
	}

	componentDidUpdate() {
		this.updateActiveTab();
	}

	componentWillUnmount() {
		window.removeEventListener('resize', this.toggleFooterVisiblity);
	}

	toggleFooterVisiblity = () => {
		const hasOrientationChanged =
			window.innerHeight === (this as any).initialInnerWidth;
		const hasKeyboardOpened =
			window.innerHeight < (this as any).initialInnerHeight;

		if (hasKeyboardOpened && !hasOrientationChanged) {
			this.setState({ hideFooter: true });
		} else {
			this.setState({ hideFooter: false });
		}
	};

	getClickUrl = (pageType: any) => {
		const { currentCityCode, paramLang, citiesMap } = this.props;
		if (currentCityCode && pageType === 'city') {
			const urlSlugs = citiesMap?.[currentCityCode]?.urlSlugs;
			return urlSlugs?.[paramLang] || urlSlugs?.['EN'];
		}
		if (pageType === 'categories') {
			return `${paramLang ? `/${paramLang}` : ''}/${pageType}/${
				getWebPathString(currentCityCode) || ''
			}`;
		}
		return `${paramLang ? `/${paramLang}/${pageType}` : `/${pageType}`}`;
	};

	getUserImage = () => {
		const {
			user: { name, imageUrl },
		} = this.props;

		return (
			<div className='image-container'>
				<div className={'user-image'}>
					<img alt={name} src={imageUrl ?? getRandomImage(name)} />
				</div>
			</div>
		);
	};

	removeActiveTab = () => {
		const node = this.stickyFooterNode.current;
		if (node) {
			const currentActiveTab = (node as any).querySelector(
				`.${this.activeTabClassName}`,
			);
			if (currentActiveTab) {
				currentActiveTab.classList.remove(this.activeTabClassName);
			}
		}
	};

	switchActiveTab = (e: any) => {
		this.removeActiveTab();
		e.currentTarget.classList.add(this.activeTabClassName);
	};

	activateTab = (className: any) => {
		const node = this.stickyFooterNode.current;
		if (node) {
			const activatedTab = (node as any).querySelector(`.${className}`);
			if (activatedTab) {
				activatedTab.classList.add(this.activeTabClassName);
			}
		}
	};

	updateActiveTab = () => {
		const {
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router: { pathname },
		} = this.props;
		this.removeActiveTab();
		switch (true) {
			case pathname.includes('/categories'):
				this.activateTab('categories-tab');
				break;
			case pathname.includes('/profile'):
				this.activateTab('account-tab');
				break;
			default:
				this.activateTab('feed-tab');
				break;
		}
	};

	stickyFooterNode = React.createRef();

	activeTabClassName = 'active-tab';

	render() {
		const {
			currentPage,
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router: location,
			host,
			currentCityCode,
			paramLang,
			user,
			showLoginWrapper = true,
		} = this.props;
		const isUserLoggedIn = Boolean(user);
		const { pathname } = location;
		const activeTab = pathname.includes('/categories')
			? 'categories-tab'
			: pathname.includes('/profile')
			? 'account-tab'
			: 'feed-tab';

		return (
			<Conditional
				if={!hideMobileStickyFooter({ currentPage, location, host })}
			>
				<StickyFooterWrapper
					className={`sticky-footer ${
						this.state.hideFooter ? 'hidden' : ''
					}`}
					// @ts-expect-error TS(2769): No overload matches this call.
					ref={this.stickyFooterNode}
					isUserLoggedIn={isUserLoggedIn}
				>
					<Link
						href={this.getClickUrl(currentCityCode ? 'city' : '')}
						className={'tile feed-tab'}
						onClick={this.switchActiveTab}
					>
						<>
							<div className='icon'>
								<Icon
									svg={
										activeTab === 'feed-tab'
											? CompassFilled
											: Compass
									}
									width={20}
								/>
							</div>
							<div className='footer-element-text'>
								<LSpan className={'text'}>
									{strings.STICKY_FOOTER.HEADING.EXPLORE}
								</LSpan>
							</div>
						</>
					</Link>
					<button
						className={'tile categories-tab'}
						onClick={e => {
							this.switchActiveTab(e);
							Router.push(this.getClickUrl('categories'));
						}}
					>
						<div className='icon'>
							<Icon
								svg={
									activeTab === 'categories-tab'
										? GridFilled
										: Grid
								}
								width={20}
							/>
						</div>
						<div className='footer-element-text'>
							<LSpan className={'text'}>
								{strings.STICKY_FOOTER.HEADING.CATEGORIES}
							</LSpan>
						</div>
					</button>
					<Conditional if={showLoginWrapper}>
						<Link
							href={`${paramLang ? '/[lang]' : ''}/profile`}
							as={`${paramLang ? `/${paramLang}` : ''}/profile`}
							className={`tile account-tab`}
							onClick={this.switchActiveTab}
						>
							<>
								{isUserLoggedIn ? (
									<>{this.getUserImage()}</>
								) : (
									<div className='icon'>
										<Icon
											svg={
												activeTab === 'account-tab'
													? UserFilled
													: User
											}
											width={20}
										/>
									</div>
								)}
								<div className='footer-element-text'>
									<LSpan className={'text'}>
										{strings.STICKY_FOOTER.HEADING.ACCOUNT}
									</LSpan>
								</div>
							</>
						</Link>
					</Conditional>
				</StickyFooterWrapper>
			</Conditional>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	host: getHost(state),
	currentPage: getCurrentPage(state),
	citiesMap: getCitiesMap(state),
	currentCityCode: getCurrentCityCode(state),
	paramLang: ownProps.router.query.lang,
	user: getUser(state) || null,
	showLoginWrapper: getDomainConfig(state)?.login?.showWrapper ?? true,
});

const StickyFooter = withRouter(connect(mapStateToProps)(StickyFooterElements));

export default StickyFooter;
