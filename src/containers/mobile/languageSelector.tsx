import React from 'react';
import { connect } from 'react-redux';
import type { NextRouter } from 'next/router';
import Router, { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';
import SelectorModal from 'Components/mobile/selectorModal';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { getPageDataFromLocation } from 'Utils/appUtils';
import { filterPredicateFactory } from 'Utils/gen';
import { checkIfWhitelabelledHost } from 'Utils/hostUtils';
import { getLocalizationLabels } from 'Utils/localizationUtils';
import { getHost } from 'Utils/stateUtils';
import {
	getApiString,
	getLocationObjectFromRouter,
	getStringifiedQueryFromObject,
} from 'Utils/urlUtils';

import { changeLanguage } from 'Actions/language';

import { strings } from 'Constants/strings';
import { BLOCKED_QUERY_PARAMS } from 'Constants/url';

import TYPE_LABELS from 'Static/typography/labels';

const LanguageSelectorStyled = styled.div`
	height: 100%;
	padding-top: 1.5rem;
	padding-bottom: 1rem;

	.selector-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0 1.5rem;

		.close-icon {
			cursor: pointer;
		}
	}

	.select-language {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

type LanguageSelectorElementsProps = {
	languageMap?: any[];
	location?: any;
	paramLang?: string;
	deactivateModal?: (...args: any[]) => any;
	cookies?: any;
	host?: string;
	router?: NextRouter;
	urlSlugsLanguageMap?: Record<string, string>;
};

class LanguageSelectorElements extends React.Component<LanguageSelectorElementsProps> {
	getSelectionList = (paramLang: any) =>
		this.props?.languageMap?.map(language => ({
			selectionText: language?.displayName,
			selectionCode: language?.code,
			selectionLink: this.getLanguageUrl(paramLang, language?.code),
		}));

	getLanguageHref = (languageCode: any) => {
		const {
			location: { pathname, query },
		} = this.props;
		const queryStr = getStringifiedQueryFromObject({
			...query,
			lang: languageCode,
		});
		return pathname.indexOf('[lang]') !== -1
			? `${pathname}?${queryStr}`
			: `/[lang]${pathname}?${queryStr}`;
	};

	// @ts-expect-error TS(7006): Parameter 'code' implicitly has an 'any' type.
	getLanguageUrl = (paramLang = 'en', code) => {
		const { host, location, urlSlugsLanguageMap } = this.props;
		const url = new URL('https://' + host + location?.asPath);

		BLOCKED_QUERY_PARAMS.forEach(q => url.searchParams.delete(q));

		// If we have URl slug map, return URL Slug for particular language.
		// This is computed on backend
		if (urlSlugsLanguageMap) {
			const urlSlug = urlSlugsLanguageMap?.[getApiString(code)];
			return urlSlug + url.search;
		}

		const pathHasEnglishLangToken = location.href.indexOf('/en/') > -1;
		if (paramLang === 'en' && code !== 'en' && !pathHasEnglishLangToken) {
			return `/${code}${url.pathname + url.search}`;
		}

		// Refactor this block. This should be differently handled for entities.
		return `${url.pathname + url.search}`.replace(
			`/${paramLang}/`,
			`/${code}/`,
		);
	};

	changeLanguage = async (languageCode: any) => {
		const {
			paramLang,
			languageMap,
			// @ts-expect-error TS(2339): Property 'isHeader' does not exist on type 'Readon... Remove this comment to see the full error message
			isHeader,
			deactivateModal,
			// @ts-expect-error TS(2339): Property 'onLanguageChange' does not exist on type... Remove this comment to see the full error message
			onLanguageChange,
			host,
		} = this.props;
		if (paramLang !== languageCode) {
			const languageName = languageMap?.find(
				({ code }) => code === languageCode,
			)?.displayName;
			const isWhitelabelledHost = checkIfWhitelabelledHost(host!);
			// download the new language file
			// set the strings
			const localizedStrings = await getLocalizationLabels({
				lang: languageCode,
				whitelabelled: isWhitelabelledHost,
				host: host!,
			});

			strings.setContent({
				default: localizedStrings,
			});
			if (isHeader) {
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				deactivateModal();
				onLanguageChange(languageCode);

				Router.replace(
					this.getLanguageHref(languageCode),
					this.getLanguageUrl(paramLang, languageCode),
				);
			} else {
				Router.replace(
					// @ts-expect-error TS(2554): Expected 1 arguments, but got 0.
					this.getLanguageHref(),
					this.getLanguageUrl(paramLang, languageCode),
				);
			}

			notify.showConfirmation({
				text: strings.formatString(
					strings.SELECTOR_MODAL.LANGUAGE_CHANGE,
					languageName,
				),
				timeout: 3000,
				position: 'top',
			});
		}
	};

	render() {
		const { paramLang, deactivateModal } = this.props;
		return (
			<LanguageSelectorStyled>
				<div className='selector-header'>
					<LSpan className='select-language'>
						{strings.SELECT_LANGUAGE}
					</LSpan>
					<CloseIcon
						className='close-icon'
						onClick={deactivateModal}
					/>
				</div>
				<SelectorModal
					className='language-selector'
					selection={paramLang || 'en'}
					selectionList={this.getSelectionList(paramLang)}
					onSelectionChange={this.changeLanguage}
					filterPredicate={filterPredicateFactory()}
					deactivateModal={deactivateModal}
					// @ts-expect-error TS(2769): No overload matches this call.
					useAnchorTag={true}
				/>
			</LanguageSelectorStyled>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const languageMap = state?.languageStore?.languages || {};
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const params = location.query;
	const pageData = getPageDataFromLocation(state, location);
	const urlSlugsLanguageMap = pageData && pageData?.urlSlugs;
	const host = getHost(state);

	return {
		urlSlugsLanguageMap,
		languageMap,
		paramLang: params.lang,
		location,
		host,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	onLanguageChange: (paramLang: any) => {
		dispatch(changeLanguage({ code: paramLang }));
	},
});

const LanguageSelector = withCookies(
	withRouter(
		connect(mapStateToProps, mapDispatchToProps)(LanguageSelectorElements),
	),
);

export default LanguageSelector;
