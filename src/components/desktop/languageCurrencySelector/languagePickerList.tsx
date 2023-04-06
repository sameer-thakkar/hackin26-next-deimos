import { connect } from 'react-redux';
import { useRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import { LANGUAGE_FLAGS } from 'Assets/svg/header/LanguageSelector';

import { getPageDataFromLocation } from 'Utils/appUtils';
import { checkIfStudentDiscountPage, getDecodedUrlSlugs } from 'Utils/gen';
import { getApiString } from 'Utils/urlUtils';

import { changeLanguage } from 'Actions/language';

import { LANGUAGE_SORT_ORDER, PAGE_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledPickerItem = styled.div<{ $isActive: boolean }>`
	padding: 0.8rem;
	width: 100%;
	border-radius: 4px;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}

	color: ${({ $isActive }) =>
		$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2};
	background-color: ${({ $isActive }) => $isActive && colors.GREY.FLOATING};
	&:hover {
		background-color: ${colors.GREY_DS.G8};
	}
`;
const StyledAnchor = styled.a`
	display: flex;
	flex-direction: row;
	justify-items: flex-start;
	gap: 8px;
	align-items: center;
`;

const LanguageList = (props: any) => {
	const router = useRouter();
	const {
		urlSlugsLanguageMap,
		supportedLanguages,
		languageMap,
		paramLang,
		currentPage,
		onChangeLanguage,
		languageCode,
		location,
	} = props;

	const isStudentDiscountPage = checkIfStudentDiscountPage(currentPage);

	const onLanguageItemClick = ({ isFallback, languageCode, url }: any) => {
		onChangeLanguage({
			code: languageCode,
		});

		if (isFallback) router.push(url);
	};
	// @ts-expect-error TS(7006): Parameter 'code' implicitly has an 'any' type.
	const getLanguageUrl = (paramLang = 'en', code) => {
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
	};

	languageMap.sort(
		(aL: any, bL: any) =>
			LANGUAGE_SORT_ORDER.indexOf(aL.code) -
			LANGUAGE_SORT_ORDER.indexOf(bL.code),
	);

	return languageMap.map((language: any) => {
		const { code, displayName } = language;
		const isFallback = !isStudentDiscountPage
			? !supportedLanguages?.includes(code?.toUpperCase?.())
			: false;
		const url = getLanguageUrl(paramLang, code);
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		const Icon = LANGUAGE_FLAGS[code];
		return (
			<StyledPickerItem
				onClick={() =>
					onLanguageItemClick({
						isFallback,
						url,
						languageCode: code,
					})
				}
				key={code}
				$isActive={code === languageCode}
			>
				<StyledAnchor
					href={isFallback ? null : url}
					as={isFallback ? 'div' : 'a'}
					className='core-language-link'
				>
					<Conditional if={Icon}>
						<span>
							<Icon clipPathId={'aldmsdzza'} className='icon' />
						</span>
					</Conditional>
					{displayName}
				</StyledAnchor>
			</StyledPickerItem>
		);
	});
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { location } = ownProps;
	const languageMap = state?.languageStore?.languages;
	const pageData = getPageDataFromLocation(state, location);
	const currentPage = state?.page?.currentPage;

	let urlSlugsLanguageMap = pageData?.urlSlugs;

	// check only valid for the POC, once we get clarity it'll be used for all the pages.
	if (currentPage === PAGE_TYPE.CITY) {
		urlSlugsLanguageMap = getDecodedUrlSlugs(pageData?.urlSlugs);
	}

	return {
		urlSlugsLanguageMap,
		supportedLanguages: pageData?.supportedLanguages,
		languageMap,
		paramLang: ownProps.paramLang,
		currentPage,
	};
};

const mapDispatchToProps = {
	onChangeLanguage: changeLanguage,
};

const LanguageSelectorList = connect(
	mapStateToProps,
	mapDispatchToProps,
)(LanguageList);

export default LanguageSelectorList;
