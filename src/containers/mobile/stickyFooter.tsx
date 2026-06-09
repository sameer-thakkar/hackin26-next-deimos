import React from 'react';
import Link from 'next/link';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import type { TCityContext } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Icon } from '@headout/eevee';
import CompassFilled from '@headout/onix/web/ui/fill/CompassFilled';
import GridFilled from '@headout/onix/web/ui/fill/GridFilled';
import UserFilled from '@headout/onix/web/ui/fill/UserFilled';
import Compass from '@headout/onix/web/ui/stroke/Compass';
import Grid from '@headout/onix/web/ui/stroke/Grid';
import User from '@headout/onix/web/ui/stroke/User';

import Conditional from 'Components/common/conditional';
import LinkWrapper from 'Components/common/linkWrapper';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { hideMobileStickyFooter } from 'Utils/bookingFlowUtils';
import { getRandomImage } from 'Utils/reviewUtils';
import {
	getCurrentLanguageCode,
	getCurrentPage,
	getDomainConfig,
	getHost,
	getUser,
} from 'Utils/stateUtils';
import {
	getApiString,
	getWebPathString,
	isRootLikePublicPath,
} from 'Utils/urlUtils';
import { selectCityContext } from 'Utils/zustandUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { DEFAULT_LANG } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const StickyFooterWrapper = styled.div<{ isUserLoggedIn?: boolean }>`
	position: fixed;
	bottom: 0;
	left: 0;
	width: 100%;
	transform: translate3d(0, var(--fixed-bottom-viewport-translate-y, 0), 0);
	will-change: transform;
	backface-visibility: hidden;
	background-color: #fff;
	z-index: 100;
	border-top: 1px solid #e2e2e2;
	display: flex;
	justify-content: space-around;
	align-items: center;
	height: 3.75rem;

	a.tile {
		color: inherit;
		text-decoration: none;
	}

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
	setGTMData?: (...args: any[]) => any;
	gtm?: any;
	paramLang: string;
	user: any;
	showLoginWrapper?: boolean;
	intl: TIntlAdapter;
	zState: TCityContext;
	changeCity: (args: { cityCode: string | null }) => void | Promise<void>;
};

type StickyFooterElementsState = any;

class StickyFooterElements extends React.Component<
	StickyFooterElementsProps,
	StickyFooterElementsState
