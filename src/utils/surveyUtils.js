/**
 * Created by shivam on 8/25/17.
 */
import LocalStoreUtils from './localStoreUtils';

export const constructSurveyStoreKey = survey => `${survey}SuveyShown`;

export const isSurveyDone = survey =>
	!!LocalStoreUtils.read(constructSurveyStoreKey(survey));

export const markSurveyShown = survey =>
	LocalStoreUtils.write(constructSurveyStoreKey(survey), true);

export default {
	constructSurveyStoreKey,
	isSurveyDone,
	markSurveyShown,
};
