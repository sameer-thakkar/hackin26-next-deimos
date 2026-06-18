/* eslint-disable react/no-is-mounted */
import React, { createRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import type { NextRouter } from 'next/router';
import { withRouter } from 'next/router';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCity as getZCurrentCity,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box, Icon, Text } from '@headout/eevee';
import { sva } from '@headout/pixie/css';
import { token } from '@headout/pixie/tokens';

import Logo from 'Containers/common/logo';
import { HeaderExperimentLinks } from 'Containers/desktop/HeaderExperimentLinks';
import HeaderLoginBox from 'Containers/desktop/headerLoginBox';

import Conditional from 'Components/common/conditional';
import DownloadAppSection from 'Components/common/downloadAppSection';
import LinkCTA from 'Components/common/linkCTA';
import Loader from 'Components/common/loader';
import HelpButton from 'Components/desktop/HelpButton';
import HoverLink from 'Components/desktop/hoverLink';
import SupplierPortalButton from 'Components/desktop/SupplierPortalButton';

import { AppIconSvg } from 'Assets/svg/header/AppIconSvg';
import { HamburgerIcon } from 'Assets/svg/header/HamburgerIcon';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { isCityCodeNotGlobal } from 'Utils/cityUtils';
import {
	getCollectionLimit,
	getCollectionPageUrl,
	getCollectionUrlAsPath,
	getTopCollectionCardInfoByCityCode,
} from 'Utils/collectionsUtils';
import { isServer } from 'Utils/envUtils';
import {
	checkIfClassNameExistsInList,
	checkIfErrorPage,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';
import { isExternalWhitelabel, isTheatreland } from 'Utils/hostUtils';
import { error } from 'Utils/logUtils';
import { removeBodyScroll } from 'Utils/scrollUtils';
import {
	getCategoriesInfoByCityCode,
	getCurrenciesMap,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getCurrentPage,
	getDomainConfig,
	getFetchingStatus,
	getHost,
	getLanguages,
	getLocalizedContentLanguageCode,
	getUser,
	getUserLandingUrl,
	isBot,
} from 'Utils/stateUtils';
import {
	doesCurrentRouteIncludeString,
	getWebPathString,
	isCreatorsCampaignRoute,
	isExperiencePageUrl,
	isHomePageUrl,
} from 'Utils/urlUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchCollections } from 'Thunks/collections';
import { changeCurrency } from 'Actions/currency';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ALL_COLLECTIONS,
	DEFAULT_LANG,
	DESKTOP_HEADER_CLASSNAME,
	DESKTOP_HEADER_Z_INDEX,
	GLOBAL_CITY_CODE,
	HEADOUT_SUPPORT_LINE,
	PAGE_TYPE,
	SEARCH_LOCATION,
	SORT_TYPE,
} from 'Constants/constants';
import { USD_CURRENCY_CODE } from 'Constants/currency';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const UniversalSearch = dynamic(
	() =>
		import(
			/* webpackChunkName: 'UniversalSearch' */
			'Containers/desktop/universalSearch'
		),
);
const CategoriesDropdownInformation = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CategoriesDropdownInformation' */
			'Containers/desktop/categoriesDropdownInformation'
		),
	{
		ssr: false,
	},
);

const CurrencyDisclaimerTooltip = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CurrencyDisclaimerTooltip' */
			'Containers/common/CurrencyDisclaimerTooltip'
		).then(mod => mod.CurrencyDisclaimerTooltip),
	{
		ssr: false,
	},
);

const LocalePickerWrapper = dynamic(
	() =>
		import(
			/* webpackChunkName: 'LocalePickerWrapper' */ 'Components/common/LocalePickerWrapper'
		).then(mod => mod.LocalePickerWrapper),
	{ ssr: false },
);

const OverflowAnimation = keyframes`
  0% {
    overflow: hidden;
  }
  100% {
    overflow: visible;
  }
`;

const transparentBgGradient = `
	background: linear-gradient(180deg,rgb(0 0 0 / 60%) -28.88%,rgba(0,0,0,0) 100%);
`;

