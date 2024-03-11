import { notify } from 'Components/common/notify';

import { error } from 'Utils/logUtils';
import {
	getCurrentLanguageCode,
	getFetchPoiInfoBaseApiUrl,
	shouldFetch,
} from 'Utils/stateUtils';

import { decrementAPICount } from 'Actions/apiCount';
import {
	receivePOIInfoByCollectionId,
	receivePOIInfoById,
	receivePOIInfoByTgId,
	requestPOIInfoByCollectionId,
	requestPOIInfoById,
	requestPOIInfoByTgId,
} from 'Actions/poi';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { TPOIThunkParams } from 'ReduxTypes/poi';

export const fetchPoiInfo =
	({
		poiId,
		tourgroupId,
		collectionId,
		content = false,
		location = false,
		operatingSchedules = false,
	}: TPOIThunkParams) =>
	(dispatch: any, getState: any) => {
		const state = getState();
		const lang = getCurrentLanguageCode(state).toUpperCase();

		const url = getFetchPoiInfoBaseApiUrl(state, {
			poiId,
			tourgroupId,
			collectionId,
			content,
			location,
			operatingSchedules,
			language: lang,
		});

		if (!shouldFetch(state, url, 120)) return Promise.resolve();

		switch (true) {
			case !!tourgroupId:
				dispatch(
					requestPOIInfoByTgId({
						tgid: tourgroupId!,
						content,
						location,
						operatingSchedules,
						language: lang,
					}),
				);
				break;
			case !!collectionId:
				dispatch(
					requestPOIInfoByCollectionId({
						collectionId: collectionId!,
						content,
						location,
						operatingSchedules,
						language: lang,
					}),
				);
				break;
			default:
				dispatch(
					requestPOIInfoById({
						id: poiId!,
						content,
						location,
						operatingSchedules,
						language: lang,
					}),
				);
				break;
		}

		return fetch(url)
			.then(response => response.json())
			.then(json => {
				switch (true) {
					case !!tourgroupId:
						dispatch(
							receivePOIInfoByTgId({
								tgid: tourgroupId!,
								content,
								location,
								operatingSchedules,
								language: lang,
								response: json,
							}),
						);
						break;
					case !!collectionId:
						dispatch(
							receivePOIInfoByCollectionId({
								collectionId: collectionId!,
								content,
								location,
								operatingSchedules,
								language: lang,
								response: json,
							}),
						);
						break;
					default:
						dispatch(
							receivePOIInfoById({
								id: poiId!,
								content,
								location,
								operatingSchedules,
								language: lang,
								response: json,
							}),
						);
						break;
				}
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};
