import { read, write } from './localStorageUtils';

export const constructSurveyStoreKey = (survey: any) => `${survey}SuveyShown`;

export const isSurveyDone = (survey: any) =>
	!!read(constructSurveyStoreKey(survey));

export const markSurveyShown = (survey: any) =>
	write(constructSurveyStoreKey(survey), true);