const HeaderWrapperStyled = styled.header<{
	$transparentBg?: boolean;
	$darkPurpleBg?: boolean;
	$currentPage?: string;
	$isAtTop?: boolean;
	$showOutline?: boolean;
	$hideHeader?: boolean;
}>`
	position: sticky;
	padding-bottom: 0.1px;
	top: 0;
	width: 100%;
	background-color: ${({ $transparentBg, $darkPurpleBg }) =>
		!$transparentBg && !$darkPurpleBg && colors.WHITE};
	${({ $darkPurpleBg }) =>
		$darkPurpleBg && `background: ${colors.DARK_PURPLE}`};
	${({ $transparentBg }) => $transparentBg && transparentBgGradient};
	z-index: ${DESKTOP_HEADER_Z_INDEX};
	transform: translateZ(0);
	outline-color: ${({ $showOutline }) =>
		$showOutline ? colors.GREY_DS.G6 : 'transparent'};
	outline-width: ${({ $showOutline }) => ($showOutline ? '1px' : 0)};
	outline-style: solid;
	opacity: ${({ $hideHeader }) => ($hideHeader ? 0 : 1)};
	pointer-events: ${({ $hideHeader }) => ($hideHeader ? 'none' : 'auto')};
	transition: outline-width 0.1s cubic-bezier(0.7, 0, 0.3, 1),
		opacity 300ms cubic-bezier(0.7, 0, 0.3, 1);

	.header {
		min-width: 62.5rem;
		max-width: 75rem;
		margin: 0 auto;
		justify-content: space-between;
		padding-top: 1rem;

		.header-first-row {
			display: flex;
			height: 3rem;
			flex: 1;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 1rem;

			.logo-wrapper {
				margin-right: 1rem;
				display: flex;
				justify-content: center;
				flex-direction: column;

				.main-logo-wrapper {
					height: 24px;

					img {
						&.whitewash {
							filter: brightness(0) invert(1);
						}
					}
				}
			}

			.header-element-section-wrapper {
				display: flex;
				align-items: center;
				gap: ${token('spacing.space.4')};
			}

			.header-login-box-wrapper {
				margin-left: 0px;
				transform: translateX(4px);
			}

			.sign-out-link {
				line-height: 2.5rem;
				margin-left: 2.5rem;

				&:hover {
					color: ${colors.PURPS};
				}
			}

			.core-loading-dots {
				margin: 0 0.75rem;
				width: auto;
			}
		}

		.left,
		.right {
			display: flex;
		}

		.left {
			max-width: calc(100% - 10rem);
			position: relative;

			&:after {
				content: '';
				position: absolute;
				top: 0;
				right: 0;
				height: 100%;
				width: 0;
				opacity: 0;
				background: linear-gradient(
					270deg,
					#ffffff 23.07%,
					rgba(255, 255, 255, 0) 100%
				);
				z-index: 2;
				transition: opacity 300ms ease-in;
			}

			&.scrollable {
				&:after {
					opacity: 1;
					width: 11.25rem;
				}

				.left-scroll-container > .header-element-wrapper:last-of-type {
					margin-right: 11.25rem;
				}
			}
		}

		.left-scroll-container {
			display: flex;
			width: 100%;
			overflow: auto;
			white-space: nowrap;
			position: relative;

			&::-webkit-scrollbar {
				display: none;
			}
		}

		.headout-picks-popup-div {
			position: relative;

			&:after {
				position: absolute;
				top: 0;
				right: -7.5rem;
				content: '';
				width: 0;
				height: 100%;
				background: linear-gradient(
					90deg,
					#ffffff 23.07%,
					rgba(255, 255, 255, 0) 100%
				);
				opacity: 0;
				z-index: 2;
				transition: opacity 300ms ease-in;
			}

			&.scrolled {
				&:after {
					width: 7.5rem;
					opacity: 1;
				}
			}
		}

		.highlightText {
			svg line {
				stroke: ${colors.PURPS} !important;
			}
		}

		.header-second-row {
			display: flex;
			justify-content: space-between;
			align-items: start;
			height: 3rem;
			transition: all 0.3s linear 0s;
			animation: ${OverflowAnimation} 0.3s 1;
			margin-bottom: 0.0625rem;

			.categories-dropdown-header {
				.categories-dropdown-small-text {
					font-size: 0.75rem;
				}

				.categories-dropdown-large-text {
					display: flex;
					align-items: center;
					font-size: 10px;

					svg {
						width: 1rem;
						height: 1rem;
						margin-right: 0.5rem;
						transform: translateY(1.5px);
					}
				}

				&:hover {
					.categories-dropdown-large-text {
						svg path {
							stroke: ${colors.PURPS};
						}

						svg line {
							stroke: ${colors.PURPS} !important;
						}

						color: ${colors.PURPS};
					}
				}
			}

			.popup-container {
				position: absolute;
				top: 0;
				display: flex;
				flex-direction: column;
				width: 100%;

				.popup-div {
					padding: 0;
					transform: scaleY(0);
					transform-origin: top;
					overflow: hidden;
					transition: all 0.2s ease-in-out 0s !important;
					opacity: 0;
					visibility: hidden;

					&.popup-center-align {
						align-self: center;
						left: auto;
					}

					&.popup-left-align {
						align-self: flex-start;
						left: auto;
					}

					&.popup-right-align {
						align-self: flex-end;
						right: auto;
					}
				}

				&.show-popup {
					.popup-div {
						overflow: visible;
						opacity: 1;
						transform: scaleY(1);
						visibility: visible;
					}

					.currency-popup-div {
						overflow: auto;
					}
				}
			}
		}

		a.header-element-wrapper {
			color: ${colors.GREY['66']};
			&:hover {
				color: ${colors.PURPS};
			}
		}

		.header-element-wrapper {
			position: relative;
			font-size: 10px;
			margin-right: 1.875rem;
			cursor: pointer !important;
			padding: 0.75rem 0;
			&:hover {
				span.header-element-text {
					color: ${colors.PURPS} !important;
					display: inline-block;
					text-overflow: ellipsis;
					overflow: hidden;
				}
			}

			.header-element {
				cursor: pointer;
				white-space: nowrap;
				display: flex;
				align-items: center;
				justify-content: center;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

				&:hover {
					color: ${colors.PURPS};
				}
			}
		}
	}
`;

const HeaderElementSection = styled.div`
	display: flex;
	margin-left: 0.5rem;
	cursor: pointer;
	position: relative;
	align-items: center;
	justify-content: center;
	user-select: none;

	.descriptionIcon {
		width: 1rem;
		height: 1rem;
	}

	.elementText {
		color: ${colors.GREY['66']};
		color: ${({
			// @ts-expect-error TS(2339): Property '$whiteText' does not exist on type 'Pick... Remove this comment to see the full error message
			$whiteText,
		}) => ($whiteText ? colors.WHITE : colors.GREY['44'])};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		margin-left: 0.25rem;
		background-color: ${colors.TRANSPARENT};
	}

	.no-margin {
		margin-left: 0;
	}

	&.selected {
		pointer-events: none;
	}

	.helpIcon {
		width: 1rem;
		height: 1rem;
	}
`;

