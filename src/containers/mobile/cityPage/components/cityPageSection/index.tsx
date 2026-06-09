import React, { useCallback, useMemo } from 'react';
import { shallow } from 'zustand/shallow';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { ComponentRegistry } from 'Containers/mobile/cityPage/componentRegistry';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import {
	getCurrentCurrency,
	getCurrentLanguageCode,
	isBot as isBotSelector,
} from 'Utils/stateUtils';

import { cityPageSectionLoaderStyles } from './styles';
import type { TCityPageSectionProps } from './types';

export const CityPageSection: React.FC<TCityPageSectionProps> = ({
	sectionType,
	sectionId,
	pageProps,
}) => {
	const section = ComponentRegistry[sectionType];
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const lang = useAppSelector(getCurrentLanguageCode);
	const currentCurrency = useAppSelector(getCurrentCurrency);
	const currencyParam = useAppSelector(state =>
		getApiCurrencyParameter(state, currentCurrency),
	);
	const isBot = useAppSelector(isBotSelector);
	const { Component, componentPropsSelector, ComponentLoader } =
		section ?? {};

	const props = useMemo(() => {
		if (!componentPropsSelector) return {};
		return componentPropsSelector();
	}, [componentPropsSelector]);
	const { setSectionDataLoaded, updateSectionMetaData } = useZStore(
		state => ({
			setSectionDataLoaded: state.setSectionDataLoaded,
			updateSectionMetaData: state.updateSectionMetaData,
		}),
		shallow,
	);

	const sectionConfig = useZStore(
		state => {
			const sections = state.citySections[currentCityCode];
			if (!sections) return null;

			const targetSection = sections[sectionId];
			return targetSection || null;
		},
		(prev, curr) => {
			if (!prev && !curr) return true;
			if (!prev || !curr) return false;

			return (
				prev.id === curr.id &&
				prev.type === curr.type &&
				prev.heading === curr.heading &&
				prev.endpoint === curr.endpoint &&
				prev.dataLoaded === curr.dataLoaded &&
				JSON.stringify(prev.metaData || {}) ===
					JSON.stringify(curr.metaData || {})
			);
		},
	);

	const combinedProps = useMemo(
		() => ({
			...props,
			...sectionConfig?.metaData,
			sectionTitle: sectionConfig?.heading,
			...pageProps,
		}),
		[props, sectionConfig?.metaData, sectionConfig?.heading, pageProps],
	);

	const rStoreSelector = useMemo(
		() => section?.rStoreLoadedDataPropsSelector ?? (() => ({})),
		[section?.rStoreLoadedDataPropsSelector],
	);
	const zStoreSelector = useMemo(
		() => section?.zStoreLoadedDataPropsSelector ?? (() => ({})),
		[section?.zStoreLoadedDataPropsSelector],
	);

	const storeLoadedDataProps = useAppSelector(rStoreSelector);
	const zStoreLoadedDataProps = useZStore(zStoreSelector, shallow);

	const combinedStoreProps = useMemo(
		() => ({
			...storeLoadedDataProps,
			...zStoreLoadedDataProps,
		}),
		[storeLoadedDataProps, zStoreLoadedDataProps],
	);

	const fetcher = useCallback(async () => {
		if (!sectionConfig || !section) return Promise.resolve();
		const res =
			(await section.dataLoader?.({
				section: sectionConfig,
				cityCode: currentCityCode,
				lang,
				currencyParam,
				isBot,
				storeLoadedData: data => {
					section.storeLoadedData?.(data, combinedStoreProps);
				},
			})) ?? Promise.resolve();
		if (section.getSectionMetaData) {
			const metaData = section.getSectionMetaData(res);
			updateSectionMetaData(currentCityCode, sectionConfig.id, metaData);
		}
		setSectionDataLoaded(currentCityCode, sectionConfig.id, true);
	}, [
		section,
		sectionConfig?.id,
		combinedStoreProps,
		updateSectionMetaData,
		setSectionDataLoaded,
		currentCityCode,
		lang,
		currencyParam,
		isBot,
	]);

	const { loading, error } = useFetchQuery(
		[sectionConfig?.endpoint, sectionConfig?.type],
		fetcher,
		{
			enabled: !!sectionConfig?.endpoint && !sectionConfig?.dataLoaded,
		},
	);

	if (error || !Component) {
		return null;
	}

	if (loading || (!!sectionConfig?.endpoint && !sectionConfig?.dataLoaded)) {
		return ComponentLoader ? (
			<div className={cityPageSectionLoaderStyles}>{ComponentLoader}</div>
		) : null;
	}

	return <Component {...combinedProps} />;
};
