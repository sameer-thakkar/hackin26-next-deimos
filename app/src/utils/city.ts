import type { TCities, TCity } from 'app/src/api/city';

export const getCitiesMap = (cities: TCities) => {
	const citiesMap: { [key: string]: TCity } = {};
	cities.forEach(city => {
		citiesMap[city.cityCode] = city;
	});
	return citiesMap;
};
