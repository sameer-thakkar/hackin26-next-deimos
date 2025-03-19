import React from 'react';
import { connect } from 'react-redux';
import { useRouter, withRouter } from 'next/router';

import type { TLanguageCode } from '@headout/aqua';
import { strings } from '@headout/aqua';
import { DetailsSwipeSheet } from '@headout/espeon/components';

import { getProductCardClickUrl } from 'Utils/productUtils';
import {
	getCity,
	getCurrenciesMap,
	getCurrentCityCode,
	getProductCard,
} from 'Utils/stateUtils';

import type { TCurrency } from 'ReduxTypes/generics';

interface TProps {
	id: number;
	lang: TLanguageCode;
	currenciesMap: Record<string, TCurrency>;
	productCardInfo: any;
	cityInfo: {
		cityCode: string;
		country: {
			displayName: string;
		};
		displayName: string;
		timeZone: string;
	};
	currentCityCode: string;
	onCloseSwipeSheet: () => void;
}

const CollectionSwipeSheetComponent = (props: TProps) => {
	const router = useRouter();
	const {
		productCardInfo,
		cityInfo,
		lang,
		currenciesMap,
		currentCityCode,
		onCloseSwipeSheet,
	} = props;
	const { productURL } = productCardInfo;

	const handleCtaClick = () => {
		const { cityCode: productCityCode } = cityInfo;
		const clickUrl =
			productURL ||
			getProductCardClickUrl({
				productCard: productCardInfo,
				paramLang: lang,
				paramCity:
					productCityCode !== currentCityCode ? currentCityCode : '',
			});

		router.push(clickUrl);
	};

	return (
		<DetailsSwipeSheet
			tour={productCardInfo}
			lang={lang}
			// @ts-expect-error Type 'Record<string, TCurrency>' is not assignable to type 'Record<string, TCurrency>'
			currenciesMap={currenciesMap}
			labels={{
				pricing: {
					from: strings.FROM,
					offPercentage: strings.HOHO.OFF_PERCENT,
					cashbackText: strings.GET_CASHBACK,
				},
				close: strings.CLOSE,
				highlightsMoreDetails:
					strings.COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS,
				mainCta: strings.CBB_CHECK_AVAIL,
				discount: strings.CMN_SAVE_UPTO_PERCENT,
			}}
			onCloseSwipeSheet={onCloseSwipeSheet}
			onCtaClick={handleCtaClick}
		/>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		id,
		router: {
			query: { lang },
		},
	} = ownProps;
	const productCardInfo = getProductCard(state, id);
	const cityCode = productCardInfo?.['cityCode'];
	const cityInfo = getCity(state, cityCode);
	const currentCityCode = getCurrentCityCode(state);
	const currenciesMap = getCurrenciesMap(state);

	return {
		lang,
		productCardInfo,
		cityInfo,
		currentCityCode,
		currenciesMap,
	};
};

const CollectionSwipeSheet = withRouter(
	connect(mapStateToProps)(CollectionSwipeSheetComponent),
);

export default CollectionSwipeSheet;