const StyledSpan = styled.span`
	&.header-element-text {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

const GhostViewSection = styled.div`
	margin: 0;
	flex: 1;
	display: flex;
	height: 3rem;
`;

export const DropdownContainer = styled.div`
	display: flex;
	position: absolute;
	top: 3rem;
	background: ${colors.WHITE};
	border-radius: 0.25rem;
	padding: 0.75rem 0;
	left: 0;
	width: max-content;
	z-index: 99999;
	max-height: 37.5rem;
	overflow-y: auto;
	pointer-events: auto;

	&.currency-language-selector {
		padding: initial;
		box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1),
			0px 2px 8px rgba(0, 0, 0, 0.1);
		border-radius: 8px;
		top: 3.75rem;
		transform: translateX(min(-68%, -400px));
		max-height: initial;
	}

	&.external-whitelabel-language-currency-dropdown {
		left: auto;
		right: 0;
		transform: none;
		max-width: calc(100vw - 2rem);
		overflow-x: hidden;
	}

	&.fixed-width {
		width: 9.25rem;
	}

	&.full-width {
		width: 100vw;
	}

	&.app-download-section {
		display: flex;
		flex: 1;
		top: 7.5rem;
		max-height: 0;
		border: 0;
		padding: 0;
		transition: max-height 200ms ease-in-out !important;
		box-shadow: rgba(0, 0, 0, 0.1) 0px 4px 6px -1px;
		visibility: hidden;
	}

	&.show-app-section {
		max-height: 21.875rem;
		padding-top: 0.75rem;
		padding-bottom: 1.5rem;
		border-bottom: 1px solid ${colors.GREY['E2']};
		visibility: visible;
		overflow: hidden;
	}

	&.scrollable {
		&::-webkit-scrollbar-track {
			background-color: transparent;
		}

		&::-webkit-scrollbar {
			width: 0.125rem;
			height: 0.125rem;
		}

		&::-webkit-scrollbar-thumb {
			background-color: ${colors.GREY['75']};
		}
	}

	&.hidden {
		display: none;
	}
`;

const AppDownloadSection = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 0.75rem 0;

	&:hover {
		.elementText {
			color: ${colors.PURPS};
		}

		svg path {
			stroke: ${colors.PURPS};
		}
	}

	.app-icon {
		width: 1rem;
		height: 1rem;
		cursor: pointer;
	}

	.elementText {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		margin-left: 0.25rem;
		cursor: pointer;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
`;

const languageCurrencySelectorStyles = sva({
	slots: ['container', 'iconRow', 'text'],
	base: {
		container: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 'space.6',
			borderRadius: 'radius.6',
			padding: 'space.12',
			height: '[40px]',
			_hover: {
				backgroundColor: 'core.black.a10',
			},
			_active: {
				backgroundColor: 'core.black.a10',
			},
		},
		iconRow: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 'space.6',
		},
		text: {
			textStyle: 'ui.label.medium.heavy',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 'space.8',
		},
	},
	variants: {
		isTransparentHeader: {
			true: {
				container: {
					_hover: {
						backgroundColor: 'core.black.a10',
					},
					_active: {
						backgroundColor: 'core.black.a10',
					},
				},
				text: {
					color: 'semantic.cta.white',
				},
			},
			false: {
				container: {
					_hover: {
						backgroundColor: 'core.grey.100',
					},
					_active: {
						backgroundColor: 'core.grey.100',
					},
				},
			},
		},
		isPopupOpen: {
			true: {},
		},
	},
	compoundVariants: [
		{
			isPopupOpen: true,
			isTransparentHeader: true,
			css: {
				container: { backgroundColor: 'core.black.a10' },
			},
		},
		{
			isPopupOpen: true,
			isTransparentHeader: false,
			css: {
				container: { backgroundColor: 'core.grey.100' },
			},
		},
	],
});

type HeaderElementsProps = {
	paramLang?: string;
	currentPage?: string;
	currentCityCode?: string;
	currentCity?: any;
	currencyCode?: string;
	languageCode?: string;
	landingUrl?: string;
	currentCityPhoneNumber?: string;
	onMountDispatch?: (...args: any[]) => any;
	onCitySelected?: (...args: any[]) => any;
	dispatchFromNonCities?: (...args: any[]) => any;
	booking?: any;
	fetchingStatus?: number;
	onCityChange?: (...args: any[]) => any;
	changeCurrency: typeof changeCurrency;
	categoriesByCityCode?: any[];
	topCollectionsInfoByCityCode?: any[];
	location?: any;
	superCategories?: any;
	languageMap?: any[];
	cities?: any;
	host?: string;
	showDownloadHeadoutApp?: boolean;
	showSearch?: boolean;
	showHelpLink?: boolean;
	showLoginWrapper?: boolean;
	transparentBar?: boolean;
	isAtTop?: boolean;
	isBot?: boolean;
	router: NextRouter;
	hideHeader?: boolean;
	intl: TIntlAdapter;
};

type HeaderElementsState = any;

class HeaderElementsInner extends React.Component<
	HeaderElementsProps,
	HeaderElementsState
