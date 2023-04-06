import React from 'react';
import { connect } from 'react-redux';
import Router from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';

import { TickSvg } from 'Assets/commonSvgs';

import { getPageDataFromLocation } from 'Utils/appUtils';
import { checkIfStudentDiscountPage } from 'Utils/gen';
import { getApiString } from 'Utils/urlUtils';

import { changeLanguage } from 'Actions/language';

import { LANGUAGE_SORT_ORDER } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledSpan = styled.span`
	&.text-element {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

export const UIList = styled.ul`
	display: flex;
	flex-direction: column;
	background: ${colors.WHITE};
	width: 100%;
	height: 100%;
`;

export const ListItem = styled.li`
	padding: 1rem 1.6rem;
	display: flex;
	justify-content: space-between;
	align-items: center;

	&:hover {
		background: ${colors.GREY['F8']};
	}
	${({
		// @ts-expect-error TS(2339): Property '$isActive' does not exist on type 'Pick<... Remove this comment to see the full error message
		$isActive,
	}) =>
		$isActive &&
		`
			background: ${colors.GREY['F8']};
		`}
`;

export const Anchor = styled.a`
	cursor: pointer;
`;

type LanguageSelectorElementsProps = {
	languageMap?: any[];
	location?: any;
	paramLang?: string;
	onChange?: (...args: any[]) => any;
	currentPage?: string;
};

class LanguageSelectorElements extends React.PureComponent<LanguageSelectorElementsProps> {
	getAllLanguages() {
		const {
			languageMap,
			paramLang,
			// @ts-expect-error TS(2339): Property 'languageCode' does not exist on type 'Re... Remove this comment to see the full error message
			languageCode,
			// @ts-expect-error TS(2339): Property 'supportedLanguages' does not exist on ty... Remove this comment to see the full error message
			supportedLanguages,
			// @ts-expect-error TS(2339): Property 'onChangeLanguage' does not exist on type... Remove this comment to see the full error message
			onChangeLanguage,
			currentPage,
		} = this.props;

		const isStudentDiscountPage = checkIfStudentDiscountPage(currentPage);

		const onLanguageItemClick = ({
			isFallback,
			languageCode,
			url,
		}: any) => {
			onChangeLanguage({
				code: languageCode,
			});

			if (isFallback) Router.push(url);
		};

		const sortedLangCodes = Array.from(
			new Set([languageCode, ...LANGUAGE_SORT_ORDER]),
		);
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		languageMap.sort(
			(aL, bL) =>
				sortedLangCodes.indexOf(aL.code) -
				sortedLangCodes.indexOf(bL.code),
		);

		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		return languageMap.map(language => {
			const { code, displayName } = language;
			const isFallback = !isStudentDiscountPage
				? !supportedLanguages?.includes(code?.toUpperCase?.())
				: false;
			const url = this.getLanguageUrl(paramLang, code);
			return (
				<ListItem
					onClick={() =>
						onLanguageItemClick({
							isFallback,
							url,
							languageCode: code,
						})
					}
					key={code}
					// @ts-expect-error TS(2769): No overload matches this call.
					$isActive={code === languageCode}
				>
					<Anchor
						href={isFallback ? null : url}
						as={isFallback ? 'div' : 'a'}
						className='block core-language-link'
					>
						<StyledSpan className='text-element'>
							{displayName}
						</StyledSpan>
					</Anchor>

					<Conditional if={code === languageCode}>
						<TickSvg />
					</Conditional>
				</ListItem>
			);
		});
	}

	handleClickOutside = () => (this.props as any).onCloseModal();

	// @ts-expect-error TS(7006): Parameter 'code' implicitly has an 'any' type.
	getLanguageUrl(paramLang = 'en', code) {
		// @ts-expect-error TS(2339): Property 'urlSlugsLanguageMap' does not exist on t... Remove this comment to see the full error message
		const { location, urlSlugsLanguageMap } = this.props;

		// If we have URl slug map, return URL Slug for particular language.
		// This is computed on backend
		if (urlSlugsLanguageMap) {
			return urlSlugsLanguageMap?.[getApiString(code)];
		}

		const pathHasEnglishLangToken = location.href.indexOf('/en/') > -1;
		if (paramLang === 'en' && code !== 'en' && !pathHasEnglishLangToken) {
			return `/${code}${location.asPath}`;
		}
		return `${location.asPath}`.replace(`/${paramLang}/`, `/${code}/`);
	}

	render() {
		return <UIList>{this.getAllLanguages()}</UIList>;
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { location } = ownProps;
	const languageMap = state?.languageStore?.languages;
	const pageData = getPageDataFromLocation(state, location);
	const currentPage = state?.page?.currentPage;

	return {
		urlSlugsLanguageMap: pageData?.urlSlugs,
		supportedLanguages: pageData?.supportedLanguages,
		languageMap,
		paramLang: ownProps.paramLang,
		currentPage,
	};
};

const mapDispatchToProps = {
	onChangeLanguage: changeLanguage,
};

const LanguageSelector = connect(
	mapStateToProps,
	mapDispatchToProps,
)(enhanceWithClickOutside(LanguageSelectorElements));

export default LanguageSelector;