> {
	state = {
		hideFooter: false,
	};

	initialInnerHeight = 0;

	initialInnerWidth = 0;

	resizeRafId: number | null = null;

	componentDidMount() {
		this.initialInnerHeight = window.innerHeight;
		this.initialInnerWidth = window.innerWidth;
		window.addEventListener('resize', this.handleResize, { passive: true });
	}

	componentWillUnmount() {
		window.removeEventListener('resize', this.handleResize);
		if (this.resizeRafId !== null) {
			cancelAnimationFrame(this.resizeRafId);
			this.resizeRafId = null;
		}
	}

	// Coalesce resize bursts (keyboard show/hide fires `resize` 60+ times during
	// the animation) to one layout-read per frame.
	handleResize = () => {
		if (this.resizeRafId !== null) return;
		this.resizeRafId = requestAnimationFrame(() => {
			this.resizeRafId = null;
			this.toggleFooterVisibility();
		});
	};

	toggleFooterVisibility = () => {
		const innerHeight = window.innerHeight;
		const hasOrientationChanged = innerHeight === this.initialInnerWidth;
		const hasKeyboardOpened = innerHeight < this.initialInnerHeight;
		const hide = hasKeyboardOpened && !hasOrientationChanged;
		if (this.state.hideFooter !== hide) {
			this.setState({ hideFooter: hide });
		}
	};

	/** City home slug or global `/` (English) — matches header logo home target. */
	getExploreUrl = (): string => {
		const { paramLang, zState } = this.props;
		const { currentCityCode, cities } = zState;
		if (currentCityCode) {
			const urlSlugs = cities?.[currentCityCode]?.urlSlugs;
			return (
				urlSlugs?.[getApiString(paramLang)] || urlSlugs?.['EN'] || '/'
			);
		}
		return paramLang && paramLang !== 'en' ? `/${paramLang}/` : '/';
	};

	/**
	 * Non-localized routes: omit `/en` prefix (middleware strips it); avoids
	 * client `Router.push` + redirect issues on `/en/categories/:city`.
	 */
	getCategoriesUrl = (): string => {
		const { paramLang, zState } = this.props;
		const slug =
			getWebPathString(zState.currentCityCode ?? undefined) || '';
		const langPrefix =
			paramLang && paramLang !== 'en' ? `/${paramLang}` : '';
		return slug
			? `${langPrefix}/categories/${slug}`
			: `${langPrefix}/categories`;
	};

	handleExploreClick = (_event: React.MouseEvent<HTMLAnchorElement>) => {
		// Mirror logo: clear city when returning to the global home shell.
		if (isRootLikePublicPath(this.getExploreUrl())) {
			void this.props.changeCity({ cityCode: null });
		}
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

	render() {
		const {
			currentPage,
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router: location,
			host,
			zState: { currentCityCode },
			paramLang,
			user,
			showLoginWrapper = true,
			intl,
		} = this.props;
		const isUserLoggedIn = Boolean(user);
		const exploreUrl = this.getExploreUrl();
		const categoriesUrl = this.getCategoriesUrl();
		const exploreForceReload =
			isRootLikePublicPath(exploreUrl) || Boolean(currentCityCode);
		const categoriesForceReload = Boolean(currentCityCode);
		const { pathname } = location;
		const profileLangPrefix =
			paramLang && paramLang !== DEFAULT_LANG ? `/${paramLang}` : '';
		const activeTab = pathname.includes('/categories')
			? 'categories-tab'
			: pathname.includes('/profile')
			? 'account-tab'
			: 'feed-tab';

		const tabClass = (name: string) =>
			`tile ${name}${activeTab === name ? ' active-tab' : ''}`;

		return (
			<Conditional
				if={!hideMobileStickyFooter({ currentPage, location, host })}
			>
				<StickyFooterWrapper
					className={`sticky-footer ${
						this.state.hideFooter ? 'hidden' : ''
					}`}
					isUserLoggedIn={isUserLoggedIn}
				>
					<LinkWrapper
						className={tabClass('feed-tab')}
						url={exploreUrl}
						forceReload={exploreForceReload}
						linkProps={{ onClick: this.handleExploreClick }}
					>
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
								{intl.t('STICKY_FOOTER.HEADING.EXPLORE')}
							</LSpan>
						</div>
					</LinkWrapper>
					<LinkWrapper
						className={tabClass('categories-tab')}
						url={categoriesUrl}
						forceReload={categoriesForceReload}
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
								{intl.t('STICKY_FOOTER.HEADING.CATEGORIES')}
							</LSpan>
						</div>
					</LinkWrapper>
					<Conditional if={showLoginWrapper}>
						<Link
							prefetch={false}
							href={`${profileLangPrefix}/profile`}
							className={tabClass('account-tab')}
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
										{intl.t(
											'STICKY_FOOTER.HEADING.ACCOUNT',
										)}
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

type StickyFooterElementsOuterProps = Omit<
	StickyFooterElementsProps,
	'changeCity' | 'intl' | 'zState'
>;

const StickyFooterWithIntl = (props: StickyFooterElementsOuterProps) => {
	const intl = useIntlAdapter();
	const zState = useZStore(selectCityContext);
	const changeCity = useZStore(state => state.changeCity);
	return (
		<StickyFooterElements
			{...props}
			changeCity={changeCity}
			intl={intl}
			zState={zState}
		/>
	);
};

const mapStateToProps = (state: any) => ({
	host: getHost(state),
	currentPage: getCurrentPage(state),
	paramLang: getCurrentLanguageCode(state),
	user: getUser(state) || null,
	showLoginWrapper: getDomainConfig(state)?.login?.showWrapper ?? true,
});

const ConnectedStickyFooter = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	const dispatch = useAppDispatch();
	return (
		<StickyFooterWithIntl
			{...ownProps}
			{...stateProps}
			dispatch={dispatch}
		/>
	);
};

const StickyFooter = withRouter(
	ConnectedStickyFooter as React.ComponentType<any>,
);

export default StickyFooter as React.ComponentType<any>;