> {
	state = {
		headerClass: '',
		showLanguageDropdown: false,
		showCurrencyDropdown: false,
		showMoreElementsDropdown: false,
		showAppDownloadDropdown: false,
		selectedCategoryId: ALL_COLLECTIONS,
		isHeaderCollectionsScrolled: false,
		isHeaderCollectionScrollable: false,
		localeAnchorPosition: undefined as
			| { top: number; left: number }
			| undefined,
	};
	collectionHeaderListRef = createRef<HTMLDivElement>();
	localeTriggerRef = createRef<HTMLDivElement>();

	shouldFetchHeaderCategories = (cityCode?: string) => {
		const { categoriesByCityCode } = this.props;

		if (!cityCode && cityCode !== GLOBAL_CITY_CODE) {
			return true;
		}

		return (
			!Array.isArray(categoriesByCityCode) ||
			categoriesByCityCode.length === 0
		);
	};

	shouldFetchHeaderCollections = () => {
		const { topCollectionsInfoByCityCode } = this.props;

		return (
			!Array.isArray(topCollectionsInfoByCityCode) ||
			topCollectionsInfoByCityCode.length === 0
		);
	};

	fetchHeaderData = (
		cityCode?: string,
		options?: { forceCollections?: boolean },
	) => {
		const {
			// @ts-expect-error TS(2339): Property 'onFetchCategoriesByCityCode' does not ex... Remove this comment to see the full error message
			onFetchCategoriesByCityCode,
			// @ts-expect-error TS(2339): Property 'onFetchCollections' does not exist on ty... Remove this comment to see the full error message
			onFetchCollections,
			paramLang,
			currentPage,
		} = this.props;
		const resolvedCityCode = cityCode || GLOBAL_CITY_CODE;

		if (this.shouldFetchHeaderCategories(resolvedCityCode)) {
			onFetchCategoriesByCityCode({
				cityCode: resolvedCityCode,
				lang: paramLang,
			});
		}

		if (options?.forceCollections || this.shouldFetchHeaderCollections()) {
			onFetchCollections({
				cityCode: resolvedCityCode,
				lang: paramLang,
				limit: getCollectionLimit(currentPage!),
			});
		}
	};

	componentDidMount() {
		const { currentCityCode } = this.props;
		this.fetchHeaderData(currentCityCode);
		const elem = this.selfRef.current;

		if (!isServer()) {
			const observer = new MutationObserver(
				(mutationsList, observerRef) => {
					mutationsList.forEach(mutation => {
						const removedNodes = mutation.removedNodes;
						if (
							mutation.type === 'childList' &&
							checkIfClassNameExistsInList(
								// @ts-expect-error TS(2345): Argument of type 'NodeList' is not assignable to p... Remove this comment to see the full error message
								removedNodes,
								'webengage-push-down',
							)
						) {
							if (elem) {
								(elem as any).style.top = '0';
							}
							observerRef.disconnect();
						}
						const addedNodes = mutation.addedNodes;
						if (
							mutation.type === 'childList' &&
							checkIfClassNameExistsInList(
								// @ts-expect-error TS(2345): Argument of type 'NodeList' is not assignable to p... Remove this comment to see the full error message
								addedNodes,
								'webengage-push-down',
							)
						) {
							this.setState({
								additionalPopupNodeLoaded: true,
							});
						}
					});
				},
			);
			observer.observe(document, {
				childList: true,
				subtree: true,
				attributes: true,
				characterData: false,
			});
		}

		if (this.props?.currentCityCode) {
			const currencyCode =
				this.props?.currencyCode ||
				this.props?.currentCity?.country?.currency?.code ||
				USD_CURRENCY_CODE;
			this.props.changeCurrency?.({ currencyCode });
		}
		this.checkCollectionHeaderDivOverflow();
	}

	componentDidUpdate(
		prevProps: HeaderElementsProps,
		prevState: HeaderElementsState,
	) {
		// @ts-expect-error TS(2339): Property 'additionalPopupNodeLoaded' does not exis... Remove this comment to see the full error message
		const { additionalPopupNodeLoaded } = this.state;
		const { currentCityCode, paramLang } = this.props;
		if (
			typeof prevProps.currentCityCode === 'undefined' &&
			currentCityCode
		) {
			this.fetchHeaderData(currentCityCode);
		} else if (prevProps.paramLang !== paramLang) {
			// Language changed during SPA navigation — force re-fetch so the
			// header collections reflect the new locale even if stale data exists.
			this.fetchHeaderData(currentCityCode, { forceCollections: true });
		}
		if (
			prevState.additionalPopupNodeLoaded !== additionalPopupNodeLoaded &&
			additionalPopupNodeLoaded
		) {
			const elem = this.selfRef && this.selfRef.current;
			const additionalPopUpNode = getNodeFromClassName(
				'webengage-push-down',
			);
			let additionalPopUpHeight =
				getHeightForContainerInPixels(additionalPopUpNode);
			const heightChangeInterval = setInterval(() => {
				const newAdditionalPopUpHeight =
					getHeightForContainerInPixels(additionalPopUpNode);
				if (
					newAdditionalPopUpHeight === additionalPopUpHeight &&
					newAdditionalPopUpHeight
				) {
					clearInterval(heightChangeInterval);
				}
				if (elem) {
					(elem as any).style.top = `${newAdditionalPopUpHeight}px`;
				}
				additionalPopUpHeight = newAdditionalPopUpHeight;
			}, 25);
		}
	}

	componentWillUnmount() {
		if ((this as any).timer) {
			clearTimeout((this as any).timer);
		}
		removeBodyScroll(false);
	}

	componentDidCatch(err: any, errInfo: any) {
		error(err, errInfo);
	}

	setShowLanguageDropdown = (languageDisplayOverrideFlag?: boolean) => {
		const nextOpen =
			languageDisplayOverrideFlag ?? !this.state.showLanguageDropdown;
		const rect = nextOpen
			? this.localeTriggerRef.current?.getBoundingClientRect()
			: undefined;
		this.setState({
			showCurrencyDropdown: false,
			showLanguageDropdown: nextOpen,
			showAppDownloadDropdown: false,
			localeAnchorPosition: rect
				? { top: rect.bottom, left: rect.right - 650 }
				: undefined,
		});
	};

	setShowAppDownloadDropdown = (val: any) => {
		if ((this as any).timer && val) {
			clearTimeout((this as any).timer);
		}
		if (!val) {
			(this as any).timer = setTimeout(() => {
				this.setState({ showAppDownloadDropdown: val });
				removeBodyScroll(false);
			}, 40);
		} else {
			this.setState({
				showCurrencyDropdown: false,
				showLanguageDropdown: false,
				showMoreElementsDropdown: false,
				showAppDownloadDropdown: val,
			});
			removeBodyScroll(true);
		}
	};

	getCollectionsClickUrl = () => {
		const { paramLang, currentCityCode } = this.props;
		const langPrefix = paramLang ? `/${paramLang}` : '';
		return `${langPrefix}/categories/${getWebPathString(
			currentCityCode || 'NEW_YORK',
		)}`;
	};

	getCollectionsClickHref = () => {
		const { paramLang } = this.props;
		const langPrefix = paramLang && paramLang !== 'en' ? `/[lang]` : '';
		return `${langPrefix}/categories/[city]`;
	};

	getProductClickUrl = () => {
		const { paramLang, currentCityCode } = this.props;
		const langPrefix =
			paramLang && paramLang !== DEFAULT_LANG ? `/${paramLang}` : '';
		return `${langPrefix}/tours/${getWebPathString(
			currentCityCode || 'NEW_YORK',
		)}?sort-type=${SORT_TYPE.POPULARITY}`;
	};

	getTopCollectionsLink = () => {
		const { topCollectionsInfoByCityCode, paramLang: lang } = this.props;
		return (
			topCollectionsInfoByCityCode &&
			topCollectionsInfoByCityCode.map((collectionCardInfo: any) => {
				const { id, displayName, urlSlugs } = collectionCardInfo;

				const url = urlSlugs
					? getCollectionUrlAsPath({ urlSlugs, lang })
					: getCollectionPageUrl(id);
				const href = `/[lang]/collection/[id]?id=${id}&lang=${
					lang || 'en'
				}`;
				return (
					<LinkCTA
						as='anchor'
						href={href}
						nextAs={url}
						prefetch={true}
						key={id}
						underline={false}
						size='medium'
						className={'header-element-wrapper'}
						text={displayName}
						onClick={() => {
							trackEvent({
								eventName:
									ANALYTICS_EVENTS.HEADER
										.TOP_COLLECTION_CLICKED,
								[ANALYTICS_PROPERTIES.HEADER.OPTION_TEXT]:
									displayName,
							});
						}}
					/>
				);
			})
		);
	};

	getHeaderLeftItems = () => {
		const {
			currentPage,
			currentCityCode,
			isBot: isBotFromProps,
		} = this.props;
		const productClickUrl = this.getProductClickUrl();

		const showBestSellers =
			!isBotFromProps && isCityCodeNotGlobal(currentCityCode);
		const productClickHref = `${
			this.props.paramLang && this.props.paramLang !== 'en'
				? '/[lang]'
				: ''
		}/tours/[city]?city=${getWebPathString(
			currentCityCode || 'NEW_YORK',
		)}&sort-type=${SORT_TYPE.POPULARITY}${
			this.props.paramLang && this.props.paramLang !== 'en'
				? `&lang=${this.props.paramLang}`
				: ''
		}`;

		const bestSellers = (
			<LinkCTA
				as='anchor'
				href={productClickHref}
				nextAs={productClickUrl}
				onClick={() => {
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.HEADER.TOP_COLLECTION_CLICKED,
						[ANALYTICS_PROPERTIES.HEADER.OPTION_TEXT]:
							this.props.intl.t('HD_BEST_SELLERS'),
					});
				}}
				key='best-sellers'
				underline={false}
				size='medium'
				className={`header-element-wrapper ${
					currentPage === PAGE_TYPE.COLLECTION ? 'selected' : ''
				}`}
				text={this.props.intl.t('HD_BEST_SELLERS')}
			/>
		);
		const topThreeCollections = this.getTopCollectionsLink();

		return [
			...(showBestSellers ? [bestSellers] : []),
			topThreeCollections && [...topThreeCollections],
		];
	};

	getAllCategoriesTab = () => {
		const { currentCityCode, currentPage, paramLang, cities } = this.props;
		const { selectedCategoryId, isHeaderCollectionsScrolled } = this.state;

		const changeCategory = (category: any) => {
			this.setState({ selectedCategoryId: category });
		};

		const text = (
			<div className='categories-dropdown-header'>
				<div className='categories-dropdown-large-text'>
					<HamburgerIcon className={'menu-icon'} />
					<StyledSpan className={'header-element-text'}>
						{this.props.intl.t('ALL_CATEGORIES')}
					</StyledSpan>
				</div>
			</div>
		);

		const trackDropdownItemClick = (
			optionText: string,
			ranking: number,
			level: string,
		) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.HEADER.DROPDOWN_OPTION_CLICKED,
				[ANALYTICS_PROPERTIES.HEADER.OPTION_TEXT]: optionText,
				[ANALYTICS_PROPERTIES.HEADER.RANKING]: ranking,
				[ANALYTICS_PROPERTIES.HEADER.LEVEL]: level,
			});
		};

		return (
			<HoverLink
				href={this.getCollectionsClickHref()}
				className={classNames(
					`header-element-wrapper headout-picks-popup-div browse-by-categories-popup`,
					currentPage === PAGE_TYPE.COLLECTION && 'selected',
					isHeaderCollectionsScrolled && 'scrolled',
				)}
				changeCategory={changeCategory}
				text={text}
				isLink={false}
				key='headout-picks'
				isHeaderDropdown
			>
				<CategoriesDropdownInformation
					lang={paramLang}
					cityCode={currentCityCode || GLOBAL_CITY_CODE}
					citiesMap={cities}
					selectedCategoryId={selectedCategoryId}
					setSelectedCategoryId={changeCategory}
					isHeaderDropdown
					onCategoryClick={(category: any, index: number) => {
						trackDropdownItemClick(category, index, '1');
					}}
					onSubCategoryClick={(subCategory: any, index: number) => {
						trackDropdownItemClick(subCategory, index, '2');
					}}
					onCollectionClick={(collection: any, index: number) => {
						trackDropdownItemClick(collection, index, '2');
					}}
				/>
			</HoverLink>
		);
	};

	// @ts-expect-error TS(7031): Binding element 'nextCityCode' implicitly has an '... Remove this comment to see the full error message
	cityChange = ({ cityCode: nextCityCode }) => {
		const {
			currentCityCode: prevCityCode,
			onCitySelected,
			onCityChange,
		} = this.props;
		if (prevCityCode !== nextCityCode) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onCitySelected({ cityCode: nextCityCode });
		} else {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onCityChange({ cityCode: nextCityCode });
		}
	};

	isGuaranteePage = () => {
		const { location } = this.props;
		return doesCurrentRouteIncludeString('/guarantee', location);
	};

	isCreatorsCampaignPage = () => {
		const { location } = this.props;
		return isCreatorsCampaignRoute(location);
	};

	hideHeaderSecondRow = () => {
		const { location } = this.props;

		return (
			isHomePageUrl(location.pathname) ||
			isExperiencePageUrl(location.pathname) ||
			doesCurrentRouteIncludeString('buy-gift-credits', location) ||
			doesCurrentRouteIncludeString('/cities', location) ||
			doesCurrentRouteIncludeString('collections', location) ||
			doesCurrentRouteIncludeString('bilink-generator', location) ||
			doesCurrentRouteIncludeString('/confirmation', location) ||
			doesCurrentRouteIncludeString('/alts-cancel', location) ||
			doesCurrentRouteIncludeString('/audio-guide', location) ||
			doesCurrentRouteIncludeString('/apps', location) ||
			this.isGuaranteePage() ||
			this.isCreatorsCampaignPage()
		);
	};

	showHeaderLanguageOnly = () => {
		const { location } = this.props;
		const isAudioGuidePage = doesCurrentRouteIncludeString(
			'/audio-guide',
			location,
		);
		return isAudioGuidePage || this.isGuaranteePage();
	};

	hideSignUpBox = () => {
		const { location } = this.props;
		const isAppTicketPage = doesCurrentRouteIncludeString(
			'/apps',
			location,
		);
		return isAppTicketPage;
	};

	handleHeaderLeftScroll = () => {
		const { current } = this.collectionHeaderListRef ?? {};

		if (current) {
			this.setState({
				...this.state,
				isHeaderCollectionsScrolled: current.scrollLeft > 0,
			});
		}
	};

	checkCollectionHeaderDivOverflow = () => {
		const { current } = this.collectionHeaderListRef ?? {};

		if (current) {
			this.setState({
				...this.state,
				isHeaderCollectionScrollable:
					current.scrollWidth > current.clientWidth,
			});
		}
	};

	selfRef = React.createRef();

	render() {
		const {
			showLanguageDropdown,
			showAppDownloadDropdown,
			isHeaderCollectionScrollable,
			localeAnchorPosition,
		} = this.state;
		const {
			location,
			paramLang,
			fetchingStatus,
			host,
			currentCity,
			showDownloadHeadoutApp,
			showSearch,
			showHelpLink,
			showLoginWrapper,
			currencyCode,
			languageMap,
			languageCode,
			currentPage,
			transparentBar,
			isAtTop,
			hideHeader,
		} = this.props;

		const currency =
			currencyCode ||
			currentCity?.country?.currency?.code ||
			USD_CURRENCY_CODE;
		const languageText =
			languageMap?.find(({ code }) => code === languageCode)
				?.displayName || this.props.intl.t('LANGUAGE');
		const { headerClass } = this.state;
		const showHeaderSecondRow = !this.hideHeaderSecondRow();
		const _isExternalWhitelabelHiddenNav =
			isExternalWhitelabel({ host }) &&
			!showHelpLink &&
			!showLoginWrapper;
		const isTheatrelandHost = isTheatreland({ host });
		const isErrorPage = checkIfErrorPage(currentPage);
		const isGuaranteePage = this.isGuaranteePage();
		const isCreatorsCampaignPage = this.isCreatorsCampaignPage();
		const isTransparentHeader =
			transparentBar &&
			(isHomePageUrl(location.pathname) ||
				isGuaranteePage ||
				isCreatorsCampaignPage);
		const shouldShowSearchStrip =
			!isTransparentHeader &&
			showSearch &&
			!isGuaranteePage &&
			!isCreatorsCampaignPage;

		const isCollectionPage = currentPage === PAGE_TYPE.COLLECTION;
		const showOutline =
			isCollectionPage || (!isAtTop && !isTransparentHeader);
		const languageSelectorStyles = languageCurrencySelectorStyles({
			isTransparentHeader,
			isPopupOpen: showLanguageDropdown,
		});

		return (
			<HeaderWrapperStyled
				className={DESKTOP_HEADER_CLASSNAME}
				$currentPage={currentPage}
				$isAtTop={isAtTop}
				$transparentBg={isTransparentHeader}
				$showOutline={showOutline}
				$hideHeader={hideHeader}
				// @ts-expect-error TS(2769): No overload matches this call.
				ref={this.selfRef}
			>
				<div className={`header ${headerClass}`.trim()}>
					<div className='header-first-row'>
						<Logo
							forceFullyWhitewash={isTransparentHeader}
							opaqueBgOnWhitewash={isTheatrelandHost}
							clickUrl='/'
							resetCurrentCityOnClick
						/>

						<Conditional if={shouldShowSearchStrip}>
							<UniversalSearch
								searchLocation={SEARCH_LOCATION.TOP}
								location={location}
							/>
						</Conditional>
						<HeaderExperimentLinks isAtTop={isAtTop} />
						<div className='header-element-section-wrapper'>
							<Conditional
								if={!(showSearch && showHeaderSecondRow)}
							>
								<GhostViewSection />
							</Conditional>

							<Conditional
								if={
									!isErrorPage &&
									!isGuaranteePage &&
									!isCreatorsCampaignPage
								}
							>
								<HeaderElementSection
									// @ts-expect-error TS(2769): No overload matches this call.
									$whiteText={isTransparentHeader}
									className={`notranslate ${
										showLanguageDropdown ? 'selected' : ''
									}`}
									ref={this.localeTriggerRef}
								>
									<button
										data-qa-marker='language-currency-selector'
										onClick={() =>
											this.setShowLanguageDropdown()
										}
										aria-label={`Language and Currency - ${languageText} | ${currency}`}
										className={
											languageSelectorStyles.container
										}
										aria-haspopup='dialog'
										aria-expanded={showLanguageDropdown}
									>
										<Box
											className={
												languageSelectorStyles.text
											}
										>
											<Box
												className={
													languageSelectorStyles.iconRow
												}
											>
												<Box paddingTop={'space.2'}>
													<Icon
														iconName='Globe'
														width={16}
														height={16}
													/>
												</Box>
												<Text as='span'>
													{languageText}
												</Text>
											</Box>
											<Box
												width={1}
												height={'18px'}
												backgroundColor={
													isTransparentHeader
														? 'core.grey.600'
														: 'core.grey.400'
												}
											/>
											<Text as='span'>{currency}</Text>
										</Box>
									</button>
									<CurrencyDisclaimerTooltip />
								</HeaderElementSection>
								<LocalePickerWrapper
									variant={'DESKTOP'}
									isOpen={showLanguageDropdown}
									onClose={() =>
										this.setShowLanguageDropdown(false)
									}
									location={location}
									paramLang={paramLang}
									currentPage={currentPage}
									anchorPosition={localeAnchorPosition}
								/>
							</Conditional>

							<Conditional
								if={
									!this.showHeaderLanguageOnly() &&
									!isCreatorsCampaignPage
								}
							>
								<Conditional if={showHelpLink}>
									<HelpButton
										transparentBar={transparentBar}
									/>
								</Conditional>

								<Conditional
									if={!isExternalWhitelabel({ host })}
								>
									<SupplierPortalButton
										isTransparentHeader={
											isTransparentHeader
										}
									/>
								</Conditional>

								<Conditional if={!this.hideSignUpBox()}>
									<HeaderLoginBox
										secondaryButton={isTransparentHeader}
									/>
									<Loader fetchingStatus={fetchingStatus} />
								</Conditional>
							</Conditional>
						</div>
					</div>
					{showHeaderSecondRow && (
						<nav
							className='header-second-row'
							aria-label='Main navigation'
						>
							<div
								className={classNames(
									'left',
									isHeaderCollectionScrollable &&
										'scrollable',
								)}
							>
								{this.getAllCategoriesTab()}

								<div
									ref={this.collectionHeaderListRef}
									className='left-scroll-container'
									onScroll={this.handleHeaderLeftScroll}
								>
									{this.getHeaderLeftItems()}
								</div>
							</div>
							<div className='right'>
								<Conditional if={showDownloadHeadoutApp}>
									<AppDownloadSection
										onMouseEnter={() =>
											this.setShowAppDownloadDropdown(
												true,
											)
										}
										onMouseLeave={() =>
											this.setShowAppDownloadDropdown(
												false,
											)
										}
										onBlur={(e: React.FocusEvent) => {
											if (
												!e.currentTarget.contains(
													e.relatedTarget as Node,
												)
											) {
												this.setShowAppDownloadDropdown(
													false,
												);
											}
										}}
										onKeyDown={(e: React.KeyboardEvent) => {
											if (
												e.key === 'Enter' ||
												e.key === ' '
											) {
												e.preventDefault();
												this.setShowAppDownloadDropdown(
													!this.state
														.showAppDownloadDropdown,
												);
											}
											if (
												e.key === 'Escape' &&
												this.state
													.showAppDownloadDropdown
											) {
												e.preventDefault();
												if ((this as any).timer) {
													clearTimeout(
														(this as any).timer,
													);
												}
												this.setState({
													showAppDownloadDropdown:
														false,
												});
												removeBodyScroll(false);
											}
										}}
										role='button'
										tabIndex={0}
										aria-expanded={
											this.state.showAppDownloadDropdown
										}
										aria-controls='app-download-dropdown'
									>
										<AppIconSvg className='app-icon' />
										<span className='elementText'>
											{this.props.intl.t(
												'CMN_DOWNLOAD_APP',
											)}
										</span>
										<DropdownContainer
											id='app-download-dropdown'
											className={`full-width app-download-section ${
												showAppDownloadDropdown
													? 'show-app-section'
													: ''
											}`}
										>
											<DownloadAppSection />
										</DropdownContainer>
									</AppDownloadSection>
								</Conditional>
							</div>
						</nav>
					)}
				</div>
			</HeaderWrapperStyled>
		);
	}
}

