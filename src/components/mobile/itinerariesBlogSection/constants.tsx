import {
	ItineraryBag1,
	ItineraryBag3,
	ItineraryBag5,
} from 'Assets/svg/itineraryBags';
import {
	PageTurnGreen,
	PageTurnOrange,
	PageTurnPurple,
} from 'Assets/svg/pageTurn';

export const ITINERARY_BLOGS_DATA: { [k: string]: { [j: number]: string } } = {
	DUBAI: {
		5: 'https://www.headout.com/blog/5-day-dubai-itinerary/',
		3: 'https://www.headout.com/blog/3-day-dubai-itinerary/',
		1: 'https://www.headout.com/blog/1-day-dubai-itinerary/',
	},
	PARIS: {
		5: 'https://www.headout.com/blog/5-day-paris-itinerary/',
		3: 'https://www.headout.com/blog/3-day-paris-itinerary/',
		1: 'https://www.headout.com/blog/paris-in-1-day-itinerary/',
	},
	ROME: {
		5: 'https://www.headout.com/blog/5-day-rome-itinerary/',
		3: 'https://www.headout.com/blog/3-day-rome-itinerary/',
		1: 'https://www.headout.com/blog/rome-in-1-day-itinerary/',
	},
	SINGAPORE: {
		5: 'https://www.headout.com/blog/5-day-singapore-itinerary/',
		3: 'https://www.headout.com/blog/3-day-singapore-itinerary/',
		1: 'https://www.headout.com/blog/1-day-singapore-itinerary/',
	},
};
export const ITINERARY_BLOGS_CARD_STYLES = [
	{
		daysCount: 1,
		solidColor: '#FFA4CF',
		gradientColor: '#FFD53F',
		fontColor: '#660031',
		positions: [
			{
				top: '-42px',
				left: '45px',
			},
			{
				top: '79px',
				left: '-36px',
			},
		],
		dimensions: [
			{
				width: '81px',
				height: '81px',
			},
			{
				width: '78px',
				height: '78px',
			},
		],
		blurLevel: 50,
		BagIcon: ItineraryBag1,
		PageTurnIcon: PageTurnOrange,
	},
	{
		daysCount: 3,
		solidColor: ' #D693FF',
		gradientColor: '#FFA4CF',
		fontColor: '#330066',
		positions: [
			{
				top: '-43px',
				left: '38px',
			},
			{
				top: '62px',
				left: '-36px',
			},
		],
		dimensions: [
			{
				width: '95px',
				height: '95px',
			},
			{
				width: '95px',
				height: '95px',
			},
		],
		blurLevel: 50,
		BagIcon: ItineraryBag3,
		PageTurnIcon: PageTurnPurple,
	},
	{
		daysCount: 5,
		solidColor: '#7EE7E1',
		gradientColor: '#FFD53F',
		fontColor: '#004452',
		positions: [
			{
				top: '-42px',
				left: '-25px',
			},
			{
				top: '79px',
				left: '34px',
			},
		],
		dimensions: [
			{
				width: '81px',
				height: '81px',
			},
			{
				width: '78px',
				height: '78px',
			},
		],
		blurLevel: 50,
		BagIcon: ItineraryBag5,
		PageTurnIcon: PageTurnGreen,
	},
];
