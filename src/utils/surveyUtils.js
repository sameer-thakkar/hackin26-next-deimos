/**
 * Created by shivam on 8/25/17.
 */
import { read, write } from './localStoreUtils';

export const constructSurveyStoreKey = survey => `${survey}SuveyShown`;

export const isSurveyDone = survey => !!read(constructSurveyStoreKey(survey));

export const markSurveyShown = survey =>
	write(constructSurveyStoreKey(survey), true);

export default {
	constructSurveyStoreKey,
	isSurveyDone,
	markSurveyShown,
};