const HeaderElements = (props: Omit<HeaderElementsProps, 'intl'>) => {
	const intl = useIntlAdapter();
	return <HeaderElementsInner {...props} intl={intl} />;
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	onFetchCategoriesByCityCode: (params: any) =>
		dispatch(fetchCategoriesByCityCode(params)),
	onCitySelected: (params: { cityCode: string; context?: any }) =>
		ownProps?.zState?.changeCity?.(params),
	onFetchCollections: (params: any) => dispatch(fetchCollections(params)),
	changeCurrency: (params: any) => dispatch(changeCurrency(params)),
});

/**
 * Hook-based replacement for `connect(mapStateToProps, mapDispatchToProps)`.
 * Individual selectors are combined into props so the header only re-renders
 * when a value it uses changes, and it stays out of react-redux's `connect`
 * nested-subscription tree (`notifyNestedSubs`) which loops (React #185) when
 * next-redux-wrapper dispatches HYDRATE during render on client navigation.
 */
const ConnectedHeader = (ownProps: any) => {
	const { location, paramLang: paramLangProp } = ownProps;

	// Subscribe to the zustand store directly (replaces the withZustandStore HOC
	// and the previous ownProps.zState reads). useZStore defaults to `shallow`
	// equality, so this combined selector only re-renders on real changes.
	const { currentCityCode, currentCity, cities, changeCity } = useZStore(
		state => {
			const zCurrentCityCode = getZCurrentCityCode(state);
			return {
				currentCityCode:
					typeof zCurrentCityCode === 'string'
						? zCurrentCityCode
						: undefined,
				currentCity: getZCurrentCity(state),
				cities: getZCitiesMap(state),
				changeCity: state.changeCity,
			};
		},
	);

	// Combined redux selector (useAppSelector defaults to shallowEqual). Using
	// hooks keeps this component out of react-redux's `connect` nested-
	// subscription tree (`notifyNestedSubs`), which loops (React #185) when
	// next-redux-wrapper dispatches HYDRATE during render on client navigation.
	const stateProps = useAppSelector(state => ({
		user: getUser(state),
		localizedContentLanguageCode: getLocalizedContentLanguageCode(state),
		currentPage: getCurrentPage(state),
		languageCode: getCurrentLanguageCode(state),
		currencyCode: getCurrentCurrency(state),
		fetchingStatus: getFetchingStatus(state),
		languageMap: getLanguages(state),
		host: getHost(state),
		landingUrl: getUserLandingUrl(state),
		currenciesMap: getCurrenciesMap(state),
		categoriesByCityCode: getCategoriesInfoByCityCode(
			state,
			currentCityCode,
		),
		topCollectionsInfoByCityCode: getTopCollectionCardInfoByCityCode(
			state,
			currentCityCode,
		),
		isBot: isBot(state),
		showDownloadHeadoutApp:
			getDomainConfig(state)?.['showDownloadHeadoutApp'],
		showSearch: getDomainConfig(state)?.['showSearch'],
		showHelpLink: getDomainConfig(state)?.['showHelpLink'] ?? true,
		showLoginWrapper: getDomainConfig(state)?.login?.showWrapper ?? true,
	}));

	const paramLang = String(
		(typeof paramLangProp === 'string' && paramLangProp.length > 0
			? paramLangProp
			: stateProps.languageCode) || 'en',
	).toLowerCase();

	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() =>
			mapDispatchToProps(dispatch, {
				...ownProps,
				zState: { changeCity },
			}),
		// dispatch is stable; recompute when changeCity / ownProps change
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch, changeCity, ownProps],
	);

	return (
		<HeaderElements
			{...ownProps}
			{...stateProps}
			currentCityCode={currentCityCode}
			currentCity={currentCity}
			cities={cities}
			query={location?.query}
			paramLang={paramLang}
			location={location}
			currentCityPhoneNumber={
				currentCity?.phoneNumber || HEADOUT_SUPPORT_LINE
			}
			{...dispatchProps}
		/>
	);
};

const Header = withRouter(ConnectedHeader) as unknown as React.ComponentType<
	Partial<Omit<HeaderElementsProps, 'intl' | 'router'>> & {
		className?: string;
		cookies?: any;
	}
>;

export default Header;
