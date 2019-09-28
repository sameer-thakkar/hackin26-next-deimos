import { combineReducers } from 'redux-immutable';
import { categoryStore, subCategories } from './category';
import { city, cityReducer } from './city';
import { currencies } from './currency';
import { languageReducer } from './language';

const rootReducer = combineReducers({
	city,
	currencies,
	subCategories,
	cityStore: cityReducer,
	languageStore: languageReducer,
	categoryStore,
});

export default rootReducer;
